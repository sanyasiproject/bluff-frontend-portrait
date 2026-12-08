// Goti Kood: a checkered board in perspective, carrom-style gotis, a white goti jumping a black one off the board and a crowned king
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

// board edges (squares 0..8) projected onto a board leaning away from us
const CX = 160;
const YF = 44;
const YN = 184;
const WF = 76;
const WN = 140;
const P = (u: number, v: number): [number, number] => {
  const t = v / 8;
  const tt = (t * (1 + 0.4 * t)) / 1.4;
  const hw = WF + (WN - WF) * tt;
  return [CX + (u / 8 - 0.5) * 2 * hw, YF + (YN - YF) * tt];
};
const poly = (pts: [number, number][]) => `M${pts.map((p) => p.join(' ')).join('L')}Z`;
const cellW = (v: number) => P(1, v)[0] - P(0, v)[0];

type Side = 'w' | 'b';
const SIDE: Record<Side, string> = { w: '#c9a572', b: '#120d0a' };
const RING: Record<Side, string> = { w: '#b8935c', b: '#6b5848' };

/** a thick wooden goti at a board point, with grain rings; lift raises it off the board */
function Disc({ id, x, y, w, k, lift = 0, rot = 0 }: { id: IdFn; x: number; y: number; w: number; k: Side; lift?: number; rot?: number }) {
  const rx = w * 0.43;
  const ry = rx * 0.54;
  const th = rx * 0.38;
  return (
    <g transform={`translate(${x} ${y - lift}) rotate(${rot})`}>
      <path d={`M${-rx} ${-th}V0A${rx} ${ry} 0 0 0 ${rx} 0V${-th}Z`} fill={SIDE[k]} />
      <ellipse cy={-th} rx={rx} ry={ry} fill={url(id(`gt-${k}`))} />
      <ellipse cy={-th} rx={rx * 0.68} ry={ry * 0.68} fill="none" stroke={RING[k]} strokeWidth={rx * 0.09} opacity="0.9" />
      <ellipse cy={-th} rx={rx * 0.36} ry={ry * 0.36} fill="none" stroke={RING[k]} strokeWidth={rx * 0.07} opacity="0.7" />
      <ellipse cx={-rx * 0.35} cy={-th - ry * 0.4} rx={rx * 0.35} ry={ry * 0.22} fill="#fff" opacity={k === 'w' ? 0.8 : 0.35} />
    </g>
  );
}

/** a shadow on the board under a goti */
const Shadow = ({ x, y, w, o = 0.4 }: { x: number; y: number; w: number; o?: number }) => (
  <ellipse cx={x + 1.5} cy={y + 1.5} rx={w * 0.44} ry={w * 0.24} fill="#1a0a04" opacity={o} />
);

export function GotiScene({ id, colors }: SceneProps) {
  const squares: ReactElement[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      squares.push(<path key={`${r}${c}`} d={poly([P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)])} fill={(r + c) % 2 ? '#8a2f1f' : '#f4dfb4'} />);
  const rim = poly([P(-0.55, -0.55), P(8.55, -0.55), P(8.55, 8.55), P(-0.55, 8.55)]);
  const at = (c: number, r: number) => ({ p: P(c + 0.5, r + 0.5), w: cellW(r + 0.5) });
  const pieces: [number, number, Side][] = [[3, 0, 'b'], [5, 0, 'b'], [2, 1, 'b'], [6, 1, 'b'], [1, 2, 'b'], [4, 3, 'b'], [0, 7, 'w'], [2, 7, 'w'], [7, 6, 'w']];
  const from = at(1, 6);
  const hit = at(2, 5);
  const land = at(3, 4);
  const king = at(5, 6);
  // the jump arc: from the start, high over the jumped goti, down onto the landed one
  const q = { x: hit.p[0] - 4, y: hit.p[1] - 66 };
  const e = { x: land.p[0] - 3, y: land.p[1] - land.w * 0.42 };
  const dl = Math.hypot(e.x - q.x, e.y - q.y);
  const d = { x: (e.x - q.x) / dl, y: (e.y - q.y) / dl };
  const head = `M${e.x} ${e.y}L${e.x - d.x * 8 - d.y * 5} ${e.y - d.y * 8 + d.x * 5}L${e.x - d.x * 8 + d.y * 5} ${e.y - d.y * 8 - d.x * 5}Z`;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <radialGradient id={id('gt-w')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset="0.5" stopColor="#f0dfbd" />
          <stop offset="1" stopColor="#bf9e6b" />
        </radialGradient>
        <radialGradient id={id('gt-b')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#7a6858" />
          <stop offset="0.5" stopColor="#2a211b" />
          <stop offset="1" stopColor="#0b0806" />
        </radialGradient>
        <linearGradient id={id('rim')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4a26" />
          <stop offset="1" stopColor="#4a2812" />
        </linearGradient>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.55" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#b7791f" />
        </linearGradient>
        <linearGradient id={id('boardSheen')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the board: its thick front edge, the rim, then the squares */}
      <g filter={url(id('shadow'))}>
        <path d={rim} fill="#3a1e0c" transform="translate(0 10)" />
        <path d={rim} fill={url(id('rim'))} />
      </g>
      <path d={poly([P(-0.55, 8.55), P(8.55, 8.55)])} stroke="#c68a52" strokeWidth="1.5" />
      {squares}
      <path d={poly([P(0, 0), P(8, 0), P(8, 8), P(0, 8)])} fill={url(id('boardSheen'))} />
      {/* where the jumper started and where it lands */}
      <ellipse cx={from.p[0]} cy={from.p[1]} rx={from.w * 0.4} ry={from.w * 0.21} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.6" strokeDasharray="3 2.5" />
      <ellipse cx={land.p[0]} cy={land.p[1]} rx={land.w * 0.62} ry={land.w * 0.34} fill="#ffd54f" opacity="0.9" filter={url(id('soft'))} />
      {pieces.filter(([, r]) => r < 5).map(([c, r, k]) => {
        const a = at(c, r);
        return (
          <g key={`${c}${r}`}>
            <Shadow x={a.p[0]} y={a.p[1]} w={a.w} />
            <Disc id={id} x={a.p[0]} y={a.p[1]} w={a.w} k={k} />
          </g>
        );
      })}
      <Shadow x={land.p[0]} y={land.p[1]} w={land.w} />
      <Disc id={id} x={land.p[0]} y={land.p[1]} w={land.w} k="w" />
      <ellipse cx={land.p[0]} cy={land.p[1] - land.w * 0.08} rx={land.w * 0.5} ry={land.w * 0.29} fill="none" stroke="#ffe066" strokeWidth="2" />
      {/* the jumped black goti pops off in a burst */}
      <g transform={`translate(${hit.p[0]} ${hit.p[1] - 8})`}>
        <path d="M0 -20L5 -8L18 -12L10 -2L22 6L8 7L6 20L-1 9L-12 17L-9 4L-22 0L-9 -5L-14 -16L-3 -9Z" fill="#ffb300" opacity="0.9" />
        <path d="M0 -12L3 -5L11 -7L6 -1L13 4L5 4L3 12L-1 5L-7 10L-5 2L-13 0L-5 -3L-8 -10L-2 -5Z" fill="#fff3b0" />
      </g>
      <Disc id={id} x={hit.p[0] + 2} y={hit.p[1]} w={hit.w} k="b" lift={14} rot={-24} />
      {pieces.filter(([, r]) => r >= 5).map(([c, r, k]) => {
        const a = at(c, r);
        return (
          <g key={`${c}${r}`}>
            <Shadow x={a.p[0]} y={a.p[1]} w={a.w} />
            <Disc id={id} x={a.p[0]} y={a.p[1]} w={a.w} k={k} />
          </g>
        );
      })}
      {/* the crowned king: two gotis stacked under a gold crown */}
      <g>
        <Shadow x={king.p[0]} y={king.p[1]} w={king.w * 1.1} o={0.45} />
        <Disc id={id} x={king.p[0]} y={king.p[1]} w={king.w * 1.1} k="w" />
        <Disc id={id} x={king.p[0]} y={king.p[1] - king.w * 0.2} w={king.w * 1.1} k="w" />
        <g transform={`translate(${king.p[0]} ${king.p[1] - king.w * 0.72}) scale(${(king.w * 0.6) / 24})`} filter={url(id('shadow'))}>
          <path d="M-21 9L-25 -15L-11 -3L0 -22L11 -3L25 -15L21 9Z" fill={url(id('gold'))} stroke="#8a5a12" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-21" y="9" width="42" height="8" rx="2" fill={url(id('gold'))} stroke="#8a5a12" strokeWidth="2.5" />
          <circle cy="-22" r="4" fill="#e53935" />
          <circle cx="-25" cy="-15" r="3" fill="#fff3b0" />
          <circle cx="25" cy="-15" r="3" fill="#fff3b0" />
        </g>
      </g>
      {/* the jump: a dotted arc from where it started to where it landed */}
      <path d={`M${from.p[0]} ${from.p[1] - 6}Q${q.x} ${q.y} ${e.x} ${e.y}`} fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="0.1 5.2" strokeLinecap="round" />
      <path d={head} fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <Spark x={276} y={40} r={8} />
      <Spark x={42} y={150} r={7} fill="#fff6c2" />
      <Spark x={290} y={150} r={5} />
    </g>
  );
}
