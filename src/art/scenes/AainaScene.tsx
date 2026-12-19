// Aaina Mahal: a dark marble palace floor in a gold inlay, silver mirrors, two glowing beams from lamps bouncing onto lit murals
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const T = 24;
const COLS = 5;
const ROWS = 4;
// 0 plain, 1 '/', 2 '\'
const FLOOR = [
  [0, 0, 2, 0, 0],
  [0, 1, 0, 0, 2],
  [0, 0, 0, 1, 0],
  [0, 2, 0, 0, 0],
];
const CYAN = '#40c4ff';
const GOLD = '#ffd740';
// beams in tile units: cell centres at +0.5, the ends just outside the floor
const BEAMS: [string, [number, number][]][] = [
  [CYAN, [[-0.5, 1.5], [1.5, 1.5], [1.5, -0.5]]],
  [GOLD, [[5.5, 2.5], [3.5, 2.5], [3.5, 4.5]]],
];
const at = (u: number) => u * T;
const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${at(x)} ${at(y)}`).join('');

function Tile({ id, c, r, t }: { id: IdFn; c: number; r: number; t: number }) {
  const x = c * T;
  const y = r * T;
  const [a, b] = t === 1 ? [[x + 5, y + T - 5], [x + T - 5, y + 5]] : [[x + 5, y + 5], [x + T - 5, y + T - 5]];
  return (
    <g>
      <rect x={x + 0.8} y={y + 0.8} width={T - 1.6} height={T - 1.6} rx="2" fill={url(id((c + r) % 2 ? 'mb' : 'ma'))} />
      <path d={`M${x + 3} ${y + 8 + ((c * 5 + r * 3) % 9)}c5 -3 8 3 12 -1s6 -2 6 1`} fill="none" stroke="#c4b5ff" strokeOpacity="0.16" strokeWidth="0.8" />
      {t > 0 && (
        <g>
          <path d={`M${a[0] + 1} ${a[1] + 1.4}L${b[0] + 1} ${b[1] + 1.4}`} stroke="#06030f" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
          <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="#9aa6c4" strokeWidth="4.4" strokeLinecap="round" />
          <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="#fff" strokeOpacity="0.9" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx={a[0]} cy={a[1]} r="1.9" fill={url(id('au'))} />
          <circle cx={b[0]} cy={b[1]} r="1.9" fill={url(id('au'))} />
        </g>
      )}
    </g>
  );
}

/** a diya with a flame in its beam's colour */
function Lamp({ id, x, y, color }: { id: IdFn; x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="16" fill={color} opacity="0.35" filter={url(id('soft'))} />
      <path d="M-8 1Q0 11 8 1Q5 -1 0 -1Q-5 -1 -8 1Z" fill={url(id('au'))} stroke="#5a3c0c" strokeWidth="0.7" />
      <path d="M0 -11C4 -6.5 3.6 -2.6 0 -1C-3.6 -2.6 -4 -6.5 0 -11Z" fill={color} stroke="#fff" strokeWidth="0.8" />
      <path d="M0 -7C1.6 -5 1.4 -3 0 -2.2C-1.4 -3 -1.6 -5 0 -7Z" fill="#fff" />
    </g>
  );
}

/** a framed mural with its value; lit ones glow in the beam's colour */
function Mural({ id, x, y, v, lit }: { id: IdFn; x: number; y: number; v: number; lit?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {lit && <circle r="17" fill={lit} opacity="0.55" filter={url(id('soft'))} />}
      <path d="M-9 -5Q-9 -10 -4.5 -10H4.5Q9 -10 9 -5V9H-9Z" fill={lit ?? '#1b1238'} stroke={url(id('au'))} strokeWidth="2" />
      <text y="4.6" textAnchor="middle" fontSize="11" fontWeight="900" fill={lit ? '#14092c' : '#f6d77a'} fontFamily="system-ui, sans-serif">
        {v}
      </text>
    </g>
  );
}

export function AainaScene({ id, colors }: SceneProps) {
  const W = COLS * T;
  const H = ROWS * T;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('ma')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a2c78" />
          <stop offset="0.55" stopColor="#21184e" />
          <stop offset="1" stopColor="#2c2060" />
        </linearGradient>
        <linearGradient id={id('mb')} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f2366" />
          <stop offset="0.5" stopColor="#1a123f" />
          <stop offset="1" stopColor="#251b55" />
        </linearGradient>
        <linearGradient id={id('au')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.4" stopColor="#e6b84a" />
          <stop offset="0.75" stopColor="#a9771b" />
          <stop offset="1" stopColor="#f2cf6b" />
        </linearGradient>
      </defs>
      <g transform="translate(100 56) rotate(-4 60 48)">
        {/* the gallery and the gold inlay round the floor */}
        <g filter={url(id('shadow'))}>
          <rect x={-26} y={-26} width={W + 52} height={H + 52} rx="10" fill="#150d30" stroke={url(id('au'))} strokeWidth="1.6" />
        </g>
        <rect x={-3} y={-3} width={W + 6} height={H + 6} rx="4" fill="#0c0720" stroke={url(id('au'))} strokeWidth="3" />
        {FLOOR.map((row, r) => row.map((t, c) => <Tile key={`${c}${r}`} id={id} c={c} r={r} t={t} />))}
        {/* the beams: a blurred glow, the colour, a white-hot core */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {BEAMS.map(([col, pts]) => (
            <g key={col}>
              <path d={path(pts)} stroke={col} strokeWidth="9" opacity="0.6" filter={url(id('soft'))} />
              <path d={path(pts)} stroke={col} strokeWidth="3.6" />
              <path d={path(pts)} stroke="#fff" strokeWidth="1.3" />
            </g>
          ))}
        </g>
        {BEAMS.map(([col, pts]) => pts.slice(1, -1).map(([x, y]) => <circle key={`${col}${x}`} cx={at(x)} cy={at(y)} r="3" fill="#fff" />))}
        <Lamp id={id} x={-12} y={at(1.5)} color={CYAN} />
        <Lamp id={id} x={W + 12} y={at(2.5)} color={GOLD} />
        <Mural id={id} x={at(1.5)} y={-13} v={3} lit={CYAN} />
        <Mural id={id} x={at(3.5)} y={H + 13} v={2} lit={GOLD} />
        <Mural id={id} x={at(3.5)} y={-13} v={1} />
        <Mural id={id} x={W + 13} y={at(0.5)} v={2} />
        <Mural id={id} x={-13} y={at(3.5)} v={1} />
      </g>
      <Spark x={46} y={44} r={8} fill="#fff6c2" />
      <Spark x={282} y={160} r={7} />
      <Spark x={276} y={36} r={5} fill="#d2f3ff" />
      <Spark x={36} y={168} r={5} />
    </g>
  );
}
