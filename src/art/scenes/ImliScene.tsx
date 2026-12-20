// Imli Daana: a round wooden ring of cup pits full of glossy tamarind seeds, a hand sowing one seed into the top pit, a curved arrow going on clockwise, a little clay kitty pot in the middle
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const CX = 160;
const CY = 112;
const PITS = 9;
/** seeds in each pit, clockwise from the top; the top-left one was just picked up */
const COUNT = [3, 2, 4, 1, 5, 2, 3, 4, 0];
const pit = (i: number): [number, number] => {
  const a = ((-90 + (360 / PITS) * i) * Math.PI) / 180;
  return [CX + 96 * Math.cos(a), CY + 49 * Math.sin(a)];
};
// seed spots inside a pit for 1..5 seeds
const SPOTS: [number, number, number][][] = [
  [],
  [[0, 0.5, 20]],
  [[-4.5, 0.5, -20], [4.5, 1, 30]],
  [[-5.5, 1.5, -15], [4.5, 2, 35], [0, -2.5, 80]],
  [[-7, 1.5, 10], [0.5, 2.8, -30], [7.5, 0.5, 40], [-2, -3, 70]],
  [[-8, 1, 20], [-0.5, 3, -25], [7.5, 1.5, 45], [-4, -3.2, 75], [4, -3, -10]],
];

/** one glossy tamarind seed */
function Seed({ id, x, y, rot = 0, s = 1 }: { id: IdFn; x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0.6" cy="1.2" rx="4.2" ry="3" fill="#1a0a02" opacity="0.45" />
      <rect x="-4" y="-2.9" width="8" height="5.8" rx="2.6" fill={url(id('seed'))} stroke="#2a1004" strokeWidth="0.6" />
      <path d="M-2.4 -1.6h4.2" stroke="#e0a874" strokeOpacity="0.55" strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx="-1.6" cy="-1.3" rx="1.5" ry="0.8" fill="#fff" opacity="0.75" />
    </g>
  );
}

/** a cup pit carved in the ring, with its seeds */
function Pit({ id, i }: { id: IdFn; i: number }) {
  const [x, y] = pit(i);
  return (
    <g>
      <ellipse cx={x} cy={y + 1.6} rx="21.5" ry="13.4" fill="#f3c48c" opacity="0.55" />
      <ellipse cx={x} cy={y} rx="20" ry="12" fill={url(id('pit'))} />
      <path d={`M${x - 18} ${y - 2}a18 9.6 0 0 1 36 0`} fill="none" stroke="#1d0b02" strokeOpacity="0.55" strokeWidth="2.4" />
      {SPOTS[COUNT[i]].map(([dx, dy, r], k) => (
        <Seed key={k} id={id} x={x + dx} y={y + dy} rot={r} />
      ))}
    </g>
  );
}

/** the small clay kitty pot, base centre at (0, 0) */
function Pot({ id }: { id: IdFn }) {
  return (
    <g>
      <ellipse cx="3" cy="0.5" rx="18" ry="4.6" fill="#1a0a02" opacity="0.45" />
      <path d="M-9 -26C-19 -22 -19.5 -6 -10 -1Q0 2 10 -1C19.5 -6 19 -22 9 -26Z" fill={url(id('clay'))} stroke="#6b260b" strokeWidth="0.9" />
      <path d="M-16.8 -15Q0 -10.4 16.8 -15" stroke="#fff3e0" strokeWidth="1.6" fill="none" />
      {[-11, -5.5, 0, 5.5, 11].map((d) => (
        <circle key={d} cx={d} cy={-12.6 - Math.abs(d) * 0.12} r="1.1" fill="#fff3e0" />
      ))}
      <ellipse cx="-8" cy="-17" rx="2.6" ry="5.4" fill="#fff" opacity="0.38" transform="rotate(18 -8 -17)" />
      <ellipse cy="-27" rx="11" ry="3.8" fill="#d46f35" stroke="#6b260b" strokeWidth="0.9" />
      <ellipse cy="-27" rx="8" ry="2.5" fill="#3a1406" />
      <Seed id={id} x={-2.6} y={-28.2} rot={-15} s={0.75} />
      <Seed id={id} x={3} y={-27.6} rot={25} s={0.75} />
    </g>
  );
}

/** a friendly hand coming down from a sleeve; the wrist is at (0, 0) and the fingers point down */
function Hand({ id }: { id: IdFn }) {
  const fingers = 'M-7.6 20V33M-2.4 21V36.5M2.8 21V35M7.8 20V31M-11 6L-15.5 17';
  const palm = 'M-12.5 -1C-14 8 -13 16 -10.5 22H10.5C13 15 13.6 7 12.5 -1Z';
  return (
    <g>
      <g stroke="#6b3a17" strokeLinecap="round" strokeLinejoin="round">
        <path d={palm} fill="#6b3a17" strokeWidth="2.4" />
        <path d={fingers} strokeWidth="7.6" fill="none" />
      </g>
      <g stroke={url(id('skin'))} strokeLinecap="round" strokeLinejoin="round">
        <path d={palm} fill={url(id('skin'))} strokeWidth="0" />
        <path d={fingers} strokeWidth="5.2" fill="none" />
      </g>
      <path d="M-9 4C-9 10 -8 15 -6.5 19" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="-15.5" y="-48" width="31" height="46" rx="5" fill={url(id('sleeve'))} />
      <rect x="-16" y="-9" width="32" height="8" rx="3" fill="#ffca28" stroke="#b7791f" strokeWidth="0.8" />
    </g>
  );
}

/** a point on the arrow's oval, just inside the board's rim */
const arc = (deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [CX + 120 * Math.cos(a), CY + 68 * Math.sin(a)];
};

export function ImliScene({ id, colors }: SceneProps) {
  const pits: ReactElement[] = [];
  for (let i = 0; i < PITS; i++) pits.push(<Pit key={i} id={id} i={i} />);
  const [ax, ay] = arc(-64);
  const [bx, by] = arc(16);
  const head = (Math.atan2(68 * Math.cos((16 * Math.PI) / 180), -120 * Math.sin((16 * Math.PI) / 180)) * 180) / Math.PI;
  const [tx, ty] = pit(0);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <radialGradient id={id('board')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d99a5e" />
          <stop offset="0.6" stopColor="#a8682f" />
          <stop offset="1" stopColor="#7a4420" />
        </radialGradient>
        <linearGradient id={id('side')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6d3a17" />
          <stop offset="0.5" stopColor="#4a250d" />
          <stop offset="1" stopColor="#2e1606" />
        </linearGradient>
        <radialGradient id={id('pit')} cx="0.6" cy="0.75" r="0.75">
          <stop offset="0" stopColor="#a8682f" />
          <stop offset="0.6" stopColor="#5e3214" />
          <stop offset="1" stopColor="#2e1606" />
        </radialGradient>
        <radialGradient id={id('seed')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c0703a" />
          <stop offset="0.5" stopColor="#7a3814" />
          <stop offset="1" stopColor="#3a1606" />
        </radialGradient>
        <radialGradient id={id('clay')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffab73" />
          <stop offset="0.5" stopColor="#d2632a" />
          <stop offset="1" stopColor="#8a3410" />
        </radialGradient>
        <linearGradient id={id('skin')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6cc98" />
          <stop offset="1" stopColor="#c98650" />
        </linearGradient>
        <linearGradient id={id('sleeve')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#26a69a" />
          <stop offset="1" stopColor="#00695c" />
        </linearGradient>
      </defs>
      {/* the round wooden board: thick side, top face, grain rings, the centre well */}
      <g filter={url(id('shadow'))}>
        <ellipse cx={CX} cy={CY + 9} rx="132" ry="72" fill={url(id('side'))} />
        <ellipse cx={CX} cy={CY} rx="132" ry="72" fill={url(id('board'))} />
      </g>
      <ellipse cx={CX} cy={CY} rx="130" ry="70.5" fill="none" stroke="#ffe0b2" strokeOpacity="0.5" strokeWidth="1.4" />
      <ellipse cx={CX} cy={CY} rx="72" ry="36" fill="none" stroke="#5e3214" strokeOpacity="0.35" strokeWidth="1.2" />
      <ellipse cx={CX - 40} cy={CY - 34} rx="60" ry="16" fill="#fff" opacity="0.12" />
      <ellipse cx={CX} cy={CY + 8} rx="36" ry="17" fill="#3a1d0a" opacity="0.6" />
      {pits}
      {/* the seed lands in the top pit, then the sowing goes on clockwise */}
      <ellipse cx={tx} cy={ty} rx="24" ry="15" fill="#ffd54f" opacity="0.35" filter={url(id('soft'))} />
      <path d={`M${ax.toFixed(1)} ${ay.toFixed(1)}A120 68 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}`} stroke="#fff6c2" strokeOpacity="0.6" strokeWidth="8" fill="none" filter={url(id('soft'))} />
      <path d={`M${ax.toFixed(1)} ${ay.toFixed(1)}A120 68 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}`} stroke="#fff" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d="M2 0L-9 -7.5L-9 7.5Z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${head.toFixed(1)})`} />
      <g transform={`translate(${CX} ${CY + 14}) scale(1.15)`} filter={url(id('shadow'))}>
        <Pot id={id} />
      </g>
      <path d={`M${tx + 10} 36v6M${tx + 14.5} 39v5`} stroke="#fff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
      <Seed id={id} x={tx + 3} y={47} rot={35} s={1.15} />
      <g transform={`translate(${tx - 22} 2) rotate(-26) scale(1.1)`} filter={url(id('shadow'))}>
        <Hand id={id} />
      </g>
      <Spark x={40} y={44} r={7} />
      <Spark x={288} y={34} r={5} fill="#fff6c2" />
      <Spark x={30} y={170} r={4} />
    </g>
  );
}
