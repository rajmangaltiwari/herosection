"use client";

import { useEffect, useRef, useState } from "react";
import { serif, sans } from "./fonts";

/* ------------------------------------------------------------------ */
/*  Palette + content                                                  */
/* ------------------------------------------------------------------ */

const INK = "#3b0d1b";
const ROSE = "#b0566b";
const MUTED = "#7d6167";
const CLOTH = "#f7f0ea";
const CLOTH_BACK = [0.9, 0.85, 0.8]; // reverse side of the silk

const SWATCHES = [
  { name: "Petal", color: "#eec8c3", product: "The Ines slip", price: "£240" },
  { name: "Sand", color: "#eee0c2", product: "The Ines slip", price: "£240" },
  { name: "Bordeaux", color: "#6a1a2d", product: "The Mara shirt", price: "£290" },
  { name: "Sage", color: "#c3cbb1", product: "The Ines slip", price: "£240" },
];

/* ------------------------------------------------------------------ */
/*  Small colour helpers                                               */
/* ------------------------------------------------------------------ */

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c) => `rgb(${c.map(Math.round).join(",")})`;
const rgba = (c, a) => `rgba(${c.map(Math.round).join(",")},${a})`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ------------------------------------------------------------------ */
/*  2D layout painted onto the silk texture                            */
/* ------------------------------------------------------------------ */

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
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

let weavePattern = null;
function weave(ctx) {
  if (weavePattern) return weavePattern;
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d");
  for (let y = 0; y < 96; y++) {
    g.fillStyle = `rgba(90,40,40,${0.02 + Math.random() * 0.05})`;
    g.fillRect(0, y, 96, 1);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`;
    g.fillRect(Math.random() * 96, Math.random() * 96, 2 + Math.random() * 10, 1);
  }
  weavePattern = ctx.createPattern(c, "repeat");
  return weavePattern;
}

/** Procedural "draped silk" still life inside the arch, tinted by swatch. */
function drawArt(ctx, x, y, w, h, hex) {
  const c = hexRgb(hex);
  const light = (t) => mix(c, [255, 252, 246], t);
  const dark = (t) => mix(c, [32, 6, 14], t);

  let g = ctx.createLinearGradient(x, y, x + w * 0.5, y + h);
  g.addColorStop(0, rgb(light(0.5)));
  g.addColorStop(0.5, rgb(c));
  g.addColorStop(1, rgb(dark(0.4)));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // hanging folds
  const n = 7;
  for (let i = 0; i < n; i++) {
    const fx = x + (w * (i + 0.5)) / n + Math.sin(i * 1.7) * w * 0.04;
    const bw = (w / n) * (1.4 + (i % 3) * 0.3);
    const top = y - 10;
    const bot = y + h + 10;
    ctx.beginPath();
    ctx.moveTo(fx - bw * 0.2, top);
    ctx.bezierCurveTo(fx - bw * 0.9, y + h * 0.35, fx + bw * 0.15, y + h * 0.62, fx - bw * 0.65, bot);
    ctx.lineTo(fx + bw * 0.65, bot);
    ctx.bezierCurveTo(fx + bw * 0.45, y + h * 0.6, fx + bw * 0.9, y + h * 0.33, fx + bw * 0.2, top);
    ctx.closePath();
    g = ctx.createLinearGradient(fx - bw * 0.65, 0, fx + bw * 0.65, 0);
    g.addColorStop(0, rgba(dark(0.5), 0));
    g.addColorStop(0.28, rgba(dark(0.55), 0.24));
    g.addColorStop(0.55, rgba(light(0.85), 0.34));
    g.addColorStop(0.8, rgba(dark(0.45), 0.16));
    g.addColorStop(1, rgba(dark(0.5), 0));
    ctx.fillStyle = g;
    ctx.fill();
  }

  // light rays
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(x + w * 0.95, y - h * 0.08);
  ctx.rotate(0.42);
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = `rgba(255,246,232,${0.035 + (k % 3) * 0.02})`;
    ctx.fillRect(-w * 0.15 - k * w * 0.17, 0, w * (0.04 + (k % 2) * 0.05), h * 1.7);
  }
  ctx.restore();

  // vignette
  g = ctx.createRadialGradient(x + w / 2, y + h * 0.45, w * 0.15, x + w / 2, y + h * 0.5, h * 0.78);
  g.addColorStop(0, rgba(dark(0.6), 0));
  g.addColorStop(1, rgba(dark(0.7), 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Paints the whole hero. Returns clickable regions in layout px. */
function paintHero(ctx, W, H, swIdx, F) {
  const regions = [];
  const sw = SWATCHES[swIdx];
  const mobile = W < 820;
  const pad = mobile ? 22 : Math.max(40, W * 0.075);

  // cloth base + soft light falloff + weave
  ctx.fillStyle = CLOTH;
  ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.25, H * 0.1, 0, W * 0.3, H * 0.3, Math.max(W, H));
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(225,205,195,0.25)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = weave(ctx);
  ctx.fillRect(0, 0, W, H);

  ctx.textBaseline = "middle";

  // ---- nav
  const navY = mobile ? 34 : 46;
  ctx.fillStyle = INK;
  ctx.font = `400 ${mobile ? 12 : 13}px ${F.sans}`;
  if (mobile) {
    ctx.fillText("Menu", pad, navY);
    regions.push({ x: pad - 8, y: navY - 16, w: 52, h: 32, action: "nav" });
  } else {
    let x = pad;
    for (const l of ["Shop", "Atelier", "Journal"]) {
      const w = ctx.measureText(l).width;
      ctx.fillText(l, x, navY);
      regions.push({ x: x - 8, y: navY - 16, w: w + 16, h: 32, action: "nav" });
      x += w + 28;
    }
  }
  ctx.textAlign = "right";
  const bag = "Bag (2)";
  const bagW = ctx.measureText(bag).width;
  ctx.fillText(bag, W - pad, navY);
  regions.push({ x: W - pad - bagW - 8, y: navY - 16, w: bagW + 16, h: 32, action: "nav" });
  if (!mobile) {
    const sW = ctx.measureText("Search").width;
    ctx.fillText("Search", W - pad - bagW - 28, navY);
    regions.push({ x: W - pad - bagW - 36 - sW, y: navY - 16, w: sW + 16, h: 32, action: "nav" });
  }
  ctx.textAlign = "left";
  ctx.font = `400 ${mobile ? 20 : 26}px ${F.serif}`;
  spaced(ctx, "AURELLE", W / 2, navY + 1, mobile ? 6 : 11, "center");

  ctx.fillStyle = "rgba(59,13,27,0.09)";
  ctx.fillRect(pad, navY + 30, W - pad * 2, 1);

  // ---- text column
  const hs = mobile ? Math.min(W * 0.165, 78) : clamp(Math.min(W * 0.078, H * 0.15), 56, 134);
  const pSize = mobile ? 15 : 16.5;
  const lineH = pSize * 1.62;
  ctx.font = `400 ${pSize}px ${F.sans}`;
  const colW = mobile ? W - pad * 2 : Math.min(W * 0.36, 410);
  const para = wrap(ctx, "Bias-cut slips and shirts in sand-washed silk, made to move the way you do.", colW);

  const blockH = 12 + 34 + hs * 0.95 + hs * 1.05 + 30 + para.length * lineH + 34 + 48 + 46 + 26;
  const top = navY + 40;
  const avail = (mobile ? H * 0.62 : H - 50) - top;
  let y = top + Math.max(mobile ? 18 : 0, (avail - blockH) / 2);

  // eyebrow
  ctx.font = `500 11px ${F.sans}`;
  ctx.fillStyle = ROSE;
  let ex = pad;
  ex += spaced(ctx, "SPRING 27", ex, y + 6, 3);
  ctx.fillRect(ex + 12, y + 6, 26, 1);
  spaced(ctx, "THE SILK EDIT", ex + 50, y + 6, 3);
  y += 12 + 34;

  // headline
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.font = `400 ${hs}px ${F.serif}`;
  ctx.fillText("Worn like", pad - hs * 0.04, y + hs * 0.78);
  y += hs * 0.95;
  ctx.fillStyle = ROSE;
  ctx.font = `italic 400 ${hs * 1.04}px ${F.serif}`;
  ctx.fillText("water.", pad, y + hs * 0.86);
  y += hs * 1.05 + 30;

  // paragraph
  ctx.textBaseline = "middle";
  ctx.fillStyle = MUTED;
  ctx.font = `400 ${pSize}px ${F.sans}`;
  para.forEach((l, i) => ctx.fillText(l, pad, y + lineH * (i + 0.5)));
  y += para.length * lineH + 34;

  // buttons
  ctx.font = `500 14px ${F.sans}`;
  const bt = "Shop the edit";
  const bw = ctx.measureText(bt).width + 56;
  pill(ctx, pad, y, bw, 48);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.fillStyle = CLOTH;
  ctx.textAlign = "center";
  ctx.fillText(bt, pad + bw / 2, y + 24);
  ctx.textAlign = "left";
  regions.push({ x: pad, y, w: bw, h: 48, action: "shop" });

  const lx = pad + bw + 30;
  const lt = "View lookbook";
  const lw = ctx.measureText(lt).width;
  ctx.fillStyle = INK;
  ctx.fillText(lt, lx, y + 24);
  ctx.fillRect(lx, y + 34, lw, 1);
  ctx.fillText("→", lx + lw + 10, y + 23);
  regions.push({ x: lx - 6, y: y + 6, w: lw + 36, h: 36, action: "lookbook" });
  y += 48 + 46;

  // swatches
  SWATCHES.forEach((s, i) => {
    const cx = pad + 10 + i * 32;
    ctx.beginPath();
    ctx.arc(cx, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(59,13,27,0.15)";
    ctx.lineWidth = 1;
    ctx.stroke();
    if (i === swIdx) {
      ctx.beginPath();
      ctx.arc(cx, y, 13.5, 0, Math.PI * 2);
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    regions.push({ x: cx - 15, y: y - 15, w: 30, h: 30, action: `swatch-${i}` });
  });
  const tx = pad + 10 + SWATCHES.length * 32 + 14;
  ctx.fillStyle = INK;
  ctx.font = `500 13px ${F.sans}`;
  ctx.fillText(sw.product, tx, y - 8);
  ctx.fillStyle = MUTED;
  ctx.font = `400 12px ${F.sans}`;
  ctx.fillText(`${sw.name}, ${sw.price}`, tx, y + 9);
  const textBottom = y + 26;

  // ---- arch image
  let ax, ay, aw, ah;
  if (mobile) {
    const room = H - textBottom - 70;
    if (room > 170) {
      ah = room;
      aw = Math.min(ah / 1.42, W - pad * 2);
      ah = aw * 1.42;
      ax = (W - aw) / 2;
      ay = textBottom + 30;
    }
  } else {
    const left = W * 0.56;
    const right = W - pad;
    aw = Math.min(right - left, (H - navY - 150) / 1.42);
    ah = aw * 1.42;
    ax = left + (right - left - aw) / 2;
    ay = navY + 30 + (H - navY - 30 - 40 - ah) / 2;
  }

  if (aw) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax, ay + aw / 2);
    ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.lineTo(ax, ay + ah);
    ctx.closePath();
    ctx.clip();
    drawArt(ctx, ax, ay, aw, ah, sw.color);
    ctx.restore();

    // badge
    const r = Math.max(34, aw * 0.16);
    const bx = ax + r * 0.15;
    const by = ay + ah * 0.8;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.fillStyle = CLOTH;
    ctx.textAlign = "center";
    ctx.font = `italic 400 ${r * 0.56}px ${F.serif}`;
    ctx.fillText("New", bx, by - r * 0.1);
    ctx.font = `500 ${Math.max(8, r * 0.15)}px ${F.sans}`;
    spaced(ctx, "SEASON", bx, by + r * 0.34, 2.5, "center");
    ctx.textAlign = "right";

    ctx.fillStyle = MUTED;
    ctx.font = `400 11px ${F.sans}`;
    ctx.fillText(`fig. 01 — ${sw.name} sand-washed silk`, ax + aw, ay + ah + 20);
    ctx.textAlign = "left";

    if (!mobile && W - pad - (ax + aw) > 26) {
      ctx.fillStyle = INK;
      ctx.font = `500 10px ${F.sans}`;
      ctx.fillText("01", ax + aw + 16, ay + ah * 0.42);
      ctx.fillStyle = "rgba(59,13,27,0.25)";
      ctx.fillRect(ax + aw + 21, ay + ah * 0.42 + 12, 1, 40);
    }
  }

  // ---- interaction hint
  if (!mobile) {
    ctx.fillStyle = "rgba(125,97,103,0.75)";
    ctx.font = `500 10px ${F.sans}`;
    const hw = spaced(ctx, "GRAB THE SILK & PULL", W / 2, H - 26, 3.2, "center");
    ctx.fillRect(W / 2 - hw / 2 - 40, H - 26, 26, 1);
    ctx.fillRect(W / 2 + hw / 2 + 14, H - 26, 26, 1);
  }

  return regions;
}

/* ------------------------------------------------------------------ */
/*  WebGL                                                              */
/* ------------------------------------------------------------------ */

const CLOTH_VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUv;
uniform vec2 uRes; uniform float uF;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vUv = aUv; vN = aNor;
  vV = vec3(uRes * 0.5, uF) - aPos;
  float w = (uF - aPos.z) / uF;
  vec2 ndc = vec2(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0);
  gl_Position = vec4(ndc, -aPos.z / uF * w, w);
}`;

const CLOTH_FS = `
precision highp float;
uniform sampler2D uTex; uniform vec3 uBack; uniform vec3 uL;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(vV);
  float facing = dot(N, V);
  bool back = facing < 0.0;
  if (back) N = -N;
  vec3 base = back ? uBack : texture2D(uTex, vUv).rgb;
  vec3 L = normalize(uL);
  float dif = max(dot(N, L), 0.0) / L.z;          // == 1.0 when flat
  float shade = mix(0.4, 1.0, clamp(dif, 0.0, 1.22));
  vec3 H = normalize(L + V);
  float nh = max(dot(N, H), 0.0);
  float satin = max(pow(nh, 10.0) - pow(H.z, 10.0), 0.0) * 0.55;  // broad silk glow
  float spec = pow(nh, 110.0) * 0.4;
  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 3.0) * 0.4; // grazing sheen
  vec3 sheen = vec3(1.0, 0.965, 0.935);
  vec3 col = base * shade + sheen * (satin + spec + rim);
  gl_FragColor = vec4(col, 1.0);
}`;

const SHADOW_VS = `
attribute vec3 aPos; uniform vec2 uRes; varying float vZ;
void main(){
  vZ = aPos.z;
  vec2 p = aPos.xy + vec2(0.22, 0.42) * aPos.z;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const SHADOW_FS = `
precision mediump float; varying float vZ;
void main(){
  float a = 0.5 * smoothstep(2.0, 90.0, vZ) * (1.0 - 0.5 * smoothstep(150.0, 600.0, vZ));
  gl_FragColor = vec4(0.06, 0.0, 0.02, 1.0) * a;
}`;

function program(gl, vs, fs) {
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

export default function SilkHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FONTS = { serif: serif.style.fontFamily, sans: sans.style.fontFamily };

    const texCanvas = document.createElement("canvas");
    const tctx = texCanvas.getContext("2d");
    let swIdx = 0;
    let regions = [];

    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });

    let disposed = false;
    let W = 0, H = 0, dpr = 1;

    /* ---------- static fallback (no WebGL) ---------- */
    if (!gl) {
      const draw = () => {
        W = section.clientWidth; H = section.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr; canvas.height = H * dpr;
        const c = canvas.getContext("2d");
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintHero(c, W, H, swIdx, FONTS);
      };
      document.fonts.ready.then(() => { if (!disposed) { draw(); setReady(true); } });
      window.addEventListener("resize", draw);
      return () => { disposed = true; window.removeEventListener("resize", draw); };
    }

    const clothProg = program(gl, CLOTH_VS, CLOTH_FS);
    const shadowProg = program(gl, SHADOW_VS, SHADOW_FS);
    const loc = {
      cPos: gl.getAttribLocation(clothProg, "aPos"),
      cNor: gl.getAttribLocation(clothProg, "aNor"),
      cUv: gl.getAttribLocation(clothProg, "aUv"),
      cRes: gl.getUniformLocation(clothProg, "uRes"),
      cF: gl.getUniformLocation(clothProg, "uF"),
      cTex: gl.getUniformLocation(clothProg, "uTex"),
      cBack: gl.getUniformLocation(clothProg, "uBack"),
      cL: gl.getUniformLocation(clothProg, "uL"),
      sPos: gl.getAttribLocation(shadowProg, "aPos"),
      sRes: gl.getUniformLocation(shadowProg, "uRes"),
    };
    const posBuf = gl.createBuffer();
    const norBuf = gl.createBuffer();
    const uvBuf = gl.createBuffer();
    const idxBuf = gl.createBuffer();
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);

    /* ---------- simulation state ---------- */
    let cols, rows, N, dx, dy, F;
    let pos, prev, rest, inv, invBase, nor, sp, idxCount;
    let ca, cb, cr, cs, cCount;
    let blend = 0.3; // 1 = silk relaxes back to flat, 0 = fully free
    let G, K, frameNo = 0, idle = 0;

    const DAMP = 0.982;
    const ITER = 14;

    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
    let drag = null; // { cluster, tx, ty, tz, lift, gi }

    function build() {
      W = section.clientWidth;
      H = section.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      F = Math.max(W, H) * 1.4;
      G = 0.34 * (H / 800);
      K = 0.018;

      cols = W < 700 ? 28 : 46;
      rows = clamp(Math.round((H / W) * (cols - 1)) + 1, 16, 60);
      N = cols * rows;
      dx = W / (cols - 1);
      dy = H / (rows - 1);

      pos = new Float32Array(N * 3);
      prev = new Float32Array(N * 3);
      rest = new Float32Array(N * 2);
      inv = new Float32Array(N);
      nor = new Float32Array(N * 3);
      sp = new Float32Array(N * 2);
      const uv = new Float32Array(N * 2);

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const x = i * dx, y = j * dy;
          rest[k * 2] = x; rest[k * 2 + 1] = y;
          pos[k * 3] = prev[k * 3] = x;
          pos[k * 3 + 1] = prev[k * 3 + 1] = y;
          inv[k] = j === 0 ? 0 : 1;
          uv[k * 2] = i / (cols - 1);
          uv[k * 2 + 1] = j / (rows - 1);
          if (!reduce) {
            // opening breath: bottom of the silk billows out then settles
            const rf = j / (rows - 1);
            prev[k * 3 + 2] = -Math.pow(rf, 1.6) * 7 * (0.55 + 0.45 * Math.sin(i * 0.35 + 1));
          }
        }
      }
      invBase = inv.slice();

      // constraints: structural, shear, bend
      const list = [];
      const add = (a, b, s) => {
        const d = Math.hypot(rest[a * 2] - rest[b * 2], rest[a * 2 + 1] - rest[b * 2 + 1]);
        list.push(a, b, d, s);
      };
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (i < cols - 1) add(k, k + 1, 1);
          if (j < rows - 1) add(k, k + cols, 1);
          if (i < cols - 1 && j < rows - 1) { add(k, k + cols + 1, 0.8); add(k + 1, k + cols, 0.8); }
          if (i < cols - 2) add(k, k + 2, 0.22);
          if (j < rows - 2) add(k, k + cols * 2, 0.22);
        }
      }
      cCount = list.length / 4;
      ca = new Int32Array(cCount); cb = new Int32Array(cCount);
      cr = new Float32Array(cCount); cs = new Float32Array(cCount);
      for (let c = 0; c < cCount; c++) {
        ca[c] = list[c * 4]; cb[c] = list[c * 4 + 1]; cr[c] = list[c * 4 + 2]; cs[c] = list[c * 4 + 3];
      }

      const idx = new Uint16Array((cols - 1) * (rows - 1) * 6);
      let p = 0;
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
          idx[p++] = a; idx[p++] = b; idx[p++] = c;
          idx[p++] = b; idx[p++] = d; idx[p++] = c;
        }
      }
      idxCount = idx.length;

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, norBuf);
      gl.bufferData(gl.ARRAY_BUFFER, nor.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

      blend = reduce ? 1 : 0.3;
      drag = null;
      paint();
    }

    function paint() {
      const tdpr = Math.min(dpr, maxTex / Math.max(W, H));
      texCanvas.width = Math.round(W * tdpr);
      texCanvas.height = Math.round(H * tdpr);
      tctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      regions = paintHero(tctx, W, H, swIdx, FONTS);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texCanvas);
    }

    /* ---------- physics ---------- */
    function step() {
      frameNo++;
      const target = drag ? 0.05 : 1;
      blend += (target - blend) * (drag ? 0.25 : 0.022);
      const g = G * (1 - blend);
      const k = K * blend;
      const breeze = !reduce;

      for (let i = 0; i < N; i++) {
        if (inv[i] === 0) continue;
        const i3 = i * 3, i2 = i * 2;
        const x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];
        let ax = (rest[i2] - x) * k;
        let ay = (rest[i2 + 1] - y) * k + g;
        let az = -z * k;
        if (breeze) {
          const rf = rest[i2 + 1] / H;
          az += Math.sin(frameNo * 0.021 + rest[i2] * 0.006 + rest[i2 + 1] * 0.004) * 0.03 * rf * rf;
        }
        pos[i3] = x + (x - prev[i3]) * DAMP + ax;
        pos[i3 + 1] = y + (y - prev[i3 + 1]) * DAMP + ay;
        pos[i3 + 2] = z + (z - prev[i3 + 2]) * DAMP + az;
        prev[i3] = x; prev[i3 + 1] = y; prev[i3 + 2] = z;
      }

      // the air your hand pushes when it sweeps past
      const speed = Math.hypot(pointer.vx, pointer.vy);
      if (!drag && pointer.inside && speed > 0.3 && !reduce) {
        idle = Math.min(idle, 30);
        const R = Math.min(W, H) * 0.17;
        for (let i = 0; i < N; i++) {
          if (inv[i] === 0) continue;
          const i3 = i * 3;
          const ddx = pos[i3] - pointer.x, ddy = pos[i3 + 1] - pointer.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 > R * R) continue;
          const f = Math.pow(1 - Math.sqrt(d2) / R, 2);
          pos[i3] += pointer.vx * 0.05 * f;
          pos[i3 + 1] += pointer.vy * 0.05 * f;
          pos[i3 + 2] += Math.min(speed, 60) * 0.07 * f;
        }
      }
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      // the grabbed handful follows the cursor, lifted toward you
      if (drag) {
        drag.lift += (drag.liftTarget - drag.lift) * 0.12;
        drag.sx += (pointer.x - drag.sx) * 0.45;
        drag.sy += (pointer.y - drag.sy) * 0.45;
        const z = drag.lift;
        const s = (F - z) / F;
        const t = { x: W / 2 + (drag.sx - W / 2) * s, y: H / 2 + (drag.sy - H / 2) * s, z };
        reach(t, drag.gi);
        for (const c of drag.cluster) {
          const i3 = c.i * 3;
          prev[i3] = pos[i3]; prev[i3 + 1] = pos[i3 + 1]; prev[i3 + 2] = pos[i3 + 2];
          pos[i3] = t.x + c.ox;
          pos[i3 + 1] = t.y + c.oy;
          pos[i3 + 2] = Math.max(0, t.z * c.zf);
        }
      }

      for (let it = 0; it < ITER; it++) {
        for (let c = 0; c < cCount; c++) {
          const a = ca[c], b = cb[c];
          const wa = inv[a], wb = inv[b];
          const ws = wa + wb;
          if (ws === 0) continue;
          const a3 = a * 3, b3 = b * 3;
          const ex = pos[b3] - pos[a3], ey = pos[b3 + 1] - pos[a3 + 1], ez = pos[b3 + 2] - pos[a3 + 2];
          const d = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6;
          const corr = ((d - cr[c]) / d) * cs[c] / ws;
          pos[a3] += ex * corr * wa; pos[a3 + 1] += ey * corr * wa; pos[a3 + 2] += ez * corr * wa;
          pos[b3] -= ex * corr * wb; pos[b3 + 1] -= ey * corr * wb; pos[b3 + 2] -= ez * corr * wb;
        }
      }

      // the wall behind: silk can't pass through it
      const zMax = F * 0.6;
      for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        if (pos[i3 + 2] < 0) {
          pos[i3 + 2] = 0;
          prev[i3 + 2] = 0;
          prev[i3] += (pos[i3] - prev[i3]) * 0.15;
          prev[i3 + 1] += (pos[i3 + 1] - prev[i3 + 1]) * 0.15;
        } else if (pos[i3 + 2] > zMax) pos[i3 + 2] = zMax;
      }

      // once left alone, ease the silk back to hanging flat. Folds can lock
      // into a stable crumple, so this pulls the shape home rather than
      // relying on the soft spring alone.
      idle = drag ? 0 : idle + 1;
      const settle = clamp((idle - 60) / 180, 0, 1) * 0.06;
      if (settle > 0) {
        for (let i = 0; i < N; i++) {
          if (inv[i] === 0) continue;
          const i3 = i * 3, i2 = i * 2;
          pos[i3] += (rest[i2] - pos[i3]) * settle;
          pos[i3 + 1] += (rest[i2 + 1] - pos[i3 + 1]) * settle;
          pos[i3 + 2] -= pos[i3 + 2] * settle;
          prev[i3] += (rest[i2] - prev[i3]) * settle;
          prev[i3 + 1] += (rest[i2 + 1] - prev[i3 + 1]) * settle;
          prev[i3 + 2] -= prev[i3 + 2] * settle;
        }
      }
    }

    /** Keep the grabbed point within the cloth's reach from the top hem (no over-stretch). */
    function reach(t, gi) {
      const rx = rest[gi * 2], ry = rest[gi * 2 + 1];
      for (let pass = 0; pass < 3; pass++) {
        for (let c = 0; c < cols; c += 2) {
          const ax = rest[c * 2], ay = rest[c * 2 + 1];
          const maxD = Math.hypot(rx - ax, ry - ay) * 1.04;
          const ex = t.x - ax, ey = t.y - ay, ez = t.z;
          const d = Math.sqrt(ex * ex + ey * ey + ez * ez);
          if (d > maxD) {
            const s = maxD / d;
            t.x = ax + ex * s; t.y = ay + ey * s; t.z = ez * s;
          }
        }
      }
    }

    function normals() {
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const l = (i > 0 ? k - 1 : k) * 3, r = (i < cols - 1 ? k + 1 : k) * 3;
          const u = (j > 0 ? k - cols : k) * 3, d = (j < rows - 1 ? k + cols : k) * 3;
          const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
          const bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          const len = Math.hypot(nx, ny, nz) || 1;
          nor[k * 3] = nx / len; nor[k * 3 + 1] = ny / len; nor[k * 3 + 2] = nz / len;
        }
      }
    }

    /* ---------- picking: screen point -> place on the silk ---------- */
    function pick(px, py) {
      for (let i = 0; i < N; i++) {
        const s = F / (F - pos[i * 3 + 2]);
        sp[i * 2] = W / 2 + (pos[i * 3] - W / 2) * s;
        sp[i * 2 + 1] = H / 2 + (pos[i * 3 + 1] - H / 2) * s;
      }
      let best = null, bestZ = -Infinity;
      const tri = (a, b, c) => {
        const ax = sp[a * 2], ay = sp[a * 2 + 1];
        const v0x = sp[b * 2] - ax, v0y = sp[b * 2 + 1] - ay;
        const v1x = sp[c * 2] - ax, v1y = sp[c * 2 + 1] - ay;
        const den = v0x * v1y - v1x * v0y;
        if (Math.abs(den) < 1e-6) return;
        const qx = px - ax, qy = py - ay;
        const w1 = (qx * v1y - v1x * qy) / den;
        const w2 = (v0x * qy - qx * v0y) / den;
        const w0 = 1 - w1 - w2;
        if (w0 < 0 || w1 < 0 || w2 < 0) return;
        const z = w0 * pos[a * 3 + 2] + w1 * pos[b * 3 + 2] + w2 * pos[c * 3 + 2];
        if (z <= bestZ) return;
        bestZ = z;
        best = {
          lx: w0 * rest[a * 2] + w1 * rest[b * 2] + w2 * rest[c * 2],
          ly: w0 * rest[a * 2 + 1] + w1 * rest[b * 2 + 1] + w2 * rest[c * 2 + 1],
          z,
        };
      };
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
          tri(a, b, c);
          tri(b, d, c);
        }
      }
      return best;
    }

    const regionAt = (h) =>
      h && regions.find((r) => h.lx >= r.x && h.lx <= r.x + r.w && h.ly >= r.y && h.ly <= r.y + r.h);

    function ripple(lx, ly, amt) {
      const R = Math.min(W, H) * 0.2;
      for (let i = 0; i < N; i++) {
        if (inv[i] === 0) continue;
        const d = Math.hypot(rest[i * 2] - lx, rest[i * 2 + 1] - ly);
        if (d < R) pos[i * 3 + 2] += amt * Math.pow(1 - d / R, 2);
      }
    }

    function startGrab(hit) {
      const gi_ = clamp(Math.round(hit.lx / dx), 0, cols - 1);
      const gj = clamp(Math.round(hit.ly / dy), 1, rows - 1);
      const gi = gj * cols + gi_;
      const cluster = [];
      const R = 1.7;
      for (let j = gj - 2; j <= gj + 2; j++) {
        for (let i = gi_ - 2; i <= gi_ + 2; i++) {
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const k = j * cols + i;
          if (invBase[k] === 0) continue;
          const d = Math.hypot(i - gi_, j - gj);
          if (d > R) continue;
          cluster.push({
            i: k,
            ox: (rest[k * 2] - rest[gi * 2]) * 0.8,
            oy: (rest[k * 2 + 1] - rest[gi * 2 + 1]) * 0.8,
            zf: 1 - (d / R) * 0.35,
          });
          inv[k] = 0;
        }
      }
      drag = {
        gi,
        cluster,
        sx: pointer.x,
        sy: pointer.y,
        lift: Math.max(0, hit.z),
        liftTarget: Math.min(W, H) * 0.14,
      };
      canvas.style.cursor = "grabbing";
    }

    function endGrab() {
      if (!drag) return;
      for (const c of drag.cluster) inv[c.i] = invBase[c.i];
      drag = null;
    }

    /* ---------- render ---------- */
    function render() {
      normals();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, norBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);

      // soft shadow the lifted silk throws on the wall
      gl.useProgram(shadowProg);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(loc.sRes, W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(loc.sPos);
      gl.vertexAttribPointer(loc.sPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawElements(gl.TRIANGLES, idxCount, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(loc.sPos);

      // the silk
      gl.useProgram(clothProg);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.uniform2f(loc.cRes, W, H);
      gl.uniform1f(loc.cF, F);
      gl.uniform3f(loc.cBack, ...CLOTH_BACK);
      gl.uniform3f(loc.cL, -0.4, -0.5, 0.77);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc.cTex, 0);
      const attr = (l, buf, n) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0);
      };
      attr(loc.cPos, posBuf, 3);
      attr(loc.cNor, norBuf, 3);
      attr(loc.cUv, uvBuf, 2);
      gl.drawElements(gl.TRIANGLES, idxCount, gl.UNSIGNED_SHORT, 0);
    }

    /* ---------- events ---------- */
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    let down = null;

    const onDown = (e) => {
      if (e.button !== 0) return;
      const p = local(e);
      pointer.x = p.x; pointer.y = p.y;
      const hit = pick(p.x, p.y);
      if (!hit) return;
      down = { x: p.x, y: p.y, t: performance.now(), hit };
      startGrab(hit);
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      // button already released (e.g. let go outside the window) → drop the silk
      if (drag && e.buttons === 0) onUp(e);
      const p = local(e);
      if (pointer.inside) {
        pointer.vx += p.x - pointer.x;
        pointer.vy += p.y - pointer.y;
      }
      pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
      if (!drag) canvas.style.cursor = regionAt(pick(p.x, p.y)) ? "pointer" : "grab";
    };
    const onUp = (e) => {
      endGrab();
      if (down) {
        const p = local(e);
        const isClick = Math.hypot(p.x - down.x, p.y - down.y) < 6 && performance.now() - down.t < 400;
        const r = isClick && regionAt(down.hit);
        if (r) {
          if (r.action.startsWith("swatch-")) {
            swIdx = Number(r.action.slice(7));
            paint();
          }
          ripple(down.hit.lx, down.hit.ly, 14);
        }
      }
      down = null;
      canvas.style.cursor = regionAt(pick(pointer.x, pointer.y)) ? "pointer" : "grab";
    };
    const onLeave = () => { pointer.inside = false; };
    // safety nets: any way the press can end must release the silk
    const release = () => {
      endGrab();
      down = null;
    };
    const onWinUp = (e) => { if (drag) onUp(e); };
    const onVis = () => { if (document.hidden) release(); };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("lostpointercapture", release);
    window.addEventListener("pointerup", onWinUp);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", onVis);

    /* ---------- lifecycle ---------- */
    let raf = 0, last = performance.now(), acc = 0, visible = true, built = false;
    const STEP = 1000 / 60;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 50);
      last = now;
      if (!visible || !built) return;
      acc += dt;
      while (acc >= STEP) { step(); acc -= STEP; }
      render();
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(section);

    let resizeT = 0, lastW = 0, lastH = 0;
    const ro = new ResizeObserver(() => {
      if (!built) return;
      const w = section.clientWidth, h = section.clientHeight;
      if (w === lastW && h === lastH) return;
      clearTimeout(resizeT);
      resizeT = setTimeout(() => { lastW = w; lastH = h; build(); }, 120);
    });
    ro.observe(section);

    Promise.all([
      document.fonts.load(`400 64px ${FONTS.serif}`),
      document.fonts.load(`italic 400 64px ${FONTS.serif}`),
      document.fonts.load(`400 16px ${FONTS.sans}`),
      document.fonts.load(`500 16px ${FONTS.sans}`),
    ])
      .catch(() => {})
      .then(() => {
        if (disposed) return;
        build();
        lastW = W; lastH = H;
        built = true;
        render();
        setReady(true);
      });
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeT);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("lostpointercapture", release);
      window.removeEventListener("pointerup", onWinUp);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[620px] w-full select-none overflow-hidden"
      style={{
        background: "radial-gradient(120% 90% at 70% 40%, #6b1a2c 0%, #4a0f1d 45%, #23050d 100%)",
      }}
    >
      {/* revealed behind the silk */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className={`${serif.className} italic leading-[0.95] text-[#f3e3e0]/70 text-[clamp(40px,7vw,110px)]`}>
          Silk remembers
          <br />
          every touch.
        </p>
        <p className={`${sans.className} mt-6 text-[11px] uppercase tracking-[0.35em] text-[#f3e3e0]/45`}>
          100% mulberry silk · 19 momme · Como, Italy
        </p>
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: "pan-y", cursor: "grab" }} />

      {/* holds the silk colour until the texture is ready */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: CLOTH, opacity: ready ? 0 : 1 }}
      />

      {/* real content for screen readers & search */}
      <div className="sr-only">
        <p>Aurelle — Spring 27, The Silk Edit</p>
        <h1>Worn like water.</h1>
        <p>Bias-cut slips and shirts in sand-washed silk, made to move the way you do.</p>
        <a href="#shop">Shop the edit</a>
        <a href="#lookbook">View lookbook</a>
      </div>
    </section>
  );
}
