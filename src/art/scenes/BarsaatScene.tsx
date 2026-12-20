// Barsaat: a tilted island of land squares in height bands round a lake, dark clouds pouring rain, streams running downhill into four coloured coasts, a spade digging one square
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

// an 8x8 grid: a ring of sea squares round 6x6 land squares, seen corner-on
const N = 8;
const A = 15.6;
const B = A * 0.5;
const K = 5.4;
const CX = 160;
const CY = 66;
const f = (n: number) => n.toFixed(1);
/** grid point (u, v) at height h to screen */
const P = (u: number, v: number, h = 0): [number, number] => [CX + (u - v) * A, CY + (u + v) * B - h * K];
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
const line = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;
// land heights, row v = 1..6, column u = 1..6; w is the lake (water at height 3)
const LAND = ['234432', '356542', '34ww42', '24ww31', '233321', '122111'];
const LAKE = 3;
// height bands: [top light, top dark, side]
const BANDS: Record<number, [string, string, string]> = {
  1: ['#6fd36a', '#2f9a45', '#24733a'],
  2: ['#a6dc5c', '#62a837', '#4b7f2a'],
  3: ['#dbe470', '#a9b53c', '#7f8a2b'],
  4: ['#ffd77a', '#dca447', '#a87630'],
  5: ['#f0a76a', '#c06a34', '#8e4a22'],
  6: ['#ffffff', '#d9d2c6', '#a79c8c'],
};
// each player's stretch of coast: back-left, back-right, front-right, front-left
const COAST: Record<string, [string, string]> = {
  y: ['#fff59d', '#ffb300'],
  g: ['#b9f6ca', '#00b85c'],
  b: ['#a5ecff', '#0a8fd8'],
  r: ['#ff9e9e', '#e53935'],
};
const coastOf = (u: number, v: number) => (v === 0 && u > 0 ? 'g' : u === N - 1 ? 'b' : v === N - 1 ? 'r' : 'y');
const height = (u: number, v: number) => {
  const k = LAND[v - 1]?.[u - 1];
  return k === undefined ? 0 : k === 'w' ? LAKE : Number(k);
};
const mid = (u: number, v: number): [number, number] => [u + 0.5, v + 0.5];
// streams as cells from source to the sea square they drain into
const STREAMS: [number, number][][] = [
  [[3, 2], [3, 1], [3, 0]],
  [[2, 2], [1, 2], [0, 2]],
  [[4, 4], [5, 4], [6, 4], [7, 4]],
  [[4, 4], [4, 5], [4, 6], [4, 7]],
];
const DIG: [number, number] = [2, 5];

/** one stream: across each square's top, over the step as a little fall, into the sea */
function streamPath(cells: [number, number][]) {
  const pts: [number, number][] = [];
  cells.forEach(([u, v], i) => {
    const h = height(u, v);
    pts.push(P(...mid(u, v), h));
    const next = cells[i + 1];
    if (!next) return;
    const eu = (u + next[0]) / 2 + 0.5;
    const ev = (v + next[1]) / 2 + 0.5;
    const h2 = height(...next);
    pts.push(P(eu, ev, h));
    if (h2 !== h) pts.push(P(eu, ev, h2));
  });
  // round every corner: a curve through each waypoint's midpoints
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += `Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d}L${f(lx)} ${f(ly)}`;
}

/** a land square as a block: lit front-left face, shaded front-right face, banded top */
function Block({ id, u, v }: { id: IdFn; u: number; v: number }) {
  const lake = LAND[v - 1][u - 1] === 'w';
  const h = height(u, v);
  const band = BANDS[lake ? 3 : h];
  const top = [P(u, v, h), P(u + 1, v, h), P(u + 1, v + 1, h), P(u, v + 1, h)];
  const left = [P(u, v + 1, h), P(u + 1, v + 1, h), P(u + 1, v + 1, 0), P(u, v + 1, 0)];
  const right = [P(u + 1, v, h), P(u + 1, v + 1, h), P(u + 1, v + 1, 0), P(u + 1, v, 0)];
  return (
    <g>
      <path d={poly(left)} fill={band[2]} />
      <path d={poly(right)} fill={band[2]} />
      <path d={poly(right)} fill="#0b1d10" opacity="0.32" />
      <path d={poly(top)} fill={url(id(lake ? 'lake' : `h${h}`))} />
      <path d={line([top[3], top[0], top[1]])} fill="none" stroke="#fff" strokeOpacity={lake ? 0.25 : 0.55} strokeWidth="0.9" strokeLinejoin="round" />
      <path d={line([top[1], top[2], top[3]])} fill="none" stroke="#1d2a12" strokeOpacity={lake ? 0.1 : 0.3} strokeWidth="0.8" strokeLinejoin="round" />
      <path d={line([left[0], left[3]])} stroke="#fff" strokeOpacity="0.2" strokeWidth="0.7" />
    </g>
  );
}

/** a flat sea square tinted with its coast owner's colour, with a wave */
function Sea({ id, u, v }: { id: IdFn; u: number; v: number }) {
  const [x, y] = P(...mid(u, v));
  return (
    <g>
      <path d={poly([P(u, v), P(u + 1, v), P(u + 1, v + 1), P(u, v + 1)])} fill={url(id(`c${coastOf(u, v)}`))} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
      <path d={`M${f(x - 6)} ${f(y)}q1.5 -1.8 3 0t3 0t3 0t3 0`} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/** a dark rain cloud: puffs, a flat base and a lit upper rim */
function Cloud({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g fill={url(id('cloud'))}>
        <circle cx="-27" cy="0" r="13" />
        <circle cx="-9" cy="-10" r="18" />
        <circle cx="14" cy="-7" r="16" />
        <circle cx="31" cy="2" r="11" />
        <rect x="-40" y="-2" width="82" height="14" rx="7" />
      </g>
      <path d="M-37 -5a13 13 0 0 1 12 -8M-23 -18a18 18 0 0 1 22 -9M4 -18a16 16 0 0 1 18 -3" fill="none" stroke="#eceff1" strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-34 11H38" stroke="#1c262b" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/** a spade standing with its blade in the ground at (x, y), soil thrown up beside it */
function Spade({ id, x, y }: { id: IdFn; x: number; y: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <ellipse cx="4" cy="1.5" rx="15" ry="4" fill="#1a0f05" opacity="0.4" />
      <g transform="rotate(24)">
        <rect x="-2" y="-50" width="4" height="32" rx="1.6" fill={url(id('wood'))} stroke="#5d3a17" strokeWidth="0.6" />
        <path d="M-7.5 -53.5H7.5Q9 -53.5 9 -52V-49.5Q9 -48 7.5 -48H-7.5Q-9 -48 -9 -49.5V-52Q-9 -53.5 -7.5 -53.5Z" fill={url(id('wood'))} stroke="#5d3a17" strokeWidth="0.6" />
        <rect x="-3" y="-21" width="6" height="6" rx="1.2" fill="#78909c" />
        <path d="M0 2C-6 0 -9 -7 -9 -16H9C9 -7 6 0 0 2Z" fill={url(id('metal'))} stroke="#37474f" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M-6 -14C-6 -8 -4 -4 -1.5 -2" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-1 -48V-22" stroke="#ffe0b2" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
      </g>
      <path d="M-14 3Q-8 -6 -1 -4Q5 -7 13 3Z" fill={url(id('soil'))} stroke="#3e2112" strokeWidth="0.6" />
      <path d="M-10 -0.5Q-6 -4.5 -1.5 -3.5" fill="none" stroke="#c08a60" strokeWidth="1.1" strokeLinecap="round" />
      <g fill="#6d4228">
        <circle cx="-15" cy="-9" r="1.8" />
        <circle cx="-19" cy="-3" r="1.3" />
        <circle cx="-11" cy="-14" r="1.2" />
      </g>
    </g>
  );
}

export function BarsaatScene({ id, colors }: SceneProps) {
  const sea: ReactElement[] = [];
  const land: ReactElement[] = [];
  for (let s = 0; s <= 2 * (N - 1); s++)
    for (let u = 0; u < N; u++) {
      const v = s - u;
      if (v < 0 || v >= N) continue;
      const ring = u === 0 || v === 0 || u === N - 1 || v === N - 1;
      if (ring) sea.push(<Sea key={`${u}-${v}`} id={id} u={u} v={v} />);
      else land.push(<Block key={`${u}-${v}`} id={id} u={u} v={v} />);
    }
  const D = -1.7;
  const faceL = poly([P(0, N), P(N, N), P(N, N, D), P(0, N, D)]);
  const faceR = poly([P(N, 0), P(N, N), P(N, N, D), P(N, 0, D)]);
  const all = poly([P(0, 0), P(N, 0), P(N, N), P(0, N)]);
  const dh = height(...DIG);
  const pit = poly([P(DIG[0] + 0.12, DIG[1] + 0.12, dh), P(DIG[0] + 0.88, DIG[1] + 0.12, dh), P(DIG[0] + 0.88, DIG[1] + 0.88, dh), P(DIG[0] + 0.12, DIG[1] + 0.88, dh)]);
  const [sx, sy] = P(...mid(...DIG), dh);
  const rain: string[] = [];
  for (let i = 0; i < 26; i++) {
    const x = 44 + i * 9.6 + ((i * 7) % 5);
    const y = 46 + ((i * 13) % 4) * 6;
    rain.push(`M${x} ${y}l-5 16M${x - 9} ${y + 26}l-5 16M${x - 3} ${y + 52}l-4 12`);
  }
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(BANDS).map(([k, [a, b]]) => (
          <linearGradient key={k} id={id(`h${k}`)} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        {Object.entries(COAST).map(([k, [a, b]]) => (
          <linearGradient key={k} id={id(`c${k}`)} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id={id('lake')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8be3ff" />
          <stop offset="0.5" stopColor="#29a8e8" />
          <stop offset="1" stopColor="#0d5fb0" />
        </linearGradient>
        <linearGradient id={id('cloud')} gradientUnits="userSpaceOnUse" x1="0" y1="-28" x2="0" y2="14">
          <stop offset="0" stopColor="#9fb1bb" />
          <stop offset="0.55" stopColor="#5d707b" />
          <stop offset="1" stopColor="#36444c" />
        </linearGradient>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#f5f7f8" />
          <stop offset="0.5" stopColor="#a9b7bf" />
          <stop offset="1" stopColor="#5f717b" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e7b276" />
          <stop offset="1" stopColor="#9a6331" />
        </linearGradient>
        <linearGradient id={id('soil')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a6a45" />
          <stop offset="1" stopColor="#5a3520" />
        </linearGradient>
      </defs>
      {/* rain behind the island */}
      <path d={rain.join('')} stroke="#d8f1ff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
      {/* the island: a dark base, the coloured coasts, then the land squares back to front */}
      <g filter={url(id('shadow'))}>
        <path d={faceL} fill="#0f3f66" />
        <path d={faceR} fill="#082840" />
        <path d={all} fill="#0f4c7a" />
      </g>
      {sea}
      {land}
      <path d={all} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" strokeLinejoin="round" />
      {/* lake ripples */}
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <ellipse cx={f(P(4, 4, LAKE)[0])} cy={f(P(4, 4, LAKE)[1])} rx="9" ry="3.6" strokeOpacity="0.6" strokeWidth="1" />
        <ellipse cx={f(P(4, 4, LAKE)[0])} cy={f(P(4, 4, LAKE)[1])} rx="4" ry="1.6" strokeOpacity="0.85" strokeWidth="1" />
        <path d={`M${f(P(3.3, 3.5, LAKE)[0])} ${f(P(3.3, 3.5, LAKE)[1])}l8 -4`} strokeOpacity="0.8" strokeWidth="1.4" />
      </g>
      {/* streams running downhill, each lighting up the coast it reaches */}
      {STREAMS.map((s) => {
        const [u, v] = s[s.length - 1];
        const [x, y] = P(...mid(u, v));
        const c = COAST[coastOf(u, v)];
        return (
          <g key={`${u}-${v}`}>
            <ellipse cx={f(x)} cy={f(y)} rx="16" ry="8" fill={c[0]} opacity="0.85" filter={url(id('soft'))} />
            <ellipse cx={f(x)} cy={f(y)} rx="8" ry="3.6" fill="none" stroke="#fff" strokeWidth="1.3" />
          </g>
        );
      })}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {STREAMS.map((s, i) => (
          <path key={`g${i}`} d={streamPath(s)} stroke="#b3ecff" strokeWidth="9" opacity="0.55" filter={url(id('soft'))} />
        ))}
        {STREAMS.map((s, i) => (
          <path key={`s${i}`} d={streamPath(s)} stroke="#0a3a7a" strokeOpacity="0.55" strokeWidth="6.4" transform="translate(0.4 1.2)" />
        ))}
        {STREAMS.map((s, i) => (
          <path key={`m${i}`} d={streamPath(s)} stroke="#2fb4f5" strokeWidth="4.6" />
        ))}
        {STREAMS.map((s, i) => (
          <path key={`h${i}`} d={streamPath(s)} stroke="#e9fbff" strokeWidth="1.5" transform="translate(-0.8 -0.9)" />
        ))}
      </g>
      {/* the square being dug: a dashed gold ring, a dark pit and the spade */}
      <path d={pit} fill="#3e2112" opacity="0.55" />
      <path d={pit} fill="none" stroke="#ffe57f" strokeWidth="1.8" strokeDasharray="3.4 2.4" strokeLinejoin="round" />
      <g filter={url(id('shadow'))}>
        <Spade id={id} x={sx + 1} y={sy + 1} />
      </g>
      {/* the monsoon */}
      <g filter={url(id('shadow'))}>
        <Cloud id={id} x={104} y={34} s={1.05} />
        <Cloud id={id} x={222} y={26} s={1.2} />
      </g>
      <path d="M78 52l-4 10M98 52l-4 10M118 52l-4 10M196 46l-4 10M218 46l-4 10M240 46l-4 10M260 44l-4 10" stroke="#e8f7ff" strokeWidth="1.8" strokeLinecap="round" />
      <Spark x={34} y={30} r={7} />
      <Spark x={292} y={70} r={5} fill="#fff6c2" />
      <Spark x={276} y={168} r={6} />
    </g>
  );
}
