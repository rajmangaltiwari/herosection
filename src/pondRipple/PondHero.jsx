"use client";

import { useEffect, useRef, useState } from "react";
import { serif, sans } from "./fonts";
import { createKoi, updateKoi, drawKoi, drawKoiShadow } from "./koi";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function spaced(ctx, text, x, y, sp, align = "left") {
  const chars = [...text];
  const ws = chars.map((c) => ctx.measureText(c).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y);
    cx += ws[i] + sp;
  });
  ctx.textAlign = prev;
  return total;
}

function pill(ctx, x, y, w, h) {
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
}

function wrap(ctx, text, maxW) {
  const out = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/* ------------------------------------------------------------------ */
/*  The pond floor (static) and the type layer (static)                */
/* ------------------------------------------------------------------ */

function paintFloor(ctx, W, H) {
  const r = rng(11);
  let g = ctx.createRadialGradient(W * 0.55, H * 0.42, 0, W * 0.55, H * 0.45, Math.max(W, H) * 0.8);
  g.addColorStop(0, "#22605b");
  g.addColorStop(0.45, "#123b39");
  g.addColorStop(1, "#04100f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // stones and silt on the bottom
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = r() * H, s = 40 + r() * 220;
    g = ctx.createRadialGradient(x, y, 0, x, y, s);
    const dark = r() < 0.7;
    g.addColorStop(0, dark ? "rgba(0,10,9,.28)" : "rgba(120,170,150,.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // fine grain
  const n = document.createElement("canvas");
  n.width = n.height = 128;
  const nc = n.getContext("2d");
  const id = nc.createImageData(128, 128);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = r() * 255;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
    id.data[i + 3] = 14;
  }
  nc.putImageData(id, 0, 0);
  ctx.fillStyle = ctx.createPattern(n, "repeat");
  ctx.fillRect(0, 0, W, H);

  // vignette
  g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,6,6,.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function paintType(ctx, W, H, F) {
  const regions = [];
  const mobile = W < 820;
  const pad = mobile ? 22 : Math.max(40, W * 0.06);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,10,10,.35)";
  ctx.shadowBlur = 18;

  // nav
  const navY = mobile ? 38 : 56;
  ctx.font = `500 ${mobile ? 20 : 25}px ${F.serif}`;
  spaced(ctx, "TSUKIYU", pad, navY, mobile ? 5 : 7);
  ctx.font = `500 13.5px ${F.sans}`;
  const rw = ctx.measureText("Reserve").width + 44;
  pill(ctx, W - pad - rw, navY - 19, rw, 38);
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillText("Reserve", W - pad - rw / 2, navY);
  regions.push({ x: W - pad - rw, y: navY - 19, w: rw, h: 38 });
  ctx.textAlign = "left";
  if (!mobile) {
    let x = W - pad - rw - 36;
    for (const l of ["Journal", "Dining", "Rooms", "Baths"]) {
      const w = ctx.measureText(l).width;
      x -= w;
      ctx.fillText(l, x, navY);
      regions.push({ x: x - 8, y: navY - 16, w: w + 16, h: 32 });
      x -= 30;
    }
  }

  // headline block
  const hs = mobile ? Math.min(W * 0.17, 80) : Math.max(60, Math.min(W * 0.088, H * 0.15, 150));
  ctx.font = `400 ${mobile ? 15 : 16.5}px ${F.sans}`;
  const para = wrap(ctx, "Twelve open-air baths fed by a mountain spring, two hours from Tokyo by train.", mobile ? W - pad * 2 : 390);
  const lh = mobile ? 24 : 27;
  const blockH = 12 + 30 + hs * 0.95 + hs * 1.0 + 26 + para.length * lh + 34 + 52;
  let y = Math.max(navY + 60, H * 0.53 - blockH / 2);

  ctx.font = `500 11px ${F.sans}`;
  spaced(ctx, "HOT SPRING RETREAT, MINAKAMI", pad, y + 6, 3.4);
  y += 12 + 30;

  ctx.textBaseline = "alphabetic";
  ctx.font = `400 ${hs}px ${F.serif}`;
  ctx.fillText("Sink into", pad - hs * 0.03, y + hs * 0.74);
  y += hs * 0.95;
  ctx.font = `italic 400 ${hs}px ${F.serif}`;
  ctx.fillText("still water.", pad, y + hs * 0.74);
  y += hs * 1.0 + 26;

  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,255,255,.88)";
  ctx.font = `400 ${mobile ? 15 : 16.5}px ${F.sans}`;
  para.forEach((l, i) => ctx.fillText(l, pad, y + lh * (i + 0.5)));
  y += para.length * lh + 34;

  ctx.shadowBlur = 24;
  ctx.font = `600 14px ${F.sans}`;
  const bw = ctx.measureText("Book a soak").width + 56;
  pill(ctx, pad, y, bw, 50);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0c2423";
  ctx.textAlign = "center";
  ctx.fillText("Book a soak", pad + bw / 2, y + 25);
  ctx.textAlign = "left";
  regions.push({ x: pad, y, w: bw, h: 50 });
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#fff";
  ctx.font = `500 14px ${F.sans}`;
  ctx.fillText("See the baths  →", pad + bw + 26, y + 25);
  regions.push({ x: pad + bw + 18, y: y + 8, w: ctx.measureText("See the baths  →").width + 16, h: 34 });

  // footer
  ctx.font = `500 10.5px ${F.sans}`;
  ctx.fillStyle = "rgba(255,255,255,.75)";
  spaced(ctx, mobile ? "SPRING WATER AT 42°C" : "SPRING WATER AT 42°C, OPEN 6:00 TO 23:00", pad, H - 34, 1.8);
  if (!mobile) spaced(ctx, "36.79° N 138.97° E", W - pad, H - 34, 1.8, "right");
  ctx.shadowBlur = 0;
  return regions;
}

/* ------------------------------------------------------------------ */
/*  WebGL2                                                             */
/* ------------------------------------------------------------------ */

const VS = `#version 300 es
in vec2 aP; out vec2 vUv;
void main(){ vUv = vec2(aP.x * 0.5 + 0.5, 0.5 - aP.y * 0.5); gl_Position = vec4(aP, 0.0, 1.0); }`;

const FS = `#version 300 es
precision highp float;
uniform sampler2D uScene; uniform sampler2D uType; uniform sampler2D uH;
uniform vec2 uHTexel; uniform float uTime; uniform float uAspect;
in vec2 vUv; out vec4 o;

float h(vec2 p){ return texture(uH, p).r; }

float caustic(vec2 p, float t){
  float c = 0.0;
  vec2 q = p;
  for (int i = 0; i < 3; i++) {
    q += vec2(sin(q.y * 1.7 + t * 0.6), cos(q.x * 1.5 - t * 0.5)) * 0.6;
    c += 1.0 / (1.0 + 14.0 * abs(sin(q.x * 2.0) * sin(q.y * 2.0)));
  }
  return c / 3.0;
}

void main(){
  float hx = h(vUv + vec2(uHTexel.x, 0.0)) - h(vUv - vec2(uHTexel.x, 0.0));
  float hy = h(vUv + vec2(0.0, uHTexel.y)) - h(vUv - vec2(0.0, uHTexel.y));
  vec2 off = vec2(hx, hy) * 0.022;

  vec3 scene = texture(uScene, vUv + off).rgb;
  vec2 cp = vec2((vUv.x + off.x * 2.0) * uAspect, vUv.y + off.y * 2.0) * 3.2;
  scene += vec3(0.45, 0.85, 0.75) * pow(caustic(cp, uTime), 2.0) * 0.07;

  vec4 ty = texture(uType, vUv + off * 1.2);
  vec3 col = scene * (1.0 - ty.a) + ty.rgb;

  // light glinting off the ripples
  vec3 n = normalize(vec3(-hx * 7.0, -hy * 7.0, 1.0));
  vec3 L = normalize(vec3(-0.35, -0.55, 0.76));
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 60.0);
  float crest = clamp(h(vUv), 0.0, 1.0);
  col += vec3(0.85, 1.0, 0.97) * (spec * 0.55 + crest * 0.035);
  o = vec4(col, 1.0);
}`;

function compile(gl, vs, fs) {
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PondHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const F = { serif: serif.style.fontFamily, sans: sans.style.fontFamily };
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });

    let W = 0, H = 0, dpr = 1, disposed = false;
    let regions = [];

    const floorC = document.createElement("canvas");
    const sceneC = document.createElement("canvas");
    const typeC = document.createElement("canvas");
    const sctx = sceneC.getContext("2d");
    let sScale = 1;
    let koi = [];
    let food = null;

    /* ---- no WebGL2: still pond, no ripples ---- */
    if (!gl) {
      const draw = () => {
        W = section.clientWidth; H = section.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr; canvas.height = H * dpr;
        const c = canvas.getContext("2d");
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintFloor(c, W, H);
        paintType(c, W, H, F);
      };
      document.fonts.ready.then(() => { if (!disposed) { draw(); setReady(true); } });
      window.addEventListener("resize", draw);
      return () => { disposed = true; window.removeEventListener("resize", draw); };
    }

    const prog = compile(gl, VS, FS);
    const U = (n) => gl.getUniformLocation(prog, n);
    const uScene = U("uScene"), uType = U("uType"), uH = U("uH"), uHTexel = U("uHTexel"), uTime = U("uTime"), uAspect = U("uAspect");
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aP = gl.getAttribLocation(prog, "aP");

    const mkTex = (filter = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const texScene = mkTex(), texType = mkTex(), texH = mkTex();

    /* ---- ripple simulation (CPU height field, uploaded as R16F) ---- */
    let gw = 0, gh = 0, cur, prev;

    function drop(px, py, radiusPx, strength) {
      const cx = (px / W) * gw, cy = (py / H) * gh;
      const r = Math.max(1.5, (radiusPx / W) * gw);
      const x0 = Math.max(1, Math.floor(cx - r)), x1 = Math.min(gw - 2, Math.ceil(cx + r));
      const y0 = Math.max(1, Math.floor(cy - r)), y1 = Math.min(gh - 2, Math.ceil(cy + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot(x - cx, y - cy) / r;
          if (d < 1) cur[y * gw + x] += strength * (Math.cos(d * Math.PI) + 1) * 0.5;
        }
      }
    }

    function simulate() {
      for (let y = 1; y < gh - 1; y++) {
        const row = y * gw;
        for (let x = 1; x < gw - 1; x++) {
          const i = row + x;
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - gw] + cur[i + gw]) * 0.5 - prev[i]) * 0.984;
        }
      }
      const t = cur; cur = prev; prev = t;
    }

    function build() {
      W = section.clientWidth;
      H = section.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      // pond floor + swimming koi, at a moderate resolution (re-uploaded every frame)
      sScale = Math.min(1, 1500 / W);
      floorC.width = sceneC.width = Math.round(W * sScale);
      floorC.height = sceneC.height = Math.round(H * sScale);
      const fctx = floorC.getContext("2d");
      fctx.setTransform(sScale, 0, 0, sScale, 0, 0);
      paintFloor(fctx, W, H);

      // crisp type at device resolution
      typeC.width = Math.round(W * dpr);
      typeC.height = Math.round(H * dpr);
      const tctx = typeC.getContext("2d");
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      regions = paintType(tctx, W, H, F);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, texType);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, typeC);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

      gw = W < 800 ? 180 : 300;
      gh = Math.max(60, Math.round((gw * H) / W));
      cur = new Float32Array(gw * gh);
      prev = new Float32Array(gw * gh);
      gl.bindTexture(gl.TEXTURE_2D, texH);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, gw, gh, 0, gl.RED, gl.FLOAT, cur);

      const r = rng(5);
      koi = [0, 1, 2].map((i) => createKoi(W, H, i, r));
    }

    /* ---- input ---- */
    const last = { x: -1, y: -1 };
    const local = (e) => {
      const b = canvas.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const hitRegion = (p) => regions.some((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);

    const onMove = (e) => {
      const p = local(e);
      canvas.style.cursor = hitRegion(p) ? "pointer" : "default";
      if (last.x < 0) {
        drop(p.x, p.y, 16, -0.9); // where the cursor lands
        last.x = p.x; last.y = p.y;
        return;
      }
      const d = Math.hypot(p.x - last.x, p.y - last.y);
      if (d < 10) return;
      // trail of small touches along the path
      const steps = Math.min(8, Math.ceil(d / 18));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        drop(last.x + (p.x - last.x) * t, last.y + (p.y - last.y) * t, 12, -0.35 - Math.min(d, 80) * 0.004);
      }
      last.x = p.x; last.y = p.y;
    };
    const onLeave = () => { last.x = last.y = -1; };
    const onDown = (e) => {
      const p = local(e);
      drop(p.x, p.y, 34, -3.2);
      food = { x: p.x, y: p.y, until: performance.now() + 4500 };
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    /* ---- loop ---- */
    let raf = 0, visible = true, built = false, nextRain = 0;
    const start = performance.now();

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !built) return;
      const t = (now - start) / 1000;

      if (food && now > food.until) food = null;

      // the odd drop from the trees
      if (!reduce && now > nextRain) {
        drop(Math.random() * W, Math.random() * H, 6 + Math.random() * 10, -0.6 - Math.random() * 0.8);
        nextRain = now + 1400 + Math.random() * 2600;
      }

      // koi swim and leave a faint wake
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.drawImage(floorC, 0, 0);
      sctx.setTransform(sScale, 0, 0, sScale, 0, 0);
      for (const k of koi) {
        if (!reduce) updateKoi(k, W, H, t, food);
        if (!reduce && Math.random() < 0.18) drop(k.x, k.y, 9, -0.12);
        drawKoiShadow(sctx, k, k.len * 0.07, k.len * 0.1);
      }
      for (const k of koi) drawKoi(sctx, k);

      simulate();
      simulate();

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texScene);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneC);
      gl.uniform1i(uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texType);
      gl.uniform1i(uType, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texH);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RED, gl.FLOAT, cur);
      gl.uniform1i(uH, 2);
      gl.uniform2f(uHTexel, 1 / gw, 1 / gh);
      gl.uniform1f(uTime, reduce ? 0 : t);
      gl.uniform1f(uAspect, W / H);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);

    let rt = 0, lw = 0, lh = 0;
    const ro = new ResizeObserver(() => {
      if (!built) return;
      const w = section.clientWidth, h = section.clientHeight;
      if (w === lw && h === lh) return;
      clearTimeout(rt);
      rt = setTimeout(() => { lw = w; lh = h; build(); }, 120);
    });
    ro.observe(section);

    Promise.all([
      document.fonts.load(`400 80px ${F.serif}`),
      document.fonts.load(`italic 400 80px ${F.serif}`),
      document.fonts.load(`500 14px ${F.sans}`),
      document.fonts.load(`600 14px ${F.sans}`),
    ])
      .catch(() => {})
      .then(() => {
        if (disposed) return;
        build();
        lw = W; lh = H;
        built = true;
        // an opening drop so the pond says hello
        drop(W * 0.42, H * 0.5, 40, -3);
        setReady(true);
      });
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#071a19]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: "pan-y" }} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#0d2b2a] transition-opacity duration-1000"
        style={{ opacity: ready ? 0 : 1 }}
      />
      <div className="sr-only">
        <p>Tsukiyu — Hot spring retreat, Minakami</p>
        <h2>Sink into still water.</h2>
        <p>Twelve open-air baths fed by a mountain spring, two hours from Tokyo by train.</p>
        <a href="#reserve">Book a soak</a>
        <a href="#baths">See the baths</a>
      </div>
    </section>
  );
}
