// Nim: three neat stacks of gold coins on a green felt table, the top two coins of the middle stack sliding off; the coin parts are shared by the other coin-pile scenes
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

/** gold gradients for coin faces and edges, and the felt */
export function GoldDefs({ id }: { id: IdFn }) {
  return (
    <defs>
      <radialGradient id={id('gface')} cx="0.38" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#fff6c8" />
        <stop offset="0.38" stopColor="#ffd54d" />
        <stop offset="0.75" stopColor="#e2a313" />
        <stop offset="1" stopColor="#a86f00" />
      </radialGradient>
      <linearGradient id={id('gedge')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6e4300" />
        <stop offset="0.22" stopColor="#c08a10" />
        <stop offset="0.48" stopColor="#f6cd55" />
        <stop offset="0.72" stopColor="#d29816" />
        <stop offset="1" stopColor="#653c00" />
      </linearGradient>
      <radialGradient id={id('felt')} cx="0.5" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#2a7356" />
        <stop offset="0.6" stopColor="#164a37" />
        <stop offset="1" stopColor="#0b2c20" />
      </radialGradient>
      <linearGradient id={id('rim')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9a6534" />
        <stop offset="0.5" stopColor="#5b361a" />
        <stop offset="1" stopColor="#2c1708" />
      </linearGradient>
    </defs>
  );
}

/** one coin lying flat: fluted edge, gold face, rim ring and a glint */
export function FlatCoin({ id, x, y, rx = 16, tilt = 0 }: { id: IdFn; x: number; y: number; rx?: number; tilt?: number }) {
  const ry = rx * 0.38;
  const th = rx * 0.28;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d={`M${-rx} 0v${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-th}Z`} fill={url(id('gedge'))} />
      <path d={`M${-rx} ${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0`} fill="none" stroke="#5a3600" strokeOpacity="0.6" strokeWidth="0.8" />
      <ellipse rx={rx} ry={ry} fill={url(id('gface'))} />
      <ellipse rx={rx * 0.74} ry={ry * 0.74} fill="none" stroke="#8a5a00" strokeOpacity="0.5" strokeWidth={rx * 0.06} />
      <ellipse cx={-rx * 0.35} cy={-ry * 0.3} rx={rx * 0.32} ry={ry * 0.28} fill="#fff" opacity="0.6" />
    </g>
  );
}

/** a stack of n coins; y is the bottom coin's centre */
export function CoinStack({ id, x, y, n, rx = 16 }: { id: IdFn; x: number; y: number; n: number; rx?: number }) {
  const th = rx * 0.28;
  return (
    <g>
      <ellipse cx={x + 3} cy={y + th + 3} rx={rx * 1.25} ry={rx * 0.42} fill="#000" opacity="0.35" />
      {Array.from({ length: n }, (_, i) => (
        <FlatCoin key={i} id={id} x={x} y={y - i * th} rx={rx} />
      ))}
    </g>
  );
}

/** the green felt table with a walnut rim, seen from the front */
export function FeltTable({ id, cy = 160, rx = 148, ry = 44 }: { id: IdFn; cy?: number; rx?: number; ry?: number }) {
  return (
    <g filter={url(id('shadow'))}>
      <ellipse cx="160" cy={cy + 8} rx={rx + 4} ry={ry + 6} fill="#2a1608" />
      <ellipse cx="160" cy={cy} rx={rx + 4} ry={ry + 4} fill={url(id('rim'))} />
      <ellipse cx="160" cy={cy} rx={rx - 4} ry={ry - 3} fill={url(id('felt'))} />
      <ellipse cx="160" cy={cy - ry * 0.25} rx={rx * 0.62} ry={ry * 0.42} fill="#fff" opacity="0.05" />
    </g>
  );
}

export function NimScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <FeltTable id={id} />
      <CoinStack id={id} x={92} y={166} n={5} rx={20} />
      <CoinStack id={id} x={160} y={172} n={9} rx={20} />
      <CoinStack id={id} x={228} y={166} n={3} rx={20} />
      {/* two coins sliding off the middle stack, with speed lines */}
      <path d="M186 98q22 -8 44 -2M190 108q20 -5 40 0" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <g filter={url(id('shadow'))}>
        <FlatCoin id={id} x={236} y={92} rx={17} tilt={-14} />
        <FlatCoin id={id} x={266} y={72} rx={15} tilt={-24} />
      </g>
      <Spark x={276} y={44} r={8} />
      <Spark x={46} y={62} r={6} fill="#fff6c2" />
      <Spark x={120} y={34} r={4} />
    </g>
  );
}
