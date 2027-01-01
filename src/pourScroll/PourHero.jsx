"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { grotesk, italic } from "./fonts";

const CREAM = "#fbf3e4";

const BREWS = [
  { name: "Original Black", notes: "Cocoa, plum, brown sugar", size: "12 oz, pack of 4", price: "$18", img: "/pourScroll/black.jpg" },
  { name: "Oat and Honey", notes: "Toasted oat, wildflower honey", size: "12 oz, pack of 4", price: "$21", img: "/pourScroll/oat.jpg" },
  { name: "Vanilla Bean", notes: "Madagascar vanilla, caramel", size: "12 oz, pack of 4", price: "$20", img: "/pourScroll/vanilla.jpg" },
];

/* ------------------------------------------------------------------ */
/*  The hero layout: rendered dry (cream page) and wet (under coffee)  */
/* ------------------------------------------------------------------ */

function Layer({ wet }) {
  const c = wet
    ? { ink: "#fff4e3", muted: "rgba(255,236,210,.82)", line: "rgba(255,236,210,.28)", pillBg: "#fff4e3", pillInk: "#2a160a", chip: "rgba(255,240,220,.12)" }
    : { ink: "#1d130c", muted: "#6f5e50", line: "rgba(29,19,12,.14)", pillBg: "#1d130c", pillInk: "#fbf3e4", chip: "rgba(255,255,255,.7)" };
  const id = wet ? "w" : "d";

  return (
    <div className="absolute inset-0 mx-auto flex max-w-[1440px] flex-col px-5 md:px-10" style={{ color: c.ink }}>
      {/* nav */}
      <header className="flex h-[76px] shrink-0 items-center justify-between">
        <a href="#" className="flex items-center gap-2 text-[19px] font-bold tracking-tight">
          <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden>
            <path d="M7 0C7 0 0 7.6 0 11.5A7 7 0 0 0 14 11.5C14 7.6 7 0 7 0Z" fill="currentColor" />
          </svg>
          Morrow
        </a>
        <nav className="hidden items-center gap-9 text-[13.5px] md:flex">
          {["Shop", "Subscribe", "Our beans", "Find us"].map((l) => (
            <a key={l} href="#" className="opacity-85 transition-opacity hover:opacity-100">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="flex items-center gap-2 rounded-full border px-4 py-1.5 text-[13.5px]" style={{ borderColor: c.ink }}>
          Cart
          <span className="grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold" style={{ background: c.pillBg, color: c.pillInk }}>
            2
          </span>
        </a>
      </header>

      {/* main */}
      <div className="grid min-h-0 flex-1 items-center gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <div>
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px]"
            style={{ borderColor: c.line, background: c.chip }}
          >
            <i className="h-1.5 w-1.5 rounded-full bg-[#d9822b]" />
            New: Oat and honey cold brew
          </span>
          <h1 className="mt-6 text-[clamp(52px,7.6vw,124px)] font-extrabold leading-[0.9] tracking-[-0.055em]">
            Steeped long,
            <br />
            poured{" "}
            <span className={`${italic.className} font-normal tracking-[-0.02em]`}>cold.</span>
          </h1>
          <p className="mt-7 max-w-[470px] text-[16.5px] leading-[1.6]" style={{ color: c.muted }}>
            Single origin beans, steeped for 20 hours in filtered water. Smooth, never bitter, and on your doorstep
            every week.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#"
              className="rounded-full px-7 py-3.5 text-[14.5px] font-semibold transition-transform hover:scale-[1.03]"
              style={{ background: c.pillBg, color: c.pillInk }}
            >
              Shop the brew
            </a>
            <a href="#" className="rounded-full border px-7 py-3.5 text-[14.5px] font-medium" style={{ borderColor: c.ink }}>
              Subscribe and save 15%
            </a>
          </div>
          <p className="mt-6 flex gap-6 text-[13px]" style={{ color: c.muted }}>
            <span>
              <b style={{ color: c.ink }}>4.9</b> from 3,200 reviews
            </span>
            <span>
              <b style={{ color: c.ink }}>Free delivery</b> over $40
            </span>
          </p>
        </div>

        {/* product shot */}
        <div className="relative hidden h-[min(58vh,560px)] lg:block">
          <div className="relative h-full overflow-hidden rounded-[28px]">
            <Image src="/pourScroll/hero.jpg" alt={wet ? "" : "A glass of Morrow cold brew with oat milk"} fill priority={!wet} sizes="40vw" className="object-cover object-[38%_50%]" />
            {wet && <div className="absolute inset-0 bg-[#7a3f14]/25 mix-blend-multiply" />}
            <div className="absolute bottom-5 right-5 rounded-2xl bg-white/95 px-4 py-3 text-[#1d130c] shadow-lg">
              <p className="text-[14px] font-bold">Original Black</p>
              <p className="text-[12.5px] text-[#6f5e50]">with a splash of oat milk</p>
            </div>
          </div>
          {/* rotating badge */}
          <div className="absolute -left-14 bottom-8 h-[112px] w-[112px]">
            <svg viewBox="0 0 112 112" className="absolute inset-0 h-full w-full" style={{ transform: "rotate(var(--spin))" }} aria-hidden>
              <defs>
                <path id={`ring-${id}`} d="M56 56 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
              </defs>
              <text fill={c.ink} fontSize="9.5" fontWeight="600" letterSpacing="3.2">
                <textPath href={`#ring-${id}`}>SMALL BATCH • STEEPED 20 HOURS •</textPath>
              </text>
            </svg>
            <div
              className="absolute inset-[26px] grid place-items-center rounded-full text-center"
              style={{ background: wet ? "#fff4e3" : "#fbf3e4", color: "#1d130c", boxShadow: "0 6px 20px -8px rgba(0,0,0,.35)" }}
            >
              <div className="leading-none">
                <p className="text-[20px] font-extrabold tracking-tight">20h</p>
                <p className="mt-1 text-[8px] font-semibold tracking-[0.2em]">STEEP</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* the menu */}
      <div className="shrink-0 pb-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: c.muted }}>
          Pick your pour
        </p>
        {BREWS.map((b, i) => (
          <a
            key={b.name}
            href="#"
            data-first-brew={i === 0 && !wet ? "" : undefined}
            className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-t py-3 md:grid-cols-[auto_1fr_1fr_auto_auto] md:gap-8"
            style={{ borderColor: c.line }}
          >
            <span className="relative h-10 w-10 overflow-hidden rounded-full">
              <Image src={b.img} alt="" fill sizes="40px" className="object-cover" />
            </span>
            <span className="text-[clamp(20px,2.2vw,30px)] font-bold tracking-[-0.03em] transition-transform group-hover:translate-x-1">
              {b.name}
            </span>
            <span className="hidden text-[13px] md:block" style={{ color: c.muted }}>
              {b.notes}
            </span>
            <span className="hidden text-[13px] md:block" style={{ color: c.muted }}>
              {b.size}
            </span>
            <span className="text-[clamp(18px,1.8vw,24px)] font-bold">{b.price}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function PourHero() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const wetRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const wet = wetRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1;
    let START = 0.25; // how full before you scroll: measured to sit just above "Original Black"
    const END = 1.12; // overfilled: nothing dry left
    let level = START, target = START, started = false;
    let pour = 0; // stream width
    let tilt = 0, tiltV = 0;
    let visible = true, raf = 0, t0 = performance.now();

    // 1D height field for ripples
    const COLS = 160;
    const fh = new Float32Array(COLS);
    const fv = new Float32Array(COLS);

    const bubbles = [];
    const drops = [];
    const pointer = { x: -1, y: -1, px: -1, py: -1 };

    const resize = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const row = stage.querySelector("[data-first-brew]");
      if (row) {
        const top = row.getBoundingClientRect().top - stage.getBoundingClientRect().top;
        START = Math.min(0.6, Math.max(0.1, 1 - (top - 14) / H));
      }
      if (!started) { level = target = START; started = true; }
    };
    resize();
    document.fonts?.ready.then(resize);

    const streamX = () => (W >= 1024 ? W * 0.585 : W * 0.86);

    const progress = () => {
      const r = section.getBoundingClientRect();
      const span = r.height - H;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span / 0.85)) : 0;
    };

    const fieldAt = (x) => {
      const fx = (x / W) * (COLS - 1);
      const i = Math.max(0, Math.min(COLS - 2, Math.floor(fx)));
      const f = fx - i;
      return fh[i] * (1 - f) + fh[i + 1] * f;
    };
    const poke = (x, amt, spread = 3) => {
      const c = Math.round((x / W) * (COLS - 1));
      for (let k = -spread; k <= spread; k++) {
        const i = c + k;
        if (i >= 0 && i < COLS) fv[i] += amt * (1 - Math.abs(k) / (spread + 1));
      }
    };

    let surfBase = 0, time = 0;
    const surf = (x) =>
      surfBase +
      5 * Math.sin(x * 0.011 + time * 1.5) +
      3 * Math.sin(x * 0.026 - time * 2.2) +
      2 * Math.sin(x * 0.0045 + time * 0.6) +
      tilt * ((x / W) - 0.5) * 2 +
      fieldAt(x);

    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (pointer.px < 0) return;
      // dragging the cursor through the surface makes it ripple
      const s = surf(pointer.x);
      if ((pointer.py - s) * (pointer.y - s) <= 0 || Math.abs(pointer.y - s) < 18) {
        poke(pointer.x, Math.max(-14, Math.min(14, (pointer.y - pointer.py) * 0.6)), 4);
      }
    };
    const onLeave = () => { pointer.x = pointer.px = -1; };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", resize);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(0.05, (now - t0) / 1000);
      t0 = now;
      time += reduce ? 0 : dt;

      // --- level follows scroll, but with a pour's lag
      const p = progress();
      target = START + (END - START) * p;
      const prevLevel = level;
      level += (target - level) * (reduce ? 1 : 0.055);
      const dl = (level - prevLevel) * H; // px risen this frame
      surfBase = H * (1 - level);

      // pour stream: only while filling
      const filling = target - level > 0.002 && level < 1.02;
      const pourTarget = filling && !reduce ? Math.min(26, 8 + (target - level) * H * 0.12) : 0;
      pour += (pourTarget - pour) * 0.12;

      // slosh: surface tilts away from the pour and rocks back
      tiltV += -tilt * 0.03 + dl * 0.5;
      tiltV *= 0.93;
      tilt += tiltV;
      tilt = Math.max(-40, Math.min(40, tilt));

      // --- height field
      for (let it = 0; it < 2; it++) {
        for (let i = 0; i < COLS; i++) {
          const l = fh[i > 0 ? i - 1 : i], r = fh[i < COLS - 1 ? i + 1 : i];
          fv[i] += (l + r - 2 * fh[i]) * 0.18 - fh[i] * 0.012;
          fv[i] *= 0.985;
        }
        for (let i = 0; i < COLS; i++) fh[i] += fv[i];
      }

      const sx = streamX();
      const sy = surf(sx);

      if (pour > 1.5) {
        poke(sx, pour * 0.09, 2);
        // splash
        if (Math.random() < pour / 18) {
          for (let k = 0; k < 2; k++) {
            drops.push({ x: sx + (Math.random() - 0.5) * pour, y: sy, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 4.5, r: 1.5 + Math.random() * 2.5 });
          }
        }
      }

      // bubbles rise; more of them while pouring
      const spawn = reduce ? 0 : 0.35 + pour * 0.06;
      if (Math.random() < spawn && bubbles.length < 180 && sy < H) {
        const nearStream = pour > 2 && Math.random() < 0.5;
        bubbles.push({
          x: nearStream ? sx + (Math.random() - 0.5) * 80 : Math.random() * W,
          y: nearStream ? sy + 20 + Math.random() * 60 : H + 10,
          r: 1 + Math.random() * 3.2,
          vy: 0.4 + Math.random() * 1.1,
          ph: Math.random() * 6.28,
        });
      }

      // --- clip the wet layer to the liquid
      const N = 72;
      let poly = "";
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        poly += `${x.toFixed(1)}px ${surf(x).toFixed(1)}px,`;
      }
      wet.style.clipPath = `polygon(${poly}${W}px ${H + 2}px,0px ${H + 2}px)`;

      stage.style.setProperty("--spin", `${(time * 10 + p * 300).toFixed(2)}deg`);

      // --- canvas: surface line, crema, stream, bubbles, splashes
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // crema band just under the surface
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        const y = surf(x);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      for (let i = N; i >= 0; i--) {
        const x = (i / N) * W;
        ctx.lineTo(x, surf(x) + 14);
      }
      ctx.closePath();
      const sb = surfBase;
      let g = ctx.createLinearGradient(0, sb - 10, 0, sb + 16);
      g.addColorStop(0, "rgba(236,196,140,.75)");
      g.addColorStop(1, "rgba(236,196,140,0)");
      ctx.fillStyle = g;
      ctx.fill();

      // bright meniscus line
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        const y = surf(x);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = "rgba(255,246,228,.9)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // the pour
      if (pour > 0.4 && sy > 0) {
        const wob = (y) => Math.sin(y * 0.045 + time * 9) * 1.4;
        ctx.beginPath();
        const top = -10;
        for (let y = top; y <= sy; y += 12) ctx.lineTo(sx - pour * (0.42 + (y / H) * 0.1) + wob(y), y);
        for (let y = sy; y >= top; y -= 12) ctx.lineTo(sx + pour * (0.42 + (y / H) * 0.1) + wob(y), y);
        ctx.closePath();
        g = ctx.createLinearGradient(sx - pour, 0, sx + pour, 0);
        g.addColorStop(0, "#5a2c0e");
        g.addColorStop(0.35, "#b06a2c");
        g.addColorStop(0.5, "#f0c48a");
        g.addColorStop(0.65, "#a25d24");
        g.addColorStop(1, "#4a240b");
        ctx.fillStyle = g;
        ctx.fill();
      }

      // bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.vy;
        b.ph += 0.05;
        const bx = b.x + Math.sin(b.ph) * 2;
        const s = surf(bx);
        if (b.y < s + 3) {
          bubbles.splice(i, 1);
          if (b.r > 2.5) poke(bx, -1.2, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,232,200,.55)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,245,230,.7)";
        ctx.fill();
      }

      // splash droplets
      ctx.fillStyle = "#b9763a";
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.32;
        d.x += d.vx;
        d.y += d.vy;
        if (d.vy > 0 && d.y > surf(d.x)) {
          drops.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section ref={sectionRef} className={`${grotesk.className} relative h-[300vh] w-full`} style={{ background: CREAM }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] min-h-[680px] w-full overflow-hidden" style={{ "--spin": "0deg" }}>
        {/* dry page */}
        <div className="absolute inset-0" style={{ background: CREAM }}>
          <Layer />
        </div>

        {/* under the coffee */}
        <div
          ref={wetRef}
          className="absolute inset-0"
          style={{ clipPath: "polygon(0 76%, 100% 76%, 100% 102%, 0 102%)" }}
          aria-hidden
          inert
        >
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#c98a4b_0%,#a5642d_28%,#6f3a15_68%,#381a07_100%)]" />
          {/* light shafts through the liquid */}
          <div className="pour-rays pointer-events-none absolute inset-0 overflow-hidden mix-blend-soft-light">
            {[12, 30, 47, 66, 82].map((l, i) => (
              <span
                key={l}
                className="absolute -top-[10%] h-[130%] rounded-full bg-[linear-gradient(180deg,rgba(255,236,200,.9),rgba(255,236,200,0)_85%)] blur-2xl"
                style={{ left: `${l}%`, width: `${6 + (i % 3) * 4}%`, transform: "rotate(14deg)", animation: `pour-sway ${7 + i * 1.3}s ease-in-out ${-i}s infinite alternate` }}
              />
            ))}
          </div>
          <Layer wet />
        </div>

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      </div>

      <style>{`
        @keyframes pour-sway { from { transform: rotate(10deg) translateX(-3%); opacity: .55 } to { transform: rotate(18deg) translateX(3%); opacity: 1 } }
      `}</style>
    </section>
  );
}
