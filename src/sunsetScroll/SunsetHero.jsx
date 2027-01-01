"use client";

import { useEffect, useRef } from "react";
import Scene from "./Scene";
import { serif, sans } from "./fonts";

/* Colour keyframes at progress 0 (golden hour), 0.45 (dusk), 1 (night). */
const STOPS = [0, 0.45, 1];
const PALETTE = {
  "--sky0": ["#8a7fd2", "#6b5cbc", "#0d1146"],
  "--sky1": ["#c3a2d8", "#9f84cc", "#17206a"],
  "--sky2": ["#f1b4a8", "#d495b6", "#232b7c"],
  "--sky3": ["#fddfa4", "#f4ae8d", "#34378a"],
  "--sun": ["#fff2c7", "#ffd08c", "#ff9466"],
  "--sea0": ["#c1acd8", "#9c86c6", "#262c78"],
  "--sea1": ["#6159ab", "#4a4394", "#10144a"],
  "--glint": ["#fff3e2", "#f6d8de", "#9aa3ea"],
  "--hill-far": ["#7366b6", "#54489c", "#1f2466"],
  "--hill-near": ["#3f3688", "#312a75", "#141850"],
  "--rim": ["#ffd9ae", "#f3b2a2", "#2c337a"],
  "--cypress": ["#2d2668", "#251f5c", "#0d1040"],
  "--bush": ["#352d7a", "#2b2468", "#121548"],
  "--cloud": ["#f4cfc4", "#c69dc8", "#2a3074"],
  "--cloud-lit": ["#fff0dc", "#f6c7bd", "#454c98"],
  "--villa": ["#fbf2e8", "#efdde3", "#a3a6e0"],
  "--villa-shade": ["#ead6d6", "#d3bcd2", "#7477bf"],
  "--dome": ["#4954c8", "#3f47b0", "#2c348a"],
  "--win": ["#4b3f8e", "#3f357e", "#262a66"],
  "--pool": ["#7fd4ec", "#7cb8e0", "#3b62b8"],
  "--flower": ["#e57aa8", "#c86a9d", "#7b4f99"],
  "--flower-2": ["#c94b8c", "#a9478a", "#5c3d86"],
  "--hull": ["#3b3270", "#2f2862", "#151848"],
  "--sail": ["#fff6ec", "#f1dfe6", "#b4b7e6"],
  "--sail-2": ["#e9d6dc", "#d4bfd5", "#8a8dcc"],
  "--bird": ["#3b2d5e", "#3b2d5e", "#3b2d5e"],
  "--ink": ["#2a1636", "#2a1636", "#fff6ec"],
  "--sub": ["#3d2a4a", "#3a2a4d", "#e6dcf2"],
  "--btn-bg": ["#2a1636", "#2a1636", "#fff6ec"],
  "--btn-ink": ["#fff6ec", "#fff6ec", "#1b1d4d"],
};

// golden-hour values, so the first paint (before JS runs) is already the sunset
const INITIAL = {
  ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, v[0]])),
  "--sun-y": "470px", "--glow": 1, "--refl": 1, "--birds": 1, "--stars": 0,
  "--moon": 0, "--moon-y": "60px", "--lights": 0, "--cloud-x": "0px",
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PAL = Object.entries(PALETTE).map(([k, v]) => [k, v.map(hex)]);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function colourAt(stops, p) {
  const i = p <= STOPS[1] ? 0 : 1;
  const t = (p - STOPS[i]) / (STOPS[i + 1] - STOPS[i]);
  const a = stops[i], b = stops[i + 1];
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
}

export default function SunsetHero() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const clockRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const windows = Array.from(stage.querySelectorAll("[data-win]")).map((el) => [el, Number(el.dataset.win)]);

    let p = 0, shown = -1, raf = 0, visible = true;

    const target = () => {
      const r = section.getBoundingClientRect();
      const span = r.height - stage.clientHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span / 0.9)) : 0;
    };

    const apply = (p) => {
      const s = stage.style;
      for (const [k, stops] of PAL) s.setProperty(k, colourAt(stops, p));

      const set = smooth(0, 0.72, p);
      s.setProperty("--sun-y", `${(470 + set * 190).toFixed(1)}px`);
      s.setProperty("--glow", (1 - smooth(0.4, 0.8, p)).toFixed(3));
      s.setProperty("--refl", (1 - smooth(0.35, 0.72, p)).toFixed(3));
      s.setProperty("--birds", (1 - smooth(0.15, 0.45, p)).toFixed(3));
      s.setProperty("--stars", smooth(0.55, 0.95, p).toFixed(3));
      s.setProperty("--moon", smooth(0.5, 0.9, p).toFixed(3));
      s.setProperty("--moon-y", `${(60 - smooth(0.45, 1, p) * 60).toFixed(1)}px`);
      s.setProperty("--lights", smooth(0.6, 0.88, p).toFixed(3));
      s.setProperty("--cloud-x", `${(-p * 70).toFixed(1)}px`);

      for (const [el, at] of windows) el.setAttribute("opacity", smooth(at, at + 0.05, p).toFixed(2));

      // 20:02 → 21:48
      const mins = Math.round(20 * 60 + 2 + p * 106);
      if (mins !== shown && clockRef.current) {
        shown = mins;
        clockRef.current.textContent = `Tonight, ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
      }
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = target();
      const next = reduce ? t : p + (t - p) * 0.09;
      if (Math.abs(next - p) < 0.0004 && shown !== -1) return;
      p = next;
      apply(p);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);
    apply(0);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={`${sans.className} relative h-[320vh] w-full bg-[#10163f]`}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] min-h-[620px] w-full overflow-hidden" style={INITIAL}>
        <Scene />

        {/* nav */}
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-6 md:px-10" style={{ color: "var(--ink)" }}>
          <a href="#" className={`${serif.className} text-[22px] italic tracking-tight`}>
            Villa Ponente
          </a>
          <nav className="flex items-center gap-7 text-[13.5px]">
            {["Rooms", "Dining", "Terrace"].map((l) => (
              <a key={l} href="#" className="hidden transition-opacity hover:opacity-70 md:inline">
                {l}
              </a>
            ))}
            <a href="#" className="rounded-full border px-5 py-2 transition-opacity hover:opacity-80" style={{ borderColor: "var(--ink)" }}>
              Book a stay
            </a>
          </nav>
        </header>

        {/* copy */}
        <div className="absolute inset-x-0 top-[13%] z-10 flex flex-col items-center px-6 text-center">
          <h2
            className={`${serif.className} text-[clamp(52px,7.6vw,124px)] font-light leading-[0.95] tracking-[-0.035em]`}
            style={{ color: "var(--ink)" }}
          >
            Stay for
            <br />
            the <span className="italic">last light</span>
          </h2>
          <p className="mt-6 text-[clamp(15px,1.3vw,18px)]" style={{ color: "var(--sub)" }}>
            Fourteen white rooms on a cliff above a quiet bay.
          </p>
          <a
            href="#"
            className="mt-7 rounded-full px-7 py-3 text-[14px] font-medium shadow-[0_12px_30px_-12px_rgba(20,10,40,.5)] transition-transform hover:scale-[1.04]"
            style={{ background: "var(--btn-bg)", color: "var(--btn-ink)" }}
          >
            Check dates
          </a>
        </div>

        <p
          ref={clockRef}
          className="absolute bottom-7 left-6 z-10 text-[11px] font-medium uppercase tracking-[0.22em] md:left-10"
          style={{ color: "var(--ink)" }}
        >
          Tonight, 20:02
        </p>
      </div>

      <style>{`
        .ss-twinkle { animation: ss-tw 3s ease-in-out infinite alternate; }
        @keyframes ss-tw { from { opacity: 1 } to { opacity: .3 } }
        .ss-glint { animation: ss-gl 2.5s ease-in-out infinite alternate; }
        @keyframes ss-gl { from { opacity: .15 } to { opacity: .75 } }
        .ss-bob { animation: ss-bob 4.5s ease-in-out infinite; transform-box: fill-box; }
        @keyframes ss-bob { 0%,100% { transform: translateY(0) rotate(0deg) } 50% { transform: translateY(5px) rotate(-1.2deg) } }
        .ss-shoot { animation-name: ss-shoot; animation-timing-function: cubic-bezier(.4,0,.7,1); animation-iteration-count: infinite; opacity: 0; }
        @keyframes ss-shoot {
          0% { transform: translate(var(--sx), var(--sy)) rotate(20deg); opacity: 0 }
          4% { opacity: 1 }
          14% { transform: translate(var(--ex), var(--ey)) rotate(20deg); opacity: 0 }
          100% { transform: translate(var(--ex), var(--ey)) rotate(20deg); opacity: 0 }
        }
        .ss-sparkle { animation: ss-sparkle 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes ss-sparkle { 0%,100% { transform: scale(.55) rotate(0deg); opacity: .5 } 50% { transform: scale(1.25) rotate(45deg); opacity: 1 } }
        .ss-beam { animation: ss-beam 7s linear infinite; }
        @keyframes ss-beam { from { transform: rotate(-25deg) } 50% { transform: rotate(25deg) } to { transform: rotate(-25deg) } }
        @media (prefers-reduced-motion: reduce) { .ss-twinkle, .ss-glint, .ss-bob, .ss-beam, .ss-shoot, .ss-sparkle { animation: none } }
      `}</style>
    </section>
  );
}
