// Fibonacci Nim: one tall stack of gold coins on felt before a glowing golden spiral, coins lifting off, a ×2 badge
import { ART_FONT, SceneBg, Spark, url, type SceneProps } from './common';
import { CoinStack, FeltTable, FlatCoin, GoldDefs } from './NimScene';

/** a golden spiral (r grows by φ each quarter turn) as a path round (cx, cy) */
function spiral(cx: number, cy: number, r0: number, rMax: number): string {
  const b = Math.log((1 + Math.sqrt(5)) / 2) / (Math.PI / 2);
  const pts: string[] = [];
  for (let t = 0; ; t += 0.12) {
    const r = r0 * Math.exp(b * t);
    if (r > rMax) break;
    pts.push(`${(cx + r * Math.cos(t)).toFixed(1)} ${(cy - r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
}

const SPIRAL = spiral(214, 92, 1.6, 82);
const NUMS: [number, number, string][] = [
  [226, 98, '1'],
  [204, 80, '2'],
  [236, 70, '3'],
  [252, 114, '5'],
  [188, 128, '8'],
  [282, 50, '13'],
];

export function FibNimScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <path d={SPIRAL} fill="none" stroke="#ffe082" strokeOpacity="0.55" strokeWidth="7" filter={url(id('soft'))} />
      <path d={SPIRAL} fill="none" stroke="#fff3c4" strokeWidth="2.2" strokeLinecap="round" />
      {NUMS.map(([x, y, t]) => (
        <text key={t} x={x} y={y} fill="#fff8e1" fontFamily={ART_FONT} fontSize="11" fontWeight="800" textAnchor="middle" opacity="0.85">
          {t}
        </text>
      ))}
      <FeltTable id={id} cy={166} rx={150} ry={40} />
      <CoinStack id={id} x={104} y={174} n={12} rx={21} />
      <CoinStack id={id} x={156} y={180} n={3} rx={17} />
      {/* coins lifting off the tall stack */}
      <path d="M128 98q16 -14 34 -14" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g filter={url(id('shadow'))}>
        <FlatCoin id={id} x={170} y={70} rx={15} tilt={-16} />
        <FlatCoin id={id} x={150} y={52} rx={13} tilt={-26} />
      </g>
      {/* the ×2 badge */}
      <g transform="translate(62 54) rotate(-8)" filter={url(id('shadow'))}>
        <circle r="19" fill="#0b2c20" stroke="#ffd54f" strokeWidth="2.5" />
        <text y="6" fill="#ffe082" fontFamily={ART_FONT} fontSize="17" fontWeight="900" textAnchor="middle">
          ×2
        </text>
      </g>
      <Spark x={292} y={150} r={7} />
      <Spark x={34} y={110} r={5} fill="#fff6c2" />
    </g>
  );
}
