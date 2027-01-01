/* Procedural koi: a follow-the-leader spine that swims, wanders and comes for food. */

const PALETTES = [
  // kohaku: white with red patches
  { base: "#f3ede2", belly: "#ffffff", spots: ["#d9401c", "#c8361a"], fin: "rgba(250,240,230,.55)" },
  // yamabuki gold
  { base: "#d89a35", belly: "#f4cf7c", spots: ["#a8621d", "#f0c066"], fin: "rgba(240,190,100,.5)" },
  // orange & ink
  { base: "#c9642a", belly: "#e89a55", spots: ["#2a1a14", "#3a2318"], fin: "rgba(220,130,70,.45)" },
];

const SEGS = 14;

export function createKoi(W, H, i, rnd) {
  const len = Math.max(110, Math.min(250, Math.min(W, H) * 0.3)) * (0.82 + rnd() * 0.3);
  const x = W * (0.2 + rnd() * 0.65);
  const y = H * (0.2 + rnd() * 0.6);
  const ang = rnd() * Math.PI * 2;
  const pts = [];
  for (let k = 0; k < SEGS; k++) pts.push({ x: x - Math.cos(ang) * k * (len / SEGS), y: y - Math.sin(ang) * k * (len / SEGS) });
  const pal = PALETTES[i % PALETTES.length];
  // spots fixed along the body: [spine index, side offset -1..1, size]
  const spots = Array.from({ length: 5 + Math.floor(rnd() * 3) }, () => [
    1 + rnd() * (SEGS - 5),
    (rnd() - 0.5) * 1.3,
    0.5 + rnd() * 0.7,
    Math.floor(rnd() * 2),
  ]);
  return { x, y, ang, len, pts, pal, spots, phase: rnd() * 10, swim: rnd() * 6, speed: 1, seed: rnd() * 100 };
}

const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function updateKoi(k, W, H, t, food) {
  // lazy wander
  let turn = (Math.sin(t * 0.31 + k.seed) * 0.6 + Math.sin(t * 0.77 + k.seed * 2) * 0.4) * 0.011;
  let want = 1;

  // drift back toward the pond when wandering too far out
  const m = k.len * 0.4;
  if (k.x < -m || k.x > W + m || k.y < -m || k.y > H + m) {
    const d = wrapAngle(Math.atan2(H / 2 - k.y, W / 2 - k.x) - k.ang);
    turn += Math.max(-0.035, Math.min(0.035, d));
  }

  // food: swim over, quicker
  if (food) {
    const dx = food.x - k.x, dy = food.y - k.y;
    const dist = Math.hypot(dx, dy);
    if (dist > k.len * 0.15) {
      const d = wrapAngle(Math.atan2(dy, dx) - k.ang);
      turn += Math.max(-0.05, Math.min(0.05, d * 0.12));
      want = 2.1;
    } else want = 0.5;
  }

  k.speed += (want - k.speed) * 0.03;
  k.ang += turn;
  const v = k.len * 0.0058 * k.speed;
  k.swim += 0.11 * (0.6 + k.speed * 0.5);

  const perp = k.ang + Math.PI / 2;
  const wig = Math.sin(k.swim) * k.len * 0.018;
  k.x += Math.cos(k.ang) * v;
  k.y += Math.sin(k.ang) * v;

  const p = k.pts;
  p[0].x = k.x + Math.cos(perp) * wig;
  p[0].y = k.y + Math.sin(perp) * wig;
  const seg = k.len / SEGS;
  for (let i = 1; i < SEGS; i++) {
    const dx = p[i].x - p[i - 1].x, dy = p[i].y - p[i - 1].y;
    const d = Math.hypot(dx, dy) || 1;
    p[i].x = p[i - 1].x + (dx / d) * seg;
    p[i].y = p[i - 1].y + (dy / d) * seg;
  }
}

/** Body outline after adding the travelling tail wave. Returns {L, R, C, N, w}. */
function outline(k) {
  const p = k.pts;
  const C = [], N = [], w = [];
  for (let i = 0; i < SEGS; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(SEGS - 1, i + 1)];
    let nx = -(b.y - a.y), ny = b.x - a.x;
    const d = Math.hypot(nx, ny) || 1;
    nx /= d; ny /= d;
    const u = i / (SEGS - 1);
    const sway = Math.sin(k.swim - i * 0.45) * k.len * 0.03 * u * u;
    C.push({ x: p[i].x + nx * sway, y: p[i].y + ny * sway });
    N.push({ x: nx, y: ny });
    const prof = u < 0.28 ? 0.6 + (u / 0.28) * 0.4 : 1 - Math.pow((u - 0.28) / 0.72, 1.15) * 0.86;
    w.push(k.len * 0.105 * prof);
  }
  return { C, N, w };
}

function bodyPath(ctx, o) {
  const { C, N, w } = o;
  ctx.beginPath();
  for (let i = 0; i < SEGS; i++) ctx.lineTo(C[i].x + N[i].x * w[i], C[i].y + N[i].y * w[i]);
  for (let i = SEGS - 1; i >= 0; i--) ctx.lineTo(C[i].x - N[i].x * w[i], C[i].y - N[i].y * w[i]);
  // rounded snout
  const h = C[0], h1 = C[1];
  const fx = h.x - h1.x, fy = h.y - h1.y, fd = Math.hypot(fx, fy) || 1;
  ctx.quadraticCurveTo(h.x + (fx / fd) * w[0] * 1.6, h.y + (fy / fd) * w[0] * 1.6, h.x + N[0].x * w[0], h.y + N[0].y * w[0]);
  ctx.closePath();
}

export function drawKoiShadow(ctx, k, ox, oy) {
  const o = outline(k);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.fillStyle = "rgba(0,12,10,.32)";
  bodyPath(ctx, o);
  ctx.fill();
  ctx.restore();
}

export function drawKoi(ctx, k) {
  const o = outline(k);
  const { C, N, w } = o;
  const pal = k.pal;
  const tail = C[SEGS - 1], pre = C[SEGS - 3];
  const ta = Math.atan2(tail.y - pre.y, tail.x - pre.x);

  // tail fin
  ctx.fillStyle = pal.fin;
  const tl = k.len * 0.24;
  const spread = 0.55 + Math.sin(k.swim * 1.3) * 0.1;
  ctx.beginPath();
  ctx.moveTo(tail.x, tail.y);
  ctx.quadraticCurveTo(
    tail.x + Math.cos(ta + spread * 0.5) * tl * 0.7, tail.y + Math.sin(ta + spread * 0.5) * tl * 0.7,
    tail.x + Math.cos(ta + spread) * tl, tail.y + Math.sin(ta + spread) * tl,
  );
  ctx.quadraticCurveTo(
    tail.x + Math.cos(ta) * tl * 0.6, tail.y + Math.sin(ta) * tl * 0.6,
    tail.x + Math.cos(ta - spread) * tl, tail.y + Math.sin(ta - spread) * tl,
  );
  ctx.quadraticCurveTo(
    tail.x + Math.cos(ta - spread * 0.5) * tl * 0.7, tail.y + Math.sin(ta - spread * 0.5) * tl * 0.7,
    tail.x, tail.y,
  );
  ctx.fill();

  // pectoral fins
  const fi = 3;
  const fa = Math.atan2(C[fi - 1].y - C[fi + 1].y, C[fi - 1].x - C[fi + 1].x);
  const flap = Math.sin(k.swim * 0.8) * 0.25;
  for (const side of [1, -1]) {
    ctx.save();
    ctx.translate(C[fi].x + N[fi].x * w[fi] * side * 0.8, C[fi].y + N[fi].y * w[fi] * side * 0.8);
    ctx.rotate(fa + Math.PI + side * (0.9 + flap));
    ctx.beginPath();
    ctx.ellipse(k.len * 0.07, 0, k.len * 0.085, k.len * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // body
  bodyPath(ctx, o);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = pal.base;
  ctx.fill();
  // patches
  for (const [si, side, size, ci] of k.spots) {
    const i = Math.min(SEGS - 2, Math.floor(si));
    const r = w[i] * size * 1.5;
    ctx.fillStyle = pal.spots[ci];
    ctx.beginPath();
    ctx.ellipse(C[i].x + N[i].x * w[i] * side, C[i].y + N[i].y * w[i] * side, r * 1.3, r, Math.atan2(N[i].y, N[i].x), 0, Math.PI * 2);
    ctx.fill();
  }
  // back sheen + side shading
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < SEGS - 2; i++) ctx.lineTo(C[i].x, C[i].y);
  ctx.strokeStyle = "rgba(255,255,255,.22)";
  ctx.lineWidth = w[3] * 0.55;
  ctx.stroke();
  for (const side of [1, -1]) {
    ctx.beginPath();
    for (let i = 0; i < SEGS; i++) ctx.lineTo(C[i].x + N[i].x * w[i] * side, C[i].y + N[i].y * w[i] * side);
    ctx.strokeStyle = "rgba(0,0,0,.22)";
    ctx.lineWidth = w[3] * 0.5;
    ctx.stroke();
  }
  ctx.restore();

  // eyes
  ctx.fillStyle = "#120c08";
  for (const side of [1, -1]) {
    ctx.beginPath();
    ctx.arc(C[0].x + N[0].x * w[0] * 0.62 * side, C[0].y + N[0].y * w[0] * 0.62 * side, Math.max(1.4, k.len * 0.011), 0, Math.PI * 2);
    ctx.fill();
  }
}
