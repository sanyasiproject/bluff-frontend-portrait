// Grundy Split: a pile of gold coins parting into two unequal stacks along a dashed cut, scissors above, a ≠ badge
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';
import { CoinStack, FeltTable, GoldDefs } from './NimScene';

/** open scissors, points up */
function Scissors({ id, x, y, r = 0 }: { id: IdFn; x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} filter={url(id('shadow'))}>
      <defs>
        <linearGradient id={id('steel')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d99a6" />
          <stop offset="0.5" stopColor="#f4f7fa" />
          <stop offset="1" stopColor="#9aa6b2" />
        </linearGradient>
      </defs>
      <path d="M-4 6L-17 -30L-12 -31L3 4Z" fill={url(id('steel'))} stroke="#5f6b77" strokeWidth="0.8" />
      <path d="M4 6L17 -30L12 -31L-3 4Z" fill={url(id('steel'))} stroke="#5f6b77" strokeWidth="0.8" />
      <circle cx="0" cy="3" r="2.4" fill="#5f6b77" />
      <circle cx="-9" cy="17" r="8" fill="none" stroke="#c62828" strokeWidth="4.5" />
      <circle cx="9" cy="17" r="8" fill="none" stroke="#c62828" strokeWidth="4.5" />
      <circle cx="-11" cy="15" r="3" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.4" />
    </g>
  );
}

export function GrundyScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <FeltTable id={id} />
      {/* where the pile stood: a faint ring between the two new stacks */}
      <ellipse cx="160" cy="176" rx="40" ry="12" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="4 4" />
      <CoinStack id={id} x={106} y={172} n={3} rx={21} />
      <CoinStack id={id} x={216} y={172} n={7} rx={21} />
      {/* the cut and the parting arrows */}
      <path d="M160 92V182" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.2" strokeDasharray="6 5" strokeLinecap="round" />
      <path d="M142 150h-14m5 -5l-5 5 5 5M178 150h14m-5 -5l5 5 -5 5" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <Scissors id={id} x={160} y={66} r={0} />
      {/* not equal */}
      <g transform="translate(266 62)" filter={url(id('shadow'))}>
        <circle r="18" fill="#2a0b08" stroke="#ffd54f" strokeWidth="2.5" />
        <text y="7" fill="#ffe082" fontFamily={ART_FONT} fontSize="21" fontWeight="900" textAnchor="middle">
          ≠
        </text>
      </g>
      <Spark x={50} y={52} r={7} fill="#fff6c2" />
      <Spark x={90} y={98} r={4} />
      <Spark x={296} y={130} r={5} />
    </g>
  );
}
