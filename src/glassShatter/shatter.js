// Glass shatter engine.
// 1. snapshot(): paints a DOM subtree into a canvas (backgrounds, borders,
//    images with object-fit, text word by word at its real layout position),
//    so the shards carry exactly what was on screen.
// 2. build(): a spiderweb crack around the impact point – jittered rays and
//    rings – cut into shards (small near impact, big at the edges).
// 3. draw(): renders everything at time T (ms) in closed form, so the same
//    function plays forwards and in reverse (rewind).

export const CRACK_T = 380; // ms for the crack web to spread

/* ------------------------------------------------------------------ */
/* snapshot                                                            */
/* ------------------------------------------------------------------ */

const clear = (c) =>
  !c ||
  c === "transparent" ||
  /,\s*0\)$/.test(c) ||
  /\/\s*0\)$/.test(c);

export function snapshot(root, dpr) {
  const R = root.getBoundingClientRect();
  const c = document.createElement("canvas");
  c.width = Math.round(R.width * dpr);
  c.height = Math.round(R.height * dpr);
  const ctx = c.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = getComputedStyle(root).backgroundColor;
  ctx.fillRect(0, 0, R.width, R.height);
  for (const ch of root.childNodes) {
    if (ch.nodeType === 1) paint(ch, ctx, R.left, R.top, 1);
  }
  return c;
}

function paint(el, ctx, ox, oy, alpha) {
  if (el.dataset?.snapSkip !== undefined) return;
  const cs = getComputedStyle(el);
  if (cs.display === "none") return;
  const a = alpha * (parseFloat(cs.opacity) || 0);
  if (a <= 0.01) return;

  const r = el.getBoundingClientRect();
  const x = r.left - ox, y = r.top - oy, w = r.width, h = r.height;
  ctx.globalAlpha = a;

  if (el.dataset?.grad) {
    const rgb = el.dataset.gradC;
    const g =
      el.dataset.grad === "r"
        ? ctx.createLinearGradient(x, 0, x + w, 0)
        : ctx.createLinearGradient(0, y + h, 0, y);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  if (!clear(cs.backgroundColor)) {
    ctx.fillStyle = cs.backgroundColor;
    ctx.beginPath();
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    if (rad && ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(rad, h / 2));
    else ctx.rect(x, y, w, h);
    ctx.fill();
  }

  for (const s of ["Top", "Right", "Bottom", "Left"]) {
    const bw = parseFloat(cs[`border${s}Width`]) || 0;
    if (!bw || cs[`border${s}Style`] === "none" || clear(cs[`border${s}Color`])) continue;
    ctx.fillStyle = cs[`border${s}Color`];
    if (s === "Top") ctx.fillRect(x, y, w, bw);
    if (s === "Bottom") ctx.fillRect(x, y + h - bw, w, bw);
    if (s === "Left") ctx.fillRect(x, y, bw, h);
    if (s === "Right") ctx.fillRect(x + w - bw, y, bw, h);
  }

  if (el.tagName === "IMG") cover(el, cs, ctx, x, y, w, h);

  for (const ch of el.childNodes) {
    if (ch.nodeType === 3) text(ch, cs, ctx, ox, oy, a);
    else if (ch.nodeType === 1) paint(ch, ctx, ox, oy, a);
  }
}

function cover(img, cs, ctx, x, y, w, h) {
  if (!img.complete || !img.naturalWidth) return;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const k = cs.objectFit === "contain" ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);
  const dw = iw * k, dh = ih * k;
  const [px, py] = cs.objectPosition
    .split(" ")
    .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) * (px ?? 0.5), y + (h - dh) * (py ?? 0.5), dw, dh);
  ctx.restore();
}

function text(node, cs, ctx, ox, oy, a) {
  const s = node.data;
  if (!s.trim()) return;
  ctx.globalAlpha = a;
  ctx.fillStyle = cs.color;
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.textBaseline = "alphabetic";
  const tracked = (parseFloat(cs.letterSpacing) || 0) !== 0;
  const upper = cs.textTransform === "uppercase";
  // tracked text goes letter by letter so spacing never depends on canvas support
  const re = tracked ? /\S/g : /\S+/g;
  const range = document.createRange();
  let m;
  while ((m = re.exec(s))) {
    range.setStart(node, m.index);
    range.setEnd(node, m.index + m[0].length);
    const r = range.getClientRects()[0];
    if (!r) continue;
    const t = upper ? m[0].toUpperCase() : m[0];
    const mt = ctx.measureText(t);
    const asc = mt.fontBoundingBoxAscent ?? mt.actualBoundingBoxAscent;
    const desc = mt.fontBoundingBoxDescent ?? 0;
    ctx.fillText(t, r.left - ox, r.top - oy + (r.height - asc - desc) / 2 + asc);
  }
}

/* ------------------------------------------------------------------ */
/* crack geometry                                                      */
/* ------------------------------------------------------------------ */

const rnd = (a, b) => a + Math.random() * (b - a);

// spiderweb: jittered rays × rings around the impact
export function web(px, py, W, H) {
  const rMax =
    Math.max(
      Math.hypot(px, py),
      Math.hypot(W - px, py),
      Math.hypot(px, H - py),
      Math.hypot(W - px, H - py)
    ) * 1.06;
  const N = 16, K = 9;
  const step = (Math.PI * 2) / N;
  const rot = rnd(0, step);
  const ang = Array.from({ length: N }, (_, i) => rot + (i + rnd(-0.25, 0.25)) * step);

  const radii = [0];
  for (let k = 1; k <= K; k++) radii[k] = k === K ? rMax * 1.3 : rMax * Math.pow(k / K, 1.65);

  const P = { x: px, y: py };
  const V = [Array(N).fill(P)];
  for (let k = 1; k <= K; k++) {
    V[k] = ang.map((a0) => {
      const a = a0 + (k < K ? rnd(-0.06, 0.06) : 0);
      const r = radii[k] * (k < K ? rnd(0.9, 1.1) : 1);
      return { x: px + Math.cos(a) * r, y: py + Math.sin(a) * r };
    });
  }
  return { P, V, radii, N, K, rMax };
}

export function build(px, py, W, H) {
  const { P, V, radii, N, K, rMax } = web(px, py, W, H);

  const cells = [];
  const shards = [];
  for (let k = 0; k < K; k++) {
    cells[k] = [];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const poly = k === 0 ? [P, V[1][i], V[1][j]] : [V[k][i], V[k][j], V[k + 1][j], V[k + 1][i]];
      const delay =
        k <= 1 ? rnd(30, 140) : CRACK_T + 60 + (k / K) * 700 + rnd(0, 180);
      cells[k][i] = { delay };
      for (const piece of split(poly, k)) shards.push(shard(piece, delay + rnd(0, 50), P, rMax, k));
    }
  }
  const Tend = Math.max(...shards.map((s) => s.delay)) + 1900;
  return { P, V, radii, cells, shards, N, K, rMax, Tend };
}

const mid = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function split(poly, k) {
  if (poly.length === 3 || k < 2) return [poly];
  const [a, b, c, d] = poly;
  if (k >= 6) {
    // cut the big outer quads across, then crack each half again
    const m1 = mid(a, b, rnd(0.35, 0.65));
    const m2 = mid(d, c, rnd(0.35, 0.65));
    return [...crack([a, m1, m2, d], k), ...crack([m1, b, c, m2], k)];
  }
  return crack(poly, k);
}

function crack(q, k) {
  const [a, b, c, d] = q;
  const r = Math.random();
  if (k >= 4 && r < 0.45) {
    const o = mid(mid(a, c, 0.5), mid(b, d, 0.5), 0.5);
    const e = { x: o.x + rnd(-8, 8), y: o.y + rnd(-8, 8) };
    return [[a, b, e], [b, c, e], [c, d, e], [d, a, e]];
  }
  if (r < 0.8) return Math.random() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
  return [q];
}

function shard(poly, delay, P, rMax, k) {
  let cx = 0, cy = 0;
  for (const p of poly) { cx += p.x; cy += p.y; }
  cx /= poly.length; cy /= poly.length;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of poly) {
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
  }
  const dx = cx - P.x, dy = cy - P.y;
  const d = Math.hypot(dx, dy) || 1;
  const rn = Math.min(1, d / rMax);
  const inner = k <= 1;
  const speed = inner ? rnd(650, 1250) : 200 + 820 * (1 - rn) ** 2 + rnd(0, 260);
  return {
    poly,
    local: poly.map((p) => [p.x - cx, p.y - cy]),
    cx, cy,
    box: [x0, y0, x1 - x0, y1 - y0],
    delay,
    vx: (dx / d) * speed + rnd(-90, 90),
    vy: (dy / d) * speed * 0.7 - rnd(120, 360),
    wz: rnd(-1, 1) * (inner ? 14 : 5),
    axis: rnd(0, Math.PI),
    wp: rnd(5, 13) * (Math.random() < 0.5 ? -1 : 1),
    grow: rnd(0.25, 1.1) * (inner ? 1.6 : 1),
    light: Math.random() < 0.55,
  };
}

/* ------------------------------------------------------------------ */
/* render                                                              */
/* ------------------------------------------------------------------ */

const G = 2600; // px/s²
const easeOut = (x) => 1 - (1 - x) ** 3;

function path(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

export function draw(S, T) {
  const { ctx, snap, dpr, W, H, shards } = S;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // still-attached glass: one clip, one image draw
  ctx.save();
  ctx.beginPath();
  let any = false;
  for (const s of shards) {
    if (T >= s.delay) continue;
    any = true;
    const p = s.poly;
    ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
    ctx.closePath();
  }
  if (any) {
    ctx.clip();
    ctx.drawImage(snap, 0, 0, W, H);
  }
  ctx.restore();

  if (any) cracks(S, T);

  // impact flash
  if (T < 280) {
    const f = 1 - T / 280;
    const g = ctx.createRadialGradient(S.P.x, S.P.y, 0, S.P.x, S.P.y, 140);
    g.addColorStop(0, `rgba(255,255,255,${0.75 * f})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(S.P.x - 140, S.P.y - 140, 280, 280);
  }

  // flying shards
  for (const s of shards) {
    const t = (T - s.delay) / 1000;
    if (t <= 0) continue;
    const x = s.cx + s.vx * t;
    const y = s.cy + s.vy * t + 0.5 * G * t * t;
    const sc = 1 + s.grow * t;
    const reach = Math.max(s.box[2], s.box[3]) * sc;
    if (x < -reach || x > W + reach || y > H + reach || y < -reach * 3) continue;
    const fade = t > 1.35 ? Math.max(0, 1 - (t - 1.35) / 0.45) : 1;
    if (fade <= 0) continue;
    const cosp = Math.cos(s.wp * t);
    const rz = s.wz * t;

    const place = (ox, oy) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(x + ox, y + oy);
      ctx.rotate(rz + s.axis);
      ctx.scale(cosp * sc || 0.001, sc);
      ctx.rotate(-s.axis);
    };

    // soft shadow on the page below
    const lift = 6 + 26 * (sc - 1);
    place(lift * 0.6, lift);
    ctx.globalAlpha = 0.16 * fade;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    path(ctx, s.local);
    ctx.fill();

    place(0, 0);
    ctx.globalAlpha = fade;
    ctx.beginPath();
    path(ctx, s.local);
    if (cosp >= 0) {
      ctx.save();
      ctx.clip();
      const [bx, by, bw, bh] = s.box;
      ctx.drawImage(
        snap,
        bx * dpr, by * dpr, bw * dpr, bh * dpr,
        bx - s.cx, by - s.cy, bw, bh
      );
      const glint = (1 - cosp) ** 2;
      if (glint > 0.02) {
        ctx.fillStyle = `rgba(255,255,255,${0.55 * glint})`;
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.fillStyle = s.light ? "rgba(236,237,239,0.94)" : "rgba(14,14,16,0.92)";
      ctx.fill();
    }
    ctx.lineWidth = 1.2 / sc;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function cracks(S, T) {
  const { ctx, V, radii, cells, N, K, P, rMax } = S;
  const front = rMax * easeOut(Math.min(1, T / CRACK_T));
  const stat = (k, i) => k >= 0 && k < K && T < cells[k][(i + N) % N].delay;
  const dist = (p) => Math.hypot(p.x - P.x, p.y - P.y);

  const segs = []; // [x0,y0,x1,y1,alpha]
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < K; k++) {
      // ray segment along spoke i
      if (stat(k, i - 1) || stat(k, i)) {
        const a = V[k][i], b = V[k + 1][i];
        const ra = dist(a), rb = dist(b);
        if (front > ra) {
          const u = Math.min(1, (front - ra) / (rb - ra || 1));
          segs.push([a.x, a.y, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 1]);
        }
      }
      // ring segment between spokes i and i+1
      if (k >= 1 && (stat(k - 1, i) || stat(k, i))) {
        const al = Math.min(1, (front - radii[k] * 1.12) / 70);
        if (al > 0) {
          const a = V[k][i], b = V[k][(i + 1) % N];
          segs.push([a.x, a.y, b.x, b.y, al]);
        }
      }
    }
  }
  ctx.lineCap = "round";
  for (const [w, base] of [[3.2, 0.12], [1, 0.8]]) {
    ctx.lineWidth = w;
    for (const [x0, y0, x1, y1, al] of segs) {
      ctx.strokeStyle = `rgba(255,255,255,${base * al})`;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }
}

/* ------------------------------------------------------------------ */
/* non-breaking hits: cracks + a crushed impact spot, no hole           */
/* ------------------------------------------------------------------ */

const tri = (s) => {
  const a = rnd(0, Math.PI * 2);
  return [0, 1, 2].map((j) => {
    const t = a + j * 2.1 + rnd(-0.5, 0.5);
    const r = s * rnd(0.5, 1);
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
};

export function makeHit(px, py, W, H, n) {
  const g = web(px, py, W, H);
  const reach = g.rMax * (n === 1 ? 0.58 : 0.85);
  const rayLen = Array.from({ length: g.N }, () => (Math.random() < 0.35 ? 1 : rnd(0.35, 0.95)));
  const keep = g.radii.map((_, k) =>
    Array.from({ length: g.N }, () => Math.random() < (k <= 3 ? 0.97 : k <= 6 ? 0.75 : 0.5))
  );
  const R = 38 + n * 12; // size of the crushed spot
  const crush = Array.from({ length: 110 + n * 40 }, () => {
    const r = R * Math.pow(Math.random(), 0.8);
    const a = rnd(0, Math.PI * 2);
    const f = r / R;
    return {
      x: px + Math.cos(a) * r,
      y: py + Math.sin(a) * r,
      pts: tri(rnd(2, 9) * (1.3 - f * 0.6)),
      a: rnd(0.35, 0.95) * (1 - f * 0.55),
      dark: Math.random() < 0.18,
    };
  });
  const splinters = Array.from({ length: 34 }, () => {
    const a = rnd(0, Math.PI * 2);
    const r0 = rnd(0, R * 0.4);
    return { a, r0, r1: r0 + rnd(R * 0.5, R * 1.7) };
  });
  const debris = Array.from({ length: 26 + n * 8 }, () => {
    const a = rnd(0, Math.PI * 2);
    const v = rnd(120, 520);
    return {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - rnd(80, 300),
      pts: tri(rnd(2, 6)),
      wr: rnd(-18, 18),
    };
  });
  return { ...g, reach, rayLen, keep, crush, splinters, debris, R, t0: performance.now() };
}

// redraws every hit; returns true while something is still animating
export function drawDamage(ctx, hits, now, dpr, W, H) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  let busy = false;
  for (const h of hits) {
    const age = now - h.t0;
    if (age < 900) busy = true;
    drawHit(ctx, h, age, dpr);
  }
  return busy;
}

function drawHit(ctx, h, age, dpr) {
  const { P, V, radii, N, K, reach, rayLen, keep } = h;
  const front = reach * easeOut(Math.min(1, age / CRACK_T));
  const dist = (p) => Math.hypot(p.x - P.x, p.y - P.y);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // stress glow around the impact
  const gl = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, h.R * 2.2);
  const flash = age < 160 ? 1 - age / 160 : 0;
  gl.addColorStop(0, `rgba(255,255,255,${0.22 + 0.5 * flash})`);
  gl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gl;
  ctx.fillRect(P.x - h.R * 2.2, P.y - h.R * 2.2, h.R * 4.4, h.R * 4.4);

  // crack web
  const segs = [];
  for (let i = 0; i < N; i++) {
    const len = rayLen[i] * front;
    for (let k = 0; k < K; k++) {
      const a = V[k][i], b = V[k + 1][i];
      const ra = dist(a), rb = dist(b);
      if (len <= ra) break;
      const u = Math.min(1, (len - ra) / (rb - ra || 1));
      segs.push([a.x, a.y, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 1, k]);
    }
  }
  for (let k = 1; k < K; k++) {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if (!keep[k][i]) continue;
      const need = radii[k] * 1.1;
      if (rayLen[i] * reach < need || rayLen[j] * reach < need) continue;
      const al = Math.min(1, (front - need) / 70);
      if (al > 0) segs.push([V[k][i].x, V[k][i].y, V[k][j].x, V[k][j].y, al, k]);
    }
  }
  ctx.lineCap = "round";
  for (const [w, base] of [[3.4, 0.1], [1, 0.82]]) {
    for (const [x0, y0, x1, y1, al, k] of segs) {
      ctx.lineWidth = k <= 1 ? w * 1.4 : w;
      ctx.strokeStyle = `rgba(255,255,255,${base * al})`;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  // crushed glass at the impact
  const sc = Math.min(1, age / 70);
  ctx.lineWidth = 0.6;
  for (const s of h.splinters) {
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.moveTo(P.x + Math.cos(s.a) * s.r0, P.y + Math.sin(s.a) * s.r0);
    const r1 = s.r0 + (s.r1 - s.r0) * sc;
    ctx.lineTo(P.x + Math.cos(s.a) * r1, P.y + Math.sin(s.a) * r1);
    ctx.stroke();
  }
  for (const c of h.crush) {
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (P.x + (c.x - P.x) * sc), dpr * (P.y + (c.y - P.y) * sc));
    ctx.beginPath();
    path(ctx, c.pts);
    ctx.fillStyle = c.dark ? `rgba(0,0,0,${c.a * 0.8})` : `rgba(242,244,246,${c.a})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * c.a})`;
    ctx.stroke();
  }

  // a few chips spray off and fall
  if (age < 900) {
    const t = age / 1000;
    const fade = 1 - age / 900;
    for (const d of h.debris) {
      const x = P.x + d.vx * t, y = P.y + d.vy * t + 0.5 * G * t * t;
      ctx.setTransform(dpr, 0, 0, dpr, dpr * x, dpr * y);
      ctx.rotate(d.wr * t);
      ctx.beginPath();
      path(ctx, d.pts);
      ctx.fillStyle = `rgba(245,246,248,${0.9 * fade})`;
      ctx.fill();
    }
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
