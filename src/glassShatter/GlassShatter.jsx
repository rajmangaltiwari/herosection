"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { serif, sans } from "./fonts";
import { build, draw, drawDamage, makeHit, snapshot } from "./shatter";

const NAV = ["Rings", "Necklaces", "Earrings", "Bespoke"];
const FILTERS = ["All", "Necklaces", "Rings", "Pearls", "Bracelets"];
const PIECES = [
  { src: "/glassShatter/bracelet.jpg", name: "Paisley Pavé Bracelet", note: "18k rose gold, 2.1 ct", price: "€1,480", tag: "New", cat: "Bracelets" },
  { src: "/glassShatter/pearl.jpg", name: "Rue Pearl Strand", note: "Akoya pearls, white gold clasp", price: "€620", cat: "Pearls" },
  { src: "/glassShatter/pendant.jpg", name: "Halo Cushion Pendant", note: "Lab-grown diamonds, 0.8 ct", price: "€1,290", cat: "Necklaces" },
  { src: "/glassShatter/ring.jpg", name: "Rosa Sapphire Ring", note: "Pink sapphire, rose gold halo", price: "€2,150", cat: "Rings" },
];

const HITS = 3; // the third hit breaks it
const HINTS = ["Hit the glass. It takes three.", "Harder.", "Once more."];

const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

export default function GlassShatter() {
  const secRef = useRef(null);
  const topRef = useRef(null);
  const cvRef = useRef(null);
  const S = useRef(null);
  const raf = useRef(0);
  const dmgRef = useRef(null);
  const dmgRaf = useRef(0);
  const hitsRef = useRef([]);
  const fadeT = useRef(0);
  const [broken, setBroken] = useState(false);
  const [hits, setHits] = useState(0);
  const [filter, setFilter] = useState("All");

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      cancelAnimationFrame(dmgRaf.current);
      clearTimeout(fadeT.current);
    },
    []
  );

  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  const finish = () => {
    const top = topRef.current;
    top.style.visibility = "";
    top.style.opacity = "";
    // the shards still show the old cracks: fade them off over the fresh page
    const cv = cvRef.current;
    cv.style.transition = "opacity .45s";
    cv.style.opacity = "0";
    fadeT.current = setTimeout(() => {
      cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
      cv.style.transition = "";
      cv.style.opacity = "";
    }, 460);
    S.current = null;
    setBroken(false);
  };

  const clearDamage = () => {
    cancelAnimationFrame(dmgRaf.current);
    hitsRef.current = [];
    const d = dmgRef.current;
    d.getContext("2d").clearRect(0, 0, d.width, d.height);
    setHits(0);
  };

  const hit = (cx, cy) => {
    if (S.current) return;
    const top = topRef.current;
    const n = hitsRef.current.length + 1;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (n >= HITS || reduced) return shatter(cx, cy);

    const R = top.getBoundingClientRect();
    const d = dmgRef.current;
    const k = dpr();
    if (n === 1) {
      d.width = Math.round(R.width * k);
      d.height = Math.round(R.height * k);
    }
    hitsRef.current.push(makeHit(cx - R.left, cy - R.top, R.width, R.height, n));
    setHits(n);

    // the whole pane jolts
    const a = 3 + n * 2.5;
    top.animate(
      [
        { transform: "none" },
        { transform: `translate(${a}px, ${-a * 0.6}px) scale(1.014)` },
        { transform: `translate(${-a * 0.7}px, ${a * 0.5}px) scale(1.01)` },
        { transform: `translate(${a * 0.3}px, 0) scale(1.004)` },
        { transform: "none" },
      ],
      { duration: 220, easing: "ease-out" }
    );

    cancelAnimationFrame(dmgRaf.current);
    const ctx = d.getContext("2d");
    const tick = (now) => {
      if (drawDamage(ctx, hitsRef.current, now, k, R.width, R.height))
        dmgRaf.current = requestAnimationFrame(tick);
    };
    dmgRaf.current = requestAnimationFrame(tick);
  };

  const shatter = (cx, cy) => {
    if (S.current) return;
    const top = topRef.current;
    top.getAnimations().forEach((an) => an.cancel());
    const R = top.getBoundingClientRect();
    clearTimeout(fadeT.current);
    const cv = cvRef.current;
    cv.style.transition = "";
    cv.style.opacity = "";
    setBroken(true);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      S.current = { reduced: true };
      top.style.transition = "opacity .5s";
      top.style.opacity = "0";
      setTimeout(() => (top.style.visibility = "hidden"), 500);
      clearDamage();
      return;
    }

    const k = dpr();
    const snap = snapshot(top, k);
    // bake the earlier cracks into the glass that is about to fall
    if (hitsRef.current.length) {
      drawDamage(dmgRef.current.getContext("2d"), hitsRef.current, performance.now() + 1e4, k, R.width, R.height);
      const sc = snap.getContext("2d");
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.drawImage(dmgRef.current, 0, 0, snap.width, snap.height);
    }
    clearDamage();
    cv.width = snap.width;
    cv.height = snap.height;
    const geo = build(cx - R.left, cy - R.top, R.width, R.height);
    S.current = { ...geo, snap, dpr: k, W: R.width, H: R.height, ctx: cv.getContext("2d") };

    draw(S.current, 0); // identical to the page, so the swap is invisible
    top.style.visibility = "hidden";

    const t0 = performance.now();
    S.current.t0 = t0;
    const tick = (now) => {
      const st = S.current;
      if (!st) return;
      const T = now - t0;
      draw(st, Math.min(T, st.Tend));
      if (T < st.Tend) raf.current = requestAnimationFrame(tick);
      else st.done = true;
    };
    raf.current = requestAnimationFrame(tick);
  };

  const rewind = () => {
    const st = S.current;
    if (!st || st.rewinding) return;
    cancelAnimationFrame(raf.current);
    const top = topRef.current;
    if (st.reduced) {
      top.style.visibility = "";
      requestAnimationFrame(() => (top.style.opacity = "1"));
      S.current = null;
      setBroken(false);
      return;
    }
    const R = secRef.current.getBoundingClientRect();
    if (Math.abs(R.width - st.W) > 1 || Math.abs(R.height - st.H) > 1) return finish();

    st.rewinding = true;
    const T0 = st.done ? st.Tend : Math.min(st.Tend, performance.now() - st.t0);
    const t0 = performance.now();
    const D = 1500;
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / D);
      draw(st, T0 * (1 - ease(u)));
      if (u < 1) raf.current = requestAnimationFrame(tick);
      else finish();
    };
    raf.current = requestAnimationFrame(tick);
  };

  const onDown = (e) => {
    if (e.button !== 0) return;
    hit(e.clientX, e.clientY);
  };
  const onKey = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const r = topRef.current.getBoundingClientRect();
    const n = hitsRef.current.length;
    hit(r.left + r.width * (0.3 + n * 0.12), r.top + r.height * (0.55 - n * 0.08));
  };
  const onMove = (e) => {
    const r = topRef.current.getBoundingClientRect();
    topRef.current.style.setProperty("--gx", `${e.clientX - r.left}px`);
    topRef.current.style.setProperty("--gy", `${e.clientY - r.top}px`);
  };

  const shown = PIECES.filter((p) => filter === "All" || p.cat === filter);

  return (
    <section
      ref={secRef}
      className={`relative h-[100svh] min-h-[640px] w-full overflow-hidden ${sans.className}`}
      style={{ fontFamily: sans.style.fontFamily }}
    >
      {/* ---------- page waiting underneath ---------- */}
      <div className="absolute inset-0 flex flex-col bg-[#f6f3ec] text-[#141414]">
        <Nav dark />
        <div className="flex flex-1 flex-col px-[5vw] pb-8">
          <div className="mt-[3vh] flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] tracking-[0.28em] text-[#a8874f]">COLLECTION / 18 PIECES</p>
              <h2
                className="mt-2 text-[clamp(44px,6vw,84px)] leading-none"
                style={{ fontFamily: serif.style.fontFamily }}
              >
                Everyday <em className="text-[#a8874f]">gold.</em>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-2 text-[12px] transition-colors ${
                    filter === f
                      ? "border-[#141414] bg-[#141414] text-white"
                      : "border-[#e2ddd1] bg-white/60 hover:border-[#141414]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-[3.5vh] grid min-h-0 flex-1 grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4">
            {shown.map((p) => (
              <article key={p.name} className="group flex min-h-0 flex-col">
                <div className="relative min-h-0 flex-1 overflow-hidden bg-[#ebe6da]">
                  <Image
                    src={p.src}
                    alt={p.name}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                  {p.tag && (
                    <span className="absolute left-3 top-3 bg-white/85 px-2 py-1 text-[9.5px] tracking-[0.2em]">
                      {p.tag.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="text-[19px] leading-tight" style={{ fontFamily: serif.style.fontFamily }}>
                    {p.name}
                  </h3>
                  <span className="text-[13px]">{p.price}</span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-[#8a857a]">{p.note}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- the glass page ---------- */}
      <div
        ref={topRef}
        role="button"
        tabIndex={0}
        aria-label="Break the glass to reveal the collection"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onKeyDown={onKey}
        className="absolute inset-0 select-none overflow-hidden bg-[#050506] outline-none"
      >
        <div className="absolute inset-y-0 right-0 w-full md:w-[68%]">
          <Image
            src="/glassShatter/hero.jpg"
            alt="Diamond rivière bracelet on black"
            fill
            priority
            sizes="(min-width: 768px) 68vw, 100vw"
            className="object-cover object-[50%_50%]"
            draggable={false}
          />
        </div>
        <div className="absolute inset-0 bg-[rgba(5,5,6,0.55)] md:hidden" />
        <div
          data-grad="r"
          data-grad-c="5,5,6"
          className="absolute inset-y-0 left-[32%] hidden w-[22%] bg-[linear-gradient(to_right,rgb(5,5,6),rgba(5,5,6,0))] md:block"
        />
        <div
          data-grad="t"
          data-grad-c="5,5,6"
          className="absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(to_top,rgb(5,5,6),rgba(5,5,6,0))]"
        />

        <Nav />

        <div className="absolute left-[5vw] top-1/2 max-w-[600px] -translate-y-1/2 pr-6">
          <p className="text-[11px] tracking-[0.3em] text-[#c9a66b]">THE MIDNIGHT EDIT</p>
          <h1
            className="mt-5 text-[clamp(58px,8.4vw,124px)] font-normal leading-[0.94] text-white"
            style={{ fontFamily: serif.style.fontFamily }}
          >
            Cut to
            <br />
            <em className="text-[#c9a66b]">outlast us.</em>
          </h1>
          <p className="mt-7 max-w-[350px] text-[15px] leading-[1.6] text-[rgba(255,255,255,0.72)]">
            Old-mine diamonds, set by hand in recycled platinum at our Antwerp atelier.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <span className="bg-[#f6f3ec] px-6 py-4 text-[13px] font-medium text-[#0b0b0c]">
              Shop the collection <span className="ml-3">→</span>
            </span>
            <span className="border-b border-[rgba(255,255,255,0.5)] pb-1 text-[13px] text-white">
              Book a private viewing
            </span>
          </div>
          <p className="mt-6 text-[11px] tracking-[0.08em] text-[rgba(255,255,255,0.38)]">
            {HINTS[hits]}
          </p>
        </div>

        <div className="absolute inset-x-[5vw] bottom-7 flex items-end justify-between gap-6">
          <div className="hidden gap-8 text-[11.5px] text-[rgba(255,255,255,0.5)] md:flex">
            <span>Free insured delivery</span>
            <span>Lifetime cleaning</span>
            <span>Made in Antwerp</span>
          </div>
          <div className="flex items-baseline gap-5 text-white">
            <span className="text-[21px]" style={{ fontFamily: serif.style.fontFamily }}>
              No. 07 Lumen Rivière
            </span>
            <span className="text-[13px]">€8,400</span>
          </div>
        </div>

        {/* cracks from hits that didn't break it yet */}
        <canvas
          ref={dmgRef}
          data-snap-skip
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* glass glare that follows the cursor (not part of the shards) */}
        <div
          data-snap-skip
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(520px circle at var(--gx,60%) var(--gy,40%), rgba(255,255,255,0.06), transparent 45%), linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.035) 44%, transparent 50%)",
          }}
        />
      </div>

      {/* ---------- shards ---------- */}
      <canvas ref={cvRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

      <button
        onClick={rewind}
        className={`absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#141414] px-5 py-3 text-[12.5px] text-white shadow-lg transition-all duration-500 hover:bg-black ${
          broken ? "translate-y-0 opacity-100 delay-1000" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        ↺ Put the glass back
      </button>
    </section>
  );
}

function Nav({ dark }) {
  return (
    <nav className="relative flex items-center justify-between px-[5vw] pt-8">
      <span
        className={`text-[23px] tracking-[0.42em] ${dark ? "text-[#141414]" : "text-white"}`}
        style={{ fontFamily: serif.style.fontFamily }}
      >
        ORIEL
      </span>
      <div
        className={`flex items-center gap-8 text-[12.5px] ${
          dark ? "text-[#141414]" : "text-[rgba(255,255,255,0.82)]"
        }`}
      >
        {NAV.map((n) => (
          <span key={n} className="hidden md:inline">
            {n}
          </span>
        ))}
        <span className={dark ? "" : "text-white"}>Bag (0)</span>
      </div>
    </nav>
  );
}
