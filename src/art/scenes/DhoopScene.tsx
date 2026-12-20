// Dhoop Chhaon: a sandy solar park on a tilted square grid, a big sun at the top-left, a tall teal panel tower throwing a long shadow onto a rival's panel, poles and panels of other heights, a falling tariff sign
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const N = 6;
/** grid corner (u, v) on screen; +u runs down-right, away from the sun */
const P = (u: number, v: number): [number, number] => [160 + (u - v) * 22, 50 + (u + v) * 11];
const poly = (pts: [number, number][]) => `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
const SAND = ['#f6dfaa', '#ecd093'];
const TEAL: [string, string] = ['#64ffda', '#00897b'];
const CORAL: [string, string] = ['#ffab91', '#e64a19'];
const PURPLE: [string, string] = ['#d1b3ff', '#7e57c2'];

/** a solar panel tilted to the sun, centred at (0, cy), scaled by s; dim when shaded */
function Panel({ id, cy, s, edge, dim }: { id: IdFn; cy: number; s: number; edge: string; dim?: boolean }) {
  const q = (x: number, y: number): [number, number] => [x * s, cy + y * s];
  const TL = q(-14, -4);
  const TR = q(6, -12);
  const BR = q(14, -2);
  const BL = q(-6, 6);
  const mix = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const lerp = (a: [number, number], b: [number, number], t: number) => mix(a, b, t).map((n) => n.toFixed(1)).join(' ');
  const grid = [1 / 3, 2 / 3].map((t) => `M${lerp(TL, TR, t)}L${lerp(BL, BR, t)}`).join('') + `M${lerp(TL, BL, 0.5)}L${lerp(TR, BR, 0.5)}`;
  return (
    <g>
      <path d={poly([TL, TR, BR, BL])} fill={url(id(dim ? 'glassDim' : 'glass'))} stroke={edge} strokeWidth={2 * Math.min(s, 1.3)} strokeLinejoin="round" />
      <path d={grid} stroke="#bbdefb" strokeOpacity={dim ? 0.25 : 0.55} strokeWidth="0.8" />
      {!dim && <path d={`M${lerp(TL, TR, 0.08)}L${lerp(TL, TR, 0.7)}`} stroke="#fff" strokeOpacity="0.9" strokeWidth="1.4" strokeLinecap="round" />}
      {!dim && <path d={poly([TL, mix(TL, TR, 0.5), mix(TL, BL, 0.9)])} fill="#fff" opacity="0.2" />}
    </g>
  );
}

/** one piece standing on the cell centre (x, y): h 0 pole, 1 panel, 2 array, 3 tower */
function Piece({ id, x, y, h, c, dim }: { id: IdFn; x: number; y: number; h: number; c: [string, string]; dim?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1.15)`}>
      <ellipse cx="1.5" cy="1" rx={h === 3 ? 11 : 9} ry={h === 3 ? 5 : 4.2} fill="#3b2a14" opacity="0.35" />
      <ellipse rx={h === 3 ? 9 : 7} ry={h === 3 ? 4.2 : 3.4} fill={c[1]} stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" />
      {h === 0 && (
        <g>
          <rect x="-1.6" y="-20" width="3.2" height="20" rx="1.2" fill="#90a4ae" />
          <path d="M1.6 -19l9 3.4l-9 3.4Z" fill={c[1]} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" />
          <circle cy="-21" r="2.6" fill={c[0]} stroke={c[1]} strokeWidth="1" />
        </g>
      )}
      {h === 1 && (
        <g>
          <rect x="-1.4" y="-12" width="2.8" height="12" fill="#78909c" />
          <Panel id={id} cy={-15} s={1} edge={c[1]} dim={dim} />
        </g>
      )}
      {h === 2 && (
        <g>
          <path d="M-7 -1V-20M7 -1V-24" stroke="#78909c" strokeWidth="2.8" strokeLinecap="round" />
          <Panel id={id} cy={-28} s={1.45} edge={c[1]} dim={dim} />
        </g>
      )}
      {h === 3 && (
        <g>
          <path d="M-6.5 -1L-1.8 -54M6.5 -1L1.8 -54" stroke={url(id('tower'))} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M-5.6 -10L5 -19L-4.2 -28L3.6 -37L-2.8 -46L2 -53" stroke="#b0bec5" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
          <rect x="-5.8" y="-9" width="11.6" height="5" rx="1" fill={c[1]} />
          <circle cy="-62" r="22" fill="#fff59d" opacity="0.55" filter={url(id('soft'))} />
          <Panel id={id} cy={-60} s={1.75} edge={c[1]} dim={dim} />
        </g>
      )}
    </g>
  );
}

/** the shadow a piece on cell (c, r) of height h throws h cells away from the sun, w0 wide at the foot and w1 at the far end */
function Shade({ c, r, h, w0, w1 }: { c: number; r: number; h: number; w0: number; w1: number }) {
  const m = r + 0.5;
  return <path d={poly([P(c + 0.5, m - w0 / 2), P(c + 1 + h, m - w1 / 2), P(c + 1 + h, m + w1 / 2), P(c + 0.5, m + w0 / 2)])} fill="#2b1d0c" opacity="0.55" />;
}

/** a small signboard with a falling bar graph and a red arrow */
function Tariff() {
  return (
    <g>
      <path d="M0 0V-58" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(-24 -92)">
        <rect width="48" height="36" rx="5" fill="#263238" stroke="#eceff1" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={7 + i * 9.6} y={9 + i * 5} width="6.4" height={21 - i * 5} rx="1.2" fill={i ? '#ffca28' : '#ffe082'} />
        ))}
        <path d="M6 7L40 24" stroke="#ff5252" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M43.5 26L34.2 25.6L39.6 18.6Z" fill="#ff5252" stroke="#ff5252" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** pieces as [col, row, height, colours, shaded?] */
const PIECES: [number, number, number, [string, string], boolean][] = [
  [1, 0, 2, CORAL, false],
  [4, 1, 1, TEAL, false],
  [1, 3, 3, TEAL, false],
  [0, 4, 0, CORAL, false],
  [3, 3, 1, CORAL, true],
  [5, 3, 0, PURPLE, false],
  [4, 5, 1, PURPLE, false],
];
const at = (c: number, r: number) => P(c + 0.5, r + 0.5);

export function DhoopScene({ id, colors }: SceneProps) {
  const cells: ReactElement[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const g = 0.04;
      cells.push(<path key={`${r}${c}`} d={poly([P(c + g, r + g), P(c + 1 - g, r + g), P(c + 1 - g, r + 1 - g), P(c + g, r + 1 - g)])} fill={SAND[(r + c) % 2]} />);
    }
  const drop = (p: [number, number]): [number, number] => [p[0], p[1] + 9];
  const sign = at(5, 0);
  const things = [
    ...PIECES.map(([c, r, h, col, dim]) => {
      const [x, y] = at(c, r);
      return { y, el: <Piece key={`${c}${r}`} id={id} x={x} y={y} h={h} c={col} dim={dim} /> };
    }),
    { y: sign[1], el: <g key="sign" transform={`translate(${sign[0]} ${sign[1]})`} filter={url(id('shadow'))}><Tariff /></g> },
  ].sort((a, b) => a.y - b.y);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <radialGradient id={id('sun')} cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fffde7" />
          <stop offset="0.45" stopColor="#ffeb3b" />
          <stop offset="1" stopColor="#ff9800" />
        </radialGradient>
        <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#64b5f6" />
          <stop offset="0.5" stopColor="#1e63c8" />
          <stop offset="1" stopColor="#0d2f73" />
        </linearGradient>
        <linearGradient id={id('glassDim')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c3e5c" />
          <stop offset="1" stopColor="#141c2e" />
        </linearGradient>
        <linearGradient id={id('tower')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#dfe6ea" />
          <stop offset="1" stopColor="#90a4ae" />
        </linearGradient>
        <linearGradient id={id('hot')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffde7" />
          <stop offset="0.5" stopColor="#ffe082" />
          <stop offset="1" stopColor="#ffa000" />
        </linearGradient>
      </defs>
      {/* the sun, top-left, where the light comes from */}
      <g transform="translate(46 44)">
        <circle r="40" fill="#fff59d" opacity="0.5" filter={url(id('soft'))} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d={`M${(27 * Math.cos(a)).toFixed(1)} ${(27 * Math.sin(a)).toFixed(1)}L${(35 * Math.cos(a)).toFixed(1)} ${(35 * Math.sin(a)).toFixed(1)}`} stroke="#fff59d" strokeWidth="3.4" strokeLinecap="round" />;
        })}
        <circle r="22" fill={url(id('sun'))} stroke="#fff8e1" strokeWidth="1.5" />
        <circle cx="-7" cy="-7" r="6" fill="#fff" opacity="0.6" />
      </g>
      {/* the sandy park: thick edge, tiles, the golden centre */}
      <g filter={url(id('shadow'))}>
        <path d={poly([P(0, N), P(N, N), drop(P(N, N)), drop(P(0, N))])} fill="#b98a4a" />
        <path d={poly([P(N, N), P(N, 0), drop(P(N, 0)), drop(P(N, N))])} fill="#8d6331" />
        <path d={poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])} fill="#c9a061" />
      </g>
      {cells}
      <path d={poly([P(2, 2), P(4, 2), P(4, 4), P(2, 4)])} fill="#ffc107" opacity="0.22" />
      <path d={`M${P(0, 0).join(' ')}L${P(N, 0).join(' ')}M${P(0, 0).join(' ')}L${P(0, N).join(' ')}`} stroke="#fff8e1" strokeOpacity="0.8" strokeWidth="1.4" />
      {/* shadows fall away from the sun */}
      {PIECES.filter(([, , h]) => h > 0).map(([c, r, h]) => (
        <Shade key={`${c}${r}`} c={c} r={r} h={h} w0={h === 3 ? 0.2 : 0.55} w1={h === 3 ? 0.9 : 0.8} />
      ))}
      {things.map((t) => t.el)}
      <Spark x={232} y={92} r={5} />
      <Spark x={146} y={136} r={4} />
      <Spark x={124} y={36} r={6} fill="#fffde7" />
      <Spark x={196} y={44} r={4} fill="#fff6c2" />
    </g>
  );
}
