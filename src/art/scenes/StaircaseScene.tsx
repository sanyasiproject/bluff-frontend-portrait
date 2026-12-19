// Staircase Nim: wooden stairs rising to the right with gold coin stacks on each step, a coin hopping down one step, coins on the ground
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';
import { CoinStack, FlatCoin, GoldDefs } from './NimScene';

const W = 50;
const RISE = 27;
const COINS = [2, 1, 3, 2];
const topOf = (i: number) => 172 - (i + 1) * RISE;
const leftOf = (i: number) => 96 + i * W;

/** one step: a lit top, a grained front, a dark side */
function Step({ id, i }: { id: IdFn; i: number }) {
  const x = leftOf(i);
  const y = topOf(i);
  return (
    <g>
      <path d={`M${x} ${y}l10 -9h${W}l-10 9Z`} fill={url(id('stepTop'))} />
      <rect x={x} y={y} width={W} height={200 - y} fill={url(id('stepFront'))} />
      <rect x={x} y={y} width={W} height={200 - y} fill={url(id('grain'))} />
      <path d={`M${x} ${y}h${W}`} stroke="#ffe0b0" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d={`M${x + W} ${y}v${200 - y}`} stroke="#2a1608" strokeOpacity="0.45" strokeWidth="1.5" />
    </g>
  );
}

export function StaircaseScene({ id, colors }: SceneProps) {
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <defs>
        <linearGradient id={id('stepFront')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8743f" />
          <stop offset="1" stopColor="#5a3516" />
        </linearGradient>
        <linearGradient id={id('stepTop')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9a66a" />
          <stop offset="1" stopColor="#b98349" />
        </linearGradient>
        <pattern id={id('grain')} width="40" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5Q10 2 20 4.5T40 4.5" fill="none" stroke="#3e210b" strokeOpacity="0.22" strokeWidth="1.1" />
        </pattern>
      </defs>
      {/* the floor */}
      <rect x="0" y="176" width="320" height="24" fill="#1a0e05" opacity="0.55" />
      <g filter={url(id('shadow'))}>
        {COINS.map((_, i) => (
          <Step key={i} id={id} i={i} />
        ))}
      </g>
      {COINS.map((n, i) => (
        <CoinStack key={i} id={id} x={leftOf(i) + W / 2 + 4} y={topOf(i) - 7} n={n} rx={15} />
      ))}
      {/* the ground pile, where coins leave the stairs */}
      <CoinStack id={id} x={52} y={184} n={4} rx={16} />
      {/* a coin hopping down from step 3 to step 2 */}
      <path d={`M${leftOf(2) + 22} ${topOf(2) - 30}Q${leftOf(2) - 4} ${topOf(2) - 52} ${leftOf(1) + 34} ${topOf(1) - 32}`} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
      <g filter={url(id('shadow'))}>
        <FlatCoin id={id} x={leftOf(2) + 2} y={topOf(2) - 46} rx={13} tilt={-18} />
      </g>
      <Spark x={292} y={30} r={8} />
      <Spark x={40} y={60} r={6} fill="#fff6c2" />
      <Spark x={150} y={40} r={4} />
    </g>
  );
}
