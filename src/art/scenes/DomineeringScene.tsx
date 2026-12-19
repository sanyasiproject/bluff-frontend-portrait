// Domineering: a slate board in a walnut frame, red dominoes standing down, blue ones lying across, one more red coming down
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const N = 6;
const S = 22;
const O = -(N * S) / 2;
/** dominoes as [row, col, down?] */
const DOMS: [number, number, boolean][] = [
  [0, 1, true], [2, 4, true], [3, 0, true], [1, 5, true],
  [0, 3, false], [2, 1, false], [5, 2, false], [4, 4, false],
];

function Domino({ id, r, c, down, ghost }: { id: IdFn; r: number; c: number; down: boolean; ghost?: boolean }) {
  const w = down ? S : 2 * S;
  const h = down ? 2 * S : S;
  const fill = url(id(down ? 'red' : 'blue'));
  return (
    <g transform={`translate(${O + c * S} ${O + r * S})`} opacity={ghost ? 0.95 : 1}>
      <rect x="2" y="2" width={w - 4} height={h - 4} rx="5" fill={fill} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.1" />
      <rect x="4" y="3.5" width={w - 8} height={(h - 4) * 0.32} rx="3" fill="#fff" opacity="0.22" />
      {down ? <path d={`M${S * 0.25} ${S}H${S * 0.75}`} stroke="#000" strokeOpacity="0.3" strokeWidth="1.6" /> : <path d={`M${S} ${S * 0.25}V${S * 0.75}`} stroke="#000" strokeOpacity="0.3" strokeWidth="1.6" />}
    </g>
  );
}

export function DomineeringScene({ id, colors }: SceneProps) {
  const cells: ReactElement[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) cells.push(<rect key={`${r}${c}`} x={O + c * S + 1} y={O + r * S + 1} width={S - 2} height={S - 2} rx="2.5" fill={url(id('slate'))} />);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('slate')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#56666f" />
          <stop offset="1" stopColor="#2f3a40" />
        </linearGradient>
        <linearGradient id={id('frame')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a5232" />
          <stop offset="1" stopColor="#2c190b" />
        </linearGradient>
        <linearGradient id={id('red')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8a80" />
          <stop offset="0.5" stopColor="#ff5252" />
          <stop offset="1" stopColor="#b71c1c" />
        </linearGradient>
        <linearGradient id={id('blue')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a5e8ff" />
          <stop offset="0.5" stopColor="#40c4ff" />
          <stop offset="1" stopColor="#0277bd" />
        </linearGradient>
      </defs>
      <g transform="translate(150 104) rotate(-6)">
        <g filter={url(id('shadow'))}>
          <rect x={O - 10} y={O - 10} width={N * S + 20} height={N * S + 20} rx="10" fill={url(id('frame'))} />
        </g>
        <rect x={O - 2} y={O - 2} width={N * S + 4} height={N * S + 4} rx="4" fill="#1c2429" />
        {cells}
        {DOMS.map(([r, c, down], i) => (
          <Domino key={i} id={id} r={r} c={c} down={down} />
        ))}
        {/* the next red domino coming down onto its spot, with its shadow there */}
        <rect x={O + 1 * S + 3} y={O + 3 * S + 3} width={S - 6} height={2 * S - 6} rx="5" fill="#000" opacity="0.28" />
        <rect x={O + 1 * S + 1} y={O + 3 * S + 1} width={S - 2} height={2 * S - 2} rx="5" fill="none" stroke="#ff8a80" strokeWidth="1.6" strokeDasharray="3 3" />
        <g transform="translate(10 -16) rotate(-8 0 0)" filter={url(id('shadow'))}>
          <Domino id={id} r={3} c={1} down ghost />
        </g>
      </g>
      <Spark x={262} y={44} r={5} />
      <Spark x={280} y={160} r={3.5} fill="#ffe0d0" />
      <Spark x={34} y={52} r={3} />
    </g>
  );
}
