/**
 * The home page's journey scene: one side-on panorama of a desert town at a
 * single viewpoint. Depth comes from layers that pale toward the horizon
 * (a far range and the mosque skyline in haze, far dunes with a caravan,
 * the ground the road runs along, dark foreground dunes) and the light
 * comes from one side: the sun is on the right, so every right-facing
 * slope and wall is lit and every left one is in shade. No outlines: form
 * is in the fills.
 *
 * Every colour is a --sc-* variable (globals.css), so each reading theme is
 * a time of day. There are two compositions, the wide panorama and a tall
 * one for phones (TallArt); the stops' positions are exported for the HTML
 * markers laid over the art.
 */

export type Pt = [number, number];
export type Layout = { w: number; h: number; stops: Pt[]; quran: Pt };

export const SCENE: Layout = {
  w: 1600,
  h: 700,
  stops: [
    [235, 559],
    [500, 506],
    [722, 540],
    [1135, 515],
    [1372, 470],
  ],
  quran: [1012, 258],
};

// The road along the ground, left to right; it crosses the wadi on the bridge.
const ROAD: Pt[] = [
  [-60, 590],
  [95, 577],
  [235, 559],
  [500, 506],
  [722, 540],
  [890, 531],
  [1030, 528],
  [1135, 515],
  [1372, 470],
  [1660, 452],
];

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
function smooth(p: Pt[]) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i],
      b = p[i],
      c = p[i + 1],
      e = p[i + 2] ?? c;
    const c1: Pt = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2: Pt = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return d;
}

const f = (n: number) => n.toFixed(1);
const v = (name: string) => `var(--sc-${name})`;

/* ---------- nature ---------- */

/**
 * A dune: its body in shade, and the slope that faces the sun (right) lit,
 * split along a soft crest line.
 */
function Dune({ x0, x1, cx, cy, base, lit, shade }: { x0: number; x1: number; cx: number; cy: number; base: number; lit: string; shade: string }) {
  const body = `M${x0} ${base} C${x0 + (cx - x0) * 0.45} ${base} ${cx - (cx - x0) * 0.35} ${cy} ${cx} ${cy} C${cx + (x1 - cx) * 0.35} ${cy} ${x1 - (x1 - cx) * 0.45} ${base} ${x1} ${base} Z`;
  const facet = `M${cx} ${cy} C${cx + (x1 - cx) * 0.35} ${cy} ${x1 - (x1 - cx) * 0.45} ${base} ${x1} ${base} L${cx + (x1 - cx) * 0.2} ${base} C${cx + (x1 - cx) * 0.12} ${cy + (base - cy) * 0.55} ${cx + (x1 - cx) * 0.04} ${cy + (base - cy) * 0.2} ${cx} ${cy} Z`;
  return (
    <g>
      <path d={body} fill={shade} />
      <path d={facet} fill={lit} />
    </g>
  );
}

/**
 * A date palm, drawn from its parts: a tapering, ringed trunk that leans,
 * and fronds whose leaflets hang from an arching midrib. Fronds on the
 * sunny side are lit.
 */
function Palm({ x, y, s = 1, lean = 1, h = 150 }: { x: number; y: number; s?: number; lean?: number; h?: number }) {
  const top: Pt = [16 * lean, -h];
  const ctl: Pt = [-12 * lean, -h * 0.55];
  const q = (t: number): Pt => [2 * (1 - t) * t * ctl[0] + t * t * top[0], 2 * (1 - t) * t * ctl[1] + t * t * top[1]];
  const left: Pt[] = [],
    right: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      p = q(t),
      w = 7 - 3.6 * t;
    left.push([p[0] - w, p[1]]);
    right.push([p[0] + w, p[1]]);
  }
  const trunk = `M${left.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} L${right
    .reverse()
    .map((p) => `${f(p[0])} ${f(p[1])}`)
    .join(' L')} Z`;
  const rings = Array.from({ length: 9 }, (_, i) => {
    const p = q((i + 1) / 10.5);
    const w = 7 - 3.6 * ((i + 1) / 10.5);
    return `M${f(p[0] - w)} ${f(p[1])} q${f(w)} 3 ${f(w * 2)} 0`;
  }).join(' ');

  // Fronds: angle (0 = right, negative = up), length, droop.
  const FRONDS: [number, number, number][] = [
    [-172, 86, 0.55],
    [-146, 96, 0.4],
    [-118, 84, 0.2],
    [-92, 70, 0.05],
    [-64, 86, 0.2],
    [-34, 98, 0.42],
    [-6, 88, 0.6],
    [160, 72, 0.7],
    [22, 70, 0.75],
  ];
  const fronds = FRONDS.map(([deg, L, droop], k) => {
    const a = (deg * Math.PI) / 180;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const E: Pt = [top[0] + dx * L, top[1] + dy * L + droop * L * 0.9];
    const C: Pt = [top[0] + dx * L * 0.55, top[1] + dy * L * 0.55 - L * 0.22];
    const B = (t: number): Pt => [
      (1 - t) ** 2 * top[0] + 2 * (1 - t) * t * C[0] + t * t * E[0],
      (1 - t) ** 2 * top[1] + 2 * (1 - t) * t * C[1] + t * t * E[1],
    ];
    let leaves = '';
    for (let i = 2; i <= 13; i++) {
      const t = i / 14,
        p = B(t),
        p2 = B(t + 0.01);
      let tx = p2[0] - p[0],
        ty = p2[1] - p[1];
      const n = Math.hypot(tx, ty) || 1;
      tx /= n;
      ty /= n;
      const len = L * 0.24 * (1 - 0.55 * t);
      for (const side of [1, -1]) {
        // Leaflets leave the midrib at an angle and hang with gravity.
        let lx = tx * 0.35 + -ty * side,
          ly = ty * 0.35 + tx * side + 0.9;
        const m = Math.hypot(lx, ly);
        lx /= m;
        ly /= m;
        leaves += `M${f(p[0])} ${f(p[1])} l${f(lx * len)} ${f(ly * len)} `;
      }
    }
    const sunny = dx > -0.2;
    return (
      <g key={k} stroke={sunny ? v('palm1') : v('palm2')} strokeLinecap="round" fill="none">
        <path d={leaves} strokeWidth={2.6} />
        <path d={`M${f(top[0])} ${f(top[1])} Q${f(C[0])} ${f(C[1])} ${f(E[0])} ${f(E[1])}`} strokeWidth={2.4} />
      </g>
    );
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={trunk} fill={v('trunk')} />
      <path d={rings} stroke={v('trunk-dk')} strokeWidth={1.4} fill="none" opacity={0.7} />
      {fronds}
      <g fill={v('trunk-dk')}>
        <circle cx={top[0] - 3} cy={top[1] + 8} r={3.4} />
        <circle cx={top[0] + 3} cy={top[1] + 9} r={3.4} />
        <circle cx={top[0]} cy={top[1] + 12} r={3.2} />
      </g>
    </g>
  );
}

function Camel({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={v('camel')} stroke={v('camel')} strokeLinecap="round">
      <path
        d="M4 -16 C4 -22 8 -25 12 -24 C15 -33 22 -34 25 -26 C27 -31 33 -31 34 -25 L37 -25 C38 -31 41 -36 45 -37 L49 -36 L49 -33 L46 -33 C44 -30 43 -26 41 -22 C39 -18 36 -16 33 -15 L10 -15 C7 -15 5 -15 4 -16 Z"
        strokeWidth={0.6}
      />
      <path d="M8 -15 L7 0 M12 -15 L13 0 M30 -15 L29 0 M34 -15 L35 0" strokeWidth={1.8} fill="none" />
      <path d="M4 -17 C1 -16 0 -12 1 -9" strokeWidth={1} fill="none" />
    </g>
  );
}

function Grass({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 0 C-2 -8 -6 -14 -10 -17 M2 0 C2 -9 1 -16 -1 -22 M4 0 C6 -8 9 -13 14 -15 M6 0 C8 -6 12 -9 17 -9"
      stroke={v('grass')}
      strokeWidth={1.6}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Cloud({ x, y, w, o = 1 }: { x: number; y: number; w: number; o?: number }) {
  return (
    <path
      d={`M${x} ${y} h${w} c${w * 0.06} 0 ${w * 0.06} -9 0 -9 h-${w * 0.18} c-2 -12 -${w * 0.16} -14 -${w * 0.2} -4 c-${w * 0.04} -10 -${w * 0.2} -10 -${w * 0.22} 1 h-${w * 0.4} c-${w * 0.05} 0 -${w * 0.05} 12 0 12 z`}
      fill={v('cloud')}
      opacity={o}
    />
  );
}

/* ---------- buildings ---------- */

/** The town gate: two crenellated towers and a horseshoe arch between them. */
function Gate({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const cren = (x0: number, x1: number, top: number) =>
    Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => <rect key={i} x={x0 + i * 14 + 2} y={top - 9} width={8} height={10} />);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g fill={v('wall')}>
        <rect x={-84} y={-158} width={56} height={158} />
        <rect x={28} y={-158} width={56} height={158} />
        <rect x={-28} y={-120} width={56} height={120} />
        {cren(-84, -28, -158)}
        {cren(28, 84, -158)}
        {cren(-28, 28, -120)}
      </g>
      {/* lit right faces, shaded left */}
      <rect x={-36} y={-158} width={8} height={158} fill={v('wall-lit')} />
      <rect x={76} y={-158} width={8} height={158} fill={v('wall-lit')} />
      <rect x={-84} y={-158} width={6} height={158} fill={v('wall-sh')} />
      <rect x={28} y={-158} width={6} height={158} fill={v('wall-sh')} />
      <rect x={-88} y={-140} width={64} height={5} fill={v('wall-sh')} />
      <rect x={24} y={-140} width={64} height={5} fill={v('wall-sh')} />
      {/* the arch, with a band of voussoirs */}
      <path d="M-38 0 V-62 C-44 -114 44 -114 38 -62 V0 Z" fill={v('wall-sh')} />
      <path d="M-29 0 V-60 C-34 -100 34 -100 29 -60 V0 Z" fill={v('wall-dk')} />
      <path d="M-29 0 V-60 C-34 -100 34 -100 29 -60" fill="none" stroke={v('wall-lit')} strokeWidth={1.4} strokeDasharray="5 6" opacity={0.6} />
      {/* windows and the star over the arch */}
      <path d="M-62 -112 v-14 a6 6 0 0 1 12 0 v14z M50 -112 v-14 a6 6 0 0 1 12 0 v14z" fill={v('wall-dk')} />
      <g transform="translate(0 -104)" fill={v('wall-sh')}>
        <rect x={-6} y={-6} width={12} height={12} />
        <rect x={-6} y={-6} width={12} height={12} transform="rotate(45)" />
      </g>
    </g>
  );
}

/** A market stall: striped awning with a scalloped edge, a counter with goods. */
function Stall({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const strips = Array.from({ length: 6 }, (_, i) => {
    const a = -62 + i * 20.7,
      b = a + 20.7;
    return <path key={i} d={`M${f(a * 0.82)} -118 L${f(b * 0.82)} -118 L${f(b)} -92 L${f(a)} -92 Z`} fill={i % 2 ? v('awn2') : v('awn1')} />;
  });
  const scallops = Array.from({ length: 6 }, (_, i) => (
    <path key={i} d={`M${f(-62 + i * 20.7)} -92 a10.35 9 0 0 0 20.7 0 z`} fill={i % 2 ? v('awn2') : v('awn1')} />
  ));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-56} y={-118} width={5} height={118} fill={v('wood')} />
      <rect x={51} y={-118} width={5} height={118} fill={v('wood')} />
      {strips}
      {scallops}
      <path d="M-51 -118 L51 -118 L62 -92 L-62 -92 Z" fill="#000" opacity={0.06} />
      {/* goods on the counter */}
      <ellipse cx={-30} cy={-48} rx={11} ry={13} fill={v('awn1')} />
      <rect x={-34} y={-64} width={8} height={6} rx={1} fill={v('awn1')} />
      <ellipse cx={-6} cy={-50} rx={9} ry={15} fill={v('wall-dk')} opacity={0.75} />
      <path d="M12 -38 h28 l-3 -12 h-22 z" fill={v('wood')} />
      <g fill={v('fruit')}>
        <circle cx={19} cy={-53} r={4.5} />
        <circle cx={27} cy={-54} r={4.5} />
        <circle cx={34} cy={-52} r={4.2} />
        <circle cx={23} cy={-59} r={4.2} />
        <circle cx={30} cy={-60} r={4} />
      </g>
      <rect x={-60} y={-38} width={120} height={38} fill={v('wall-sh')} />
      <rect x={-62} y={-41} width={124} height={6} fill={v('wall-lit')} />
      <rect x={-46} y={-30} width={30} height={22} fill={v('wall')} opacity={0.6} />
      <rect x={16} y={-30} width={30} height={22} fill={v('wall')} opacity={0.6} />
    </g>
  );
}

/**
 * A stone bridge in elevation, built into the wadi: its masonry fills the
 * cut between the banks, and through its one arch the far wall of the
 * ravine and the water show.
 */
function Bridge({ x, y, s = 1, water = 'sc-water' }: { x: number; y: number; s?: number; water?: string }) {
  const span = 'M-80 -12 H80 V2 C62 36 46 76 28 96 H-28 C-46 76 -62 36 -78 6 Z';
  const arch = 'M-30 96 V72 C-30 38 30 38 30 72 V96 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the ravine behind, and its stream */}
      <path d="M-76 5 C-60 35 -44 75 -26 95 H26 C44 75 60 35 76 1 Z" fill={v('l1b')} />
      <path d="M-40 84 C-28 96 28 96 40 84 L36 96 H-36 Z" fill={`url(#${water})`} />
      {/* the masonry with its arch cut out */}
      <path d={`${span} ${arch}`} fill={v('wall')} fillRule="evenodd" />
      <path d="M-38 96 V71 C-38 30 38 30 38 71 V96 H30 V72 C30 38 -30 38 -30 72 V96 Z" fill={v('wall-sh')} />
      <path d="M80 2 C62 36 46 76 28 96 H36 C52 74 66 40 80 10 Z" fill={v('wall-lit')} opacity={0.7} />
      <path d="M-62 14 h20 M-14 12 h28 M44 16 h18 M-50 40 h14 M46 42 h12" stroke={v('wall-sh')} strokeWidth={1.4} opacity={0.6} />
      <rect x={-84} y={-14} width={168} height={10} fill={v('wall-lit')} />
      <path d="M-84 -14 h168" stroke={v('wall-sh')} strokeWidth={1.5} />
    </g>
  );
}

/** A teahouse at the edge of town: a domed room and a canopy with lanterns. */
function Cafe({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the room behind */}
      <rect x={-4} y={-104} width={96} height={104} fill={v('wall')} />
      <rect x={84} y={-104} width={8} height={104} fill={v('wall-lit')} />
      <path d="M8 -104 C8 -140 76 -140 76 -104 Z" fill={v('wall')} />
      <path d="M42 -133 C62 -132 76 -122 76 -104 H42 Z" fill={v('wall-lit')} />
      <path d="M42 -133 v-10" stroke={v('wall-sh')} strokeWidth={2} />
      <path d="M30 0 V-44 C30 -64 58 -64 58 -44 V0 Z" fill={v('wall-dk')} />
      <path d="M8 -70 v-12 a6 6 0 0 1 12 0 v12z M68 -70 v-12 a6 6 0 0 1 12 0 v12z" fill={v('wall-dk')} />
      {/* the canopy */}
      <rect x={-96} y={-96} width={4} height={96} fill={v('wood')} />
      <rect x={-14} y={-96} width={4} height={96} fill={v('wood')} />
      <path d="M-104 -94 C-80 -112 -28 -112 -4 -94 C-30 -100 -78 -100 -104 -94 Z" fill={v('awn1')} />
      <path d="M-104 -94 C-78 -100 -30 -100 -4 -94 L-6 -86 C-32 -92 -76 -92 -102 -86 Z" fill={v('awn2')} />
      {[-82, -30].map((lx) => (
        <g key={lx} transform={`translate(${lx} -88)`}>
          <circle cx={0} cy={22} r={16} fill={v('lamp-glow')} />
          <path d="M0 0 V10" stroke={v('wood')} strokeWidth={1.2} />
          <path d="M-5 10 H5 L7 17 L4 27 H-4 L-7 17 Z" fill={v('lamp')} />
        </g>
      ))}
      {/* a low table set for tea, cushions */}
      <rect x={-92} y={-12} width={30} height={12} rx={5} fill={v('awn1')} />
      <rect x={-40} y={-12} width={30} height={12} rx={5} fill={v('awn1')} />
      <rect x={-64} y={-20} width={28} height={4} fill={v('wood')} />
      <path d="M-60 -16 v16 M-40 -16 v16" stroke={v('wood')} strokeWidth={2.4} />
      <path d="M-56 -20 c-1 -8 9 -8 8 0 z M-48 -24 l6 -3" fill={v('wall-dk')} stroke={v('wall-dk')} strokeWidth={1.2} />
    </g>
  );
}

/** The skyline far off: houses, two minarets and the mosque, in haze. */
function Skyline({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const house = (hx: number, w: number, h: number, dome = false, k = 0) => (
    <g key={`${hx}-${k}`}>
      <rect x={hx} y={-h} width={w} height={h} fill={v('city')} />
      <rect x={hx + w - Math.max(4, w * 0.18)} y={-h} width={Math.max(4, w * 0.18)} height={h} fill={v('city-lit')} />
      {dome && <path d={`M${hx + w * 0.2} ${-h} a${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.6} 0z`} fill={v('city')} />}
      <rect x={hx + w * 0.25} y={-h * 0.6} width={Math.max(3, w * 0.14)} height={Math.max(4, w * 0.18)} fill={v('win')} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {house(-250, 46, 62, false, 1)}
      {house(-206, 38, 84, true, 2)}
      {house(-170, 54, 52, false, 3)}
      {house(132, 50, 70, false, 4)}
      {house(180, 40, 92, true, 5)}
      {house(218, 62, 56, false, 6)}
      {/* minarets */}
      {[-104, 104].map((mx) => (
        <g key={mx} transform={`translate(${mx} 0)`}>
          <rect x={-8} y={-196} width={16} height={196} fill={v('city')} />
          <rect x={4} y={-196} width={4} height={196} fill={v('city-lit')} />
          <rect x={-12} y={-150} width={24} height={6} fill={v('city')} />
          <rect x={-11} y={-186} width={22} height={5} fill={v('city')} />
          <path d="M-8 -196 L0 -224 L8 -196Z" fill={v('city')} />
          <path d="M0 -224 L8 -196 H4Z" fill={v('city-lit')} />
          <path d="M0 -224 v-8" stroke={v('city')} strokeWidth={2} />
        </g>
      ))}
      {/* the mosque */}
      <rect x={-84} y={-72} width={168} height={72} fill={v('city')} />
      <rect x={70} y={-72} width={14} height={72} fill={v('city-lit')} />
      <rect x={-42} y={-96} width={84} height={26} fill={v('city')} />
      <path d="M-44 -96 C-48 -138 -10 -146 0 -172 C10 -146 48 -138 44 -96 Z" fill={v('city')} />
      <path d="M0 -172 C10 -146 48 -138 44 -96 H10 C18 -120 10 -150 0 -172 Z" fill={v('city-lit')} />
      <path d="M0 -172 v-14" stroke={v('city')} strokeWidth={2.4} />
      <path d="M-5 -192 a6 6 0 1 0 7 -6 a5 5 0 1 1 -7 6z" fill={v('city')} />
      <path d="M-74 -72 a18 18 0 0 1 36 0z M38 -72 a18 18 0 0 1 36 0z" fill={v('city')} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${-63 + i * 20} -12 v-24 a6 6 0 0 1 12 0 v24z`} fill={v('win')} />
      ))}
    </g>
  );
}

/* ---------- the scene ---------- */

export function SceneArt() {
  const W = SCENE.w,
    H = SCENE.h;
  const road = smooth(ROAD);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="sc-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('haze'), stopOpacity: 0 }} />
          <stop offset="0.7" style={{ stopColor: v('haze'), stopOpacity: 1 }} />
          <stop offset="1" style={{ stopColor: v('haze'), stopOpacity: 0.2 }} />
        </linearGradient>
        <linearGradient id="sc-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('l2a') }} />
          <stop offset="1" style={{ stopColor: v('l2b') }} />
        </linearGradient>
        <linearGradient id="sc-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('water1') }} />
          <stop offset="1" style={{ stopColor: v('water2') }} />
        </linearGradient>
      </defs>

      {/* sky life: thin clouds and a few birds near the sun */}
      <Cloud x={640} y={210} w={220} o={0.8} />
      <Cloud x={1290} y={300} w={170} o={0.6} />
      <Cloud x={180} y={300} w={140} o={0.5} />
      <path d="M1190 236 q6 -6 12 0 q6 -6 12 0 M1222 220 q5 -5 10 0 q5 -5 10 0 M1168 214 q4 -4 8 0 q4 -4 8 0" stroke={v('bird')} strokeWidth={1.6} fill="none" strokeLinecap="round" />

      {/* the far range, then the town in haze */}
      <path
        d="M0 418 C90 400 170 392 260 398 C340 403 380 384 460 380 C560 375 620 396 720 394 C820 392 870 380 960 384 C1080 389 1180 396 1300 390 C1420 384 1500 396 1600 392 V480 H0 Z"
        fill={v('l5')}
      />
      <Skyline x={1150} y={440} s={1} />
      <rect x={0} y={330} width={W} height={150} fill="url(#sc-haze)" />

      {/* far dunes, with a caravan on the crest */}
      <Dune x0={-80} x1={560} cx={250} cy={430} base={500} lit={v('l3a')} shade={v('l3b')} />
      <Dune x0={380} x1={980} cx={700} cy={446} base={505} lit={v('l3a')} shade={v('l3b')} />
      <Dune x0={900} x1={1700} cx={1330} cy={444} base={505} lit={v('l3a')} shade={v('l3b')} />
      <g opacity={0.9}>
        <Camel x={372} y={437} s={0.62} />
        <Camel x={400} y={438} s={0.6} />
        <Camel x={426} y={440} s={0.58} />
      </g>

      {/* the oasis behind the road */}
      <ellipse cx={610} cy={474} rx={92} ry={11} fill="url(#sc-water)" />
      <path d="M560 472 h40 M630 476 h34" stroke={v('water-hi')} strokeWidth={2} strokeLinecap="round" />
      <Palm x={556} y={474} s={0.78} lean={-1} h={150} />
      <Palm x={600} y={470} s={0.62} lean={1} h={140} />
      <Palm x={668} y={472} s={0.86} lean={1} h={160} />
      <Grass x={530} y={476} s={0.8} />
      <Grass x={690} y={478} s={0.7} />

      {/* the ground the road runs on */}
      <path d={`${road} L1660 760 L-60 760 Z`} fill="url(#sc-ground)" />
      <g stroke={v('ripple')} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7}>
        <path d="M60 640 C110 632 160 636 210 630" />
        <path d="M330 600 C390 590 450 596 510 588" />
        <path d="M600 620 C660 610 720 616 780 608" />
        <path d="M1110 600 C1170 590 1230 596 1290 588" />
        <path d="M1400 560 C1450 552 1500 556 1560 550" />
      </g>


      <Gate x={95} y={580} s={1} />
      <Palm x={318} y={548} s={0.7} lean={1} h={150} />
      <Stall x={830} y={532} s={0.95} />
      <Bridge x={960} y={531} />
      <Cafe x={1488} y={461} s={1} />
      <Palm x={1618} y={456} s={0.9} lean={-1} h={160} />
      <Palm x={1244} y={492} s={0.7} lean={1} h={150} />

      {/* the road: its shadowed edge, the surface, the sunlit rim */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={road} stroke={v('path-edge')} strokeWidth={17} transform="translate(0 4)" />
        <path d={road} stroke={v('path')} strokeWidth={14} />
        <path d={road} stroke={v('path-rim')} strokeWidth={2.5} transform="translate(0 -5.5)" />
      </g>

      {/* foreground: the nearest dunes, darker and warmer */}
      <Dune x0={-120} x1={560} cx={140} cy={642} base={720} lit={v('l1a')} shade={v('l1b')} />
      <Dune x0={420} x1={1080} cx={760} cy={664} base={720} lit={v('l1a')} shade={v('l1b')} />
      <Dune x0={1000} x1={1720} cx={1440} cy={636} base={720} lit={v('l1a')} shade={v('l1b')} />
      <Grass x={120} y={652} s={1.2} />
      <Grass x={980} y={690} s={1} />
      <Grass x={1500} y={648} s={1.2} />
      <Grass x={400} y={694} s={0.9} />
    </svg>
  );
}

/* ---------- the tall composition, for phones ---------- */

/**
 * On a phone the road runs top to bottom: from the town gate up by the
 * skyline it switches back and forth down terraces of dune to the teahouse
 * in the foreground. Same side-on view and light as the panorama: each
 * terrace lower down is nearer, so a little larger and warmer, and the
 * ones above pale into the haze.
 */
export const TALL: Layout = {
  w: 390,
  h: 1400,
  stops: [
    [272, 320],
    [128, 562],
    [272, 804],
    [124, 1042],
    [272, 1284],
  ],
  quran: [338, 112],
};

// Level in front of each landmark, switching back down the edges between.
const TALL_ROAD: Pt[] = [
  [-30, 324],
  [92, 322],
  [272, 320],
  [352, 392],
  [374, 490],
  [336, 560],
  [220, 563],
  [128, 562],
  [40, 640],
  [22, 740],
  [60, 800],
  [272, 804],
  [352, 872],
  [372, 960],
  [345, 1026],
  [276, 1030],
  [200, 1034],
  [124, 1042],
  [38, 1120],
  [20, 1220],
  [58, 1282],
  [272, 1284],
  [420, 1300],
];

// Each terrace: where its top edge sits, and its tones from crest to foot.
const TERRACES: { y: number; top: string; foot: string }[] = [
  { y: 300, top: 'l3a', foot: 'l3b' },
  { y: 546, top: 'l3a', foot: 'l2b' },
  { y: 784, top: 'l2a', foot: 'l2b' },
  { y: 1024, top: 'l2a', foot: 'l1b' },
  { y: 1262, top: 'l1a', foot: 'l1b' },
];

export function TallArt() {
  const W = TALL.w,
    H = TALL.h;
  const road = smooth(TALL_ROAD);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="sct-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('haze'), stopOpacity: 0 }} />
          <stop offset="0.75" style={{ stopColor: v('haze'), stopOpacity: 1 }} />
          <stop offset="1" style={{ stopColor: v('haze'), stopOpacity: 0.2 }} />
        </linearGradient>
        <linearGradient id="sct-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('water1') }} />
          <stop offset="1" style={{ stopColor: v('water2') }} />
        </linearGradient>
        {TERRACES.map((t, i) => (
          <linearGradient key={i} id={`sct-t${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v(t.top) }} />
            <stop offset="0.45" style={{ stopColor: v(t.foot) }} />
          </linearGradient>
        ))}
      </defs>

      {/* sky: a thin cloud, birds by the sun */}
      <Cloud x={40} y={150} w={120} o={0.6} />
      <path d="M250 70 q5 -5 10 0 q5 -5 10 0 M276 56 q4 -4 8 0 q4 -4 8 0" stroke={v('bird')} strokeWidth={1.4} fill="none" strokeLinecap="round" />

      {/* the far range and the town in haze, with a caravan below it */}
      <path d="M0 236 C60 222 120 216 190 222 C260 228 320 214 390 218 V320 H0 Z" fill={v('l5')} />
      <Skyline x={222} y={262} s={0.56} />
      <rect x={0} y={170} width={W} height={120} fill="url(#sct-haze)" />
      <g opacity={0.85}>
        <Camel x={24} y={290} s={0.42} />
        <Camel x={44} y={291} s={0.4} />
      </g>

      {/* the terraces, the nearer over the farther */}
      {TERRACES.map((t, i) => (
        <g key={i}>
          <path
            d={`M0 ${t.y + 6} C80 ${t.y - 6} 170 ${t.y + 8} 260 ${t.y + 2} C320 ${t.y - 2} 360 ${t.y + 4} 390 ${t.y + 2} V${H + 20} H0 Z`}
            fill={`url(#sct-t${i})`}
          />
          {/* the sunlit face of each terrace, on the right */}
          <path
            d={`M300 ${t.y + 1} C340 ${t.y - 1} 372 ${t.y + 4} 390 ${t.y + 2} V${t.y + 90} C370 ${t.y + 60} 340 ${t.y + 26} 300 ${t.y + 1} Z`}
            fill={v(t.top)}
            opacity={0.7}
          />
        </g>
      ))}
      <g stroke={v('ripple')} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.7}>
        <path d="M150 420 C190 412 230 416 270 410" />
        <path d="M40 690 C80 682 120 686 160 680" />
        <path d="M200 930 C240 922 280 926 320 920" />
        <path d="M60 1180 C100 1172 140 1176 180 1170" />
        <path d="M180 1380 C220 1372 260 1376 300 1370" />
      </g>

      {/* 1: the gate */}
      <Gate x={92} y={324} s={0.6} />
      <Palm x={168} y={322} s={0.42} lean={1} h={150} />
      {/* 2: the oasis */}
      <ellipse cx={288} cy={548} rx={62} ry={8} fill="url(#sct-water)" />
      <path d="M258 547 h26 M300 550 h22" stroke={v('water-hi')} strokeWidth={1.6} strokeLinecap="round" />
      <Palm x={250} y={548} s={0.52} lean={-1} h={150} />
      <Palm x={324} y={546} s={0.6} lean={1} h={160} />
      <Grass x={232} y={550} s={0.7} />
      {/* 3: the market stall */}
      <Stall x={104} y={796} s={0.8} />
      <Palm x={352} y={784} s={0.66} lean={-1} h={150} />
      {/* 4: the bridge over the wadi */}
      <Bridge x={276} y={1031} s={0.78} water="sct-water" />
      <Grass x={40} y={1046} s={0.9} />
      {/* 5: the teahouse */}
      <Cafe x={92} y={1276} s={0.82} />
      <Palm x={362} y={1266} s={0.85} lean={-1} h={160} />

      {/* the road down the switchbacks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={road} stroke={v('path-edge')} strokeWidth={15} transform="translate(0 3.5)" />
        <path d={road} stroke={v('path')} strokeWidth={12} />
        <path d={road} stroke={v('path-rim')} strokeWidth={2} transform="translate(0 -4.5)" />
      </g>
      <Grass x={330} y={1390} s={1.1} />
      <Grass x={20} y={1392} s={1} />
    </svg>
  );
}

/** The marker over the stop the visitor is at: a hanging lantern (fanous). */
export function LanternMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 52" width={26} height={42} className={className} aria-hidden>
      <path d="M16 0 V6" stroke="var(--sc-accent)" strokeWidth={1.6} />
      <circle cx={16} cy={8} r={3} fill="none" stroke="var(--sc-accent)" strokeWidth={1.6} />
      <path d="M8 18 L16 11 L24 18Z" fill="var(--sc-accent)" />
      <path d="M7 18 H25 L28 30 L22 44 H10 L4 30Z" fill="var(--sc-lamp)" stroke="var(--sc-accent)" strokeWidth={2} strokeLinejoin="round" />
      <path d="M16 20 V42 M7 30 H25" stroke="var(--sc-accent)" strokeWidth={1.2} strokeOpacity={0.6} />
      <path d="M11 44 H21 L19 50 H13Z" fill="var(--sc-accent)" />
    </svg>
  );
}
