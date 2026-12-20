// Mirchi Maidan: a tilted field of raised grass cells and dug soil cells with 1-3 numbers, a red chilli bursting out of one, a digger carrying a basket of crops home along the bottom row to a hut
import type { ReactElement } from 'react';
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
const COLS = 8;
const ROWS = 6;
const S = 28;
const TILT = (-7 * Math.PI) / 180;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const SQ = 0.66;
const OX = 36.9;
const OY = 40.8;
const MAT = `matrix(${COS} ${SQ * SIN} ${-SIN} ${SQ * COS} ${OX} ${OY})`;
/** field point to screen */
const T = (x: number, y: number): [number, number] => [OX + COS * x - SIN * y, OY + SQ * (SIN * x + COS * y)];
/** the screen centre of cell (c, r); row 6 is the home row */
const at = (c: number, r: number) => T((c + 0.5) * S, (r + 0.5) * S);
const key = (c: number, r: number) => `${c}-${r}`;
// hidden chillies, the one that burst, and the dug cells
const CHILLI = new Set(['1-3', '2-1', '4-1', '6-3', '3-3', '0-4', '7-4']);
const BURST = '3-3';
const OPEN = new Set(['2-2', '3-2', '4-2', '2-3', '3-3', '4-3', '5-3', '1-4', '2-4', '3-4', '4-4', '5-4', '6-4', ...[0, 1, 2, 3, 4, 5, 6, 7].map((c) => `${c}-5`)]);
const NUM = ['', '#1565c0', '#2e7d32', '#c62828'];
const INK = '#2a1a10';

/** how many chillies touch cell (c, r) */
function count(c: number, r: number) {
  let n = 0;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && CHILLI.has(key(c + dc, r + dr))) n++;
  return n;
}

/** a glossy red chilli, stem on the left, centred at (x, y) */
function Chilli({ id, x, y, rot = 0, s = 1 }: { id: IdFn; x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})`}>
      <path d="M-14 -4C-6 -7.5 6 -6.5 13 -1.5C16 0.6 18 4 17 6.4C14 3.4 8 3.2 -2 4.2C-8 4.8 -13 3.4 -14.5 0Z" fill={url(id('chilli'))} stroke="#5a0a0a" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M-10 -4.4C-3 -6.2 4 -5.4 9.5 -2.4" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-13.6 -4.2C-17.6 -5.4 -19 0.8 -14.4 0.2C-15 -1.4 -14.6 -3 -13.6 -4.2Z" fill="#43a047" stroke="#1b5e20" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M-17 -2.4C-20.5 -3.2 -22 -6.6 -19.6 -9.6" fill="none" stroke="#1b5e20" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-17 -2.4C-20.5 -3.2 -22 -6.6 -19.6 -9.6" fill="none" stroke="#7cb342" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/** a bold spiky pop of heat behind the chilli */
function Burst({ id, x, y, r }: { id: IdFn; x: number; y: number; r: number }) {
  const pts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10 + 0.15;
    const k = i % 2 ? 0.58 : 1;
    pts.push(`${f(x + Math.cos(a) * r * k * 1.15)} ${f(y + Math.sin(a) * r * k * 0.85)}`);
  }
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r * 1.3} ry={r} fill="#ffea00" opacity="0.45" filter={url(id('soft'))} />
      <path d={`M${pts.join('L')}Z`} fill={url(id('burst'))} stroke="#e65100" strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  );
}

/** a mud hut with a thatched roof standing at (x, y): the diggers' home */
function Hut({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <ellipse cx="3" cy="0.5" rx="19" ry="4" fill="#1a0d05" opacity="0.4" />
      <path d="M-13 0V-15H13V0Z" fill="#e0b07a" stroke={INK} strokeWidth="1.1" />
      <path d="M4 0V-15H13V0Z" fill="#b97f4a" />
      <path d="M-5 0V-8a3.5 3.5 0 0 1 7 0V0Z" fill="#4e2a10" stroke={INK} strokeWidth="0.9" />
      <path d="M-18 -13L0 -30L18 -13Q0 -16 -18 -13Z" fill="#d9a441" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M-11 -15L-1 -27M-4 -15.6L2 -27M4 -15.6L4 -25M11 -15L6 -24" stroke="#8a5a14" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M-14 -16L-1 -28" stroke="#fff3c4" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/** a happy digger walking left with feet at (x, y): a basket of crops on the head and a small spade */
function Digger({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  const line = (d: string, col: string, w: number) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 2.4} />
      <path d={d} stroke={col} strokeWidth={w} />
    </g>
  );
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${-s} ${s})`}>
      <ellipse cx="1" cy="0.5" rx="13" ry="3.6" fill="#1a0d05" opacity="0.4" />
      {line('M-3 -13L-7 -6L-10 -0.5', '#6d4c41', 4.2)}
      {line('M3 -13L6 -6L9.5 -1', '#6d4c41', 4.2)}
      <ellipse cx="-10.5" cy="0" rx="3" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1" />
      <ellipse cx="10.5" cy="-0.6" rx="3" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1" />
      {/* the spade trailing in the back hand */}
      <path d="M-10 -16L-21 -4" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-10 -16L-21 -4" stroke="#a1683a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-23.5 -6.5L-18.5 -1.5L-22 3L-28 -2Z" fill="#cfd8dc" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      {line('M-5 -27L-9 -20L-10 -16', '#40c4ff', 3.8)}
      <circle cx="-10" cy="-16" r="2.4" fill="#f6c79e" stroke={INK} strokeWidth="1" />
      <rect x="-7.5" y="-32" width="15" height="19" rx="5.5" fill="#40c4ff" stroke={INK} strokeWidth="1.3" />
      <path d="M-7.5 -18h15v1.5a4 4 0 0 1 -4 4h-7a4 4 0 0 1 -4 -4z" fill="#000" opacity="0.2" />
      {line('M5 -28L11 -38L9 -46', '#40c4ff', 3.8)}
      <circle cx="9" cy="-47" r="2.4" fill="#f6c79e" stroke={INK} strokeWidth="1" />
      <g transform="translate(1 -40)">
        <circle r="9.6" fill="#f6c79e" stroke={INK} strokeWidth="1.4" />
        <path d="M-9.6 -1.5A9.6 9.6 0 0 1 9.6 -1.5Q6 -4.6 1 -4Q-3 -2 -9.6 -1.5Z" fill="#2b1a10" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M-1.5 0.8q1.6 -1.6 3.2 0M4.2 0.8q1.6 -1.6 3.2 0" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M1 4.4q2.6 2.6 5.4 0" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <ellipse cx="-5.4" cy="3.6" rx="1.7" ry="1" fill="#ff7b8f" opacity="0.6" />
      </g>
      {/* the basket on the head, heaped with crops */}
      <g transform="translate(1 -49)">
        <circle cx="-7" cy="-11" r="5.6" fill="#7cb342" stroke={INK} strokeWidth="1" />
        <path d="M-10 -12q3 -2 6 0M-9 -9q2.4 -1.6 4.8 0" stroke="#33691e" strokeWidth="0.9" fill="none" />
        <circle cx="2" cy="-13" r="6.4" fill="#ff9800" stroke={INK} strokeWidth="1" />
        <path d="M2 -19.4v-2.6" stroke="#558b2f" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M-1 -14q0 -4 3 -5.4M5 -14q0 -4 -3 -5.4" stroke="#e65100" strokeWidth="0.8" fill="none" />
        <circle cx="10" cy="-10" r="4.6" fill="#e53935" stroke={INK} strokeWidth="1" />
        <path d="M13 -13l5 -9l-1 9Z" fill="#ff7043" stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M17.5 -22l-1.6 -4M17.5 -22l2.4 -3.4" stroke="#43a047" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="-0.5" cy="-11.5" rx="2" ry="1.2" fill="#fff" opacity="0.5" />
        <path d="M-10.5 1L-14.5 -9H16.5L12.5 1Z" fill={url(id('basket'))} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M-12.5 -5H14.5M-6 -9L-4.5 1M1 -9V1M8 -9L6.5 1" stroke="#7a4a18" strokeWidth="0.8" />
        <rect x="-15.5" y="-10.6" width="33" height="3" rx="1.5" fill="#c58b3c" stroke={INK} strokeWidth="0.9" />
      </g>
    </g>
  );
}

export function MirchiScene({ id, colors }: SceneProps) {
  const bases: ReactElement[] = [];
  const tops: ReactElement[] = [];
  const marks: ReactElement[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const x = c * S;
      const y = r * S;
      const k = key(c, r);
      if (OPEN.has(k)) {
        tops.push(<rect key={k} x={x + 1.5} y={y + 1.5} width={S - 3} height={S - 3} rx="3" fill={url(id(k === BURST ? 'scorch' : 'soil'))} />);
        tops.push(<path key={`${k}s`} d={`M${x + 3.5} ${y + 3.4}H${x + S - 3.5}`} stroke="#a67c45" strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />);
        const n = count(c, r);
        if (n && k !== BURST)
          marks.push(
            <text key={k} x={x + S / 2} y={y + S / 2 + 1.5} textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="900" fill={NUM[Math.min(n, 3)]} fontFamily={ART_FONT}>
              {n}
            </text>,
          );
      } else {
        bases.push(<rect key={k} x={x + 1.5} y={y + 5.5} width={S - 3} height={S - 3} rx="4" fill="#173f0e" />);
        tops.push(<rect key={k} x={x + 1.5} y={y + 1.5} width={S - 3} height={S - 3} rx="4" fill={url(id('grass'))} stroke="#1f4d12" strokeWidth="0.8" />);
        tops.push(<path key={`${k}h`} d={`M${x + 5.5} ${y + 5.5}H${x + S - 9}`} stroke="#eaf7d2" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />);
        tops.push(<path key={`${k}t`} d={`M${x + 11} ${y + 21}l-2 -5M${x + 14} ${y + 21}v-6M${x + 17} ${y + 21}l2 -5`} stroke="#2e6b1a" strokeWidth="1.3" strokeLinecap="round" />);
      }
    }
  const W = COLS * S;
  const H = (ROWS + 1) * S;
  const [bx, by] = at(3, 3);
  const [hx, hy] = T(11, 6.5 * S);
  const [dx, dy] = at(6.2, 6);
  const steps = [6.9, 7.3].map((c) => at(c, 6));
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('grass')} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#b5e06a" />
          <stop offset="0.5" stopColor="#6fae38" />
          <stop offset="1" stopColor="#3d7d22" />
        </linearGradient>
        <linearGradient id={id('soil')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6c690" />
          <stop offset="1" stopColor="#fbecc8" />
        </linearGradient>
        <radialGradient id={id('scorch')} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#ffccbc" />
          <stop offset="0.6" stopColor="#e57345" />
          <stop offset="1" stopColor="#7a2a10" />
        </radialGradient>
        <linearGradient id={id('frame')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d5f34" />
          <stop offset="1" stopColor="#4e2f16" />
        </linearGradient>
        <linearGradient id={id('path')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9955a" />
          <stop offset="1" stopColor="#e7c48c" />
        </linearGradient>
        <radialGradient id={id('chilli')} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#ff8a80" />
          <stop offset="0.4" stopColor="#f42a1e" />
          <stop offset="1" stopColor="#8e0000" />
        </radialGradient>
        <radialGradient id={id('burst')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffde7" />
          <stop offset="0.45" stopColor="#ffeb3b" />
          <stop offset="1" stopColor="#ff8f00" />
        </radialGradient>
        <linearGradient id={id('basket')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3b26a" />
          <stop offset="1" stopColor="#9a6428" />
        </linearGradient>
      </defs>
      {/* the field: a soil bed in a wooden frame, grass and dug cells, the home row in front */}
      <g filter={url(id('shadow'))}>
        <g transform="translate(0 6)">
          <rect transform={MAT} x="-7" y="-7" width={W + 14} height={H + 14} rx="9" fill="#2b1708" />
        </g>
        <rect transform={MAT} x="-7" y="-7" width={W + 14} height={H + 14} rx="9" fill={url(id('frame'))} />
      </g>
      <g transform={MAT}>
        <rect x="-1" y="-1" width={W + 2} height={H + 2} rx="4" fill="#3b2412" />
        {bases}
        {tops}
        <rect x="1.5" y={ROWS * S + 1.5} width={W - 3} height={S - 3} rx="4" fill={url(id('path'))} />
        <path d={`M8 ${ROWS * S + 10}H${W - 8}M8 ${ROWS * S + 18}H${W - 8}`} stroke="#9a6a34" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="7 5" />
        {marks}
        <rect x="-7" y="-7" width={W + 14} height={H + 14} rx="9" fill="none" stroke="#f3d7a8" strokeOpacity="0.6" strokeWidth="1.2" />
      </g>
      {steps.map(([sx, sy], i) => (
        <ellipse key={i} cx={sx} cy={sy + 2 + (i % 2) * 3} rx="2.6" ry="1.4" fill="#7a4a18" opacity="0.55" />
      ))}
      <Hut x={hx} y={hy + 5} />
      {/* the chilli that burst out of its cell */}
      <Burst id={id} x={bx} y={by - 7} r={21} />
      {[[-17, -9], [-8, -13], [14, -12], [20, -6]].map(([ox, oy], i) => (
        <circle key={i} cx={bx + ox * 1.45} cy={by - 7 + oy * 1.45} r={1.8 + (i % 2)} fill="#7a4a18" stroke={INK} strokeWidth="0.6" />
      ))}
      <g filter={url(id('shadow'))}>
        <Chilli id={id} x={bx + 1} y={by - 9} rot={-14} s={1.25} />
      </g>
      <g filter={url(id('shadow'))}>
        <Digger id={id} x={dx} y={dy + 4} s={0.92} />
      </g>
      <Spark x={bx + 24} y={by - 30} r={5.5} fill="#fff6c2" />
      <Spark x={bx - 26} y={by - 18} r={4} />
      <Spark x={292} y={30} r={7} />
      <Spark x={30} y={52} r={4.5} fill="#fff6c2" />
    </g>
  );
}
