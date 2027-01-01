"use client";

import { useEffect, useRef, useState } from "react";
import { RECIPES } from "./recipes";
import { title, book, label } from "./fonts";

const N = RECIPES.length;
const FIRST_PAGE = 12; // spread 0 is pages 12–13
const A = 0.56; // the leaf bends at 56% of its width, so pages curl as they turn
const RUST = "#b4532a";
const INK = "#2b1d14";

/* ------------------------------------------------------------------ */
/*  Page contents (sized in cqw, so they scale with the book)          */
/* ------------------------------------------------------------------ */

function LeftPage({ r, page }) {
  return (
    <div className="flex h-full flex-col px-[9cqw] pb-[6cqw] pt-[8cqw]" style={{ color: INK }}>
      <div className="flex items-baseline justify-between">
        <span className={`${label.className} text-[1.9cqw] font-medium uppercase tracking-[0.3em] opacity-70`}>
          Nº {r.no}&nbsp;&nbsp;&nbsp;{r.course}
        </span>
        <span className={`${book.className} text-[2.3cqw] italic`} style={{ color: RUST }}>
          {r.serves}
        </span>
      </div>
      <h3 className={`${title.className} mt-[4cqw] text-[10cqw] leading-[0.95] tracking-[-0.01em]`}>{r.title}</h3>
      <p className={`${title.className} text-[7.4cqw] italic leading-[1]`} style={{ color: RUST }}>
        {r.sub}
      </p>
      <p className={`${book.className} mt-[2.6cqw] text-[2.75cqw] italic opacity-80`}>{r.intro}</p>

      <p className={`${label.className} mt-[5cqw] text-[1.8cqw] font-semibold uppercase tracking-[0.25em] opacity-60`}>You will need</p>
      <ul className={`${book.className} mt-[1.4cqw] text-[2.9cqw]`}>
        {r.ingredients.map(([name, qty]) => (
          <li key={name} className="flex justify-between border-b border-[#2b1d14]/10 py-[0.75cqw]">
            <span>{name}</span>
            <span className="italic" style={{ color: RUST }}>
              {qty}
            </span>
          </li>
        ))}
      </ul>

      <p className={`${label.className} mt-[4cqw] text-[1.8cqw] font-semibold uppercase tracking-[0.25em] opacity-60`}>Method</p>
      <ol className={`${book.className} mt-[1.4cqw] space-y-[1.4cqw] text-[2.5cqw] leading-[1.45]`}>
        {r.method.map((m, i) => (
          <li key={i} className="flex gap-[2.4cqw]">
            <span className="italic" style={{ color: RUST }}>
              {i + 1}
            </span>
            <span>{m}</span>
          </li>
        ))}
      </ol>
      <span className={`${book.className} mt-auto text-[2.2cqw] italic opacity-60`}>{page}</span>
    </div>
  );
}

function RightPage({ r, page }) {
  return (
    <div className="flex h-full flex-col px-[7cqw] pb-[6cqw] pt-[6cqw]" style={{ color: INK }}>
      <div className="relative flex-[0_0_70%] border border-[#2b1d14]/10 p-[1.2cqw]">
        <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${r.photo})` }} />
      </div>
      <p className={`${label.className} mt-[4cqw] text-[1.8cqw] font-semibold uppercase tracking-[0.3em] opacity-60`}>{r.plate}</p>
      <p className={`${book.className} mt-[1.2cqw] text-[3.3cqw] font-medium italic`}>{r.note}</p>
      <span className={`${book.className} mt-auto self-end text-[2.2cqw] italic opacity-60`}>{page}</span>
    </div>
  );
}

/** A full-size page clipped to one strip of a leaf. `shift` is how far into the page the strip starts (0..1). */
function Strip({ children, widthFrac, shift, gutter }) {
  return (
    <div
      className="absolute inset-y-0 left-0 bg-[#fbf4e8]"
      style={{ width: `${100 / widthFrac}%`, transform: `translateX(${-shift * 100}%)`, containerType: "inline-size" }}
    >
      {children}
      {/* gutter shading near the spine */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            gutter === "left"
              ? "linear-gradient(90deg, rgba(60,35,15,.16), rgba(60,35,15,0) 9%)"
              : "linear-gradient(270deg, rgba(60,35,15,.16), rgba(60,35,15,0) 9%)",
        }}
      />
    </div>
  );
}

const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden]";

/** One turning leaf: front = right page of spread k, back = left page of spread k+1. */
function Leaf({ k }) {
  const front = RECIPES[k], back = RECIPES[k + 1];
  const fp = FIRST_PAGE + k * 2 + 1, bp = FIRST_PAGE + (k + 1) * 2;
  return (
    <div
      data-leaf={k}
      className="absolute left-1/2 top-0 h-full [transform-style:preserve-3d]"
      style={{ width: `${A * 50}%`, transformOrigin: "0% 50%", zIndex: 100 - k }}
    >
      {/* inner strip (spine side) */}
      <div className={face}>
        <Strip widthFrac={A} shift={0} gutter="left">
          <RightPage r={front} page={fp} />
        </Strip>
        <div className="leaf-shade pointer-events-none absolute inset-0 opacity-0 bg-[linear-gradient(90deg,rgba(40,20,5,.35),rgba(40,20,5,0)_70%)]" />
      </div>
      <div className={face} style={{ transform: "rotateY(180deg)" }}>
        <Strip widthFrac={A} shift={1 - A} gutter="right">
          <LeftPage r={back} page={bp} />
        </Strip>
        <div className="leaf-shade pointer-events-none absolute inset-0 opacity-0 bg-[linear-gradient(270deg,rgba(40,20,5,.3),rgba(40,20,5,0)_70%)]" />
      </div>

      {/* outer strip: hinged at the bend, lags behind so the page curls */}
      <div
        data-bend
        className="absolute top-0 h-full [transform-style:preserve-3d]"
        style={{ left: "100%", width: `${((1 - A) / A) * 100}%`, transformOrigin: "0% 50%" }}
      >
        <div className={face}>
          <Strip widthFrac={1 - A} shift={A} gutter="left">
            <RightPage r={front} page={fp} />
          </Strip>
          <div className="leaf-shade pointer-events-none absolute inset-0 opacity-0 bg-[linear-gradient(90deg,rgba(40,20,5,.12),rgba(255,250,240,.15))]" />
        </div>
        <div className={face} style={{ transform: "rotateY(180deg)" }}>
          <Strip widthFrac={1 - A} shift={0} gutter="right">
            <LeftPage r={back} page={bp} />
          </Strip>
          <div className="leaf-shade pointer-events-none absolute inset-0 opacity-0 bg-[linear-gradient(270deg,rgba(40,20,5,.1),rgba(255,250,240,.12))]" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function BookFlip() {
  const sectionRef = useRef(null);
  const bookRef = useRef(null);
  const [spread, setSpread] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const bookEl = bookRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaves = Array.from(bookEl.querySelectorAll("[data-leaf]")).map((el) => ({
      el,
      k: Number(el.dataset.leaf),
      bend: el.querySelector("[data-bend]"),
      shades: el.querySelectorAll(".leaf-shade"),
    }));

    let P = 0, raf = 0, visible = true, current = 0, lastApplied = -1;

    const target = () => {
      const r = section.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const f = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      return f * (N - 1);
    };

    const apply = () => {
      for (const l of leaves) {
        // each turn happens in the middle of its scroll slot, pages rest flat in between
        const t = smooth(0.14, 0.86, P - l.k);
        const s = Math.sin(t * Math.PI);
        l.el.style.transform = `rotateY(${(-180 * t).toFixed(2)}deg) translateZ(${(s * 2).toFixed(2)}px)`;
        l.bend.style.transform = `rotateY(${(s * 32 * (t < 0.5 ? 1 : 0.7)).toFixed(2)}deg)`;
        l.el.style.zIndex = String(t < 0.5 ? 100 - l.k : 200 + l.k);
        const o = (s * 0.9).toFixed(3);
        l.shades.forEach((sh) => (sh.style.opacity = o));
      }
      const now = Math.min(N - 1, Math.max(0, Math.round(P)));
      if (now !== current) {
        current = now;
        setSpread(now);
      }
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = target();
      P = reduce ? t : P + (t - P) * 0.1;
      if (Math.abs(P - lastApplied) < 0.0005) return;
      lastApplied = P;
      apply();
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);
    apply();
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const goTo = (i) => {
    const s = sectionRef.current;
    const top = s.getBoundingClientRect().top + window.scrollY;
    const span = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (i / (N - 1)) * span, behavior: "smooth" });
  };

  const r = RECIPES[spread];
  const pages = `${FIRST_PAGE + spread * 2} · ${FIRST_PAGE + spread * 2 + 1}`;

  return (
    <section ref={sectionRef} className={`${label.className} relative w-full bg-[#f3e8d6]`} style={{ height: `${N * 85 + 15}vh`, color: INK }}>
      <div className="sticky top-0 flex h-[100svh] min-h-[640px] w-full flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_50%_45%,#f8efe2_0%,#efe1cb_100%)]">
        {/* nav */}
        <header className="flex shrink-0 items-center justify-between px-6 pt-6 md:px-10">
          <div className="flex items-baseline gap-4">
            <a href="#" className={`${title.className} text-[26px] italic`}>
              Domenica<span style={{ color: RUST }}>.</span>
            </a>
            <span className="hidden text-[10.5px] uppercase tracking-[0.28em] opacity-60 md:inline">Recipes from a Sunday table</span>
          </div>
          <nav className="flex items-center gap-7 text-[13.5px]">
            {["Recipes", "Stories", "Pantry", "The family"].map((l) => (
              <a key={l} href="#" className="hidden transition-opacity hover:opacity-60 lg:inline">
                {l}
              </a>
            ))}
            <a href="#" className="rounded-full px-5 py-2.5 text-[13.5px] font-semibold text-[#fbf4e8] transition-transform hover:scale-[1.04]" style={{ background: RUST }}>
              Order the book
            </a>
          </nav>
        </header>

        {/* book + side columns */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
          <aside className="absolute left-6 top-1/2 hidden w-[150px] -translate-y-1/2 xl:block md:left-10">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] opacity-55">In this book</p>
            <ol className="border-t border-[#2b1d14]/12">
              {RECIPES.map((x, i) => (
                <li key={x.no} className="border-b border-[#2b1d14]/12">
                  <button
                    onClick={() => goTo(i)}
                    className={`${book.className} flex w-full gap-3 py-2 text-left text-[14px] leading-tight transition-opacity ${i === spread ? "opacity-100" : "opacity-45 hover:opacity-80"}`}
                  >
                    <span className={`${label.className} pt-[3px] text-[10px]`}>{x.no}</span>
                    <span>
                      {x.title} {x.sub}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>

          <div
            className="relative"
            style={{ width: "min(76vw, calc((100svh - 190px) * 1.42), 1180px)", aspectRatio: "1.42" }}
          >
            {/* cover peeking out around the pages */}
            <div className="absolute -inset-[1.1%] rounded-[6px] bg-[linear-gradient(135deg,#8a341c,#5e2010)] shadow-[0_40px_80px_-30px_rgba(60,25,5,.55),0_12px_24px_-12px_rgba(60,25,5,.4)]" />
            {/* page block edges */}
            <div className="absolute -bottom-[0.6%] left-[0.4%] right-[0.4%] top-[0.6%] rounded-[2px] bg-[repeating-linear-gradient(180deg,#efe4d0_0px,#efe4d0_2px,#e3d4bb_3px)]" />

            <div ref={bookRef} className="absolute inset-0" style={{ perspective: "2600px" }}>
              {/* static left page (first spread) and right page (last spread) */}
              <div className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                <Strip widthFrac={1} shift={0} gutter="right">
                  <LeftPage r={RECIPES[0]} page={FIRST_PAGE} />
                </Strip>
              </div>
              <div className="absolute inset-y-0 right-0 w-1/2 overflow-hidden">
                <Strip widthFrac={1} shift={0} gutter="left">
                  <RightPage r={RECIPES[N - 1]} page={FIRST_PAGE + (N - 1) * 2 + 1} />
                </Strip>
              </div>
              {RECIPES.slice(0, -1).map((_, k) => (
                <Leaf key={k} k={k} />
              ))}
              {/* the spine */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 z-[400] w-[3%] -translate-x-1/2 bg-[linear-gradient(90deg,rgba(60,35,15,0),rgba(60,35,15,.12)_45%,rgba(255,250,240,.25)_50%,rgba(60,35,15,.12)_55%,rgba(60,35,15,0))]" />
            </div>

            {/* click the right half to turn forward, the left half to go back */}
            <button aria-label="Next recipe" onClick={() => goTo(Math.min(N - 1, spread + 1))} className="absolute inset-y-0 right-0 z-[500] w-1/2 cursor-e-resize" />
            <button aria-label="Previous recipe" onClick={() => goTo(Math.max(0, spread - 1))} className="absolute inset-y-0 left-0 z-[500] w-1/2 cursor-w-resize" />
          </div>

          <aside className="absolute right-6 top-1/2 hidden w-[150px] -translate-y-1/2 text-right xl:block md:right-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] opacity-55">Volume one</p>
            <p className={`${book.className} mt-3 text-[15px] italic leading-snug opacity-80`}>
              Sixty-four family recipes, finally written down by people who never measured.
            </p>
            <p className="mt-4 text-[12px] font-semibold">Hardback, 312 pp</p>
          </aside>
        </div>

        {/* footer */}
        <footer className="grid shrink-0 grid-cols-3 items-center px-6 pb-6 pt-3 text-[12px] md:px-10">
          <span className={`${book.className} text-[15px] italic`}>{r.course}</span>
          <span className="flex items-center justify-self-center gap-2 opacity-60">
            <svg width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
              <rect x="0.6" y="0.6" width="10.8" height="16.8" rx="5.4" />
              <line x1="6" y1="4" x2="6" y2="7" className="animate-bounce" />
            </svg>
            Scroll to turn the page
          </span>
          <span className={`${book.className} justify-self-end text-[15px] italic`}>{pages}</span>
        </footer>
      </div>
    </section>
  );
}
