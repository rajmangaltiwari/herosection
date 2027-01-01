"use client";

import { useEffect, useRef } from "react";
import { display, ui } from "./fonts";
import { PHOTOS } from "./photos";

const POOL = 16; // cards that can be on screen at once

export default function PhotoTrail() {
  const sectionRef = useRef(null);
  const layerRef = useRef(null);
  const captionRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const layer = layerRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // warm the cache so a card never pops in blank
    PHOTOS.forEach((p) => {
      const img = new Image();
      img.src = p.src;
      img.decode?.().catch(() => {});
    });

    const cards = Array.from(layer.children);
    let slot = 0, photo = 0, z = 1;
    let last = null; // last drop position
    let prev = null; // last pointer position, for velocity
    let demo = !reduce, demoRaf = 0;

    const size = () => {
      const w = Math.max(150, Math.min(260, section.clientWidth * 0.15));
      return { w, h: w * 1.27 };
    };

    function dropAt(x, y, vx, vy) {
      const card = cards[slot];
      slot = (slot + 1) % cards.length;
      const p = PHOTOS[photo];
      photo = (photo + 1) % PHOTOS.length;
      const { w, h } = size();

      card.getAnimations().forEach((a) => a.cancel());
      card.style.width = `${w}px`;
      card.style.height = `${h}px`;
      card.style.backgroundImage = `url(${p.src})`;
      card.style.zIndex = String(++z);

      // drift a little in the direction of travel, settle, then sink and fade
      const x0 = x - w / 2, y0 = y - h / 2;
      const x1 = x0 + Math.max(-60, Math.min(60, vx * 3));
      const y1 = y0 + Math.max(-60, Math.min(60, vy * 3));
      const rot = Math.max(-6, Math.min(6, vx * 0.12));
      if (reduce) {
        card.animate(
          [{ transform: `translate(${x1}px,${y1}px)`, opacity: 1 }, { transform: `translate(${x1}px,${y1}px)`, opacity: 0 }],
          { duration: 1400, easing: "ease-in", fill: "forwards" },
        );
      } else {
        card.animate(
          [
            { transform: `translate(${x0}px,${y0}px) scale(.55) rotate(${rot * 2}deg)`, opacity: 0, filter: "brightness(1.15)" },
            { transform: `translate(${x1}px,${y1}px) scale(1) rotate(${rot}deg)`, opacity: 1, filter: "brightness(1)", offset: 0.16 },
            { transform: `translate(${x1}px,${y1}px) scale(1) rotate(${rot}deg)`, opacity: 1, offset: 0.5 },
            { transform: `translate(${x1}px,${y1 + 70}px) scale(.82) rotate(${rot * 0.4}deg)`, opacity: 0 },
          ],
          { duration: 1900, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" },
        );
      }

      if (captionRef.current) {
        captionRef.current.textContent = `No. ${String(PHOTOS.indexOf(p) + 1).padStart(2, "0")} — ${p.caption}`;
      }
    }

    function track(x, y, user) {
      if (user && demo) stopDemo();
      const step = Math.max(70, section.clientWidth * 0.055);
      if (!last) {
        last = { x, y };
        prev = { x, y };
        dropAt(x, y, 0, 0);
        return;
      }
      const vx = x - prev.x, vy = y - prev.y;
      prev = { x, y };
      if (Math.hypot(x - last.x, y - last.y) >= step) {
        last = { x, y };
        dropAt(x, y, vx, vy);
      }
    }

    const local = (e) => {
      const r = section.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e) => {
      const p = local(e);
      track(p.x, p.y, true);
      if (hintRef.current) hintRef.current.style.opacity = "0";
      if (captionRef.current) captionRef.current.style.opacity = "1";
    };
    const onLeave = () => { last = null; prev = null; };

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);

    // until someone moves, trace a lazy loop once to show what happens
    function stopDemo() {
      demo = false;
      cancelAnimationFrame(demoRaf);
      last = null;
      prev = null;
    }
    let demoStart = 0;
    const runDemo = (now) => {
      if (!demo) return;
      if (!demoStart) demoStart = now;
      const t = (now - demoStart) / 1000;
      const W = section.clientWidth, H = section.clientHeight;
      const a = t * 1.3;
      track(W * (0.5 + 0.3 * Math.sin(a)), H * (0.5 + 0.16 * Math.sin(a * 2)), false);
      if (t < 4.8) demoRaf = requestAnimationFrame(runDemo);
      else stopDemo();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && demo && !demoStart) {
          demoRaf = requestAnimationFrame(runDemo);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(section);

    return () => {
      cancelAnimationFrame(demoRaf);
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${ui.className} relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-white text-[#111]`}
      style={{ touchAction: "pan-y" }}
    >
      {/* top bar */}
      <header className="relative z-[1] flex items-center justify-between px-6 pt-7 text-[13px] md:px-10">
        <p className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Booking autumn 2027
        </p>
        <nav className="flex gap-7">
          {["Work", "Journal", "Contact"].map((l) => (
            <a key={l} href="#" className="transition-opacity hover:opacity-60">
              {l}
            </a>
          ))}
        </nav>
      </header>

      {/* name */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <h2
          className={`${display.className} text-[clamp(84px,15.5vw,270px)] font-normal leading-[0.88] tracking-[-0.045em]`}
        >
          Iona <span className="italic tracking-[-0.03em]">Reyes</span>
        </h2>
        <p className="mt-6 text-[clamp(14px,1.25vw,18px)] text-[#6b6b6b]">Travel and landscape photographer</p>
      </div>

      {/* the trail */}
      <div ref={layerRef} className="pointer-events-none absolute inset-0" aria-hidden>
        {Array.from({ length: POOL }, (_, i) => (
          <div
            key={i}
            className="absolute left-0 top-0 bg-cover bg-center opacity-0 shadow-[0_24px_50px_-24px_rgba(0,0,0,.45)] will-change-transform"
          />
        ))}
      </div>

      {/* footer */}
      <footer className="absolute inset-x-0 bottom-0 z-[1] grid grid-cols-3 items-end px-6 pb-7 text-[12.5px] md:px-10">
        <a href="#" className="justify-self-start transition-opacity hover:opacity-60">
          Selected stories ({PHOTOS.length})
        </a>
        <div className="relative justify-self-center text-center text-[#8a8a8a]">
          <span ref={hintRef} className="transition-opacity duration-500">
            Move your cursor
          </span>
          <span
            ref={captionRef}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[#111] opacity-0 transition-opacity duration-500"
          />
        </div>
        <p className="justify-self-end">Porto, 2015 to now</p>
      </footer>
    </section>
  );
}
