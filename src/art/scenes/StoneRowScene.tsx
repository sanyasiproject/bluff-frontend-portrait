// Row of Piles: a row of coin stacks on a wooden ledge, value plaques under them, the first three bracketed and glowing
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const TONES: Record<string, [string, string, string, string]> = {
  cu: ['#ffe1c7', '#e39a63', '#a65a2c', '#5a2a0e'],
  ag: ['#ffffff', '#dfe4ec', '#9ba5b4', '#4c5564'],
  au: ['#fff8cf', '#ffd54f', '#c98b00', '#6b4500'],
};
const PILES: [number, string][] = [[4, 'ag'], [7, 'au'], [2, 'cu'], [9, 'au'], [3, 'cu'], [6, 'ag'], [8, 'au']];
const W = 34;
const GAP = 6;
const BASE = 150;
const STEP = 7.4;
const x0 = 160 - ((PILES.length - 1) * (W + GAP)) / 2;

/** a stack of n flat coins, seen from the front */
function Stack({ id, x, n, k }: { id: IdFn; x: number; n: number; k: string }) {
  const t = TONES[k];
  const rx = W * 0.42;
  const ry = rx * 0.32;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const y = BASE - i * STEP;
        return (
          <g key={i} transform={`translate(${x + (i % 2 ? 0.8 : -0.8)} ${y})`}>
            <path d={`M${-rx} 0v${STEP * 0.7}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-STEP * 0.7}Z`} fill={t[2]} />
            <path d={`M${-rx} ${STEP * 0.7}a${rx} ${ry} 0 0 0 ${rx * 2} 0`} fill="none" stroke={t[3]} strokeWidth="0.8" />
            <ellipse rx={rx} ry={ry} fill={url(id(`p-${k}`))} />
          </g>
        );
      })}
    </g>
  );
}

export function StoneRowScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(TONES).map(([k, t]) => (
          <radialGradient key={k} id={id(`p-${k}`)} cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor={t[0]} />
            <stop offset="0.55" stopColor={t[1]} />
            <stop offset="1" stopColor={t[2]} />
          </radialGradient>
        ))}
        <linearGradient id={id('ledge')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4a26" />
          <stop offset="1" stopColor="#3b2210" />
        </linearGradient>
      </defs>
      {/* the ledge */}
      <g filter={url(id('shadow'))}>
        <rect x="14" y="158" width="292" height="22" rx="7" fill={url(id('ledge'))} />
      </g>
      <path d="M22 159.5H298" stroke="#ffd9a8" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
      {/* the bracket under the first three: you may take up to here */}
      <path d={`M${x0 - W / 2 - 3} 186v6H${x0 + 2 * (W + GAP) + W / 2 + 3}v-6`} fill="none" stroke="#69f0ae" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <rect x={x0 - W / 2 - 4} y="40" width={3 * W + 2 * GAP + 8} height="146" rx="10" fill="#69f0ae" opacity="0.12" />
      {PILES.map(([n, k], i) => {
        const x = x0 + i * (W + GAP);
        return (
          <g key={i}>
            <Stack id={id} x={x} n={n} k={k} />
            <rect x={x - 13} y="163" width="26" height="15" rx="5" fill="#24160b" />
            <text x={x} y="175" textAnchor="middle" fontFamily={ART_FONT} fontWeight="900" fontSize="13" fill="#ffe9b0">
              {n}
            </text>
          </g>
        );
      })}
      {/* take counts over the first three */}
      {[1, 2, 3].map((c) => {
        const x = x0 + (c - 1) * (W + GAP);
        return (
          <g key={c} transform={`translate(${x} 30)`}>
            <circle r="9" fill="#0d2b26" stroke="#69f0ae" strokeWidth="1.8" />
            <text y="4" textAnchor="middle" fontFamily={ART_FONT} fontWeight="900" fontSize="11" fill="#fff">
              {c}
            </text>
          </g>
        );
      })}
      <Spark x={x0 + 3 * (W + GAP)} y={64} r={5} />
      <Spark x={276} y={44} r={4} fill="#fff3b0" />
      <Spark x={36} y={70} r={3} />
    </g>
  );
}
