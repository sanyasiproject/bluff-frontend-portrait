// Wythoff: two coin stacks on felt, A and B, the same two coins lifting off both at once under a small gold crown
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';
import { CoinStack, FeltTable, FlatCoin, GoldDefs } from './NimScene';

/** a small gold crown */
function Crown({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={url(id('shadow'))}>
      <path d="M-22 10L-26 -12L-11 -1L0 -18L11 -1L26 -12L22 10Z" fill={url(id('gface'))} stroke="#8a5a00" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="-23" y="9" width="46" height="8" rx="2.5" fill={url(id('gedge'))} />
      <circle cx="0" cy="-18" r="3" fill="#fff3c4" />
      <circle cx="-26" cy="-12" r="2.6" fill="#fff3c4" />
      <circle cx="26" cy="-12" r="2.6" fill="#fff3c4" />
      <circle cx="0" cy="4" r="3.2" fill="#e53935" stroke="#7a0f0f" strokeWidth="0.8" />
    </g>
  );
}

/** a little letter plate in front of a stack */
function Plate({ x, y, t }: { x: number; y: number; t: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-11" y="-9" width="22" height="18" rx="5" fill="#1b0f05" opacity="0.75" />
      <path d={t === 'A' ? 'M-4.5 5L0 -5L4.5 5M-2.6 1.2H2.6' : 'M-3.5 -5V5H1.2Q4.8 5 4.8 2.4T1.2 0H-3.5M-3.5 0H0.6Q4 0 4 -2.5T0.6 -5H-3.5'} fill="none" stroke="#ffe08a" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function WythoffScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <FeltTable id={id} />
      <CoinStack id={id} x={108} y={170} n={7} rx={21} />
      <CoinStack id={id} x={212} y={170} n={4} rx={21} />
      <Plate x={108} y={190} t="A" />
      <Plate x={212} y={190} t="B" />
      {/* the same number from both: two coins rise off each stack toward the middle */}
      <path d="M118 112Q160 70 202 128" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.2" strokeDasharray="5 5" strokeLinecap="round" />
      <path d="M152 86l8 -6 8 6" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <g filter={url(id('shadow'))}>
        <FlatCoin id={id} x={128} y={92} rx={15} tilt={-12} />
        <FlatCoin id={id} x={140} y={74} rx={13} tilt={-20} />
        <FlatCoin id={id} x={194} y={104} rx={15} tilt={12} />
        <FlatCoin id={id} x={182} y={86} rx={13} tilt={20} />
      </g>
      <Crown id={id} x={160} y={40} s={1.15} />
      <Spark x={276} y={40} r={8} />
      <Spark x={44} y={56} r={6} fill="#fff6c2" />
      <Spark x={252} y={96} r={4} />
    </g>
  );
}
