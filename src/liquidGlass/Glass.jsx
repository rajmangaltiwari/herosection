"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

/**
 * Builds a displacement map for a rounded-rect lens:
 * strong inward refraction around the rim, a gentle magnification in the middle.
 * Red = x offset, green = y offset (128 = none).
 */
function lensMap(w, h, radius, bezel) {
  const s = 0.5;
  const cw = Math.max(2, Math.round(w * s)), ch = Math.max(2, Math.round(h * s));
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(cw, ch);
  const r = Math.min(radius, w / 2, h / 2);
  const cx = w / 2, cy = h / 2;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const px = (x + 0.5) / s, py = (y + 0.5) / s;
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r; // < 0 inside
      let dx = 0, dy = 0;
      if (d < 0) {
        let nx, ny;
        if (qx > 0 && qy > 0) {
          const l = Math.hypot(ox, oy) || 1;
          nx = ox / l;
          ny = oy / l;
        } else if (qx > qy) {
          nx = 1;
          ny = 0;
        } else {
          nx = 0;
          ny = 1;
        }
        nx *= Math.sign(px - cx) || 1;
        ny *= Math.sign(py - cy) || 1;
        const t = 1 - Math.min(1, -d / bezel); // 1 at the rim, 0 past the bezel
        const a = t * t;
        dx = -nx * a - ((px - cx) / (w / 2)) * 0.1;
        dy = -ny * a - ((py - cy) / (h / 2)) * 0.1;
      }
      const i = (y * cw + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, 128 + dx * 127));
      img.data[i + 1] = Math.max(0, Math.min(255, 128 + dy * 127));
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

// backdrop-filter: url() only renders in Chromium today
const noop = () => () => {};
const isChromium = () => !!navigator.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand));

const FALLBACK = "blur(14px) saturate(1.8) brightness(1.08)";

/**
 * A liquid-glass surface. On Chromium the backdrop is refracted through an SVG
 * displacement filter (with a little chromatic aberration); elsewhere it falls back to frosted glass.
 */
export default function Glass({ as: Tag = "div", radius = 999, bezel = 24, strength = 56, className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const rawId = useId();
  const id = `lg${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [lens, setLens] = useState(null); // { w, h, href }
  const refract = useSyncExternalStore(noop, isChromium, () => false);

  useEffect(() => {
    const el = ref.current;
    let t = 0;
    const measure = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const r = radius >= 999 ? h / 2 : radius;
      setLens((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h, href: lensMap(w, h, r, bezel) }));
    };
    const first = requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(measure, 60);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(first);
      clearTimeout(t);
      ro.disconnect();
    };
  }, [radius, bezel]);

  const onMove = (e) => {
    const b = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - b.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - b.top}px`);
    ref.current.style.setProperty("--hover", "1");
  };
  const onLeave = () => ref.current.style.setProperty("--hover", "0");

  const backdrop = refract && lens ? `url(#${id}) saturate(1.55) brightness(1.06)` : FALLBACK;

  return (
    <Tag
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative isolate ${className}`}
      style={{
        borderRadius: radius,
        backdropFilter: backdrop,
        // Chromium may treat the prefixed property as an alias, so keep both in step
        WebkitBackdropFilter: backdrop,
        background: "rgba(255,255,255,.045)",
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,.22), inset 1.5px 2px 1px -1px rgba(255,255,255,.75), inset -1px -1.5px 1px -1px rgba(255,255,255,.4), 0 12px 34px -8px rgba(0,0,0,.45)",
        ...style,
      }}
      {...rest}
    >
      {refract && lens && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id={id} x="0" y="0" width={lens.w} height={lens.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.href} x="0" y="0" width={lens.w} height={lens.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * 0.9} xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * 0.8} xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
      {/* top gloss */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background: "linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,0) 42%, rgba(255,255,255,0) 70%, rgba(255,255,255,.07))" }}
      />
      {/* specular that follows the pointer */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: "var(--hover, 0)",
          background: "radial-gradient(160px circle at var(--mx, 50%) var(--my, 0%), rgba(255,255,255,.22), rgba(255,255,255,0) 70%)",
        }}
      />
      <span className="relative z-[1] flex h-full w-full items-center">{children}</span>
    </Tag>
  );
}
