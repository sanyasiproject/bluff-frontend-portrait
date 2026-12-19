// Khazana Khoj: a tilted hex treasure map with terrain, a rail line and a fort, an orange jeep, a glowing open chest, a dashed gold ring, yes discs and no cubes
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

// pointy-top hexes in map space, laid flat with a tilt and a squash
const R = 22;
const W = R * Math.sqrt(3);
const TILT = (-7 * Math.PI) / 180;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const SQ = 0.8;
const OX = 44;
const OY = 78;
const MAT = `matrix(${COS} ${SQ * SIN} ${-SIN} ${SQ * COS} ${OX} ${OY})`;
// f forest, g grass, w water, d desert, h hills; odd rows sit half a hex right
const MAP = ['ffgghdd', 'fgghddg', 'wggggdh', 'wwgdhww'];
const TERRAIN: Record<string, [string, string]> = {
  g: ['#b4ef63', '#4fae37'],
  f: ['#3a9c58', '#0f4b26'],
  w: ['#5fd0ff', '#135fc2'],
  d: ['#ffe9b4', '#efab4e'],
  h: ['#e8b373', '#a5622b'],
};
// hexes under the rail or a piece get no terrain doodles
const BUSY = new Set(['2-0', '2-1', '3-2', '3-3', '3-0', '1-1', '1-2', '4-2', '5-2', '2-3', '5-0']);
const BAND = ['#ff1744', '#ffd600', '#00c853', '#2979ff'];

const f = (n: number) => n.toFixed(1);
/** map point to screen */
const S = (x: number, y: number): [number, number] => [OX + COS * x - SIN * y, OY + SQ * (SIN * x + COS * y)];
/** hex centre (col, row) in map space */
const hc = (c: number, r: number): [number, number] => [c * W + ((r % 2) * W) / 2, r * 1.5 * R];
const at = (c: number, r: number) => S(...hc(c, r));
const hexD = (x: number, y: number, k = 1) => {
  const r = R * k;
  const w = (W / 2) * k;
  return `M${f(x)} ${f(y - r)}L${f(x + w)} ${f(y - r / 2)}V${f(y + r / 2)}L${f(x)} ${f(y + r)}L${f(x - w)} ${f(y + r / 2)}V${f(y - r / 2)}Z`;
};
/** every hex as one path, moved d px straight down on screen */
const allD = (d: number) =>
  MAP.flatMap((row, r) =>
    [...row].map((_, c) => {
      const [x, y] = hc(c, r);
      return hexD(x + (SIN * d) / SQ, y + (COS * d) / SQ);
    }),
  ).join('');
const ALL = allD(0);
// the board's painted edge and dark base, cut so nothing hides under the hexes
const EDGE = allD(4.5) + ALL;
const BASE = allD(7) + allD(4.5);
const tuft = (x: number, y: number) => `M${f(x)} ${f(y)}l-2 -3.6M${f(x)} ${f(y)}l0.3 -5M${f(x)} ${f(y)}l2.4 -3.7`;
const wave = (x: number, y: number) => `M${f(x - 11)} ${f(y - 3)}q2.5 -2.6 5 0t5 0M${f(x - 2)} ${f(y + 4)}q2.5 -2.6 5 0t5 0`;

/** the rail from the top edge through four hex centres: ballast, sleepers, two rails */
function Rail() {
  const [ax, ay] = hc(2, 0);
  const ux = 0.5;
  const uy = Math.sqrt(3) / 2;
  const p = (t: number, o: number): string => `${f(ax + ux * t - uy * o)} ${f(ay + uy * t + ux * o)}`;
  const t0 = -R * 1.4;
  const t1 = W * 3 + R * 1.4;
  const ties: string[] = [];
  for (let t = t0; t <= t1; t += 5.5) ties.push(`M${p(t, -5.6)}L${p(t, 5.6)}`);
  return (
    <g>
      <path d={`M${p(t0, 0)}L${p(t1, 0)}`} stroke="#3d2f27" strokeOpacity="0.85" strokeWidth="10" />
      <path d={`M${p(t0, -4.6)}L${p(t1, -4.6)}M${p(t0, 4.6)}L${p(t1, 4.6)}`} stroke="#a1887f" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d={ties.join('')} stroke="#8d5a2b" strokeWidth="2.2" />
      <path d={`M${p(t0, -2.9)}L${p(t1, -2.9)}M${p(t0, 2.9)}L${p(t1, 2.9)}`} stroke="#1c1410" strokeWidth="1.9" />
      <path d={`M${p(t0, -3.1)}L${p(t1, -3.1)}M${p(t0, 2.7)}L${p(t1, 2.7)}`} stroke="#eceff1" strokeWidth="1.1" />
    </g>
  );
}

/** a round-crowned tree standing at (x, y) */
function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="2.5" cy="0.5" rx="7.5" ry="2.4" fill="#06240f" opacity="0.5" />
      <path d="M-1.3 0.5V-8h2.6V0.5Z" fill="#6d3d16" />
      <path d="M-7.5 -9.5a4.6 4.6 0 0 1 3 -7.2a5.4 5.4 0 0 1 9.4 0.6a4.6 4.6 0 0 1 2.6 6.6a4 4 0 0 1 -4.2 3.2h-7a4 4 0 0 1 -3.8 -3.2Z" fill="#2fa24c" stroke="#08311a" strokeWidth="0.9" />
      <path d="M-4.6 -11.5a3.4 3.4 0 0 1 2.2 -4.4a3.8 3.8 0 0 1 4.6 0.2" fill="none" stroke="#a6ec8c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-2 -7.6q3.6 1.6 7.4 -0.6" fill="none" stroke="#1a6b31" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** two earth humps on a hill hex */
function Hump({ id, x, y }: { id: IdFn; x: number; y: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <path d="M0 4C2 -5 9 -8 14 4Z" fill="#7a3e14" />
      <path d="M-14 5C-12 -10 5 -13 9 5Z" fill={url(id('hump'))} stroke="#5c2c0c" strokeWidth="0.8" />
      <path d="M-10 -1.5C-8.5 -6.5 -4 -8.6 0 -8" fill="none" stroke="#ffd9a0" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

/** a wind-cut dune curve on a desert hex */
function Dune({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <path d="M-13 5Q-5 -5 5 -1Q9 1 13 5Z" fill="#dc8f3a" opacity="0.85" />
      <path d="M-13 5Q-5 -5 5 -1" fill="none" stroke="#fff4d6" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M-1 -7q4 -3 9 -1" fill="none" stroke="#c97a28" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** a sandstone fort: battlemented wall, arched gate, two towers with chhatri domes and a flag */
function Fort({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="3" cy="0.5" rx="21" ry="4" fill="#3a1d08" opacity="0.45" />
      <path d="M-10 0V-13H10V0Z" fill={url(id('stone'))} />
      {[-5.5, 0, 5.5].map((m) => (
        <rect key={m} x={m - 1.5} y="-16.2" width="3" height="3.4" fill="#f2b872" stroke="#9c5320" strokeWidth="0.5" />
      ))}
      <path d="M-10 -12.8H10" stroke="#fff1d6" strokeWidth="0.9" />
      <path d="M-10 -6.5H10" stroke="#a65a24" strokeOpacity="0.5" strokeWidth="0.8" />
      <path d="M-3.4 0V-5.6a3.4 3.4 0 0 1 6.8 0V0Z" fill="#4a200b" />
      {[-13, 13].map((tx) => (
        <g key={tx}>
          <rect x={tx - 4.5} y="-20" width="9" height="20" fill={url(id('stone'))} />
          {tx > 0 && <rect x={tx - 4.5} y="-20" width="9" height="20" fill="#5c2a0a" opacity="0.22" />}
          <rect x={tx - 5.5} y="-21.6" width="11" height="2" rx="0.6" fill="#c0702f" />
          <path d={`M${tx - 4.8} -21.6Q${tx} -30.5 ${tx + 4.8} -21.6Z`} fill="#ffd89e" stroke="#9c5320" strokeWidth="0.7" />
          <path d={`M${tx} -27.4v-2.8`} stroke="#9c5320" strokeWidth="1" strokeLinecap="round" />
          <path d={`M${tx - 1.3} -9V-12.4a1.3 1.3 0 0 1 2.6 0V-9Z`} fill="#4a200b" />
        </g>
      ))}
      <path d="M-17.5 0V-20H-8.5V-13H8.5V-20H17.5V0Z" fill="none" stroke="#7a3f14" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M-17 -19.4V-0.6" stroke="#fff1d6" strokeOpacity="0.7" strokeWidth="0.9" />
      <path d="M13 -30V-38" stroke="#4e342e" strokeWidth="0.9" />
      <path d="M13 -38l8 2.4l-8 2.4Z" fill="#ff6d00" />
    </g>
  );
}

/** an open-top jeep facing right: tub, roll bar, raked windshield, spare tyre and a pennant */
function Jeep({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  const wheel = (cx: number) => (
    <g key={cx}>
      <path d={`M${cx - 6.6} -4A6.6 6.6 0 0 1 ${cx + 6.6} -4Z`} fill="#3b1208" />
      <circle cx={cx} cy="-5" r="5.2" fill="#1d1d1d" />
      <circle cx={cx} cy="-5" r="2.5" fill="#cfd8dc" />
      <circle cx={cx} cy="-5" r="0.9" fill="#455a64" />
      <path d={`M${cx - 3.8} -7.4a4.4 4.4 0 0 1 3 -2.2`} fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="2" cy="0.4" rx="23" ry="4.2" fill="#1a0d05" opacity="0.45" />
      {/* pennant, roll bar and seat backs behind the open tub */}
      <path d="M-16.5 -15V-33" stroke="#4e342e" strokeWidth="1" />
      <path d="M-16.5 -33L-8 -30.3L-16.5 -27.6Z" fill="#ff9100" stroke="#e65100" strokeWidth="0.5" />
      <path d="M-14 -15V-23.5Q-14 -25.5 -12 -25.5H-6Q-4 -25.5 -4 -23.5V-15" fill="none" stroke="#37474f" strokeWidth="1.9" />
      <rect x="-2.8" y="-21.5" width="4.6" height="7.5" rx="1.3" fill="#4e342e" />
      <rect x="-12" y="-20.5" width="4.6" height="6.5" rx="1.3" fill="#4e342e" />
      <circle cx="-19.6" cy="-10.5" r="5.4" fill="#1d1d1d" />
      <circle cx="-19.6" cy="-10.5" r="2.3" fill="#9e9e9e" />
      {/* the body with a painted double stripe */}
      <path d="M-18 -4V-15H3.2L6.2 -12.8H18.4Q20.6 -12.8 20.6 -10.6V-5.2Q20.6 -4 19.4 -4Z" fill={url(id('jeep'))} stroke="#7f1d0b" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M-17 -14.1H2.6M6.8 -11.9H18.4" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M-17.1 -9.2H20.1" stroke="#ffd740" strokeWidth="1.4" />
      <path d="M-17.1 -7.4H20.1" stroke="#00c853" strokeWidth="0.8" />
      <path d="M3.4 -14.6L0.6 -25.6H4.4L7.2 -14.6Z" fill="#b3e5fc" stroke="#263238" strokeWidth="1" strokeLinejoin="round" />
      <path d="M2.4 -23.2L3.8 -17.6" stroke="#fff" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="19.1" cy="-11.4" r="1.3" fill="#fffde7" stroke="#795548" strokeWidth="0.4" />
      <rect x="18" y="-5.6" width="4.6" height="2.2" rx="1" fill="#424242" />
      {wheel(-9.5)}
      {wheel(12.5)}
    </g>
  );
}

/** a wooden chest with gold bands, its lid propped open over a heap of gold */
function Chest({ id, x, y, s = 1 }: { id: IdFn; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <ellipse cx="2" cy="0.6" rx="17" ry="4.2" fill="#1a0d05" opacity="0.45" />
      <path d="M11 0L16 -3V-17L11 -14Z" fill="#5a2c0c" />
      <path d="M13 -1.2L14.8 -2.3V-15.8L13 -14.7Z" fill={url(id('gold'))} />
      <rect x="-14" y="-14" width="25" height="14" rx="1.2" fill={url(id('wood'))} />
      <path d="M-14 -9.3H11M-14 -4.6H11" stroke="#4a2208" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d="M-10.5 -14h3.2v14h-3.2ZM4.5 -14h3.2v14h-3.2Z" fill={url(id('gold'))} />
      {/* the hoard inside, then the lid on its back hinge */}
      <path d="M-14 -14H11L16 -17H-9Z" fill="#ffe066" />
      <g fill="#fff6b8" stroke="#c48a00" strokeWidth="0.5">
        <circle cx="-8" cy="-15.6" r="1.9" />
        <circle cx="-2" cy="-16.1" r="1.9" />
        <circle cx="4.5" cy="-15.6" r="1.9" />
        <circle cx="10" cy="-16.2" r="1.7" />
      </g>
      <path d="M-14 -14H11" stroke="#e0a800" strokeWidth="1.5" />
      <path d="M-9 -18.5H16V-22.5Q16 -30 3.5 -30Q-9 -30 -9 -22.5Z" fill={url(id('wood'))} stroke="#3e1c06" strokeWidth="0.8" />
      <path d="M-5.5 -18.5V-28.3L-2.3 -29.4V-18.5ZM9.5 -18.5V-29.4L12.7 -28.2V-18.5Z" fill={url(id('gold'))} />
      <path d="M-9 -18.5H16" stroke="#ffc928" strokeWidth="1.8" />
      <path d="M-6.6 -23.6Q-6 -28 1 -28.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="-3.6" y="-12.6" width="5.6" height="6.8" rx="1.1" fill={url(id('gold'))} stroke="#8a5a00" strokeWidth="0.5" />
      <circle cx="-0.8" cy="-10.2" r="1" fill="#3e2200" />
      <path d="M-0.8 -10v2.4" stroke="#3e2200" strokeWidth="0.9" />
    </g>
  );
}

/** a flat round yes token lying on a hex, its base centre at (x, y) */
function Disc({ x, y, top, side }: { x: number; y: number; top: string; side: string }) {
  const rx = 9;
  const ry = 4.4;
  const th = 3;
  return (
    <g transform={`translate(${f(x)} ${f(y - th)})`}>
      <path d={`M${-rx} 0v${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-th}Z`} fill={side} />
      <ellipse rx={rx} ry={ry} fill={top} stroke="#fff" strokeWidth="1.4" />
      <ellipse rx={rx * 0.55} ry={ry * 0.55} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx={-rx * 0.38} cy={-ry * 0.4} rx={rx * 0.34} ry={ry * 0.24} fill="#fff" opacity="0.85" />
    </g>
  );
}

/** a small isometric no cube, its front bottom corner at (x, y); light top, darker right side */
function Cube({ x, y, e = 10, top, left, right }: { x: number; y: number; e?: number; top: string; left: string; right: string }) {
  const a = e * 0.866;
  const b = e * 0.5;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <path d={`M0 0L${-a} ${-b}V${-b - e}L0 ${-e}Z`} fill={left} />
      <path d={`M0 0L${a} ${-b}V${-b - e}L0 ${-e}Z`} fill={right} />
      <path d={`M0 ${-e}L${-a} ${-b - e}L0 ${-2 * b - e}L${a} ${-b - e}Z`} fill={top} />
      <path d={`M${-a} ${-b - e}L0 ${-2 * b - e}L${a} ${-b - e}`} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.9" strokeLinejoin="round" />
      <path d={`M${-a} ${-b - e}L0 ${-e}L${a} ${-b - e}M0 ${-e}V0`} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.7" />
    </g>
  );
}

/** a truck-art compass rose: red north, saffron points, teal diagonals and a ring of dots */
function Compass({ x, y }: { x: number; y: number }) {
  const point = (a: number, len: number, w: number, light: string, dark: string) => (
    <g key={a} transform={`rotate(${a})`}>
      <path d={`M0 0L0 ${-len}L${-w} ${-w}Z`} fill={light} />
      <path d={`M0 0L0 ${-len}L${w} ${-w}Z`} fill={dark} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(-7)`}>
      <circle r="12.5" fill="#3b1d0c" fillOpacity="0.35" stroke="#fff4d9" strokeWidth="1.6" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = ((i * 45 + 22.5) * Math.PI) / 180;
        return <circle key={i} cx={f(Math.sin(a) * 16)} cy={f(-Math.cos(a) * 16)} r="1.6" fill={i % 2 ? '#ffd600' : '#ff1744'} />;
      })}
      <g stroke="#3b1d0c" strokeWidth="0.6" strokeLinejoin="round">
        {[45, 135, 225, 315].map((a) => point(a, 11, 2.6, '#a7ffeb', '#00897b'))}
        {[90, 180, 270].map((a) => point(a, 18, 4.2, '#fff59d', '#ff9100'))}
        {point(0, 19, 4.2, '#ff8a80', '#d50000')}
      </g>
      <circle r="2.6" fill="#fff4d9" stroke="#3b1d0c" strokeWidth="0.8" />
    </g>
  );
}

export function KhazanaScene({ id, colors }: SceneProps) {
  const tops: ReactElement[] = [];
  const flats: ReactElement[] = [];
  const items: { y: number; el: ReactElement }[] = [];
  MAP.forEach((row, r) =>
    [...row].forEach((k, c) => {
      const [mx, my] = hc(c, r);
      const [x, y] = S(mx, my);
      const key = `${c}-${r}`;
      tops.push(<path key={key} d={hexD(mx, my)} fill={url(id(`t-${k}`))} />);
      if (k === 'g') flats.push(<path key={key} d={tuft(x - 12, y + 6) + tuft(x + 11, y - 3)} fill="none" stroke="#2a7a2a" strokeWidth="1.3" strokeLinecap="round" />);
      if (BUSY.has(key)) return;
      if (k === 'w') flats.push(<path key={key} d={wave(x, y)} fill="none" stroke="#e1f5fe" strokeWidth="1.4" strokeLinecap="round" />);
      if (k === 'd') flats.push(<Dune key={key} x={x} y={y} />);
      if (k === 'h') items.push({ y: y + 4, el: <Hump key={key} id={id} x={x} y={y} /> });
      if (k === 'f')
        items.push({
          y: y + 6,
          el: (
            <g key={key}>
              <Tree x={x - 6} y={y + 1} />
              <Tree x={x + 6.5} y={y + 7} s={0.85} />
            </g>
          ),
        });
    }),
  );
  const shadow = url(id('shadow'));
  const mark = hc(2, 2);
  const [kx, ky] = at(4, 2);
  const [jx, jy] = at(1, 2);
  const [fx, fy] = at(5, 0);
  const [bx, by] = at(1, 1);
  const [gx, gy] = at(5, 2);
  const [rx, ry] = at(3, 0);
  const [yx, yy] = at(2, 3);
  items.push(
    { y: fy + 4, el: <g key="fort" filter={shadow}><Fort id={id} x={fx} y={fy + 4} s={0.8} /></g> },
    { y: by + 2, el: <g key="yes-b" filter={shadow}><Disc x={bx} y={by + 2} top="#40c4ff" side="#0277bd" /></g> },
    { y: gy + 2, el: <g key="yes-g" filter={shadow}><Disc x={gx} y={gy + 2} top="#69f0ae" side="#00a152" /></g> },
    { y: ry + 5, el: <g key="no-r" filter={shadow}><Cube x={rx} y={ry + 5} top="#ff9e9e" left="#ff5252" right="#c62828" /></g> },
    { y: yy + 5, el: <g key="no-y" filter={shadow}><Cube x={yx} y={yy + 5} top="#fff3a6" left="#ffd740" right="#c79400" /></g> },
    { y: ky + 6, el: <g key="chest" filter={shadow}><Chest id={id} x={kx} y={ky + 6} s={1.12} /></g> },
    { y: jy + 6, el: <g key="jeep" filter={shadow}><Jeep id={id} x={jx + 1} y={jy + 6} s={0.92} /></g> },
  );
  items.sort((a, b) => a.y - b.y);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(TERRAIN).map(([k, [a, b]]) => (
          <linearGradient key={k} id={id(`t-${k}`)} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id={id('msun')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id={id('band')} width="10" height="10" patternUnits="userSpaceOnUse">
          {BAND.map((c, i) => <rect key={c} x={i * 2.5} width="2.5" height="10" fill={c} />)}
        </pattern>
        <clipPath id={id('clip')}>
          <path d={ALL} />
        </clipPath>
        <linearGradient id={id('fade')} gradientUnits="userSpaceOnUse" x1="248" y1="0" x2="318" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={id('fadeM')} maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="200">
          <rect width="320" height="200" fill={url(id('fade'))} />
        </mask>
        <linearGradient id={id('hump')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c17a3c" />
          <stop offset="1" stopColor="#6e3510" />
        </linearGradient>
        <linearGradient id={id('stone')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd49a" />
          <stop offset="0.5" stopColor="#e39a55" />
          <stop offset="1" stopColor="#b8692e" />
        </linearGradient>
        <linearGradient id={id('jeep')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9e60" />
          <stop offset="0.45" stopColor="#f4511e" />
          <stop offset="1" stopColor="#c62828" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#c27a3a" />
          <stop offset="1" stopColor="#6d3a12" />
        </linearGradient>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset="0.45" stopColor="#ffc928" />
          <stop offset="1" stopColor="#b97f00" />
        </linearGradient>
        <radialGradient id={id('hoard')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff59d" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffd740" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd740" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Compass x={34} y={32} />
      <g mask={url(id('fadeM'))}>
        {/* the map board: a dark base, a painted truck-art edge, then the terrain hexes */}
        <g filter={shadow}>
          <path transform={MAT} d={BASE} fillRule="evenodd" fill="#2b1407" />
        </g>
        <path transform={MAT} d={EDGE} fillRule="evenodd" fill={url(id('band'))} />
        <g transform={MAT}>
          {tops}
          <path d={ALL} fill={url(id('msun'))} />
          <path d={ALL} fill="none" stroke="#fff4d9" strokeWidth="1.5" strokeLinejoin="round" />
          <g clipPath={url(id('clip'))}>
            <Rail />
          </g>
          {/* the helper's dashed gold ring on a possible hex */}
          <path d={hexD(...mark, 0.84)} fill="none" stroke="#ffe57f" strokeWidth="6" opacity="0.6" filter={url(id('soft'))} />
          <path d={hexD(...mark, 0.84)} fill="none" stroke="#7a4a00" strokeWidth="4.2" strokeDasharray="5 3.4" strokeLinejoin="round" />
          <path d={hexD(...mark, 0.84)} fill="#ffd740" fillOpacity="0.18" stroke="#ffd740" strokeWidth="2.4" strokeDasharray="5 3.4" strokeLinejoin="round" />
        </g>
        {flats}
        {/* gold light pouring up out of the chest */}
        <ellipse cx={f(kx)} cy={f(ky + 3)} rx="26" ry="12" fill={url(id('hoard'))} />
        <path
          d={`M${f(kx)} ${f(ky - 12)}l-16 -26l8 -2ZM${f(kx + 4)} ${f(ky - 12)}v-30l8 1ZM${f(kx + 8)} ${f(ky - 12)}l18 -22l4 6Z`}
          fill="#fff4b0"
          opacity="0.4"
        />
        {items.map((it) => it.el)}
      </g>
      <Spark x={kx + 21} y={ky - 22} r={5.5} />
      <Spark x={kx - 15} y={ky - 28} r={4} fill="#fff6c2" />
      <Spark x={kx + 13} y={ky - 42} r={3.5} />
      <Spark x={296} y={26} r={7} />
      <Spark x={112} y={30} r={5} fill="#fff6c2" />
    </g>
  );
}
