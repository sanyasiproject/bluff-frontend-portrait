// Chomp: a dark chocolate bar with a bite out of its corner, crumbs, and the poison square top-left marked with a skull
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type SceneProps } from './common';

const ROWS = 5;
const COLS = 7;
const S = 24;
/** squares left in each row after two bites */
const WIDTHS = [7, 7, 5, 3, 3];
const X0 = -((COLS * S) / 2);
const Y0 = -((ROWS * S) / 2);
const CRUMBS: [number, number, number, number][] = [[62, 36, 5, 20], [74, 50, 4, -30], [86, 28, 3.5, 40], [52, 58, 3, 10], [96, 46, 4.5, -15], [70, 64, 3, 60]];

export function ChompScene({ id, colors }: SceneProps) {
  const squares: ReactElement[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < WIDTHS[r]; c++) {
      const x = X0 + c * S;
      const y = Y0 + r * S;
      const poison = r === 0 && c === 0;
      squares.push(
        <g key={`${r}${c}`} transform={`translate(${x} ${y})`}>
          <rect x="1" y="1" width={S - 2} height={S - 2} rx="3.5" fill={url(id(poison ? 'poison' : 'choc'))} />
          <path d={`M2.5 ${S - 3}V3.5A1.5 1.5 0 0 1 4 2H${S - 3}`} fill="none" stroke={poison ? '#ffc8f0' : '#ffd2aa'} strokeOpacity="0.35" strokeWidth="1.3" />
          {!poison && <rect x="5.5" y="5.5" width={S - 11} height={S - 11} rx="2" fill="#4d2914" stroke="#2a1407" strokeOpacity="0.5" strokeWidth="0.8" />}
        </g>,
      );
    }
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('choc')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a5534" />
          <stop offset="0.5" stopColor="#5b3219" />
          <stop offset="1" stopColor="#3a1e0d" />
        </linearGradient>
        <linearGradient id={id('poison')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a3762" />
          <stop offset="1" stopColor="#2a0c22" />
        </linearGradient>
        <radialGradient id={id('plate')} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="0.7" stopColor="#e6ded1" />
          <stop offset="1" stopColor="#c4b9a8" />
        </radialGradient>
      </defs>
      <g transform="translate(160 108) rotate(-7)">
        {/* the plate */}
        <g filter={url(id('shadow'))}>
          <ellipse cx="0" cy="8" rx="128" ry="80" fill={url(id('plate'))} />
        </g>
        <ellipse cx="0" cy="8" rx="108" ry="66" fill="none" stroke="#b8ac98" strokeOpacity="0.6" strokeWidth="1.5" />
        {/* the bar's dark edge, then the squares */}
        <g filter={url(id('shadow'))}>
          {WIDTHS.map((w, r) => (
            <rect key={r} x={X0 - 1} y={Y0 + r * S + 2} width={w * S + 2} height={S} rx="4" fill="#2a1407" />
          ))}
        </g>
        {squares}
        {/* the poison mark: a skull, ringed in sickly green */}
        <rect x={X0 + 1} y={Y0 + 1} width={S - 2} height={S - 2} rx="3.5" fill="none" stroke="#9ce06a" strokeWidth="1.8" />
        <g transform={`translate(${X0 + S / 2} ${Y0 + S / 2 + 0.5}) scale(0.42)`}>
          <path d="M0 -15C-8.8 -15 -14.5 -9 -14.5 -1.4c0 4.8 2.2 8.1 5.5 10V13a2 2 0 0 0 2 2h3v-3.4h2.2V15h3.6v-3.4h2.2V15h3a2 2 0 0 0 2-2v-4.4c3.3-1.9 5.5-5.2 5.5-10C14.5 -9 8.8 -15 0 -15Z" fill="#f4efe6" stroke="#2a0f14" strokeWidth="1.6" />
          <ellipse cx="-6.4" cy="-0.6" rx="4" ry="4.4" fill="#2a0f14" />
          <ellipse cx="6.4" cy="-0.6" rx="4" ry="4.4" fill="#2a0f14" />
          <path d="M0 3.2l-2.4 4.2h4.8Z" fill="#2a0f14" />
        </g>
        {/* crumbs where the bite came out */}
        {CRUMBS.map(([x, y, r, rot], i) => (
          <rect key={i} x={x - r} y={y - r} width={r * 2} height={r * 2} rx="1" fill="#5b3219" transform={`rotate(${rot} ${x} ${y})`} />
        ))}
      </g>
      <Spark x={262} y={40} r={5} />
      <Spark x={44} y={160} r={3.5} fill="#ffe0f0" />
      <Spark x={282} y={150} r={3} />
    </g>
  );
}
