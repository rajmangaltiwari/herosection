"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import NightArt from "./NightArt";
import { display, body } from "./fonts";

const MASK =
  "radial-gradient(circle var(--r) at var(--x) var(--y), #000 0%, rgba(0,0,0,.94) 28%, rgba(0,0,0,.55) 58%, rgba(0,0,0,.16) 82%, transparent 100%)";

const GOLD = "bg-[linear-gradient(100deg,#f7d08a_0%,#e9a04a_45%,#b8631f_100%)] bg-clip-text text-transparent";

/** The full hero layout. Rendered twice: a near-black copy, and a lit copy under the mask. */
// Drop a real photo here (night cabin / home in the woods). Falls back to the SVG drawing.
const PHOTO = "/flashlight/cabin.jpg";

function Scene({ lit, photo, onPhotoError }) {
  return (
    <div className={`absolute inset-0 ${lit ? "bg-[#100c09]" : "bg-[#050405]"}`}>
      {photo ? (
        <div className="absolute inset-y-0 right-0 h-full w-full md:w-[64%]">
          <Image
            src={PHOTO}
            alt={lit ? "The Blackpine cabin glowing in the woods at night" : ""}
            fill
            priority={lit}
            sizes="(min-width: 768px) 64vw, 100vw"
            className="object-cover object-[50%_42%]"
            onError={onPhotoError}
          />
        </div>
      ) : (
        <NightArt lit={lit} className="absolute inset-y-0 right-0 h-full w-full md:w-[64%]" />
      )}
      {/* lets the art fade into the text side */}
      <div
        className={`absolute inset-y-0 left-0 w-full md:w-[62%] ${
          lit
            ? "bg-[linear-gradient(90deg,#100c09_0%,#100c09_45%,rgba(16,12,9,.75)_70%,transparent_100%)]"
            : "bg-[linear-gradient(90deg,#050405_0%,#050405_45%,rgba(5,4,5,.75)_70%,transparent_100%)]"
        }`}
      />

      {/* nav */}
      <header className="relative z-10 mx-auto flex max-w-[1400px] items-center justify-between px-6 pt-7 md:px-12">
        <div className="flex items-center gap-2.5 text-[#efe6d8]">
          <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden>
            <path d="M9 0 L16 9 H12 L17 16 H1 L6 9 H2 Z M8 16 h2 v6 h-2 z" fill="currentColor" />
          </svg>
          <span className={`${display.className} text-[22px] tracking-wide`}>Blackpine</span>
        </div>
        <nav className="hidden items-center gap-9 text-[13px] text-[#cbbfae] md:flex">
          <a href="#walks" className="transition-colors hover:text-[#f7d08a]">Night walks</a>
          <a href="#cabin" className="transition-colors hover:text-[#f7d08a]">The cabin</a>
          <a href="#journal" className="transition-colors hover:text-[#f7d08a]">Journal</a>
        </nav>
        <a
          href="#book"
          className="rounded-full border border-[#f7d08a]/30 px-5 py-2 text-[13px] text-[#f1e3c8] transition-colors hover:border-[#f7d08a]/70"
        >
          Book
        </a>
      </header>

      {/* copy */}
      <div className="relative z-10 mx-auto flex h-[calc(100%-80px)] max-w-[1400px] flex-col justify-center px-6 pb-24 md:px-12">
        <p className="mb-7 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-[#bfae94]">
          <span className="h-px w-8 bg-[#bfae94]/60" />
          Lantern walks · since 2017
        </p>
        <h1 className={`${display.className} text-[clamp(54px,8.6vw,138px)] leading-[0.92] tracking-[-0.02em]`}>
          <span className="block bg-[linear-gradient(100deg,#f4ece0_0%,#bcae9c_60%,#7d7166_100%)] bg-clip-text text-transparent">
            The woods
          </span>
          <span className={`block italic ${GOLD} pr-4`}>keep a light on.</span>
        </h1>
        <p className="mt-8 max-w-[440px] text-[16px] leading-[1.7] text-[#bdb2a3]">
          Lantern walks through Blackpine Valley to a cabin that never sleeps. Thursday to Sunday, from
          9&nbsp;pm.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <a
            href="#book"
            className="group flex items-center gap-3 rounded-full bg-[linear-gradient(100deg,#f7d08a,#d88a35)] px-7 py-4 text-[14px] font-semibold text-[#1a0f06] shadow-[0_10px_40px_-10px_rgba(233,160,74,.7)] transition-transform hover:scale-[1.03]"
          >
            Book a night walk
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
          <a href="#trailer" className="group flex items-center gap-3 text-[14px] text-[#d8ccb9]">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#d8ccb9]/30 transition-colors group-hover:border-[#f7d08a]">
              <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden>
                <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
              </svg>
            </span>
            Watch the trailer
          </a>
        </div>
      </div>

      {/* footer stats */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1400px] flex-wrap gap-x-12 gap-y-3 px-6 pb-8 text-[12px] text-[#a99d8c] md:px-12">
        <span>
          <b className={`${display.className} mr-2 text-[22px] font-normal text-[#efe6d8]`}>4.9</b>from 2,300
          walkers
        </span>
        <span>
          <b className={`${display.className} mr-2 text-[22px] font-normal text-[#efe6d8]`}>12 km</b>of lantern
          trail
        </span>
        <span className="hidden sm:inline">
          <b className={`${display.className} mr-2 text-[22px] font-normal text-[#efe6d8]`}>1</b>cabin, always
          lit
        </span>
      </div>
    </div>
  );
}

export default function FlashlightHero() {
  const ref = useRef(null);
  const hintRef = useRef(null);
  const [photo, setPhoto] = useState(true);
  const noPhoto = () => setPhoto(false);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = el.clientWidth, h = el.clientHeight;
    let x = w * 0.3, y = h * 0.45, tx = x, ty = y;
    let rad = 0, boost = 1, tboost = 1;
    let lastMove = -Infinity;
    let visible = true, raf = 0;

    const baseR = () => Math.min(320, Math.max(150, w * 0.19));

    const onMove = (e) => {
      const b = el.getBoundingClientRect();
      tx = e.clientX - b.left;
      ty = e.clientY - b.top;
      lastMove = performance.now();
      if (hintRef.current) hintRef.current.style.opacity = "0";
    };
    const onDown = (e) => { onMove(e); tboost = 1.65; };
    const onUp = () => { tboost = 1; };
    const onLeave = () => { tboost = 1; lastMove = performance.now() - 2500; };
    const onResize = () => { w = el.clientWidth; h = el.clientHeight; };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;

      const idle = t - lastMove > 3500;
      if (idle) {
        // the lantern wanders on its own when nobody holds it
        tx = w * (0.34 + 0.24 * Math.sin(t * 0.00027));
        ty = h * (0.47 + 0.16 * Math.sin(t * 0.00041 + 1.3));
      }
      const ease = idle ? 0.025 : 0.14;
      x += (tx - x) * ease;
      y += (ty - y) * ease;

      const flicker = reduce ? 1 : 1 + 0.022 * Math.sin(t * 0.011) + 0.014 * Math.sin(t * 0.037 + 2);
      boost += (tboost - boost) * 0.08;
      rad += (baseR() * boost * flicker - rad) * 0.08;

      el.style.setProperty("--x", `${x.toFixed(1)}px`);
      el.style.setProperty("--y", `${y.toFixed(1)}px`);
      el.style.setProperty("--r", `${rad.toFixed(1)}px`);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={ref}
      className={`${body.className} relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-black select-none`}
      style={{ "--x": "30%", "--y": "45%", "--r": "0px" }}
    >
      {/* the dark: everything is there, you just can't see it */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden inert>
        <Scene photo={photo} onPhotoError={noPhoto} />
      </div>

      {/* the light */}
      <div className="absolute inset-0" style={{ WebkitMaskImage: MASK, maskImage: MASK }}>
        <Scene lit photo={photo} onPhotoError={noPhoto} />
      </div>

      {/* warm spill from the lantern */}
      <div
        className="pointer-events-none absolute inset-0 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle calc(var(--r) * 1.25) at var(--x) var(--y), rgba(255,170,85,.13), rgba(255,140,60,.04) 55%, transparent 75%)",
        }}
      />

      {/* film grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      <p
        ref={hintRef}
        className="pointer-events-none absolute bottom-9 right-6 hidden text-[10px] md:right-12 md:block uppercase tracking-[0.4em] text-[#e9c48a]/40 transition-opacity duration-700"
      >
        Move your light · hold to brighten
      </p>
    </section>
  );
}
