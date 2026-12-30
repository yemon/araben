/**
 * The home page's journey scene: a desert road from a city gate to a
 * lantern-lit café, under a skyline with a mosque. Drawn by hand in a few
 * flat layers; every colour is a --sc-* variable (globals.css), so each
 * reading theme has its own time of day: dawn, golden afternoon, night.
 *
 * Two compositions share the same pieces: a wide one where the road runs
 * left to right, and a tall one for phones where it winds downwards. The
 * stops' positions are exported for the HTML markers laid over the art.
 */

export type Pt = [number, number];
export type Layout = { w: number; h: number; stops: Pt[]; quran: Pt; road: Pt[] };

export const WIDE: Layout = {
  w: 1440,
  h: 640,
  stops: [
    [175, 470],
    [445, 375],
    [735, 495],
    [1015, 395],
    [1285, 320],
  ],
  quran: [1010, 78],
  road: [
    [-30, 560],
    [175, 470],
    [445, 375],
    [735, 495],
    [1015, 395],
    [1285, 320],
    [1360, 262],
  ],
};

export const TALL: Layout = {
  w: 390,
  h: 1200,
  stops: [
    [112, 300],
    [278, 515],
    [112, 735],
    [278, 950],
    [180, 1130],
  ],
  quran: [330, 52],
  road: [
    [40, 205],
    [112, 300],
    [278, 515],
    [112, 735],
    [278, 950],
    [180, 1130],
    [200, 1230],
  ],
};

/** A smooth road through the points (Catmull-Rom as cubic Béziers). */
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

const ink = { stroke: 'var(--sc-ink)', strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/* ---------- pieces ---------- */

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 C3 -22 -3 -44 6 -66" fill="none" stroke="var(--sc-trunk)" strokeWidth={6} strokeLinecap="round" />
      <g fill="var(--sc-palm)">
        <path d="M6 -66 C-10 -74 -26 -70 -36 -56 C-22 -64 -10 -64 6 -62Z" />
        <path d="M6 -66 C-6 -84 -22 -90 -34 -86 C-18 -82 -8 -76 6 -64Z" />
        <path d="M6 -66 C14 -86 30 -92 42 -86 C26 -82 16 -76 6 -64Z" />
        <path d="M6 -66 C22 -72 38 -66 46 -52 C32 -60 20 -62 6 -62Z" />
        <path d="M6 -66 C4 -84 10 -98 20 -102 C14 -90 12 -80 8 -64Z" />
      </g>
    </g>
  );
}

/** A city gate: a horseshoe arch in a crenellated wall. */
function Gate({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-58 0 V-92 H58 V0Z" fill="var(--sc-fill)" {...ink} />
      <path d="M-58 -92 V-102 H-44 V-92 H-30 V-102 H-16 V-92 H-2 V-102 H12 V-92 H26 V-102 H40 V-92 H58 V-102" fill="none" {...ink} />
      <path d="M-26 0 V-44 C-30 -80 30 -80 26 -44 V0Z" fill="var(--sc-sand)" {...ink} />
      <path d="M-18 0 V-42 C-20 -66 20 -66 18 -42 V0" fill="none" stroke="var(--sc-ink)" strokeOpacity={0.35} strokeWidth={1.5} />
      <Star8 x={0} y={-82} r={6} />
    </g>
  );
}

/** The eight-pointed star of Islamic ornament: two squares, one turned. */
function Star8({ x, y, r, fill = 'var(--sc-accent-soft)' }: { x: number; y: number; r: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={fill} stroke="var(--sc-ink)" strokeWidth={1.2}>
      <rect x={-r} y={-r} width={r * 2} height={r * 2} />
      <rect x={-r} y={-r} width={r * 2} height={r * 2} transform="rotate(45)" />
    </g>
  );
}

function Oasis({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={17} fill="var(--sc-water)" stroke="var(--sc-ink)" strokeOpacity={0.5} strokeWidth={1.5} />
      <path d="M-40 -2 H-12 M8 4 H36" stroke="var(--sc-water-hi)" strokeWidth={2} strokeLinecap="round" />
      <Palm x={-58} y={-6} s={0.85} />
      <Palm x={52} y={-4} s={1} flip />
    </g>
  );
}

/** A market stall with a scalloped awning and jars on the counter. */
function Stall({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const scallop = Array.from({ length: 6 }, (_, i) => `a8 8 0 0 0 16 0`).join(' ');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-44 0 V-62 M44 0 V-62" {...ink} strokeWidth={3} />
      <path d={`M-52 -62 L-40 -86 H40 L52 -62 Z`} fill="var(--sc-awning)" {...ink} />
      <path d="M-24 -86 L-30 -62 M0 -86 V-62 M24 -86 L30 -62" stroke="var(--sc-ink)" strokeOpacity={0.4} strokeWidth={1.5} />
      <path d={`M-48 -62 ${scallop}`} fill="var(--sc-awning)" {...ink} />
      <rect x={-50} y={-30} width={100} height={30} rx={2} fill="var(--sc-fill)" {...ink} />
      <path d="M-34 -30 c-6 -2 -8 -10 -4 -16 h10 c4 6 2 14 -6 16z" fill="var(--sc-jar)" {...ink} strokeWidth={1.5} />
      <path d="M-6 -30 c-7 -3 -8 -14 -2 -20 v-4 h8 v4 c6 6 5 17 -2 20z" fill="var(--sc-jar2)" {...ink} strokeWidth={1.5} />
      <path d="M20 -30 c-5 -2 -6 -9 -3 -13 h9 c3 4 2 11 -3 13z" fill="var(--sc-jar)" {...ink} strokeWidth={1.5} />
    </g>
  );
}

/** A small stone bridge over a wadi. */
function Bridge({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-64 6 C-40 -26 40 -26 64 6 V14 H44 C34 -6 -34 -6 -44 14 H-64Z" fill="var(--sc-fill)" {...ink} />
      <path d="M-58 -6 C-34 -34 34 -34 58 -6" fill="none" {...ink} />
      <path d="M-44 -14 V-24 M-22 -22 V-31 M0 -24 V-34 M22 -22 V-31 M44 -14 V-24" {...ink} />
    </g>
  );
}

/** A café under a canopy, with lanterns and a low table set for tea. */
function Cafe({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-56 0 V-58 M56 0 V-58" {...ink} strokeWidth={3} />
      <path d="M-66 -56 Q0 -104 66 -56 Q34 -66 0 -64 Q-34 -66 -66 -56Z" fill="var(--sc-awning)" {...ink} />
      <path d="M0 -94 V-104" {...ink} />
      <circle cx={0} cy={-107} r={3} fill="var(--sc-accent-soft)" stroke="var(--sc-ink)" strokeWidth={1.2} />
      {[-34, 34].map((lx) => (
        <g key={lx} transform={`translate(${lx} -58)`}>
          <path d="M0 0 V8" stroke="var(--sc-ink)" strokeWidth={1.2} />
          <path d="M-5 8 H5 L7 14 L4 24 H-4 L-7 14Z" fill="var(--sc-lamp)" stroke="var(--sc-ink)" strokeWidth={1.2} />
        </g>
      ))}
      <rect x={-46} y={-6} width={92} height={6} rx={2} fill="var(--sc-carpet)" />
      <path d="M-22 -6 V-18 H22 V-6" fill="var(--sc-fill)" {...ink} />
      <path d="M-8 -18 c-6 0 -8 -8 -2 -11 h10 c6 3 4 11 -2 11z M8 -26 l7 -4" fill="var(--sc-jar2)" {...ink} strokeWidth={1.4} />
      <rect x={10} y={-24} width={6} height={6} rx={1} fill="var(--sc-jar)" stroke="var(--sc-ink)" strokeWidth={1.2} />
    </g>
  );
}

/** The skyline: houses, two minarets and a domed mosque. */
function Skyline({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const win = 'var(--sc-far2)';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="var(--sc-far)">
      {/* houses */}
      <rect x={-250} y={-46} width={54} height={46} />
      <rect x={-200} y={-70} width={44} height={70} />
      <rect x={-160} y={-40} width={60} height={40} />
      <rect x={100} y={-58} width={56} height={58} />
      <rect x={150} y={-36} width={70} height={36} />
      <rect x={214} y={-64} width={40} height={64} />
      <path d="M-186 -50 h14 v10 h-14z M-238 -30 h10 v10 h-10z M116 -40 h10 v12 h-10z M228 -46 h10 v12 h-10z" fill={win} />
      {/* minarets */}
      {[-118, 118].map((mx) => (
        <g key={mx} transform={`translate(${mx} 0)`}>
          <rect x={-8} y={-120} width={16} height={120} />
          <rect x={-12} y={-96} width={24} height={6} />
          <path d="M-8 -120 L0 -142 L8 -120Z" />
          <path d="M0 -142 v-8" stroke="var(--sc-far)" strokeWidth={2} />
        </g>
      ))}
      {/* mosque */}
      <rect x={-84} y={-60} width={168} height={60} />
      <rect x={-46} y={-82} width={92} height={24} />
      <path d="M-46 -82 C-46 -122 -10 -128 0 -150 C10 -128 46 -122 46 -82Z" />
      <path d="M0 -150 v-12" stroke="var(--sc-far)" strokeWidth={2.5} />
      <path d="M-6 -166 a6 6 0 1 0 8 -6 a5 5 0 1 1 -8 6z" fill="var(--sc-far)" />
      <path d="M-70 -60 C-70 -76 -54 -80 -50 -88 C-46 -80 -30 -76 -30 -60Z M30 -60 C30 -76 46 -80 50 -88 C54 -80 70 -76 70 -60Z" />
      <path d="M-16 0 V-24 C-16 -38 16 -38 16 -24 V0Z M-60 -14 V-30 C-60 -38 -48 -38 -48 -30 V-14Z M48 -14 V-30 C48 -38 60 -38 60 -30 V-14Z" fill={win} />
    </g>
  );
}

function Ripples({ lines }: { lines: string[] }) {
  return (
    <g fill="none" stroke="var(--sc-ripple)" strokeWidth={2} strokeLinecap="round">
      {lines.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

function Road({ points }: { points: Pt[] }) {
  const d = smooth(points);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--sc-road-edge)" strokeWidth={38} />
      <path d={d} stroke="var(--sc-road)" strokeWidth={30} />
      <path d={d} stroke="var(--sc-road-edge)" strokeWidth={2.5} strokeDasharray="2 16" />
    </g>
  );
}

/* ---------- the two compositions ---------- */

export function WideArt() {
  const L = WIDE;
  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <Skyline x={1170} y={200} s={1} />
      <path d="M0 196 C200 170 380 206 560 188 C760 168 900 202 1080 194 C1240 186 1340 200 1440 192 V280 H0Z" fill="var(--sc-dune3)" />
      <path d="M0 236 C240 212 430 252 700 232 C960 212 1160 250 1440 226 V320 H0Z" fill="var(--sc-dune2)" />
      <path d="M0 272 C300 250 600 288 900 266 C1150 250 1300 276 1440 262 V640 H0Z" fill="var(--sc-sand)" />
      <Ripples
        lines={[
          'M40 330 C120 318 200 334 290 324',
          'M560 300 C640 290 700 304 780 298',
          'M300 600 C380 588 470 604 560 594',
          'M880 590 C960 578 1040 596 1130 584',
          'M1180 470 C1250 460 1320 474 1400 466',
          'M600 410 C650 402 700 412 750 406',
          'M60 560 C110 552 150 562 200 556',
        ]}
      />
      {/* the wadi under the bridge */}
      <path d="M790 268 C820 330 860 400 875 445 C890 490 920 560 950 640 H1000 C970 560 940 490 922 443 C905 398 870 330 840 268Z" fill="var(--sc-water)" />
      <Road points={L.road} />
      <Bridge x={898} y={452} s={0.8} />
      <Gate x={82} y={430} s={0.95} />
      <Oasis x={548} y={318} s={0.9} />
      <Stall x={792} y={428} s={0.92} />
      <Cafe x={1180} y={300} s={0.9} />
      <Palm x={318} y={560} s={0.95} />
      <Palm x={348} y={548} s={0.7} flip />
      <Palm x={640} y={600} s={0.8} />
      <Palm x={1385} y={420} s={1.05} flip />
      <Palm x={1250} y={590} s={0.85} />
      <Star8 x={1380} y={600} r={7} fill="var(--sc-ripple)" />
      <Star8 x={40} y={620} r={6} fill="var(--sc-ripple)" />
    </svg>
  );
}

export function TallArt() {
  const L = TALL;
  return (
    <svg viewBox={`0 0 ${L.w} ${L.h}`} className="block h-auto w-full" aria-hidden>
      <Skyline x={195} y={128} s={0.62} />
      <path d="M0 124 C80 108 160 132 230 118 C300 106 350 124 390 114 V170 H0Z" fill="var(--sc-dune3)" />
      <path d="M0 152 C100 136 200 166 300 150 C340 144 370 152 390 148 V210 H0Z" fill="var(--sc-dune2)" />
      <path d="M0 186 C120 170 260 202 390 182 V1200 H0Z" fill="var(--sc-sand)" />
      <Ripples
        lines={[
          'M20 230 C60 222 100 232 140 226',
          'M250 260 C290 252 330 262 370 256',
          'M10 430 C50 422 90 432 130 426',
          'M240 640 C280 632 320 642 370 636',
          'M20 860 C60 852 100 862 140 856',
          'M240 1060 C280 1052 330 1062 380 1056',
          'M10 1180 C60 1170 110 1182 160 1176',
        ]}
      />
      {/* the wadi under the bridge */}
      <path d="M0 800 C100 815 160 835 195 842 C240 850 320 860 390 862 V900 C320 898 240 888 195 880 C150 872 90 852 0 838Z" fill="var(--sc-water)" />
      <Road points={L.road} />
      <Bridge x={195} y={862} s={0.62} />
      <Gate x={282} y={292} s={0.72} />
      <Oasis x={112} y={505} s={0.72} />
      <Stall x={290} y={722} s={0.75} />
      <Cafe x={310} y={1120} s={0.7} />
      <Palm x={30} y={330} s={0.75} />
      <Palm x={360} y={430} s={0.7} flip />
      <Palm x={30} y={660} s={0.8} />
      <Palm x={40} y={1060} s={0.75} flip />
      <Palm x={365} y={820} s={0.65} />
      <Star8 x={355} y={1180} r={6} fill="var(--sc-ripple)" />
    </svg>
  );
}

/** The marker over the stop the visitor is at: a hanging lantern (fanous). */
export function LanternMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 52" width={26} height={42} className={className} aria-hidden>
      <path d="M16 0 V6" stroke="var(--sc-ink)" strokeWidth={1.6} />
      <circle cx={16} cy={8} r={3} fill="none" stroke="var(--sc-ink)" strokeWidth={1.6} />
      <path d="M8 18 L16 11 L24 18Z" fill="var(--sc-accent)" />
      <path d="M7 18 H25 L28 30 L22 44 H10 L4 30Z" fill="var(--sc-lamp)" stroke="var(--sc-accent)" strokeWidth={2} strokeLinejoin="round" />
      <path d="M16 20 V42 M7 30 H25" stroke="var(--sc-accent)" strokeWidth={1.2} strokeOpacity={0.6} />
      <path d="M11 44 H21 L19 50 H13Z" fill="var(--sc-accent)" />
    </svg>
  );
}
