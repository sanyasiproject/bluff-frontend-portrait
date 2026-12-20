// Raat Bazaar: a night market seen from above, glowing lanes between striped stalls with numbered rate boards, three runners racing to stalls, string lights and a moon clock running out
import type { ReactElement } from 'react';
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
const TILT = (-8 * Math.PI) / 180;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const SQ = 0.55;
const OX = 8.1;
const OY = 79;
const MAT = `matrix(${COS} ${SQ * SIN} ${-SIN} ${SQ * COS} ${OX} ${OY})`;
/** market ground point to screen */
const T = (x: number, y: number): [number, number] => [OX + COS * x - SIN * y, OY + SQ * (SIN * x + COS * y)];
// junctions on the ground and the lanes between them
const J: [number, number][] = [[30, 30], [120, 22], [215, 30], [260, 95], [40, 110], [140, 95], [215, 120], [70, 170], [165, 168], [255, 170]];
const LANES: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [3, 6], [4, 5], [5, 6], [4, 7], [5, 8], [6, 9], [7, 8], [8, 9]];
const INK = '#1a1033';
const BULBS = ['#ffeb3b', '#ff5252', '#69f0ae', '#40c4ff', '#ff9100'];

/** a point t of the way along a lane, on the ground */
const along = (a: number, b: number, t: number): [number, number] => [J[a][0] + (J[b][0] - J[a][0]) * t, J[a][1] + (J[b][1] - J[a][1]) * t];

/** a thick outlined stroke, as limbs are drawn */
function Line({ d, col, w }: { d: string; col: string; w: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 2.2} />
      <path d={d} stroke={col} strokeWidth={w} />
    </g>
  );
}

/** a market stall standing at (x, y): striped awning, lantern, rate board; open ones glow with goods, shut ones show a shutter */
function Stall({ id, x, y, s = 1, rate, open, stripe, flag, prize }: { id: IdFn; x: number; y: number; s?: number; rate: number; open?: boolean; stripe: string; flag?: string; prize?: boolean }) {
  const n = 6;
  const stripes: ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = -20 + (40 * i) / n;
    const t1 = -20 + (40 * (i + 1)) / n;
    const b0 = -25 + (50 * i) / n;
    const b1 = -25 + (50 * (i + 1)) / n;
    const fill = i % 2 ? '#fff8e1' : stripe;
    stripes.push(<path key={i} d={`M${f(t0)} -44L${f(t1)} -44L${f(b1)} -32A${f((b1 - b0) / 2)} 3.6 0 0 1 ${f(b0)} -32Z`} fill={fill} />);
  }
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      {open && <ellipse cy="3" rx="38" ry="11" fill={url(id('pool'))} />}
      <ellipse cx="3" cy="1" rx="25" ry="5" fill="#05020f" opacity="0.5" />
      <rect x="-21" y="-34" width="3.4" height="34" fill="#4e2f16" />
      <rect x="17.6" y="-34" width="3.4" height="34" fill="#3a220f" />
      <rect x="-18" y="-32" width="36" height="18" fill={open ? url(id('lit')) : '#241c4e'} />
      {open ? (
        <g stroke={INK} strokeWidth="0.8">
          <circle cx="-10" cy="-18" r="3.6" fill="#ff7043" />
          <circle cx="-3" cy="-18.5" r="3.2" fill="#ffee58" />
          <circle cx="4" cy="-18" r="3.6" fill="#66bb6a" />
          <circle cx="11" cy="-18.5" r="3.2" fill="#ec407a" />
        </g>
      ) : (
        <g>
          <rect x="-18" y="-32" width="36" height="15" fill="#5c6bc0" stroke={INK} strokeWidth="0.8" />
          <path d="M-18 -28.5H18M-18 -25H18M-18 -21.5H18" stroke="#3949ab" strokeWidth="1" />
          <path d="M-18 -31.2H18" stroke="#c5cae9" strokeWidth="0.9" />
        </g>
      )}
      <rect x="-22" y="-15" width="44" height="15" rx="1.5" fill={url(id('wood'))} stroke={INK} strokeWidth="1" />
      <rect x="-23" y="-16.5" width="46" height="3.4" rx="1.4" fill="#d9a066" stroke={INK} strokeWidth="0.9" />
      <path d="M-18 -7H18" stroke="#3a1f0c" strokeOpacity="0.5" strokeWidth="0.9" />
      {stripes}
      <path d="M-20 -44H20L25 -32H-25Z" fill="none" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M-19 -43H19" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" />
      {/* a hanging lantern on the right corner */}
      <path d="M22 -32v5" stroke="#3a220f" strokeWidth="1" />
      {open && <circle cx="22" cy="-22" r="9" fill="#ffca28" opacity="0.45" filter={url(id('soft'))} />}
      <rect x="18.6" y="-27" width="6.8" height="9" rx="3" fill={open ? '#ffb300' : '#8d6e63'} stroke={INK} strokeWidth="0.9" />
      <rect x="20" y="-25.5" width="2" height="5" rx="1" fill="#fff8e1" opacity={open ? 0.9 : 0.3} />
      {flag && (
        <g>
          <path d="M-20 -44V-58" stroke="#3a220f" strokeWidth="1.3" />
          <path d="M-20 -58L-9 -54.5L-20 -51Z" fill={flag} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
        </g>
      )}
      {/* the rate board */}
      <path d="M0 -44V-49" stroke="#3a220f" strokeWidth="1.4" />
      {prize && <circle cy="-57" r="15" fill="#ffd740" opacity="0.55" filter={url(id('soft'))} />}
      <circle cy="-57" r="9.5" fill={prize ? '#ffd740' : '#fff3c4'} stroke="#4e2f16" strokeWidth="1.6" />
      <circle cy="-57" r="7.4" fill="none" stroke="#c8913a" strokeWidth="0.8" />
      <text y="-56.4" textAnchor="middle" dominantBaseline="central" fontSize="12.5" fontWeight="900" fill="#b71c1c" fontFamily={ART_FONT}>
        {rate}
      </text>
    </g>
  );
}

/** a little runner in a player colour dashing right, feet at (x, y), with a coloured glow underfoot */
function Runner({ x, y, col, s = 1, dir = 1 }: { x: number; y: number; col: string; s?: number; dir?: 1 | -1 }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${dir * s} ${s})`}>
      <ellipse cy="0.5" rx="13" ry="4" fill={col} opacity="0.45" />
      <ellipse cx="1" cy="0.5" rx="8" ry="2.4" fill="#05020f" opacity="0.5" />
      <path d="M-22 -26h8M-25 -19h10M-21 -12h7" stroke={col} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
      <g transform="rotate(12 0 -10)">
        <Line d="M-2 -11L-7 -5L-9.5 0" col="#263238" w={3.6} />
        <Line d="M2 -11L7 -6L10.5 -3" col="#263238" w={3.6} />
        <Line d="M-4 -22L-9 -16" col={col} w={3.2} />
        <rect x="-6" y="-26" width="12" height="15.5" rx="5" fill={col} stroke={INK} strokeWidth="1.2" />
        <Line d="M4 -22L9 -26L13 -24" col={col} w={3.2} />
        <circle cx="1" cy="-32.5" r="7.4" fill="#f6c79e" stroke={INK} strokeWidth="1.2" />
        <path d="M-6.4 -33.5A7.4 7.4 0 0 1 8.4 -33.5Q4 -37 -1 -35Q-3 -33.6 -6.4 -33.5Z" fill="#2b1a10" />
        <circle cx="4.6" cy="-32" r="1" fill={INK} />
      </g>
    </g>
  );
}

/** string-light bulbs along a sagging wire from a to b through control c */
function Lights({ id, a, c, b, k }: { id: IdFn; a: [number, number]; c: [number, number]; b: [number, number]; k: number }) {
  const bulbs: ReactElement[] = [];
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0];
    const y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1] + 3;
    const col = BULBS[(i + k) % BULBS.length];
    bulbs.push(
      <g key={i}>
        <circle cx={f(x)} cy={f(y)} r="5.5" fill={col} opacity="0.4" filter={url(id('soft'))} />
        <rect x={f(x - 1)} y={f(y - 4.4)} width="2" height="2.4" fill="#37474f" />
        <ellipse cx={f(x)} cy={f(y)} rx="2.4" ry="2.9" fill={col} stroke={INK} strokeWidth="0.6" />
        <circle cx={f(x - 0.7)} cy={f(y - 0.9)} r="0.8" fill="#fff" />
      </g>,
    );
  }
  return (
    <g>
      <path d={`M${a.join(' ')}Q${c.join(' ')} ${b.join(' ')}`} fill="none" stroke={INK} strokeWidth="1.2" />
      {bulbs}
    </g>
  );
}

/** the moon as a clock face: ticks, a hand, and a short bright arc of minutes left */
function MoonClock({ id, x, y, r }: { id: IdFn; x: number; y: number; r: number }) {
  const pt = (deg: number, rr: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)}`;
  };
  const left = 300;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 10} fill="#fff3c4" opacity="0.3" filter={url(id('soft'))} />
      <circle cx={x} cy={y} r={r + 4.5} fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="3.4" />
      <path d={`M${pt(left, r + 4.5)}A${r + 4.5} ${r + 4.5} 0 0 1 ${pt(360, r + 4.5)}`} fill="none" stroke="#ff7043" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill={url(id('moon'))} stroke="#c8a85a" strokeWidth="1" />
      <circle cx={x - r * 0.35} cy={y + r * 0.3} r={r * 0.18} fill="#e8d08f" opacity="0.7" />
      <circle cx={x + r * 0.4} cy={y + r * 0.45} r={r * 0.12} fill="#e8d08f" opacity="0.7" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${pt(i * 30, r * 0.78)}L${pt(i * 30, r * 0.92)}`} stroke="#8d6e3a" strokeWidth={i % 3 ? 1 : 1.8} strokeLinecap="round" />
      ))}
      <path d={`M${x} ${y}L${pt(left, r * 0.8)}`} stroke="#4e342e" strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${x} ${y}L${pt(0, r * 0.55)}`} stroke="#4e342e" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx={x} cy={y} r="2" fill="#4e342e" />
    </g>
  );
}

export function RaatBazaarScene({ id, colors }: SceneProps) {
  const lanes = LANES.map(([a, b]) => `M${J[a].join(' ')}L${J[b].join(' ')}`).join('');
  const red = along(5, 1, 0.45);
  const teal = along(2, 1, 0.5);
  const yellow = along(4, 5, 0.5);
  const trails: [string, string][] = [
    ['#ff5252', `M${J[8].join(' ')}L${J[5].join(' ')}L${red.join(' ')}`],
    ['#1de9b6', `M${J[3].join(' ')}L${J[2].join(' ')}L${teal.join(' ')}`],
    ['#ffd740', `M${J[4].join(' ')}L${yellow.join(' ')}`],
  ];
  const sp = (k: number) => T(...J[k]);
  const items: { y: number; el: ReactElement }[] = [
    { y: sp(1)[1], el: <Stall key="s1" id={id} x={sp(1)[0]} y={sp(1)[1]} s={0.9} rate={9} stripe="#e53935" prize /> },
    { y: sp(3)[1], el: <Stall key="s3" id={id} x={sp(3)[0] - 4} y={sp(3)[1]} s={0.92} rate={4} stripe="#43a047" /> },
    { y: sp(4)[1], el: <Stall key="s4" id={id} x={sp(4)[0]} y={sp(4)[1]} s={0.98} rate={7} stripe="#1e88e5" open flag="#ffd740" /> },
    { y: sp(8)[1], el: <Stall key="s8" id={id} x={sp(8)[0]} y={sp(8)[1]} s={1.06} rate={5} stripe="#8e24aa" open flag="#ff5252" /> },
    { y: T(...red)[1], el: <Runner key="r" x={T(...red)[0]} y={T(...red)[1]} col="#ff5252" s={0.95} /> },
    { y: T(...teal)[1], el: <Runner key="t" x={T(...teal)[0]} y={T(...teal)[1]} col="#1de9b6" s={0.88} dir={-1} /> },
    { y: T(...yellow)[1], el: <Runner key="y" x={T(...yellow)[0]} y={T(...yellow)[1]} col="#ffd740" s={0.98} /> },
  ];
  items.sort((a, b) => a.y - b.y);
  const coins = [sp(4), sp(8)].flatMap(([x, y], i) => [
    [x + 17, y - 66 - i * 4],
    [x + 26, y - 58 - i * 4],
  ]);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('night')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#090626" stopOpacity="0.7" />
          <stop offset="1" stopColor="#090626" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('ground')} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#3a2f86" />
          <stop offset="1" stopColor="#1b1446" />
        </linearGradient>
        <radialGradient id={id('pool')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcc80" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffcc80" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('lit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb74d" />
          <stop offset="1" stopColor="#fff3c4" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b77a42" />
          <stop offset="1" stopColor="#5a3416" />
        </linearGradient>
        <radialGradient id={id('moon')} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fffef5" />
          <stop offset="0.6" stopColor="#fff2c2" />
          <stop offset="1" stopColor="#f0d58a" />
        </radialGradient>
      </defs>
      <rect width="320" height="110" fill={url(id('night'))} />
      {[[24, 12], [66, 8], [104, 16], [196, 9], [238, 18], [306, 70]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.1" fill="#fff" opacity="0.8" />
      ))}
      {/* the market ground with its glowing lanes and the runners' dashed trails */}
      <g filter={url(id('shadow'))}>
        <g transform="translate(0 6)">
          <rect transform={MAT} x="-14" y="-14" width="308" height="218" rx="18" fill="#0b0722" />
        </g>
        <rect transform={MAT} x="-14" y="-14" width="308" height="218" rx="18" fill={url(id('ground'))} />
      </g>
      <g transform={MAT}>
        <rect x="-14" y="-14" width="308" height="218" rx="18" fill="none" stroke="#9fa8ff" strokeOpacity="0.45" strokeWidth="1.4" />
        <path d={lanes} fill="none" stroke="#7a4a20" strokeWidth="17" strokeLinecap="round" />
        <path d={lanes} fill="none" stroke="#f0c987" strokeWidth="12.5" strokeLinecap="round" />
        <path d={lanes} fill="none" stroke="#fff4d6" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
        {J.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="10" fill="#f6d9a6" stroke="#7a4a20" strokeWidth="1.6" />
        ))}
        {trails.map(([col, d]) => (
          <g key={col} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke={col} strokeOpacity="0.35" strokeWidth="9" />
            <path d={d} stroke={col} strokeWidth="3.6" strokeDasharray="7 6" />
          </g>
        ))}
      </g>
      <Lights id={id} a={[-6, 14]} c={[62, 52]} b={[128, 18]} k={0} />
      <Lights id={id} a={[128, 18]} c={[194, 52]} b={[252, 16]} k={2} />
      <MoonClock id={id} x={284} y={36} r={17} />
      {items.map((it) => it.el)}
      {coins.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="#ffd54d" stroke="#8a5a00" strokeWidth="1" />
          <circle cx={x - 1.2} cy={y - 1.2} r="1.2" fill="#fff" opacity="0.8" />
        </g>
      ))}
      <Spark x={44} y={64} r={5} fill="#fff6c2" />
      <Spark x={160} y={30} r={4} />
      <Spark x={304} y={96} r={5} />
    </g>
  );
}
