"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const BLUE = "#2445f5";
const ROWS = ["HELLO", "THERE"];
const FONT_URL = "/followText/archivo-black.typeface.json";

const easeOutBack = (t) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function FollowText() {
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const mount = mountRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;

    /* ---------- renderer / scene ---------- */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BLUE);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight("#ffffff", "#3a55ff", 1.1));
    const sun = new THREE.DirectionalLight("#ffffff", 2.4);
    sun.position.set(-4, 5, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 14;
    sun.shadow.blurSamples = 20;
    sun.shadow.bias = -0.0004;
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 30 });
    scene.add(sun);

    // the blue wall the letters cast their shadows on
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: "#0a1680", opacity: 0.32 }));
    wall.position.z = -1.1;
    wall.receiveShadow = true;
    scene.add(wall);

    const material = new THREE.MeshStandardMaterial({ color: "#f6f4f0", roughness: 0.5, metalness: 0 });
    const group = new THREE.Group();
    scene.add(group);

    /** @type {{mesh: THREE.Mesh, home: THREE.Vector3, base: THREE.Quaternion, delay: number, spin: null | {t0:number, dir:number}}[]} */
    let letters = [];
    let bounds = { w: 1, h: 1 };

    /* ---------- letters ---------- */
    function buildLetters(font) {
      const size = 1;
      const res = font.data.resolution;
      const track = 0.05;
      const capH = 0.98; // measured: Archivo Black caps incl. bevel ≈ 1.03 units
      const rowGap = capH * 1.2;

      ROWS.forEach((word, r) => {
        const advances = [...word].map((ch) => (font.data.glyphs[ch].ha / res) * size + track);
        const width = advances.reduce((a, b) => a + b, 0) - track;
        let x = -width / 2;
        const y = (ROWS.length - 1) * rowGap * 0.5 - r * rowGap;
        [...word].forEach((ch, i) => {
          const geo = new TextGeometry(ch, {
            font,
            size,
            depth: 0.42,
            curveSegments: 10,
            bevelEnabled: true,
            bevelThickness: 0.06,
            bevelSize: 0.035,
            bevelSegments: 5,
          });
          geo.computeBoundingBox();
          const bb = geo.boundingBox;
          const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2;
          geo.translate(-cx, -cy, -cz); // rotate around each letter's own centre
          const mesh = new THREE.Mesh(geo, material);
          mesh.castShadow = true;
          const home = new THREE.Vector3(x + cx, y + (cy - capH / 2), 0);
          mesh.position.copy(home);
          group.add(mesh);
          letters.push({ mesh, home, base: new THREE.Quaternion(), delay: (r * word.length + i) * 70, spin: null });
          x += advances[i];
        });
        bounds.w = Math.max(bounds.w, width);
      });
      bounds.h = rowGap * (ROWS.length - 1) + capH;
    }

    /* ---------- sizing ---------- */
    let W = 1, H = 1;
    function resize() {
      W = section.clientWidth;
      H = section.clientHeight;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      // fit the words: ~82% of the width, ~58% of the height
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const distH = (bounds.h / 0.58) / 2 / Math.tan(vFov / 2);
      const distW = (bounds.w / (W < 700 ? 0.92 : 0.82)) / 2 / Math.tan(vFov / 2) / camera.aspect;
      camera.position.set(0, -0.15, Math.max(distH, distW));
      camera.lookAt(0, -0.15, 0);
      camera.updateProjectionMatrix();
    }

    /* ---------- pointer → a point in front of the letters ---------- */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const facePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3.2); // z = 3.2
    const target = new THREE.Vector3(0, 0, 10);
    const want = new THREE.Vector3(0, 0, 10);
    let lastMove = -Infinity;

    const onMove = (e) => {
      const r = section.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      ray.ray.intersectPlane(facePlane, want);
      lastMove = performance.now();
    };
    const onLeave = () => { lastMove = performance.now() - 2500; };
    const onDown = (e) => {
      onMove(e);
      // a ripple of flips, spreading out from where you clicked
      const now = performance.now();
      for (const l of letters) {
        const d = Math.hypot(l.home.x - want.x, l.home.y - want.y);
        l.spin = { t0: now + d * 90, dir: l.home.x < want.x ? -1 : 1 };
      }
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("pointerdown", onDown);

    /* ---------- loop ---------- */
    const dummy = new THREE.Object3D();
    const spinQ = new THREE.Quaternion();
    const Y = new THREE.Vector3(0, 1, 0);
    let raf = 0, visible = true, start = 0;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !letters.length) return;
      if (!start) start = now;
      const t = (now - start) / 1000;

      // nobody's pointing: drift the gaze around lazily
      if (now - lastMove > 3000) {
        want.set(Math.sin(t * 0.5) * 3.2, Math.sin(t * 0.37 + 1) * 1.4, 3.2);
        if (reduce) want.set(0, 0, 10);
      }
      target.lerp(want, reduce ? 1 : 0.14);

      for (const l of letters) {
        const { mesh, home } = l;

        // intro: letters drop in one after another
        const it = Math.min(1, Math.max(0, (now - start - l.delay) / 900));
        const drop = reduce ? 0 : (1 - easeOutBack(it)) * 3;

        // the letter closest to the cursor leans out a little
        const near = Math.exp(-((home.x - target.x) ** 2 + (home.y - target.y) ** 2) / 0.9);
        const pop = now - lastMove < 3000 ? near * 0.35 : 0;

        mesh.position.set(home.x, home.y + drop, home.z + pop);

        dummy.position.copy(mesh.position);
        dummy.lookAt(target);
        l.base.slerp(dummy.quaternion, reduce ? 1 : 0.1);
        mesh.quaternion.copy(l.base);

        if (l.spin) {
          const st = (now - l.spin.t0) / 950;
          if (st >= 1) l.spin = null;
          else if (st > 0) {
            spinQ.setFromAxisAngle(Y, easeInOut(st) * Math.PI * 2 * l.spin.dir);
            mesh.quaternion.multiply(spinQ);
          }
        }
      }
      renderer.render(scene, camera);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);
    const ro = new ResizeObserver(() => resize());
    ro.observe(section);

    new FontLoader().load(FONT_URL, (font) => {
      if (disposed) return;
      buildLetters(font);
      resize();
      setReady(true);
      raf = requestAnimationFrame(frame);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      letters.forEach((l) => l.mesh.geometry.dispose());
      letters = [];
      material.dispose();
      wall.geometry.dispose();
      wall.material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[600px] w-full select-none overflow-hidden font-sans text-white"
      style={{ background: BLUE, touchAction: "pan-y" }}
    >
      <div ref={mountRef} className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 py-6 md:px-10">
        <div>
          <header className="flex items-center justify-between">
            <a href="#" className="pointer-events-auto flex items-center gap-2 text-[22px] font-semibold tracking-tight">
              <span className="grid h-6 w-6 place-items-center rounded-full border-[5px] border-white" />
              wink
            </a>
            <nav className="flex items-center gap-7 text-[14px]">
              {["Work", "Studio", "Journal"].map((l) => (
                <a key={l} href="#" className="pointer-events-auto hidden transition-opacity hover:opacity-70 md:inline">
                  {l}
                </a>
              ))}
              <a href="#" className="pointer-events-auto rounded-full bg-white px-5 py-2.5 text-[14px] font-medium text-[#2445f5] transition-transform hover:scale-[1.04]">
                Say hello
              </a>
            </nav>
          </header>
          <div className="mt-8 flex justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-white/85">
            <span>Brand &amp; motion studio</span>
            <span>Rotterdam, since 2017</span>
          </div>
        </div>

        <footer className="flex items-end justify-between gap-6">
          <div className="text-[14px] leading-[1.45]">
            <h2 className="font-medium">Identity, motion and 3D for brands people look twice at.</h2>
            <p className="text-white/70">Go on, move your mouse. Click for a surprise.</p>
          </div>
          <a
            href="#"
            className="pointer-events-auto shrink-0 rounded-full border border-white/80 px-5 py-2.5 text-[14px] font-medium transition-colors hover:bg-white hover:text-[#2445f5]"
          >
            Start a project →
          </a>
        </footer>
      </div>

      <h2 className="sr-only">Hello there</h2>
    </section>
  );
}
