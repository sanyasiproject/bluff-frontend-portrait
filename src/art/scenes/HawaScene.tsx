// Hawa Ka Rukh: a sky of three wind layers (a fast jet east, a westward drift, a low eddy), red, blue and green hot-air balloons with dotted up and down hints, villages below ringed in their owners' colours
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
// the three layers' bands: top jet, middle drift, low eddy
const BANDS: [number, number][] = [[14, 62], [62, 108], [108, 150]];
const ENV = 'M-5 21C-12 14 -19 6 -19 -5C-19 -16 -10 -24 0 -24C10 -24 19 -16 19 -5C19 6 12 14 5 21Z';
const STRIPE = 'M0 -24C-8 -22 -10 4 -3 21H3C10 4 8 -22 0 -24Z';

/** a hot-air balloon, envelope centre at (x, y): striped envelope, ropes and a wicker basket */
function Balloon({ id, k, x, y, s = 1, light, dark }: { id: IdFn; k: string; x: number; y: number; s?: number; light: string; dark: string }) {
  const g = id(`env-${k}`);
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <defs>
        <radialGradient id={g} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.16" stopColor={light} />
          <stop offset="0.7" stopColor={dark} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d="M-4 25L-6 32M4 25L6 32" stroke="#4e342e" strokeWidth="1.2" />
      <path d={ENV} fill={url(g)} />
      <path d={STRIPE} fill="#fff" opacity="0.78" />
      <path d="M0 -24C-15 -20 -17 4 -5 21M0 -24C15 -20 17 4 5 21" fill="none" stroke={dark} strokeOpacity="0.7" strokeWidth="1" />
      <path d="M-18.6 0Q0 6 18.6 0" fill="none" stroke="#ffd54f" strokeWidth="2.4" />
      <path d={ENV} fill="none" stroke="#1d1030" strokeOpacity="0.55" strokeWidth="1.1" />
      <ellipse cx="-9" cy="-12" rx="3.2" ry="6.5" transform="rotate(24 -9 -12)" fill="#fff" opacity="0.55" />
      <path d="M-5 21L-4 25H4L5 21Z" fill="#5d4037" />
      <rect x="-6.5" y="31" width="13" height="9" rx="1.8" fill={url(id('wicker'))} stroke="#4e2c10" strokeWidth="0.8" />
      <path d="M-6 34.5H6M-6 37.5H6M-2.5 31V40M2.5 31V40" stroke="#4e2c10" strokeOpacity="0.45" strokeWidth="0.7" />
      <rect x="-7.5" y="30" width="15" height="2.4" rx="1.2" fill="#8d5a2b" />
    </g>
  );
}

/** a wind line with an arrowhead; dir 1 blows right, -1 left */
function wind(x0: number, x1: number, y: number, dir: 1 | -1) {
  const tip = dir > 0 ? x1 : x0;
  const tail = dir > 0 ? x0 : x1;
  const b = tip - dir * 7;
  return `M${tail} ${y}H${tip}M${b} ${y - 5}L${tip} ${y}L${b} ${y + 5}`;
}

/** a dotted hint from a balloon to the spot one layer up or down, ending in a ring with a chevron */
function Hint({ from, to, up }: { from: [number, number]; to: [number, number]; up: boolean }) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const r = 8.5;
  const ey = up ? y1 + r : y1 - r;
  const cx = x0 + (x1 - x0) * 0.1;
  const cy = (y0 + ey) / 2;
  const c = up ? `M${f(x1 - 4)} ${f(y1 + 2)}L${f(x1)} ${f(y1 - 2.5)}L${f(x1 + 4)} ${f(y1 + 2)}` : `M${f(x1 - 4)} ${f(y1 - 2)}L${f(x1)} ${f(y1 + 2.5)}L${f(x1 + 4)} ${f(y1 - 2)}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(ey)}`} stroke="#fff" strokeWidth="2.6" strokeDasharray="0.1 5" />
      <circle cx={f(x1)} cy={f(y1)} r={r} fill="#fff" fillOpacity="0.18" stroke="#fff" strokeWidth="1.8" strokeDasharray="3 2.4" />
      <path d={c} stroke="#fff" strokeWidth="2.2" />
    </g>
  );
}

/** a little village: two or three huts with a tree, ringed in its owner's colour */
function Village({ id, x, y, ring, dashed, three }: { id: IdFn; x: number; y: number; ring: string; dashed?: boolean; three?: boolean }) {
  const hut = (hx: number, hy: number, roof: string, s = 1) => (
    <g transform={`translate(${hx} ${hy}) scale(${s})`}>
      <rect x="-5" y="-7" width="10" height="7" fill={url(id('wall'))} stroke="#7a5a3a" strokeWidth="0.6" />
      <path d="M-6.8 -6.6L0 -12.5L6.8 -6.6Z" fill={roof} stroke="#5a2410" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M-6 -7.2L0 -12" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.9" />
      <rect x="-1.4" y="-4" width="2.8" height="4" fill="#5d3a1a" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(1.12)`}>
      <ellipse rx="25" ry="8.5" fill={ring} opacity={dashed ? 0.15 : 0.4} filter={url(id('soft'))} />
      <ellipse rx="23" ry="7.5" fill={ring} fillOpacity={dashed ? 0.08 : 0.22} stroke={ring} strokeWidth="2.6" strokeDasharray={dashed ? '4 3' : undefined} />
      <ellipse rx="23" ry="7.5" fill="none" stroke="#fff" strokeOpacity={dashed ? 0 : 0.6} strokeWidth="0.8" />
      <g transform="translate(13 -1)">
        <path d="M0 0V-6" stroke="#5d3a1a" strokeWidth="1.4" />
        <circle cy="-8" r="4.4" fill="#2e8b3e" stroke="#155224" strokeWidth="0.6" />
        <circle cx="-1.3" cy="-9.4" r="1.6" fill="#8be08a" />
      </g>
      {three && hut(-1, -5, '#f08a3c', 0.85)}
      {hut(-9, 0, '#e0592a')}
      {hut(2, 2, '#c2410c', 1.1)}
    </g>
  );
}

/** an arrowhead with its tip at (x, y) pointing along (dx, dy) */
function head(x: number, y: number, dx: number, dy: number, k = 6) {
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  return `M${f(x - ux * k - uy * k * 0.75)} ${f(y - uy * k + ux * k * 0.75)}L${f(x)} ${f(y)}L${f(x - ux * k + uy * k * 0.75)} ${f(y - uy * k - ux * k * 0.75)}`;
}

/** a slow eddy: a loop of wind round (cx, cy) with its arrowhead */
function eddy(cx: number, cy: number, rx: number, ry: number) {
  const a0 = (130 * Math.PI) / 180;
  const a1 = (60 * Math.PI) / 180;
  const sx = cx + rx * Math.cos(a0);
  const sy = cy + ry * Math.sin(a0);
  const ex = cx + rx * Math.cos(a1);
  const ey = cy + ry * Math.sin(a1);
  return `M${f(sx)} ${f(sy)}A${rx} ${ry} 0 1 1 ${f(ex)} ${f(ey)}${head(ex, ey, -Math.sin(a1) * rx, Math.cos(a1) * ry)}`;
}

const BALLOONS = {
  r: { x: 94, y: 37, light: '#ff9a8f', dark: '#d32f2f', ring: '#ff5252' },
  b: { x: 216, y: 83, light: '#a5ecff', dark: '#0277bd', ring: '#40c4ff' },
  g: { x: 138, y: 121, light: '#b9f6ca', dark: '#1e9e55', ring: '#69f0ae' },
};

export function HawaScene({ id, colors }: SceneProps) {
  const { r, b, g } = BALLOONS;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('wicker')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0a960" />
          <stop offset="1" stopColor="#8d5a2b" />
        </linearGradient>
        <linearGradient id={id('wall')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e6d2b0" />
        </linearGradient>
        <linearGradient id={id('hillA')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a5dc6a" />
          <stop offset="1" stopColor="#5fa83c" />
        </linearGradient>
        <linearGradient id={id('hillB')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc456" />
          <stop offset="1" stopColor="#2f7a2c" />
        </linearGradient>
      </defs>
      {/* the three wind layers */}
      {BANDS.map(([a, z], i) => (
        <rect key={a} x="8" y={a + 2} width="304" height={z - a - 4} rx="14" fill="#fff" opacity={i === 1 ? 0.05 : 0.11} />
      ))}
      <path d="M14 62H306M14 108H306" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 6" strokeLinecap="round" />
      <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        {/* the high jet blowing east */}
        <path d={wind(20, 150, 24, 1) + wind(126, 300, 40, 1) + wind(28, 196, 54, 1)} strokeWidth="3" strokeOpacity="0.85" />
        {/* the middle drift blowing west */}
        <path d={wind(150, 300, 72, -1) + wind(22, 168, 98, -1)} strokeWidth="2.4" strokeOpacity="0.75" />
        {/* the low eddies circling */}
        <path d={eddy(244, 128, 20, 10) + eddy(58, 130, 15, 8)} strokeWidth="2.4" strokeOpacity="0.8" />
      </g>
      {/* the ground and its villages */}
      <g filter={url(id('shadow'))}>
        <path d="M0 158Q50 140 120 150T250 148T320 146V200H0Z" fill={url(id('hillA'))} />
      </g>
      <path d="M0 176Q70 160 160 170T320 164V200H0Z" fill={url(id('hillB'))} />
      <path d="M0 158Q50 140 120 150T250 148T320 146" fill="none" stroke="#e8ffd0" strokeOpacity="0.7" strokeWidth="1.2" />
      <Village id={id} x={56} y={172} ring={r.ring} three />
      <Village id={id} x={142} y={180} ring={g.ring} />
      <Village id={id} x={226} y={174} ring={b.ring} three />
      <Village id={id} x={288} y={164} ring="#ffffff" dashed />
      {/* where each choice would carry a balloon */}
      <Hint from={[b.x + 5, b.y - 25]} to={[256, 34]} up />
      <Hint from={[b.x - 4, b.y + 41]} to={[190, 136]} up={false} />
      <Hint from={[r.x - 6, r.y + 41]} to={[54, 88]} up={false} />
      <g filter={url(id('shadow'))}>
        <Balloon id={id} k="r" x={r.x} y={r.y} light={r.light} dark={r.dark} />
        <Balloon id={id} k="b" x={b.x} y={b.y} light={b.light} dark={b.dark} />
        <Balloon id={id} k="g" x={g.x} y={g.y} light={g.light} dark={g.dark} />
      </g>
      <Spark x={292} y={20} r={6} />
      <Spark x={30} y={44} r={5} fill="#fff6c2" />
      <Spark x={170} y={20} r={4} />
    </g>
  );
}
