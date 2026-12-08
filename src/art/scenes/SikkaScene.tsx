// Sikka Line: an upright wooden stand of coin holes, a glowing gold line of four, a red coin dropping in and a stack of coins
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const C = 24;
const HR = 9.6;
const TONES: Record<string, [string, string, string, string]> = {
  g: ['#fff6c8', '#ffcf3f', '#c98a00', '#8a5a00'],
  r: ['#ffc2c2', '#ff5252', '#b71c1c', '#7a0f0f'],
  b: ['#d2f3ff', '#40c4ff', '#0277bd', '#01457a'],
};
// coins as [col, row, colour]; the gold four run up the diagonal from (1,4) to (4,1)
const COINS: [number, number, string][] = [
  [0, 4, 'r'], [0, 3, 'b'], [0, 2, 'g'],
  [1, 4, 'g'], [1, 3, 'r'], [1, 2, 'b'],
  [2, 4, 'r'], [2, 3, 'g'], [2, 2, 'b'], [2, 1, 'r'],
  [3, 4, 'b'], [3, 3, 'r'], [3, 2, 'g'], [3, 1, 'b'],
  [4, 4, 'g'], [4, 3, 'b'], [4, 2, 'r'], [4, 1, 'g'], [4, 0, 'r'],
  [5, 4, 'b'], [5, 3, 'r'], [5, 2, 'g'],
];
const WIN = new Set(['1-4', '2-3', '3-2', '4-1']);
const hx = (c: number) => -60 + c * C;
const hy = (r: number) => -48 + r * C;
const hole = (x: number, y: number) => `M${x - HR} ${y}a${HR} ${HR} 0 1 0 ${HR * 2} 0a${HR} ${HR} 0 1 0 ${-HR * 2} 0Z`;
const OUTER = 'M-84 -66a12 12 0 0 1 12 -12H72a12 12 0 0 1 12 12V62a12 12 0 0 1 -12 12H-72a12 12 0 0 1 -12 -12Z';

/** a minted coin seen face on: rim, inner ring and an embossed star */
function Coin({ id, x, y, k, r = 10.4 }: { id: IdFn; x: number; y: number; k: string; r?: number }) {
  const t = TONES[k];
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={url(id(`cf-${k}`))} />
      <circle r={r * 0.74} fill="none" stroke={t[3]} strokeOpacity="0.45" strokeWidth={r * 0.1} />
      <path
        transform={`scale(${r / 10})`}
        d="M0 -4.6L1.3 -1.5L4.6 -1.4L2 0.7L2.9 4L0 2.1L-2.9 4L-2 0.7L-4.6 -1.4L-1.3 -1.5Z"
        fill={t[3]}
        opacity="0.4"
      />
      <ellipse cx={-r * 0.34} cy={-r * 0.42} rx={r * 0.4} ry={r * 0.22} fill="#fff" opacity="0.75" transform={`rotate(-30 ${-r * 0.34} ${-r * 0.42})`} />
    </g>
  );
}

/** a coin lying flat, seen from the side: an ellipse with an edge band */
function FlatCoin({ id, x, y, rx = 15 }: { id: IdFn; x: number; y: number; rx?: number }) {
  const ry = rx * 0.38;
  const th = rx * 0.38;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-rx} 0v${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-th}Z`} fill="#b07800" />
      <path d={`M${-rx} ${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0`} fill="none" stroke="#7a4f00" strokeWidth="1" />
      <path d={`M${-rx} ${th * 0.5}a${rx} ${ry} 0 0 0 ${rx * 2} 0`} fill="none" stroke="#ffe08a" strokeOpacity="0.5" strokeWidth="0.8" />
      <ellipse rx={rx} ry={ry} fill={url(id('cf-g'))} />
      <ellipse rx={rx * 0.72} ry={ry * 0.72} fill="none" stroke="#8a5a00" strokeOpacity="0.45" strokeWidth="1.2" />
    </g>
  );
}

export function SikkaScene({ id, colors }: SceneProps) {
  const holes: string[] = [];
  const rims: ReactElement[] = [];
  for (let c = 0; c < 6; c++)
    for (let r = 0; r < 5; r++) {
      holes.push(hole(hx(c), hy(r)));
      rims.push(
        <g key={`${c}${r}`}>
          <circle cx={hx(c)} cy={hy(r)} r={HR} fill="none" stroke="#3e210b" strokeOpacity="0.6" strokeWidth="2" />
          <path d={`M${hx(c) - HR * 0.7} ${hy(r) + HR * 0.7}A${HR} ${HR} 0 0 0 ${hx(c) + HR * 0.7} ${hy(r) + HR * 0.7}`} fill="none" stroke="#ffe0b0" strokeOpacity="0.4" strokeWidth="1.3" />
        </g>,
      );
    }
  const face = `${OUTER}${holes.join('')}`;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(TONES).map(([k, t]) => (
          <radialGradient key={k} id={id(`cf-${k}`)} cx="0.36" cy="0.32" r="0.78">
            <stop offset="0" stopColor={t[0]} />
            <stop offset="0.45" stopColor={t[1]} />
            <stop offset="1" stopColor={t[2]} />
          </radialGradient>
        ))}
        <linearGradient id={id('wood')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dca067" />
          <stop offset="0.5" stopColor="#b0743a" />
          <stop offset="1" stopColor="#80491f" />
        </linearGradient>
        <pattern id={id('grain')} width="60" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
          <path d="M0 5.5Q15 2 30 5.5T60 5.5" fill="none" stroke="#5c3312" strokeOpacity="0.2" strokeWidth="1.3" />
        </pattern>
        <linearGradient id={id('back')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e0f05" />
          <stop offset="1" stopColor="#3d2310" />
        </linearGradient>
        <linearGradient id={id('strike')} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#fff8d0" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#fffbe6" />
          <stop offset="1" stopColor="#fff8d0" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <g transform="translate(148 122) rotate(-3) scale(0.92)">
        {/* the stand's depth and feet, then the dark back behind the holes */}
        <g filter={url(id('shadow'))}>
          <path d="M-80 70h26l4 14h-34ZM54 70h26l4 14h-34Z" fill="#5c3312" />
          <path d={OUTER} fill="#5c3312" transform="translate(4 5)" />
        </g>
        <rect x="-76" y="-64" width="152" height="128" rx="4" fill={url(id('back'))} />
        {COINS.map(([c, r, k]) => <Coin key={`${c}${r}`} id={id} x={hx(c)} y={hy(r)} k={k} />)}
        {/* the wooden face with its holes */}
        <path d={face} fill={url(id('wood'))} fillRule="evenodd" />
        <path d={face} fill={url(id('grain'))} fillRule="evenodd" />
        <path d={OUTER} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M-70 -76.5H70" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
        {rims}
        {/* a slot on the top rail over each column */}
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <rect key={c} x={hx(c) - 9} y="-73" width="18" height="5" rx="2.5" fill="#2b1608" opacity={c === 5 ? 1 : 0.75} />
        ))}
        {/* the winning four: rings and a glowing strike */}
        {[...WIN].map((k) => {
          const [c, r] = k.split('-').map(Number);
          return <circle key={k} cx={hx(c)} cy={hy(r)} r={HR + 2.4} fill="none" stroke="#ffe066" strokeWidth="2.6" />;
        })}
        <path d={`M${hx(1) - 10} ${hy(4) + 10}L${hx(4) + 10} ${hy(1) - 10}`} stroke="#ffd54f" strokeOpacity="0.75" strokeWidth="12" strokeLinecap="round" filter={url(id('soft'))} />
        <path d={`M${hx(1) - 10} ${hy(4) + 10}L${hx(4) + 10} ${hy(1) - 10}`} stroke={url(id('strike'))} strokeWidth="4.5" strokeLinecap="round" />
        {/* the next coin dropping into the last column */}
        <path d={`M${hx(5)} -122V-112M${hx(5) - 8} -119l2 7M${hx(5) + 8} -119l-2 7`} stroke="#fff" strokeOpacity="0.8" strokeWidth="2.2" strokeLinecap="round" />
        <g filter={url(id('shadow'))}>
          <Coin id={id} x={hx(5)} y={-96} k="r" r={12} />
        </g>
      </g>
      {/* a little stack of spare coins */}
      <g filter={url(id('shadow'))}>
        <FlatCoin id={id} x={276} y={180} rx={18} />
        <FlatCoin id={id} x={277} y={173} rx={18} />
        <FlatCoin id={id} x={275} y={166} rx={18} />
        <FlatCoin id={id} x={277} y={159} rx={18} />
        <FlatCoin id={id} x={304} y={191} rx={14} />
      </g>
      <Spark x={286} y={50} r={8} />
      <Spark x={40} y={150} r={7} fill="#fff6c2" />
      <Spark x={252} y={20} r={5} />
    </g>
  );
}
