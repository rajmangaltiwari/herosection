/* The bay at Villa Ponente, drawn in SVG.
   Every colour is a CSS variable, so the hero can move it from golden hour to night. */

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(21);
const f = (n) => Math.round(n * 10) / 10;

const HORIZON = 600;
export const SUN_X = 820;

const STARS = Array.from({ length: 110 }, () => ({ x: f(r() * 1600), y: f(r() * 520), s: f(0.6 + r() * 1.6), d: f(2 + r() * 4) }));
// falling stars: start point, travel, timing (seconds)
const SHOOTERS = [
  { x: 300, y: 50, len: 420, dur: 6, delay: 0.5 },
  { x: 900, y: 30, len: 360, dur: 8, delay: 3.2 },
  { x: 1150, y: 120, len: 300, dur: 7, delay: 5.6 },
  { x: 120, y: 180, len: 340, dur: 9, delay: 2.1 },
  { x: 650, y: 90, len: 280, dur: 10, delay: 7.4 },
];

const GLINTS = Array.from({ length: 70 }, () => {
  const y = HORIZON + 14 + r() * 380;
  const depth = (y - HORIZON) / 400;
  return { x: f(r() * 1600), y: f(y), w: f(8 + r() * 26 * (0.5 + depth)), d: f(1.5 + r() * 3), o: f(r() * 3) };
});
const REFLECTION = Array.from({ length: 22 }, (_, i) => {
  const y = HORIZON + 10 + i * 15 + i * i * 0.35;
  return { y: f(y), w: f(150 - i * 4.5 + r() * 40), x: f((r() - 0.5) * 30) };
});

// villa windows: [x, y] inside the villa group, lit threshold
const WINDOWS = [];
const tiers = [
  { y: 92, xs: [250, 300, 350, 400, 450] },
  { y: 172, xs: [170, 220, 270, 320, 370, 420, 470] },
  { y: 252, xs: [110, 160, 210, 260, 310, 360, 410, 460] },
  { y: 330, xs: [380, 430, 480] },
];
tiers.forEach((t) => t.xs.forEach((x) => WINDOWS.push({ x, y: t.y, at: f(0.58 + r() * 0.32) })));

const CYPRESS = [
  [70, 380, 120], [130, 340, 150], [210, 400, 110], [300, 440, 90], [52, 540, 140], [150, 560, 130], [250, 600, 100],
];
const BUSHES = [
  [120, 470, 34], [330, 520, 28], [440, 560, 26], [70, 700, 40], [210, 760, 34], [380, 690, 30], [1180, 690, 34], [1320, 700, 30], [1470, 690, 36], [1560, 720, 30], [1090, 760, 26],
];
const FLOWERS = [
  [70, 300], [130, 220], [480, 222], [20, 360], [410, 340], [300, 290],
];

function Cloud({ x, y, s = 1 }) {
  // stacked pills, lit along the top edge
  const pills = [
    [0, 0, 240], [40, -22, 150], [-30, 22, 190], [70, 22, 200],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pills.map(([px, py, w], i) => (
        <g key={i}>
          <rect x={px} y={py} width={w} height="20" rx="10" style={{ fill: "var(--cloud)" }} />
          <rect x={px + 8} y={py} width={w - 16} height="5" rx="2.5" style={{ fill: "var(--cloud-lit)" }} />
        </g>
      ))}
    </g>
  );
}

export default function Scene() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky0)" }} />
          <stop offset="0.38" style={{ stopColor: "var(--sky1)" }} />
          <stop offset="0.72" style={{ stopColor: "var(--sky2)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky3)" }} />
        </linearGradient>
        <radialGradient id="ss-glow">
          <stop offset="0" style={{ stopColor: "var(--sun)", stopOpacity: 0.95 }} />
          <stop offset="0.35" style={{ stopColor: "var(--sun)", stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: "var(--sun)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="ss-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sea0)" }} />
          <stop offset="1" style={{ stopColor: "var(--sea1)" }} />
        </linearGradient>
        <linearGradient id="ss-hill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--hill-far)" }} />
          <stop offset="1" style={{ stopColor: "var(--hill-near)" }} />
        </linearGradient>
        <radialGradient id="ss-warm">
          <stop offset="0" stopColor="#ffd98f" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb85c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ss-moon">
          <stop offset="0" stopColor="#fff4d6" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff4d6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ss-trail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.95" />
        </linearGradient>
        <filter id="ss-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <mask id="ss-crescent" maskUnits="userSpaceOnUse" x="400" y="95" width="140" height="140">
          <rect x="400" y="95" width="140" height="140" fill="#fff" />
          <circle cx="484" cy="155" r="27" fill="#000" />
        </mask>
        <clipPath id="ss-above">
          <rect width="1600" height={HORIZON} />
        </clipPath>
      </defs>

      {/* sky */}
      <rect width="1600" height={HORIZON + 2} fill="url(#ss-sky)" />
      <g style={{ opacity: "var(--stars)" }}>
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff8e8" className="ss-twinkle" style={{ animationDuration: `${s.d}s` }} />
        ))}
      </g>

      <g style={{ opacity: "var(--stars)" }} fill="#fffaf0">
        {[[520, 120], [1030, 90], [1380, 170], [240, 120], [700, 230], [1220, 60], [90, 70], [880, 300], [1500, 330], [610, 40]].map(([x, y], i) => (
          <g key={i} className="ss-sparkle" style={{ animationDuration: `${2.4 + i * 0.7}s`, animationDelay: `-${i * 0.9}s` }}>
            <circle cx={x} cy={y} r="2.2" />
            <rect x={x - 7} y={y - 0.6} width="14" height="1.2" opacity="0.7" />
            <rect x={x - 0.6} y={y - 7} width="1.2" height="14" opacity="0.7" />
          </g>
        ))}
        {SHOOTERS.map((m, i) => (
          <g
            key={i}
            className="ss-shoot"
            style={{ "--sx": `${m.x}px`, "--sy": `${m.y}px`, "--ex": `${m.x + m.len}px`, "--ey": `${m.y + m.len * 0.36}px`, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }}
          >
            <rect x="-150" y="-1" width="150" height="2" rx="1" fill="url(#ss-trail)" />
            <circle cx="0" cy="0" r="2.4" fill="#fff" />
            <circle cx="0" cy="0" r="7" fill="#fff" opacity="0.25" />
          </g>
        ))}
      </g>

      {/* moon */}
      <g style={{ opacity: "var(--moon)", transform: "translateY(var(--moon-y))" }}>
        <circle cx="470" cy="165" r="130" fill="url(#ss-moon)" />
        <circle cx="470" cy="165" r="44" fill="#fff4d6" opacity="0.08" />
        {/* crescent: a real cut-out, so the sky shows through */}
        <circle cx="470" cy="165" r="30" fill="#fff6dc" mask="url(#ss-crescent)" />
      </g>

      {/* sun, setting into the sea */}
      <g clipPath="url(#ss-above)">
        <g style={{ transform: "translateY(var(--sun-y))" }}>
          <circle cx={SUN_X} cy="0" r="330" fill="url(#ss-glow)" style={{ opacity: "var(--glow)" }} />
          <circle cx={SUN_X} cy="0" r="48" style={{ fill: "var(--sun)" }} />
        </g>
      </g>

      {/* clouds */}
      <g style={{ transform: "translateX(var(--cloud-x))" }}>
        <Cloud x={60} y={240} s={1.1} />
        <Cloud x={1150} y={210} s={0.95} />
        <Cloud x={980} y={500} s={0.55} />
        <Cloud x={430} y={140} s={0.5} />
      </g>

      {/* birds */}
      <g fill="none" strokeWidth="2.4" strokeLinecap="round" style={{ stroke: "var(--bird)", opacity: "var(--birds)" }}>
        <path d="M620 400 q8 -8 16 0 q8 -8 16 0" />
        <path d="M660 428 q6 -6 12 0 q6 -6 12 0" />
        <path d="M600 444 q5 -5 10 0 q5 -5 10 0" />
      </g>

      {/* sea */}
      <rect y={HORIZON} width="1600" height="400" fill="url(#ss-sea)" />
      <g style={{ opacity: "var(--refl)" }}>
        {REFLECTION.map((d, i) => (
          <rect key={i} x={SUN_X - d.w / 2 + d.x} y={d.y} width={d.w} height={3 + i * 0.25} rx="2" style={{ fill: "var(--sun)" }} opacity={1 - i / 26} />
        ))}
      </g>
      <g>
        {GLINTS.map((g, i) => (
          <rect key={i} x={g.x} y={g.y} width={g.w} height="2.2" rx="1.1" style={{ fill: "var(--glint)", animationDuration: `${g.d}s`, animationDelay: `-${g.o}s` }} className="ss-glint" />
        ))}
      </g>

      {/* distant headland + lighthouse */}
      <path d="M700 604 C 760 586, 900 584, 980 604 Z" style={{ fill: "var(--hill-far)" }} />
      <rect x="866" y="560" width="9" height="34" style={{ fill: "var(--villa)" }} />
      <rect x="864" y="556" width="13" height="6" style={{ fill: "var(--villa-shade)" }} />
      <g style={{ opacity: "var(--lights)" }}>
        <circle cx="870" cy="553" r="18" fill="url(#ss-warm)" />
        <g className="ss-beam" style={{ transformOrigin: "870px 553px" }}>
          <polygon points="870,553 560,505 560,600" fill="#ffe7a8" opacity="0.28" filter="url(#ss-soft)" />
        </g>
      </g>

      {/* left hills with cypress */}
      <path d="M0 260 C 180 230, 360 300, 520 450 C 600 525, 660 580, 720 606 L 0 606 Z" fill="url(#ss-hill)" />
      <path d="M0 260 C 180 230, 360 300, 520 450 C 600 525, 660 580, 720 606" fill="none" strokeWidth="3" style={{ stroke: "var(--rim)" }} />
      <path d="M0 520 C 200 480, 420 560, 560 700 C 640 780, 700 880, 740 1000 L 0 1000 Z" style={{ fill: "var(--hill-near)" }} />
      <path d="M0 520 C 200 480, 420 560, 560 700 C 640 780, 700 880, 740 1000" fill="none" strokeWidth="2.5" style={{ stroke: "var(--rim)" }} opacity="0.7" />
      {CYPRESS.map(([x, y, h], i) => (
        <ellipse key={i} cx={x} cy={y - h / 2} rx={h * 0.11} ry={h / 2} style={{ fill: "var(--cypress)" }} />
      ))}

      {/* right shore */}
      <path d="M980 1000 C 1040 820, 1160 690, 1600 650 L 1600 1000 Z" style={{ fill: "var(--hill-near)" }} />
      <path d="M1040 660 C 1200 610, 1420 600, 1600 600 L 1600 700 C 1400 690, 1200 690, 1040 700 Z" style={{ fill: "var(--hill-far)" }} />
      {BUSHES.map(([x, y, s], i) => (
        <g key={i} style={{ fill: "var(--bush)" }}>
          <circle cx={x} cy={y} r={s * 0.55} />
          <circle cx={x + s * 0.45} cy={y + s * 0.1} r={s * 0.45} />
          <circle cx={x - s * 0.45} cy={y + s * 0.12} r={s * 0.4} />
          <rect x={x - s * 0.85} y={y + s * 0.1} width={s * 1.7} height={s * 0.42} rx={s * 0.2} />
        </g>
      ))}

      {/* the villa */}
      <g transform="translate(1040 270)">
        {[
          [0, 300, 560, 100],
          [60, 220, 500, 90],
          [120, 140, 440, 90],
          [210, 62, 350, 88],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} style={{ fill: "var(--villa)" }} />
            <rect x={x} y={y} width="16" height={h} style={{ fill: "var(--villa-shade)" }} />
            <rect x={x} y={y + h - 6} width={w} height="6" style={{ fill: "var(--villa-shade)" }} opacity="0.6" />
          </g>
        ))}
        {/* dome + cross */}
        <path d="M250 62 a50 50 0 0 1 100 0 Z" style={{ fill: "var(--dome)" }} />
        <rect x="298" y="-6" width="4" height="20" style={{ fill: "var(--villa)" }} />
        <rect x="292" y="0" width="16" height="4" style={{ fill: "var(--villa)" }} />

        {/* windows: dark by day, lit one by one */}
        {WINDOWS.map((w, i) => (
          <g key={i}>
            <path d={`M${w.x} ${w.y + 26} v-16 a8 8 0 0 1 16 0 v16 Z`} style={{ fill: "var(--win)" }} />
            <g data-win={w.at} opacity="0">
              <ellipse cx={w.x + 8} cy={w.y + 16} rx="26" ry="24" fill="url(#ss-warm)" opacity="0.55" />
              <path d={`M${w.x} ${w.y + 26} v-16 a8 8 0 0 1 16 0 v16 Z`} fill="#ffd98c" />
              <path d={`M${w.x + 3} ${w.y + 24} v-12 a5 5 0 0 1 10 0 v12 Z`} fill="#fff1c9" opacity="0.7" />
            </g>
          </g>
        ))}

        {/* pool */}
        <rect x="40" y="318" width="300" height="10" rx="3" style={{ fill: "var(--pool)" }} />
        <rect x="40" y="318" width="300" height="10" rx="3" fill="#8ff0ff" style={{ opacity: "var(--lights)" }} filter="url(#ss-soft)" />
        <rect x="40" y="318" width="300" height="10" rx="3" fill="#9ff3ff" style={{ opacity: "var(--lights)" }} />

        {/* string lights */}
        <path d="M-20 300 Q 140 340 300 300 T 600 300" fill="none" strokeWidth="1.2" style={{ stroke: "var(--villa-shade)" }} />
        <g style={{ opacity: "var(--lights)" }}>
          {Array.from({ length: 15 }, (_, i) => {
            const t = i / 14;
            const x = -20 + t * 620;
            const y = 300 + Math.sin(t * Math.PI * 2) * 18;
            return (
              <g key={i}>
                <circle cx={f(x)} cy={f(y + 6)} r="9" fill="url(#ss-warm)" opacity="0.6" />
                <circle cx={f(x)} cy={f(y + 6)} r="2.6" fill="#fff0c2" />
              </g>
            );
          })}
        </g>

        {/* bougainvillea */}
        {FLOWERS.map(([x, y], i) => (
          <g key={i}>
            {[[0, 0, 13], [14, -6, 10], [-12, 6, 10], [8, 10, 9], [-4, -10, 8]].map(([dx, dy, rr], k) => (
              <circle key={k} cx={x + dx} cy={y + dy} r={rr} style={{ fill: k % 2 ? "var(--flower)" : "var(--flower-2)" }} />
            ))}
          </g>
        ))}
      </g>

      {/* sailboat */}
      <g className="ss-bob">
        <g transform="translate(700 800)">
          <ellipse cx="22" cy="62" rx="44" ry="5" fill="#000" opacity="0.15" />
          <path d="M-20 52 L 62 52 L 52 62 L -8 62 Z" style={{ fill: "var(--hull)" }} />
          <path d="M22 -40 L 22 48 L -16 48 Z" style={{ fill: "var(--sail)" }} />
          <path d="M26 -30 L 26 48 L 56 48 Z" style={{ fill: "var(--sail-2)" }} />
          <g style={{ opacity: "var(--lights)" }}>
            <circle cx="22" cy="-44" r="16" fill="url(#ss-warm)" />
            <circle cx="22" cy="-44" r="2.6" fill="#fff0c2" />
            {[72, 82, 92, 102, 112].map((y, i) => (
              <rect key={y} x={22 - (10 - i * 1.5)} y={y} width={20 - i * 3} height="2.4" rx="1.2" fill="#ffd98c" opacity={0.75 - i * 0.12} className="ss-glint" />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}
