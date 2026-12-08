// Tapu: sand tiles standing in a blue sea, holes where tiles sank, one sinking with a splash, a red goti with glowing steps and a blue one stranded on a lone tile
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const A = 18.5;
const B = 10.5;
const CX = 160;
const CY = 38;
const HT = 7;
/** a grid corner (col, row 0..6) on the sea */
const P = (c: number, r: number): [number, number] => [CX + (c - r) * A, CY + (c + r) * B];
const poly = (pts: [number, number][]) => `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
const lift = (p: [number, number], h: number): [number, number] => [p[0], p[1] - h];
// 1 sand, 0 sunk, S sinking now, I the lone tile
const MAP = ['1111 01', '111110', '0111S1', '110000', '1110I0', '010000'].map((row) => row.replace(' ', ''));
const STEPS = new Set(['0-2', '1-1', '2-2', '1-3']);
const RIPPLES: [number, number][] = [[3, 2.5], [4.5, 3.5], [3.5, 5], [5.5, 4.5], [1, 2.5]];

/** a raised sand tile; drop sinks it and tilts it */
function Tile({ id, c, r, drop = 0, glow = false }: { id: IdFn; c: number; r: number; drop?: number; glow?: boolean }) {
  const g = 0.05;
  const h = HT - drop;
  const t = [P(c + g, r + g), P(c + 1 - g, r + g), P(c + 1 - g, r + 1 - g), P(c + g, r + 1 - g)].map((p) => lift(p, h));
  const b2 = lift(P(c + 1 - g, r + 1 - g), -1);
  const b3 = lift(P(c + g, r + 1 - g), -1);
  const b1 = lift(P(c + 1 - g, r + g), -1);
  return (
    <g>
      <path d={poly([t[3], t[2], b2, b3])} fill="#c99c5e" />
      <path d={poly([t[2], t[1], b1, b2])} fill="#ad8148" />
      <path d={poly(t)} fill={url(id('sand'))} />
      <path d={poly(t)} fill={url(id('speck'))} />
      <path d={`M${t[3][0]} ${t[3][1]}L${t[0][0]} ${t[0][1]}L${t[1][0]} ${t[1][1]}`} fill="none" stroke="#fff6dc" strokeOpacity="0.8" strokeWidth="1" />
      {glow && <path d={poly(t)} fill="#b9f6ca" opacity="0.55" stroke="#69f0ae" strokeWidth="1.8" />}
    </g>
  );
}

/** a glossy round goti resting on the tile at (c, r) */
function Ball({ id, c, r, k }: { id: IdFn; c: number; r: number; k: string }) {
  const [x, y] = lift(P(c + 0.5, r + 0.5), HT);
  return (
    <g>
      <ellipse cx={x + 1.5} cy={y + 1.5} rx="10" ry="4.6" fill="#3a2a10" opacity="0.4" />
      <circle cx={x} cy={y - 7} r="9.5" fill={url(id(`ball-${k}`))} />
      <ellipse cx={x - 3.2} cy={y - 10.5} rx="3.4" ry="2.2" fill="#fff" opacity="0.85" transform={`rotate(-30 ${x - 3.2} ${y - 10.5})`} />
      <circle cx={x} cy={y - 7} r="9.5" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
    </g>
  );
}

export function TapuScene({ id, colors }: SceneProps) {
  const cells: { o: number; el: ReactElement }[] = [];
  MAP.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      if (ch === '0') return;
      const key = `${r}-${c}`;
      const el = (
        <g key={key}>
          {ch === 'S' ? (
            <g clipPath={url(id('under'))}>
              <g transform={`translate(0 6) rotate(-16 ${P(c + 0.5, r + 0.5).join(' ')})`}>
                <Tile id={id} c={c} r={r} />
              </g>
            </g>
          ) : (
            <Tile id={id} c={c} r={r} glow={STEPS.has(key)} />
          )}
          {key === '1-2' && <Ball id={id} c={c} r={r} k="r" />}
          {ch === 'I' && <Ball id={id} c={c} r={r} k="b" />}
        </g>
      );
      cells.push({ o: r + c, el });
    }),
  );
  cells.sort((a, b) => a.o - b.o);
  const sea = poly([P(-0.6, -0.6), P(6.6, -0.6), P(6.6, 6.6), P(-0.6, 6.6)]);
  const sink = P(4.5, 2.5);
  const isle = P(4.5, 4.5);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('sea')} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#6fd6ff" />
          <stop offset="0.6" stopColor="#1a9be0" />
          <stop offset="1" stopColor="#0b6bb3" />
        </linearGradient>
        <pattern id={id('waves')} width="26" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 6q6.5 -5 13 0t13 0" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="1.3" />
        </pattern>
        <linearGradient id={id('sand')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0c8" />
          <stop offset="1" stopColor="#ecc987" />
        </linearGradient>
        <pattern id={id('speck')} width="9" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="#b58a4c" opacity="0.5" />
          <circle cx="6.5" cy="5" r="0.7" fill="#b58a4c" opacity="0.4" />
        </pattern>
        <clipPath id={id('under')}>
          <rect width="320" height={sink[1] + 2} />
        </clipPath>
        <radialGradient id={id('ball-r')} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffd0d0" />
          <stop offset="0.45" stopColor="#ff5252" />
          <stop offset="1" stopColor="#a8122a" />
        </radialGradient>
        <radialGradient id={id('ball-b')} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d6f5ff" />
          <stop offset="0.45" stopColor="#40c4ff" />
          <stop offset="1" stopColor="#0868a8" />
        </radialGradient>
      </defs>
      {/* the sea: a rounded patch with waves and a foam edge */}
      <g filter={url(id('shadow'))}>
        <path d={sea} fill="#e8fbff" stroke="#e8fbff" strokeWidth="25" strokeLinejoin="round" />
      </g>
      <path d={sea} fill={url(id('sea'))} stroke={url(id('sea'))} strokeWidth="19" strokeLinejoin="round" />
      <path d={sea} fill={url(id('waves'))} />
      <ellipse cx={sink[0]} cy={sink[1] + 1} rx="26" ry="10" fill="#bfefff" opacity="0.45" />
      {RIPPLES.map(([c, r]) => {
        const [x, y] = P(c, r);
        return <ellipse key={`${c}${r}`} cx={x} cy={y} rx="9" ry="4.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />;
      })}
      {/* rings round the lone tile */}
      <ellipse cx={isle[0]} cy={isle[1] + 1} rx="30" ry="16" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.4" />
      <ellipse cx={isle[0]} cy={isle[1] + 1} rx="40" ry="22" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.2" />
      {cells.map((c) => c.el)}
      {/* the splash of the sinking tile */}
      <path d={`M${sink[0] - 25} ${sink[1] + 1}A25 9.5 0 0 0 ${sink[0] + 25} ${sink[1] + 1}`} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#e8fbff">
        <circle cx={sink[0] - 18} cy={sink[1] - 12} r="2.6" />
        <circle cx={sink[0] - 10} cy={sink[1] - 20} r="2" />
        <circle cx={sink[0] + 16} cy={sink[1] - 14} r="2.8" />
        <circle cx={sink[0] + 8} cy={sink[1] - 22} r="1.8" />
        <circle cx={sink[0] + 22} cy={sink[1] - 4} r="1.6" />
      </g>
      <path d={`M${sink[0] - 22} ${sink[1] - 2}q-4 -8 -2 -14M${sink[0] + 22} ${sink[1] - 6}q5 -7 3 -13`} fill="none" stroke="#e8fbff" strokeWidth="2" strokeLinecap="round" />
      <Spark x={284} y={36} r={8} />
      <Spark x={36} y={150} r={6} fill="#fff6c2" />
      <Spark x={282} y={168} r={5} />
    </g>
  );
}
