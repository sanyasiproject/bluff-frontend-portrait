// Hadd: a farm field of plots holding numbered grain sacks, red, blue and green land fenced in rings by level, each surveyor with a flag, a red raid arrow cracking a blue plot
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';
import { Goti } from './pieces';

const COLS = 5;
const ROWS = 4;
const f = (n: number) => n.toFixed(1);
/** field point (u columns, v rows from the far edge) on a board leaning away */
const P = (u: number, v: number): [number, number] => {
  const t = v / ROWS;
  const tt = (t * (1 + 0.35 * t)) / 1.35;
  const hw = 98 + 36 * tt;
  return [160 + (u / COLS - 0.5) * 2 * hw, 62 + 114 * tt];
};
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
/** a cell's size against a near cell, for scaling what stands on it */
const scaleAt = (v: number) => (P(1, v + 0.5)[0] - P(0, v + 0.5)[0]) / 53;
// owners by row: r red, b blue, g green, . empty; levels 1-3 for owned plots; sack values 1-5
const OWN = ['.ggg.', 'r..bb', 'rrrbb', 'rr..b'];
const LEVEL = ['01210', '10021', '23123', '21001'];
const VALUE = ['23531', '14232', '35452', '21341'];
const TEAM: Record<string, { light: string; dark: string; post: string }> = {
  r: { light: '#ff9a8f', dark: '#e53935', post: '#9b1414' },
  b: { light: '#8fdcff', dark: '#1e88e5', post: '#0b3f8f' },
  g: { light: '#b4f5c6', dark: '#2fbf71', post: '#176b38' },
};
// surveyors: [u, v, team]; the red one raids the blue plot at TARGET
const PIECES: [number, number, string][] = [[2, 0, 'g'], [4, 1, 'b'], [1, 3, 'r']];
const TARGET: [number, number] = [3, 2];

/** one side of a fence ring: posts at both ends and the middle, one rail per level */
function fenceSide(p: [number, number], q: [number, number], lv: number, s: number, post: string, key: string): ReactElement {
  const m: [number, number] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ph = (3 + 2.7 * lv) * s;
  const rails: string[] = [];
  for (let k = 1; k <= lv; k++) {
    const h = (1.2 + 2.7 * k) * s;
    rails.push(`M${f(p[0])} ${f(p[1] - h)}L${f(q[0])} ${f(q[1] - h)}`);
  }
  const posts = [p, m, q].map(([x, y]) => `M${f(x)} ${f(y)}V${f(y - ph)}`).join('');
  return (
    <g key={key} strokeLinecap="round">
      <path d={rails.join('')} stroke="#4a2a0e" strokeOpacity="0.45" strokeWidth={2.6 * s} transform="translate(0 0.8)" />
      <path d={rails.join('')} stroke="#fff6e4" strokeWidth={1.6 * s} />
      <path d={posts} stroke={post} strokeWidth={2.6 * s} />
      <path d={posts} stroke="#fff" strokeOpacity="0.35" strokeWidth={0.9 * s} transform={`translate(${-0.5 * s} 0)`} />
    </g>
  );
}

/** a cell's fence ring: the back half before what stands inside, the front half after */
function fenceRing(u: number, v: number, lv: number, post: string, front: boolean) {
  const s = scaleAt(v);
  const a = P(u + 0.1, v + 0.14);
  const b = P(u + 0.9, v + 0.14);
  const c = P(u + 0.9, v + 0.9);
  const d = P(u + 0.1, v + 0.9);
  return front
    ? [fenceSide(d, c, lv, s, post, 'f')]
    : [fenceSide(a, b, lv, s, post, 'b'), fenceSide(a, d, lv, s, post, 'l'), fenceSide(b, c, lv, s, post, 'r')];
}

/** a tied jute sack of grain with its value painted on, base centre at (x, y) */
function Sack({ id, x, y, s, n }: { id: IdFn; x: number; y: number; s: number; n: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <ellipse cx="2" cy="0.5" rx="11" ry="3.2" fill="#2a1606" opacity="0.4" />
      <path d="M-5.5 -24L-8 -28.5L-3 -26L0 -29.5L3 -26L8 -28.5L5.5 -24Z" fill="#f3dca4" stroke="#7a5320" strokeWidth="0.7" strokeLinejoin="round" />
      <path d="M-10 -2C-12.5 -10 -9.5 -18 -4.6 -20.4L-5.5 -24H5.5L4.6 -20.4C9.5 -18 12.5 -10 10 -2C6.5 0.8 -6.5 0.8 -10 -2Z" fill={url(id('sack'))} stroke="#6e4816" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M-5 -20.6Q0 -18.6 5 -20.6" fill="none" stroke="#8d3b12" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-7.6 -5C-9 -10 -7.4 -15 -4 -17.4" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="0.6" cy="-9.4" rx="6.4" ry="6" fill="#fff7df" opacity="0.85" />
      <text x="0.6" y="-9.2" textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="900" fill="#5a3008" fontFamily="system-ui, sans-serif">
        {n}
      </text>
    </g>
  );
}

/** a surveyor's small flag on a pole, planted beside the piece's head */
function Flag({ x, y, s, light, dark }: { x: number; y: number; s: number; light: string; dark: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
      <path d="M9 -34V-70" stroke="#4e342e" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="9" cy="-71" r="2.6" fill="#ffd54f" stroke="#8d6e00" strokeWidth="0.7" />
      <path d="M10.5 -69Q20 -73 31 -67.5Q25 -62 31 -55Q20 -60 10.5 -56Z" fill={dark} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 -67Q20 -70 27 -67" fill="none" stroke={light} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

/** an impact star where the raid lands */
function burst(x: number, y: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const k = i % 2 ? r * 0.5 : r * (i % 4 ? 0.85 : 1);
    pts.push(`${f(x + Math.cos(a) * k)} ${f(y + Math.sin(a) * k * 0.8)}`);
  }
  return `M${pts.join('L')}Z`;
}

const GOTI: Record<string, [string, string]> = { r: ['#ff8a80', '#c62828'], b: ['#8fe3ff', '#0277bd'], g: ['#b9f6ca', '#00a152'] };

export function HaddScene({ id, colors }: SceneProps) {
  const tiles: ReactElement[] = [];
  const stand: ReactElement[] = [];
  const shadow = url(id('shadow'));
  for (let v = 0; v < ROWS; v++)
    for (let u = 0; u < COLS; u++) {
      const o = OWN[v][u];
      const g = 0.035;
      const q = [P(u + g, v + g), P(u + 1 - g, v + g), P(u + 1 - g, v + 1 - g), P(u + g, v + 1 - g)];
      const rows = [0.3, 0.5, 0.7].map((k) => `M${P(u + 0.1, v + k).map(f).join(' ')}L${P(u + 0.9, v + k).map(f).join(' ')}`).join('');
      tiles.push(
        <g key={`${u}${v}`}>
          <path d={poly(q)} fill={url(id(o === '.' ? 'plot' : `t${o}`))} />
          <path d={rows} stroke={o === '.' ? '#a9864c' : '#fff'} strokeOpacity={o === '.' ? 0.4 : 0.22} strokeWidth="1" strokeDasharray="3 3" />
          <path d={`M${q[3].map(f).join(' ')}L${q[0].map(f).join(' ')}L${q[1].map(f).join(' ')}`} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1" />
        </g>,
      );
      const lv = Number(LEVEL[v][u]);
      const team = TEAM[o];
      const piece = PIECES.find(([pu, pv]) => pu === u && pv === v);
      const s = scaleAt(v);
      const key = `${u}${v}`;
      const items: ReactElement[] = [];
      if (team) items.push(...fenceRing(u, v, lv, team.post, false));
      const target = TARGET[0] === u && TARGET[1] === v;
      if (target) {
        const [bx, by] = P(u + 0.5, v + 0.45);
        items.push(
          <g key="hit">
            <path d={burst(bx, by, 22 * s)} fill="#fff59d" stroke="#ff6d00" strokeWidth="1.6" strokeLinejoin="round" />
            <path d={burst(bx, by, 12 * s)} fill="#fff" opacity="0.85" />
          </g>,
        );
      }
      const [sx, sy] = piece ? P(u + 0.3, v + 0.5) : P(u + 0.5, v + 0.62);
      items.push(<Sack key="sack" id={id} x={sx} y={sy} s={0.9 * s} n={VALUE[v][u]} />);
      if (piece) {
        const [gx, gy] = P(u + 0.66, v + 0.7);
        const [light, dark] = GOTI[piece[2]];
        items.push(
          <g key="piece" filter={shadow}>
            <Flag x={gx} y={gy} s={0.68 * s} light={light} dark={dark} />
            <Goti id={id} k={piece[2]} x={gx} y={gy} s={0.68 * s} light={light} dark={dark} />
          </g>,
        );
      }
      if (team) items.push(...fenceRing(u, v, lv, team.post, true));
      stand.push(<g key={key}>{items}</g>);
    }
  const rim = poly([P(-0.25, -0.3), P(COLS + 0.25, -0.3), P(COLS + 0.25, ROWS + 0.22), P(-0.25, ROWS + 0.22)]);
  const field = poly([P(0, 0), P(COLS, 0), P(COLS, ROWS), P(0, ROWS)]);
  // the raid: from the red surveyor's head, over the gap, down onto the blue plot
  const [rx, ry] = P(1.66, 3.7);
  const [tx, ty] = P(TARGET[0] + 0.42, TARGET[1] + 0.34);
  const x0 = rx + 17;
  const y0 = ry - 24;
  const cx = (x0 + tx) / 2 - 4;
  const cy = Math.min(y0, ty) - 46;
  const len = Math.hypot(tx - cx, ty - cy);
  const ux = (tx - cx) / len;
  const uy = (ty - cy) / len;
  const hx = tx - ux * 3;
  const hy = ty - uy * 3;
  const head = `M${f(tx + ux * 4)} ${f(ty + uy * 4)}L${f(hx - ux * 10 - uy * 7)} ${f(hy - uy * 10 + ux * 7)}L${f(hx - ux * 10 + uy * 7)} ${f(hy - uy * 10 - ux * 7)}Z`;
  const arc = `M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(hx - ux * 8)} ${f(hy - uy * 8)}`;
  const [ox, oy] = P(TARGET[0] + 0.06, TARGET[1] + 0.08);
  const [ex, ey] = P(TARGET[0] + 0.94, TARGET[1] + 0.94);
  const ring = poly([P(TARGET[0] + 0.06, TARGET[1] + 0.06), P(TARGET[0] + 0.94, TARGET[1] + 0.06), P(TARGET[0] + 0.94, TARGET[1] + 0.94), P(TARGET[0] + 0.06, TARGET[1] + 0.94)]);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('plot')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbefcf" />
          <stop offset="1" stopColor="#dcc08a" />
        </linearGradient>
        {Object.entries(TEAM).map(([k, t]) => (
          <linearGradient key={k} id={id(`t${k}`)} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={t.light} />
            <stop offset="1" stopColor={t.dark} />
          </linearGradient>
        ))}
        <linearGradient id={id('sack')} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#f2d596" />
          <stop offset="0.55" stopColor="#d6aa5c" />
          <stop offset="1" stopColor="#a87632" />
        </linearGradient>
        <linearGradient id={id('rim')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7b5232" />
          <stop offset="1" stopColor="#3d2412" />
        </linearGradient>
        <linearGradient id={id('sun')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the field: a wooden edge, a dark bed, then the plots */}
      <g filter={shadow}>
        <path d={rim} fill="#2b170a" transform="translate(0 9)" />
        <path d={rim} fill={url(id('rim'))} />
      </g>
      <path d={rim} fill="none" stroke="#c89a6a" strokeOpacity="0.6" strokeWidth="1" />
      <path d={field} fill="#4a2e16" />
      {tiles}
      <path d={field} fill={url(id('sun'))} />
      {/* the plot under attack */}
      <path d={ring} fill="#ff1744" fillOpacity="0.2" stroke="#fff" strokeWidth="2.2" strokeDasharray="5 3.5" strokeLinejoin="round" />
      {stand}
      {/* the raid arrow */}
      <g fill="none" strokeLinecap="round">
        <path d={arc} stroke="#3b0a0a" strokeOpacity="0.35" strokeWidth="7.5" transform="translate(1.5 2.5)" />
        <path d={arc} stroke="#fff" strokeWidth="7" />
        <path d={arc} stroke="#e53935" strokeWidth="4" />
      </g>
      <path d={head} fill="#e53935" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <g stroke="#fff6e4" strokeWidth="1.6" strokeLinecap="round">
        <path d={`M${f(ox + 8)} ${f(oy - 14)}l-6 -5`} />
        <path d={`M${f(ex + 2)} ${f(ey - 22)}l7 -3`} />
      </g>
      <Spark x={tx + 16} y={ty - 20} r={5} fill="#fff6c2" />
      <Spark x={40} y={34} r={7} />
      <Spark x={288} y={40} r={5} />
      <Spark x={294} y={176} r={5} fill="#fff6c2" />
    </g>
  );
}
