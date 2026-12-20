// Bandar Aaya!: a sunny stone courtyard with two mango trees, three cheeky monkeys running at a startled kid in red, a blue and a yellow kid dodging away, fallen mangoes and a banana peel decoy
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
const COLS = 9;
const ROWS = 6;
/** courtyard point (u across 0..9, v from the far edge 0..6) on a floor leaning away from us */
const P = (u: number, v: number): [number, number] => {
  const t = v / ROWS;
  const hw = 112 + 44 * t;
  return [160 + (u / COLS - 0.5) * 2 * hw, 64 + 118 * t];
};
/** the centre of cell (c, r) */
const C = (c: number, r: number) => P(c + 0.5, r + 0.5);
const poly = (pts: [number, number][]) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
const INK = '#2a1a10';
const SKIN = '#f6c79e';
const FUR = '#8d5524';
const MASK = '#f6d5a8';

/** a thick outlined stroke, as limbs and tails are drawn */
function Line({ d, col, w }: { d: string; col: string; w: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 2.4} />
      <path d={d} stroke={col} strokeWidth={w} />
    </g>
  );
}

/** a cheeky monkey running right with feet at (x, y): curly tail, reaching paw, big grin */
function Monkey({ id, x, y, s = 1, dir = 1 }: { id: IdFn; x: number; y: number; s?: number; dir?: 1 | -1 }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${dir * s} ${s})`}>
      <ellipse cx="1" cy="0.5" rx="13" ry="3.6" fill="#1a0f08" opacity="0.35" />
      <path d="M-26 -28h9M-29 -21h11M-25 -14h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      <Line d="M-6 -13C-17 -12 -21 -23 -17 -29C-14 -33 -8 -31 -10 -26" col={FUR} w={3} />
      <Line d="M-3 -10L-9 -5L-13 -1" col="#6d3f18" w={4} />
      <Line d="M-4 -21L-11 -15" col="#6d3f18" w={3.6} />
      <g transform="rotate(14 0 -10)">
        <ellipse cy="-16" rx="8.5" ry="9.8" fill={url(id('fur'))} stroke={INK} strokeWidth="1.2" />
        <ellipse cx="2.6" cy="-14.5" rx="4.8" ry="6.2" fill={MASK} />
      </g>
      <Line d="M3 -10L8 -4L13 -1" col={FUR} w={4} />
      <Line d="M5 -22L13 -26L18 -23" col={FUR} w={3.6} />
      <circle cx="18.5" cy="-22.5" r="2.6" fill={MASK} stroke={INK} strokeWidth="1" />
      <g transform="translate(5 -32)">
        <circle cx="-10.5" cy="0" r="4.6" fill={FUR} stroke={INK} strokeWidth="1.1" />
        <circle cx="-10.5" cy="0" r="2.4" fill="#f3a890" />
        <circle cx="10.5" cy="0" r="4.6" fill={FUR} stroke={INK} strokeWidth="1.1" />
        <circle cx="10.5" cy="0" r="2.4" fill="#f3a890" />
        <circle r="10" fill={url(id('fur'))} stroke={INK} strokeWidth="1.3" />
        <path d="M-2.5 -10.5l1.6 -4l1.4 3.2l2 -3.6l0.8 4.4" fill={FUR} stroke={INK} strokeWidth="0.9" strokeLinejoin="round" />
        <circle cx="-3" cy="-1.2" r="4.4" fill={MASK} />
        <circle cx="3" cy="-1.2" r="4.4" fill={MASK} />
        <ellipse cx="0" cy="4.2" rx="7.2" ry="5" fill={MASK} />
        <ellipse cx="-2.6" cy="-1.6" rx="1.5" ry="2" fill={INK} />
        <ellipse cx="3" cy="-1.6" rx="1.5" ry="2" fill={INK} />
        <circle cx="-2.1" cy="-2.3" r="0.6" fill="#fff" />
        <circle cx="3.5" cy="-2.3" r="0.6" fill="#fff" />
        <circle cx="-1" cy="2.2" r="0.7" fill={INK} />
        <circle cx="1.2" cy="2.2" r="0.7" fill={INK} />
        <path d="M-4.6 4.2Q0 9.8 5.2 4.2Z" fill="#8e1b1b" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path d="M-3.4 4.6H4" stroke="#fff" strokeWidth="1.4" />
      </g>
    </g>
  );
}

/** a kid in a player colour with feet at (x, y): fleeing in a panic or side-stepping away */
function Kid({ x, y, col, hair = '#3b2314', s = 1, dir = 1, scared }: { x: number; y: number; col: string; hair?: string; s?: number; dir?: 1 | -1; scared?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${dir * s} ${s})`}>
      <ellipse cx="1" cy="0.5" rx="12" ry="3.6" fill="#1a0f08" opacity="0.35" />
      <path d="M-25 -32h9M-28 -25h11M-24 -18h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      <g transform="rotate(9 0 -12)">
        <Line d="M-3 -14L-9 -7L-12 -1" col="#41506b" w={4.4} />
        <Line d="M3 -14L9 -8L13 -4" col="#41506b" w={4.4} />
        <ellipse cx="-12.5" cy="0" rx="3" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1" />
        <ellipse cx="13.5" cy="-3" rx="3" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1" />
        <Line d={scared ? 'M-5 -28L-11 -36L-13 -42' : 'M-5 -27L-12 -22L-16 -17'} col={col} w={3.8} />
        <rect x="-7.5" y="-32" width="15" height="19" rx="5.5" fill={col} stroke={INK} strokeWidth="1.3" />
        <path d="M-7.5 -18h15v1.5a4 4 0 0 1 -4 4h-7a4 4 0 0 1 -4 -4z" fill="#000" opacity="0.2" />
        <Line d={scared ? 'M5 -28L11 -36L12 -42' : 'M5 -28L12 -32L17 -30'} col={col} w={3.8} />
        <circle cx={scared ? -13.5 : -16.5} cy={scared ? -43.5 : -16} r="2.4" fill={SKIN} stroke={INK} strokeWidth="1" />
        <circle cx={scared ? 12.5 : 18} cy={scared ? -43.5 : -29.5} r="2.4" fill={SKIN} stroke={INK} strokeWidth="1" />
        <g transform="translate(1 -40)">
          <circle r="9.6" fill={SKIN} stroke={INK} strokeWidth="1.4" />
          <path d="M-9.6 -1.5A9.6 9.6 0 0 1 9.6 -1.5Q6 -5 1 -4.2Q-3 -2 -9.6 -1.5Z" fill={hair} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="0" cy="0.8" rx="2.1" ry="2.6" fill="#fff" stroke={INK} strokeWidth="0.8" />
          <ellipse cx="5.6" cy="0.8" rx="2.1" ry="2.6" fill="#fff" stroke={INK} strokeWidth="0.8" />
          <circle cx="0.6" cy="1.2" r="1.1" fill={INK} />
          <circle cx="6.2" cy="1.2" r="1.1" fill={INK} />
          {scared ? <ellipse cx="3.4" cy="5.9" rx="1.8" ry="2.1" fill="#5a1020" /> : <path d="M1 5q2.6 2.4 5.4 0" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />}
          <ellipse cx="-5.4" cy="4" rx="1.7" ry="1" fill="#ff7b8f" opacity="0.6" />
        </g>
      </g>
      {scared && <path d="M-9 -54q-2 3 0 4.4q2 -1.4 0 -4.4ZM14 -50q-1.6 2.4 0 3.6q1.6 -1.2 0 -3.6Z" fill="#b3e5fc" stroke="#0277bd" strokeWidth="0.7" />}
    </g>
  );
}

/** a leafy mango tree with fruit in its crown, trunk standing on (x, y) */
function Tree({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  const blobs: [number, number, number][] = [[-13, -34, 12], [13, -35, 12], [0, -47, 15], [0, -31, 12]];
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="6" cy="1" rx="22" ry="5.5" fill="#3a2008" opacity="0.32" />
      <path d="M-5.5 0Q-4 -10 -3.5 -30H3.5Q4 -10 5.5 0Q2 -1.6 0 -1Q-2 -1.6 -5.5 0Z" fill={url(id('bark'))} stroke={INK} strokeWidth="1.1" />
      <g stroke={INK} strokeWidth="2.6">
        {blobs.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
      </g>
      {blobs.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={url(id('leaf'))} />)}
      <path d="M-20 -38a9 9 0 0 1 7 -7M-8 -54a12 12 0 0 1 9 -6" fill="none" stroke="#c5f08a" strokeWidth="2" strokeLinecap="round" />
      {([[-10, -31, -20], [9, -40, 15], [3, -26, 5]] as const).map(([mx, my, rot]) => (
        <Mango key={mx} id={id} x={mx} y={my} rot={rot} s={0.8} />
      ))}
    </g>
  );
}

/** a ripe mango with a leaf; on the ground it casts a shadow */
function Mango({ id, x, y, rot = 0, s = 1, ground }: { id: IdFn; x: number; y: number; rot?: number; s?: number; ground?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      {ground && <ellipse cx="1.5" cy="3" rx="7" ry="2" fill="#3a2008" opacity="0.35" />}
      <g transform={`rotate(${rot})`}>
        <path d="M-5.5 -1C-5.5 -5 -2 -7 1.5 -6.5C5 -6 6.5 -3 5.5 0C4.5 3 1 3.6 -2 2.8C-4.5 2 -5.5 1 -5.5 -1Z" fill={url(id('mango'))} stroke={INK} strokeWidth="0.9" />
        <path d="M1.5 -6.5q2 -3 5.4 -2.6q-1.6 3.2 -5.4 2.6Z" fill="#43a047" stroke={INK} strokeWidth="0.7" />
        <ellipse cx="-2.2" cy="-3.4" rx="1.8" ry="1" fill="#fff" opacity="0.75" />
      </g>
    </g>
  );
}

/** a banana peel lying splayed on the floor at (x, y), the decoy */
function Peel({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const g = { fill: '#ffd740', stroke: INK, strokeWidth: 1, strokeLinejoin: 'round' as const };
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="1" cy="1.5" rx="15" ry="3.8" fill="#3a2008" opacity="0.3" />
      <path d="M-1 -3C-8 -4.5 -14 -1.5 -15.5 3C-10 2.2 -5 1.4 -1 0Z" {...g} />
      <path d="M1 -3C8 -4.5 14 -1.5 15.5 3C10 2.2 5 1.4 1 0Z" {...g} />
      <path d="M-2.4 -1C-3.4 3 -1.6 6.4 1.6 7.4C2.4 4 2.4 1 2.4 -1Z" {...g} fill="#ffca28" />
      <path d="M-3.2 -1.5C-3.4 -8 -1.4 -13 1 -15.5C3.4 -12.5 4.2 -8 3.2 -1.5Z" {...g} fill="#ffe57f" />
      <circle cx="1" cy="-15.6" r="1.4" fill="#5d4037" />
      <path d="M-15.5 3l2 -1.2M15.5 3l-2 -1.2" stroke="#5d4037" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-1.2 -4.5C-1 -8.5 0 -11 1 -12.6" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

export function BandarScene({ id, colors }: SceneProps) {
  const tiles: ReactElement[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      tiles.push(<path key={`${r}-${c}`} d={poly([P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)])} fill={(r + c) % 2 ? '#e7c083' : '#f6dca6'} />);
  const grout: string[] = [];
  for (let u = 0; u <= COLS; u++) grout.push(`M${P(u, 0).map(f).join(' ')}L${P(u, ROWS).map(f).join(' ')}`);
  for (let v = 0; v <= ROWS; v++) grout.push(`M${P(0, v).map(f).join(' ')}L${P(COLS, v).map(f).join(' ')}`);
  const [nl, nr] = [P(0, ROWS), P(COLS, ROWS)];
  const [fl, fr] = [P(0, 0), P(COLS, 0)];
  const at = (c: number, r: number, k = 0) => {
    const [x, y] = C(c, r);
    return [x, y + k] as const;
  };
  const [kx, ky] = at(6, 3);
  const items: { y: number; el: ReactElement }[] = [
    { y: at(1, 1)[1], el: <Tree key="t1" id={id} x={at(1, 1)[0]} y={at(1, 1)[1]} /> },
    { y: at(7, 0)[1], el: <Tree key="t2" id={id} x={at(7, 0)[0]} y={at(7, 0)[1]} s={0.9} /> },
    { y: at(0, 3)[1], el: <Mango key="m1" id={id} x={at(0, 3)[0]} y={at(0, 3)[1]} rot={-30} s={1.3} ground /> },
    { y: at(4, 1)[1], el: <Mango key="m2" id={id} x={at(4, 1)[0]} y={at(4, 1)[1]} rot={20} s={1.1} ground /> },
    { y: at(3, 5)[1], el: <Mango key="m3" id={id} x={at(3, 5)[0]} y={at(3, 5)[1]} rot={-10} s={1.4} ground /> },
    { y: at(5, 4)[1], el: <Peel key="peel" x={at(5, 4)[0]} y={at(5, 4)[1]} s={1.15} /> },
    { y: at(3, 2)[1], el: <Monkey key="b2" id={id} x={at(3, 2)[0]} y={at(3, 2)[1]} s={0.88} /> },
    { y: at(2, 3)[1], el: <Monkey key="b3" id={id} x={at(2, 3)[0] - 4} y={at(2, 3)[1]} s={0.95} /> },
    { y: at(4, 4)[1], el: <Monkey key="b1" id={id} x={at(4, 4)[0] - 4} y={at(4, 4)[1]} s={1.02} /> },
    { y: ky, el: <Kid key="k1" x={kx} y={ky} col="#ff5252" scared /> },
    { y: at(8, 1)[1], el: <Kid key="k2" x={at(8, 1)[0]} y={at(8, 1)[1]} col="#40c4ff" hair="#1b1b1b" s={0.86} /> },
    { y: at(7, 5)[1], el: <Kid key="k3" x={at(7, 5)[0] + 6} y={at(7, 5)[1]} col="#ffd740" hair="#5d3a1a" s={1.04} /> },
  ];
  items.sort((a, b) => a.y - b.y);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <radialGradient id={id('fur')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c0814a" />
          <stop offset="0.55" stopColor={FUR} />
          <stop offset="1" stopColor="#5a3212" />
        </radialGradient>
        <radialGradient id={id('leaf')} cx="0.3" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#8bd34e" />
          <stop offset="0.55" stopColor="#3f9b35" />
          <stop offset="1" stopColor="#1d5e22" />
        </radialGradient>
        <linearGradient id={id('bark')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a0683a" />
          <stop offset="1" stopColor="#5a3212" />
        </linearGradient>
        <radialGradient id={id('mango')} cx="0.3" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff59d" />
          <stop offset="0.45" stopColor="#ffc107" />
          <stop offset="1" stopColor="#f4511e" />
        </radialGradient>
        <linearGradient id={id('sun')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the courtyard: back wall, a thick floor edge, stone tiles in a grid */}
      <g filter={url(id('shadow'))}>
        <path d={poly([nl, nr, [nr[0], nr[1] + 8], [nl[0], nl[1] + 8]])} fill="#8a5a2b" />
        <path d={poly([fl, fr, nr, nl])} fill="#e7c083" />
      </g>
      <path d={`M${f(fl[0])} ${f(fl[1])}V${f(fl[1] - 14)}H${f(fr[0])}V${f(fr[1])}Z`} fill="#cf6f3d" stroke="#6e2c10" strokeWidth="1" />
      <path d={`M${f(fl[0] - 3)} ${f(fl[1] - 13)}h${f(fr[0] - fl[0] + 6)}v-4h${f(fl[0] - fr[0] - 6)}Z`} fill="#f3a070" stroke="#6e2c10" strokeWidth="1" />
      <path d={`M${f(fl[0])} ${f(fl[1] - 7)}H${f(fr[0])}`} stroke="#8e3a16" strokeOpacity="0.5" strokeWidth="0.8" />
      {tiles}
      <path d={grout.join('')} stroke="#b4834a" strokeWidth="1" />
      <path d={poly([fl, fr, nr, nl])} fill={url(id('sun'))} />
      <path d={poly([fl, fr, nr, nl])} fill="none" stroke="#6e4518" strokeWidth="1.2" />
      <ellipse cx={kx + 2} cy={ky + 1} rx="20" ry="7" fill="#ff1744" opacity="0.3" />
      {items.map((it) => it.el)}
      <Spark x={34} y={30} r={7} fill="#fff6c2" />
      <Spark x={296} y={150} r={5} />
      <Spark x={150} y={34} r={4} />
    </g>
  );
}
