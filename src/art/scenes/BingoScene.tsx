// Bingo: a 5x5 number card with stamped cells and three struck lines, B-I-N lit up, and the called ball 13 bouncing in
import type { ReactElement } from 'react';
import { ART_FONT, SceneBg, Spark, url, type SceneProps } from './common';

const G = 23;
const X0 = -57.5;
const Y0 = -43;
const NUMS = [
  [7, 19, 2, 24, 11],
  [15, 3, 21, 9, 18],
  [22, 10, 13, 5, 1],
  [4, 25, 8, 16, 20],
  [12, 6, 17, 23, 14],
];
// stamped: row 1, column 3, the main diagonal and two strays; 13 is being stamped now
const stamped = (r: number, c: number) => r === 1 || c === 3 || r === c || (r === 0 && c === 1) || (r === 4 && c === 0);
const LETTERS = ['B', 'I', 'N', 'G', 'O'];
const LIT = 3;
const cx = (c: number) => X0 + c * G + G / 2;
const cy = (r: number) => Y0 + r * G + G / 2;

export function BingoScene({ id, colors }: SceneProps) {
  const cells: ReactElement[] = [];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++) {
      const on = stamped(r, c);
      const now = r === 2 && c === 2;
      cells.push(
        <g key={`${r}${c}`}>
          <rect x={X0 + c * G + 1} y={Y0 + r * G + 1} width={G - 2} height={G - 2} rx="3" fill={(r + c) % 2 ? '#fff6e6' : '#fdeccf'} />
          {on && <circle cx={cx(c)} cy={cy(r)} r="9.6" fill={url(id(now ? 'stampNow' : 'stamp'))} />}
          {on && <circle cx={cx(c)} cy={cy(r)} r="9.6" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 1.6" />}
          <text x={cx(c)} y={cy(r) + 0.5} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="900" fill={on ? '#fff' : '#5b3a7a'} fontFamily={ART_FONT}>
            {NUMS[r][c]}
          </text>
        </g>,
      );
    }
  const strike = (a: [number, number], b: [number, number], k: string) => (
    <g key={k}>
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="#ffd54f" strokeOpacity="0.6" strokeWidth="7" strokeLinecap="round" filter={url(id('soft'))} />
      <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="#fff3b0" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('card')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f1e2ff" />
        </linearGradient>
        <radialGradient id={id('stamp')} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ff7fb0" />
          <stop offset="1" stopColor="#d81b60" />
        </radialGradient>
        <radialGradient id={id('stampNow')} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffb74d" />
          <stop offset="1" stopColor="#f57c00" />
        </radialGradient>
        <linearGradient id={id('lit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.5" stopColor="#ffca28" />
          <stop offset="1" stopColor="#f59f00" />
        </linearGradient>
        <radialGradient id={id('ball')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffd1e3" />
          <stop offset="0.4" stopColor="#ff5c9d" />
          <stop offset="1" stopColor="#ad1457" />
        </radialGradient>
        <radialGradient id={id('ball2')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d9ccff" />
          <stop offset="0.45" stopColor="#8c6cff" />
          <stop offset="1" stopColor="#4527a0" />
        </radialGradient>
      </defs>
      <g transform="translate(116 106) rotate(-5)">
        {/* the card: shadow, edge, face */}
        <g filter={url(id('shadow'))}>
          <rect x="-64.5" y="-79" width="129" height="158" rx="12" fill="#c9b3ea" transform="translate(3 4)" />
          <rect x="-64.5" y="-79" width="129" height="158" rx="12" fill={url(id('card'))} />
        </g>
        <rect x="-64.5" y="-79" width="129" height="158" rx="12" fill="none" stroke="#fff" strokeWidth="1.5" />
        <rect x={X0 - 2} y={Y0 - 2} width={G * 5 + 4} height={G * 5 + 4} rx="5" fill="#e6d3f7" />
        {/* the B I N G O header: three lit, two waiting */}
        {LETTERS.map((l, i) => (
          <g key={l} transform={`translate(${cx(i)} -60)`}>
            {i < LIT && <circle r="13" fill="#ffd54f" opacity="0.8" filter={url(id('soft'))} />}
            <rect x="-10.5" y="-11.5" width="21" height="23" rx="5" fill={i < LIT ? url(id('lit')) : '#ddd0ee'} stroke={i < LIT ? '#c77700' : '#c3b2dc'} strokeWidth="1.2" />
            <text y="1" textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="900" fill={i < LIT ? '#7a2e00' : '#a796c2'} fontFamily={ART_FONT}>
              {l}
            </text>
          </g>
        ))}
        {cells}
        {strike([cx(0) - 8, cy(1)], [cx(4) + 8, cy(1)], 'row')}
        {strike([cx(3), cy(0) - 8], [cx(3), cy(4) + 8], 'col')}
        {strike([cx(0) - 6, cy(0) - 6], [cx(4) + 6, cy(4) + 6], 'diag')}
        {/* the stamp on 13 lands with a ring */}
        <circle cx={cx(2)} cy={cy(2)} r="15" fill="none" stroke="#fff" strokeWidth="2" opacity="0.9" />
        <circle cx={cx(2)} cy={cy(2)} r="19" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
      </g>
      {/* the called ball bouncing in, and the one before it */}
      <g filter={url(id('shadow'))}>
        <circle cx="284" cy="150" r="20" fill={url(id('ball2'))} />
        <circle cx="284" cy="150" r="11" fill="#fff" />
        <text x="284" y="150.5" textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="900" fill="#4527a0" fontFamily={ART_FONT}>
          9
        </text>
      </g>
      <path d="M204 136q8 -18 16 -26M194 120q10 -16 20 -24" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="250" cy="136" rx="26" ry="6" fill="#16052e" opacity="0.3" />
      <g filter={url(id('shadow'))}>
        <circle cx="246" cy="86" r="34" fill={url(id('ball'))} />
        <circle cx="246" cy="86" r="19" fill="#fff" />
        <circle cx="246" cy="86" r="19" fill="none" stroke="#ad1457" strokeOpacity="0.3" strokeWidth="1.5" />
        <text x="246" y="87" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="900" fill="#ad1457" fontFamily={ART_FONT}>
          13
        </text>
        <ellipse cx="232" cy="64" rx="10" ry="5.5" fill="#fff" opacity="0.65" transform="rotate(-30 232 64)" />
      </g>
      <Spark x={296} y={30} r={7} />
      <Spark x={30} y={150} r={7} fill="#fff6c2" />
      <Spark x={206} y={176} r={5} />
    </g>
  );
}
