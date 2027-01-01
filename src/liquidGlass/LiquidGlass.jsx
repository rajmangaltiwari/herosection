"use client";

import { useEffect, useRef, useState } from "react";
import Glass from "./Glass";
import { tight } from "./fonts";

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const TRENDING = [
  { label: "SUNDOWN", title: "Sundown Radio", artist: "Lia Moreno", art: "sundown" },
  { label: "AFTERGLOW", title: "Afterglow (Live)", artist: "The Velvet Hours", img: "/liquidGlass/afterglow.jpg" },
  { label: "ORBIT", title: "Orbit", artist: "Kenji Hale", art: "orbit" },
  { label: "SALT", title: "Salt and Silver", artist: "Marisol Bay", img: "/liquidGlass/salt.jpg" },
];
const MORE = [
  { label: "UNDERTOW", title: "Undertow", artist: "Sato and Rey", img: "/liquidGlass/undertow.jpg" },
  { label: "VOLUME TWO", title: "Volume Two", artist: "Pia Marlow", art: "vol" },
  { label: "PAPER LIGHT", title: "Paper Light", artist: "Odile Hart", img: "/liquidGlass/paper.jpg" },
  { label: "GREEN ROOM", title: "Green Room", artist: "Nightjar", img: "/liquidGlass/neon.jpg" },
];
const NEW = [
  { label: "TIDE", title: "Low Tide", artist: "Wren Ellis", img: "/liquidGlass/tide.jpg" },
  { label: "8-BIT", title: "8-Bit Hearts", artist: "Pixel Club", img: "/liquidGlass/arcade.jpg" },
  { label: "CROWD", title: "Everyone Sing", artist: "Harbour Lights", img: "/liquidGlass/crowd.jpg" },
  { label: "DUSK", title: "Dusk Drive", artist: "Lia Moreno", art: "sundown" },
  { label: "HALO", title: "Halo Effect", artist: "Kenji Hale", art: "orbit" },
];

function Art({ kind }) {
  if (kind === "sundown") {
    return (
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#4b237a_0%,#b23b6c_55%,#f08a4b_100%)]">
        <div className="absolute left-1/2 top-[22%] aspect-square w-[62%] -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,#ffe596,#f6b24a)]" />
        {/* horizon stripes cutting through the lower half of the sun */}
        <div className="absolute inset-x-0 top-[55%] bottom-0 bg-[repeating-linear-gradient(180deg,transparent_0px,transparent_9px,#c2496a_9px,#c2496a_13px)] [mask-image:linear-gradient(180deg,#000_0%,#000_60%,transparent_100%)]" />
      </div>
    );
  }
  if (kind === "orbit") {
    return (
      <div className="absolute inset-0 bg-[repeating-radial-gradient(circle_at_50%_50%,#ff73b9_0px,#ff73b9_16px,#2b39e6_16px,#2b39e6_32px)]">
        <div className="absolute left-1/2 top-1/2 h-[12%] w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffd84d]" />
      </div>
    );
  }
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(160deg,#ff8a2b,#ff4d6d)]">
      <p className="absolute -left-[6%] top-[4%] text-[9.5rem] font-black leading-[0.8] tracking-[-0.06em] text-[#fff1e0] lg:text-[11rem]">VOL</p>
      <p className="absolute -left-[4%] top-[48%] text-[9.5rem] font-black leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:2px_rgba(255,241,224,.55)] lg:text-[11rem]">
        TWO
      </p>
    </div>
  );
}

function Cover({ c, small }) {
  return (
    <a href="#" className="group block">
      <div className="relative aspect-square overflow-hidden rounded-2xl shadow-[0_20px_40px_-20px_rgba(0,0,0,.6)]">
        {c.img ? (
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url(${c.img})` }} />
        ) : (
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <Art kind={c.art} />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <span className={`absolute bottom-4 left-4 font-extrabold tracking-[0.18em] text-white ${small ? "text-[11px]" : "text-[13px]"}`}>{c.label}</span>
      </div>
      <p className={`mt-3 font-semibold ${small ? "text-[14px]" : "text-[16px]"}`}>{c.title}</p>
      <p className="text-[12.5px] text-white/55">{c.artist}</p>
    </a>
  );
}

function Heading({ children }) {
  return (
    <div className="mb-5 flex items-end justify-between">
      <h3 className="text-[clamp(24px,2.4vw,34px)] font-extrabold tracking-[-0.03em]">{children}</h3>
      <a href="#" className="text-[13px] text-white/70 transition-colors hover:text-white">
        See all
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LiquidGlass() {
  const sectionRef = useRef(null);
  const navRef = useRef(null);
  const playRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  // the glass wobbles like liquid when you scroll quickly
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let lastY = window.scrollY, s = 0, v = 0, raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(sectionRef.current);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!visible) return;
      const target = Math.max(-0.12, Math.min(0.12, dy * 0.0035));
      v += (target - s) * 0.18;
      v *= 0.72;
      s += v;
      const a = Math.abs(s);
      const tf = `translateX(-50%) scale(${(1 - a * 0.45).toFixed(4)}, ${(1 + a).toFixed(4)})`;
      navRef.current.style.transform = tf;
      playRef.current.style.transform = tf;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={`${tight.className} relative w-full overflow-clip bg-[#0c0a1d] text-white`}>
      {/* colour under the glass */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-[10%] top-0 h-[900px] w-[70%] rounded-full bg-[#7b2ff7]/35 blur-[140px]" />
        <div className="absolute right-[-10%] top-[10%] h-[700px] w-[55%] rounded-full bg-[#ff4f9a]/25 blur-[140px]" />
        <div className="absolute left-[20%] top-[38%] h-[800px] w-[60%] rounded-full bg-[#2f6bff]/25 blur-[160px]" />
        <div className="absolute right-0 top-[70%] h-[800px] w-[55%] rounded-full bg-[#ff7a2f]/18 blur-[160px]" />
      </div>

      {/* the floating glass: nav on top, play button at the bottom */}
      <div className="pointer-events-none sticky top-0 z-30 -mb-[100svh] h-[100svh]">
        <div ref={navRef} className="absolute left-1/2 top-5 w-[min(92vw,640px)] -translate-x-1/2 will-change-transform">
          <Glass className="pointer-events-auto h-[66px] w-full" bezel={26} strength={60}>
            <div className="flex w-full items-center justify-between px-5">
              <a href="#" className="flex items-center gap-2 text-[20px] font-extrabold tracking-[-0.03em]">
                <span className="flex h-4 items-end gap-[2px]" aria-hidden>
                  {[0.5, 1, 0.7, 0.9, 0.4].map((h, i) => (
                    <i
                      key={i}
                      className="block w-[3px] rounded-full bg-white"
                      style={{ height: `${h * 100}%`, animation: playing ? `lg-eq ${0.6 + i * 0.13}s ease-in-out ${-i * 0.2}s infinite alternate` : "none" }}
                    />
                  ))}
                </span>
                hum
              </a>
              <nav className="hidden items-center gap-8 text-[14px] font-medium text-white/90 sm:flex">
                {["Discover", "Radio", "Library"].map((l) => (
                  <a key={l} href="#" className="transition-opacity hover:opacity-70">
                    {l}
                  </a>
                ))}
              </nav>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[linear-gradient(135deg,#ff9a5a,#ff4f7a)] text-[15px] font-bold shadow-[0_4px_14px_rgba(255,80,110,.5)]">
                A
              </span>
            </div>
          </Glass>
        </div>

        <div ref={playRef} className="absolute bottom-7 left-1/2 -translate-x-1/2 will-change-transform">
          <Glass
            as="button"
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
            className="pointer-events-auto h-[66px] cursor-pointer px-10 transition-[filter] active:brightness-125"
            bezel={24}
            strength={64}
          >
            <span className="flex items-center gap-3 text-[18px] font-semibold">
              {playing ? (
                <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden>
                  <rect x="1" y="1" width="5" height="16" rx="1.5" fill="currentColor" />
                  <rect x="10" y="1" width="5" height="16" rx="1.5" fill="currentColor" />
                </svg>
              ) : (
                <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden>
                  <path d="M2 1.5 L15 9 L2 16.5 Z" fill="currentColor" />
                </svg>
              )}
              {playing ? "Pause" : "Play"}
            </span>
          </Glass>
        </div>
      </div>

      {/* the page that scrolls underneath */}
      <div className="relative mx-auto max-w-[1320px] px-6 pb-44 pt-[130px] md:px-10">
        <h2 className="text-[clamp(64px,12.5vw,210px)] font-black leading-[0.86] tracking-[-0.065em]">
          <span className="block">All music,</span>
          <span className="block bg-[linear-gradient(90deg,#ffb347,#ff7a59_45%,#ff4fa2)] bg-clip-text pb-[0.06em] text-transparent">in colour.</span>
        </h2>
        <p className="mt-8 max-w-[560px] text-[clamp(16px,1.4vw,20px)] text-white/80">Every song, every mood, mixed live for you. No ads, ever.</p>

        <div className="mt-24">
          <Heading>Trending this week</Heading>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-6">
            {TRENDING.map((c) => (
              <Cover key={c.title} c={c} />
            ))}
          </div>
        </div>

        <div className="mt-20">
          <Heading>Made for you</Heading>
          <a
            href="#"
            className="relative block overflow-hidden rounded-3xl bg-[linear-gradient(100deg,#f0609a_0%,#f6904a_55%,#f7cf5a_100%)] px-8 py-10 md:px-12 md:py-14"
          >
            <p className="text-[13px] font-extrabold tracking-[0.25em] text-white/90">DAILY MIX 01</p>
            <p className="mt-3 max-w-[70%] text-[clamp(44px,7.4vw,118px)] font-black leading-[0.9] tracking-[-0.055em]">Night Bus Home</p>
            <p className="mt-4 text-[15px] text-white/90">48 songs picked from what you played this week</p>
            <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
              <div className="relative h-[190px] w-[300px]">
                <div className="absolute left-0 top-3 h-[160px] w-[160px] -rotate-6 rounded-2xl bg-cover bg-center shadow-2xl" style={{ backgroundImage: "url(/liquidGlass/smoke.jpg)" }} />
                <div className="absolute right-0 top-0 h-[180px] w-[200px] rotate-3 rounded-2xl bg-cover bg-center shadow-2xl" style={{ backgroundImage: "url(/liquidGlass/stage.jpg)" }} />
              </div>
            </div>
          </a>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-6">
          {MORE.map((c) => (
            <Cover key={c.title} c={c} />
          ))}
        </div>

        <p className="mt-24 bg-[linear-gradient(90deg,#4fd1ff,#5b6cff_35%,#b45bff_65%,#ff6fb5)] bg-clip-text text-center text-[clamp(64px,13vw,220px)] font-black leading-[0.9] tracking-[-0.06em] text-transparent">
          PLAY IT LOUD
        </p>

        <div className="mt-20">
          <Heading>New releases</Heading>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {NEW.map((c) => (
              <Cover key={c.title} c={c} small />
            ))}
          </div>
        </div>
      </div>

      <style>{`@keyframes lg-eq { from { transform: scaleY(.35) } to { transform: scaleY(1) } } [style*="lg-eq"] { transform-origin: bottom; }`}</style>
    </section>
  );
}
