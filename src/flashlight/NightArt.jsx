/* A night forest with a lit A-frame cabin, drawn in SVG.
   Generated with a seeded random so server and client markup match. */

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => n.toFixed(1);

/** Jagged pine silhouette as a path string. */
function pine(x, base, h, w, tiers = 6) {
  const right = [];
  for (let i = 1; i <= tiers; i++) {
    const ty = base - h + (h * 0.9 * i) / tiers;
    const tw = (w * (0.22 + (0.78 * i) / tiers)) / 2;
    right.push([x + tw, ty]);
    if (i < tiers) right.push([x + tw * 0.42, ty - h * 0.025]);
  }
  const lastY = right[right.length - 1][1];
  const trunk = Math.max(2, w * 0.045);
  right.push([x + trunk, lastY], [x + trunk, base]);
  const left = right.map(([px, py]) => [2 * x - px, py]).reverse();
  const pts = [[x, base - h], ...right, ...left];
  return "M" + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join("L") + "Z";
}

const r = rng(7);

const STARS = Array.from({ length: 70 }, () => ({
  x: r() * 1000,
  y: r() * 420,
  s: 0.6 + r() * 1.4,
  o: 0.25 + r() * 0.6,
  d: 2 + r() * 4,
}));

const FAR = Array.from({ length: 46 }, (_, i) => {
  const x = (i / 45) * 1040 - 20 + (r() - 0.5) * 18;
  return pine(x, 770 + r() * 30, 170 + r() * 110, 80 + r() * 50, 5);
});

const MID = [];
for (let i = 0; i < 26; i++) {
  const x = (i / 25) * 1060 - 30 + (r() - 0.5) * 20;
  if (x > 440 && x < 770) continue; // keep the cabin clear
  MID.push(pine(x, 860 + r() * 30, 300 + r() * 140, 120 + r() * 60, 6));
}

const NEAR = [
  pine(40, 1010, 900, 330, 8),
  pine(170, 1010, 640, 240, 7),
  pine(960, 1010, 940, 340, 8),
  pine(840, 1010, 600, 220, 7),
];

const FIREFLIES = Array.from({ length: 16 }, () => ({
  x: 260 + r() * 640,
  y: 560 + r() * 360,
  dx: (r() - 0.5) * 60,
  dy: (r() - 0.5) * 50,
  d: 4 + r() * 5,
  b: r() * 4,
}));

// lanterns along the trail that winds up to the cabin
const TRAIL = "M330 1010 C 420 960, 560 950, 520 900 S 600 850, 590 835";
const LANTERNS = [
  [380, 985],
  [458, 958],
  [520, 925],
  [548, 885],
  [585, 852],
];

export default function NightArt({ lit, className = "" }) {
  const id = lit ? "lit" : "dim";
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1420" />
          <stop offset="0.55" stopColor="#1d2230" />
          <stop offset="0.8" stopColor="#3a2a1c" />
          <stop offset="1" stopColor="#1a120c" />
        </linearGradient>
        <radialGradient id={`${id}-moon`}>
          <stop offset="0" stopColor="#fff3d6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-warm`}>
          <stop offset="0" stopColor="#ffb257" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#ff8a2b" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ff8a2b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd58a" />
          <stop offset="1" stopColor="#ff9330" />
        </linearGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect width="1000" height="1000" fill={`url(#${id}-sky)`} />

      {STARS.map((s, i) => (
        <circle key={i} cx={f(s.x)} cy={f(s.y)} r={f(s.s)} fill="#f4ead8" opacity={f(s.o)}>
          <animate attributeName="opacity" values={`${f(s.o)};${f(s.o * 0.25)};${f(s.o)}`} dur={`${f(s.d)}s`} repeatCount="indefinite" />
        </circle>
      ))}

      <circle cx="770" cy="170" r="150" fill={`url(#${id}-moon)`} />
      <circle cx="770" cy="170" r="44" fill="#f3e6c8" />
      <circle cx="784" cy="160" r="40" fill="#0d1420" opacity="0.35" />

      {/* warm light the cabin throws into the trees */}
      <ellipse cx="600" cy="760" rx="330" ry="260" fill={`url(#${id}-warm)`} />

      <g fill="#1b2430">{FAR.map((d, i) => <path key={i} d={d} />)}</g>
      <rect y="790" width="1000" height="220" fill="#0c0e10" />

      {/* A-frame cabin */}
      <g>
        <polygon points="455,838 600,560 745,838" fill="#160d08" />
        <polygon points="490,832 600,620 710,832" fill={`url(#${id}-glass)`} />
        <g filter={`url(#${id}-blur)`} opacity="0.8">
          <polygon points="490,832 600,620 710,832" fill="#ffb257" />
        </g>
        <g stroke="#2a160b" strokeWidth="5">
          <line x1="600" y1="620" x2="600" y2="832" />
          <line x1="545" y1="725" x2="545" y2="832" />
          <line x1="655" y1="725" x2="655" y2="832" />
          <line x1="545" y1="725" x2="655" y2="725" />
          <line x1="518" y1="778" x2="682" y2="778" />
        </g>
        <polygon points="440,840 600,540 615,548 462,840" fill="#2a1a10" />
        <polygon points="760,840 600,540 585,548 738,840" fill="#2a1a10" />
        <rect x="430" y="836" width="340" height="10" fill="#1a100a" />
        {/* chimney + smoke */}
        <rect x="660" y="600" width="20" height="60" fill="#160d08" />
        <g fill="#c9b9a6" opacity="0.12">
          <circle cx="670" cy="585" r="10">
            <animate attributeName="cy" values="590;470" dur="6s" repeatCount="indefinite" />
            <animate attributeName="r" values="8;30" dur="6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0" dur="6s" repeatCount="indefinite" />
          </circle>
          <circle cx="676" cy="585" r="10">
            <animate attributeName="cy" values="590;470" dur="6s" begin="3s" repeatCount="indefinite" />
            <animate attributeName="r" values="8;30" dur="6s" begin="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0" dur="6s" begin="3s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>

      <g fill="#0b0e12">{MID.map((d, i) => <path key={i} d={d} />)}</g>

      {/* trail + lanterns */}
      <path d={TRAIL} stroke="#3a2a1a" strokeWidth="26" fill="none" strokeLinecap="round" opacity="0.6" />
      {LANTERNS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="22" fill={`url(#${id}-warm)`}>
            <animate attributeName="opacity" values="1;0.65;1;0.85;1" dur={`${2.2 + i * 0.4}s`} repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y} r="3.2" fill="#ffd690" />
        </g>
      ))}

      <g fill="#040506">{NEAR.map((d, i) => <path key={i} d={d} />)}</g>

      {/* someone is watching */}
      <g transform="translate(150 470)">
        <ellipse cx="-9" cy="0" rx="5" ry="5" fill="#ffc861">
          <animate attributeName="ry" values="5;5;0.6;5;5" keyTimes="0;0.9;0.93;0.96;1" dur="5s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="9" cy="0" rx="5" ry="5" fill="#ffc861">
          <animate attributeName="ry" values="5;5;0.6;5;5" keyTimes="0;0.9;0.93;0.96;1" dur="5s" repeatCount="indefinite" />
        </ellipse>
        {lit && (
          <text x="22" y="-14" fill="#d9c7a8" fontSize="13" fontStyle="italic" opacity="0.8">
            hoo&apos;s there?
          </text>
        )}
      </g>

      {FIREFLIES.map((p, i) => (
        <circle key={i} cx={f(p.x)} cy={f(p.y)} r="2.2" fill="#ffe29a">
          <animate attributeName="cx" values={`${f(p.x)};${f(p.x + p.dx)};${f(p.x)}`} dur={`${f(p.d)}s`} repeatCount="indefinite" />
          <animate attributeName="cy" values={`${f(p.y)};${f(p.y + p.dy)};${f(p.y)}`} dur={`${f(p.d * 1.3)}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;0" dur={`${f(p.d * 0.6)}s`} begin={`${f(p.b)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}
