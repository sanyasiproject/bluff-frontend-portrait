// Jhoomar: a golden ceiling bar holding a chandelier of threads and coloured beads with gold diamonds, scissors snipping one thread, the cut cluster falling into a wicker basket
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
const BAR_Y = 26;
// bead colours: [light, dark]; d is a gold diamond
const TONES: Record<string, [string, string]> = {
  r: ['#ffb0a8', '#e53935'],
  b: ['#b3ecff', '#0a88d8'],
  g: ['#c4f8d4', '#16a85a'],
  p: ['#ead4ff', '#8e4ad6'],
};
// the chandelier's beads: [x, y, kind]
const BEADS: Record<string, [number, number, string]> = {
  A: [90, 52, 'r'], B: [130, 48, 'd'], C: [170, 52, 'g'],
  D: [58, 84, 'b'], E: [102, 80, 'g'], F: [148, 82, 'r'], G: [194, 78, 'b'],
  H: [78, 114, 'p'], I: [122, 110, 'b'], J: [166, 114, 'd'],
  K: [100, 144, 'g'], L: [146, 142, 'r'],
  M: [124, 168, 'p'],
};
// threads: a bead name, or a bare number for a hook on the ceiling bar at that x
const THREADS: [string | number, string][] = [
  [90, 'A'], [130, 'B'], [170, 'C'], [52, 'D'], [212, 'G'],
  ['A', 'B'], ['B', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'E'], ['B', 'F'], ['C', 'F'], ['C', 'G'],
  ['D', 'H'], ['E', 'H'], ['E', 'I'], ['F', 'I'], ['F', 'J'], ['G', 'J'],
  ['H', 'K'], ['I', 'K'], ['I', 'L'], ['J', 'L'], ['K', 'M'], ['L', 'M'],
];
// the snipped cluster, already dropping towards the basket
const FALL: [number, number, string][] = [[246, 114, 'g'], [232, 138, 'r'], [260, 136, 'd']];
const CUT: [number, number] = [218, 85];

const at = (k: string | number): [number, number] => (typeof k === 'number' ? [k, BAR_Y] : [BEADS[k][0], BEADS[k][1]]);

/** a glossy bead, or a faceted gold diamond for d */
function Bead({ id, x, y, k, s = 1 }: { id: IdFn; x: number; y: number; k: string; s?: number }) {
  if (k === 'd')
    return (
      <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
        <path d="M0 -11L8.5 0L0 11L-8.5 0Z" fill={url(id('gold'))} stroke="#7a4f00" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M0 -11L-3 0L0 11M0 -11L3 0L0 11M-8.5 0H8.5" fill="none" stroke="#fff6c8" strokeOpacity="0.7" strokeWidth="0.8" />
        <path d="M0 -11L-8.5 0H-3Z" fill="#fff" opacity="0.55" />
        <path d="M0 -11L-8.5 0L0 11L8.5 0Z" fill="none" stroke="#fff3c4" strokeWidth="0.6" />
      </g>
    );
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <circle r="8" fill={url(id(`bead-${k}`))} stroke="#14091f" strokeOpacity="0.55" strokeWidth="1" />
      <ellipse cx="-2.8" cy="-3.2" rx="2.8" ry="1.9" transform="rotate(-30 -2.8 -3.2)" fill="#fff" opacity="0.9" />
      <path d="M-5.2 2.8A6.2 6.2 0 0 0 2.8 5.4" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/** open scissors, pivot at (x, y), blades pointing down-left at the thread */
function Scissors({ id, x, y }: { id: IdFn; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-40) scale(1.35)`}>
      <path d="M2 -1.2L-25 -9.5Q-28.5 -9.6 -27 -6.6L1 3Z" fill={url(id('steel'))} stroke="#37474f" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M2 1.2L-25 9.5Q-28.5 9.6 -27 6.6L1 -3Z" fill={url(id('steel'))} stroke="#37474f" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M-4 -2.6L-23 -8.2" stroke="#fff" strokeOpacity="0.85" strokeWidth="1" strokeLinecap="round" />
      <path d="M1 -2L9 -6M1 2L9 6" stroke="#ff7043" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="15" cy="-8.5" rx="7.2" ry="5" fill="none" stroke="#ff7043" strokeWidth="3.4" />
      <ellipse cx="15" cy="8.5" rx="7.2" ry="5" fill="none" stroke="#ff7043" strokeWidth="3.4" />
      <path d="M10 -11.5A7 5 0 0 1 18 -13M10 5.5A7 5 0 0 1 18 4" fill="none" stroke="#ffccbc" strokeWidth="1.2" strokeLinecap="round" />
      <circle r="2.4" fill="#eceff1" stroke="#37474f" strokeWidth="0.8" />
    </g>
  );
}

/** a woven basket, rim centre at (x, y), with a few won beads showing */
function Basket({ id, x, y }: { id: IdFn; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="3" cy="29" rx="31" ry="5" fill="#2a0f2e" opacity="0.4" />
      <ellipse rx="29" ry="6.5" fill="#3e1f0a" />
      <Bead id={id} x={-12} y={-2} k="b" s={0.8} />
      <Bead id={id} x={1} y={-4} k="d" s={0.7} />
      <Bead id={id} x={13} y={-1} k="p" s={0.8} />
      <path d="M-29 0L-23 25Q0 31 23 25L29 0Q0 9 -29 0Z" fill={url(id('wicker'))} stroke="#5a2f0c" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M-27.5 7Q0 15 27.5 7M-26 14Q0 22 26 14M-24.6 20.5Q0 28 24.6 20.5" fill="none" stroke="#5a2f0c" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M-18 3.5L-15 27M-6 5.2L-5 29M6 5.2L5 29M18 3.5L15 27" stroke="#ffe0a8" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse rx="29" ry="6.5" fill="none" stroke={url(id('wicker'))} strokeWidth="3.4" />
      <path d="M-26 -2.6Q-14 -6.6 0 -6.6" fill="none" stroke="#ffe8bf" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  );
}

export function JhoomarScene({ id, colors }: SceneProps) {
  const threads = THREADS.map(([a, b]) => {
    const [x1, y1] = at(a);
    const [x2, y2] = at(b);
    return `M${x1} ${y1}L${x2} ${y2}`;
  }).join('');
  const [gx, gy] = at('G');
  const [nx, ny] = FALL[0];
  // the cut thread: a stub left on the chandelier and a loose end riding the falling cluster
  const loose = `M${gx} ${gy}L${f(CUT[0] - 4)} ${f(CUT[1] - 1.2)}M${nx} ${ny}L${nx - 6} ${ny - 15}`;
  const fall = `M${FALL[0][0]} ${FALL[0][1]}L${FALL[1][0]} ${FALL[1][1]}M${FALL[0][0]} ${FALL[0][1]}L${FALL[2][0]} ${FALL[2][1]}M${FALL[1][0]} ${FALL[1][1]}L${FALL[2][0]} ${FALL[2][1]}`;
  const hooks = THREADS.filter(([a]) => typeof a === 'number').map(([a]) => a as number);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(TONES).map(([k, [a, b]]) => (
          <radialGradient key={k} id={id(`bead-${k}`)} cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.2" stopColor={a} />
            <stop offset="0.75" stopColor={b} />
            <stop offset="1" stopColor={b} />
          </radialGradient>
        ))}
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="0.45" stopColor="#ffcf3a" />
          <stop offset="1" stopColor="#b47800" />
        </linearGradient>
        <linearGradient id={id('bar')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.4" stopColor="#f2c23a" />
          <stop offset="1" stopColor="#9a6400" />
        </linearGradient>
        <linearGradient id={id('steel')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#b8c5cc" />
          <stop offset="1" stopColor="#6c7f89" />
        </linearGradient>
        <linearGradient id={id('wicker')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8b066" />
          <stop offset="1" stopColor="#99581f" />
        </linearGradient>
        <radialGradient id={id('warm')} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="128" cy="100" rx="110" ry="86" fill={url(id('warm'))} />
      {/* the ceiling bar with its hooks */}
      <g filter={url(id('shadow'))}>
        <rect x="26" y="14" width="268" height="12" rx="6" fill={url(id('bar'))} stroke="#7a4f00" strokeWidth="0.8" />
        {[26, 294].map((x) => (
          <g key={x}>
            <circle cx={x} cy="20" r="8.5" fill={url(id('gold'))} stroke="#7a4f00" strokeWidth="0.8" />
            <circle cx={x - 2.4} cy="17.4" r="2.6" fill="#fff" opacity="0.75" />
          </g>
        ))}
      </g>
      <path d="M32 17.2H288" stroke="#fffbe0" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      {hooks.map((x) => (
        <circle key={x} cx={x} cy={BAR_Y + 1.6} r="2.6" fill="none" stroke="#f6d56a" strokeWidth="1.4" />
      ))}
      {/* the threads, then the beads on them */}
      <g fill="none" strokeLinecap="round">
        <path d={threads + loose + fall} stroke="#2a0a33" strokeOpacity="0.35" strokeWidth="2.6" transform="translate(0.8 1.4)" />
        <path d={threads + loose + fall} stroke="#fff1c1" strokeWidth="1.6" />
      </g>
      <g filter={url(id('shadow'))}>
        {Object.entries(BEADS).map(([k, [x, y, t]]) => (
          <Bead key={k} id={id} x={x} y={y} k={t} />
        ))}
      </g>
      {/* the cluster that just lost its thread, dropping */}
      <path d="M232 98v10M260 100v12M247 84v8" stroke="#fff" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
      <g filter={url(id('shadow'))}>
        {FALL.map(([x, y, t], i) => (
          <Bead key={i} id={id} x={x} y={y} k={t} />
        ))}
      </g>
      <path d="M248 152q4 6 8 9" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="0.1 4.5" strokeLinecap="round" />
      <g filter={url(id('shadow'))}>
        <Scissors id={id} x={CUT[0] + 17} y={CUT[1] - 14} />
      </g>
      <circle cx={CUT[0]} cy={CUT[1]} r="9" fill="#fff6c2" opacity="0.7" filter={url(id('soft'))} />
      <Spark x={CUT[0]} y={CUT[1]} r={8} fill="#fffbd0" />
      <g filter={url(id('shadow'))}>
        <Basket id={id} x={262} y={164} />
      </g>
      <Spark x={130} y={48} r={4} />
      <Spark x={36} y={150} r={6} />
      <Spark x={196} y={160} r={4.5} fill="#fff6c2" />
    </g>
  );
}
