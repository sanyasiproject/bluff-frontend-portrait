// Coins in a Row: a velvet rail bent into an arch with numbered coins, both ends ringed, the right end coin flying off, a won stack
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const TONES: Record<string, [string, string, string, string]> = {
  cu: ['#ffe1c7', '#e39a63', '#a65a2c', '#4a1f06'],
  ag: ['#ffffff', '#dfe4ec', '#9ba5b4', '#262c36'],
  au: ['#fff8cf', '#ffd54f', '#c98b00', '#4f3100'],
};
const VALS: [number, string][] = [[3, 'ag'], [7, 'au'], [2, 'cu'], [9, 'au'], [4, 'ag'], [1, 'cu'], [8, 'au'], [5, 'ag'], [2, 'cu'], [6, 'ag']];
const X0 = 46;
const X1 = 262;
const Y0 = 52;
const YB = 176;
const R = 46;
const ARCH = `M${X0} ${YB}V${Y0 + R}A${R} ${R} 0 0 1 ${X0 + R} ${Y0}H${X1 - R}A${R} ${R} 0 0 1 ${X1} ${Y0 + R}V${YB}`;

/** a point along the arch, from its left foot */
function along(t: number): [number, number] {
  const leg = YB - Y0 - R;
  const arc = (Math.PI * R) / 2;
  const top = X1 - X0 - 2 * R;
  let u = t;
  if (u <= leg) return [X0, YB - u];
  u -= leg;
  if (u <= arc) return [X0 + R - R * Math.cos(u / R), Y0 + R - R * Math.sin(u / R)];
  u -= arc;
  if (u <= top) return [X0 + R + u, Y0];
  u -= top;
  if (u <= arc) return [X1 - R + R * Math.sin(u / R), Y0 + R - R * Math.cos(u / R)];
  return [X1, Y0 + R + (u - arc)];
}

function Coin({ id, x, y, v, k, r = 13 }: { id: IdFn; x: number; y: number; v: number; k: string; r?: number }) {
  const t = TONES[k];
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy={r * 0.16} r={r} fill={t[3]} opacity="0.7" />
      <circle r={r} fill={url(id(`c-${k}`))} />
      <circle r={r * 0.8} fill="none" stroke={t[2]} strokeOpacity="0.6" strokeWidth="1" strokeDasharray="1.2 1.6" />
      <text y={r * 0.36} textAnchor="middle" fontFamily={ART_FONT} fontWeight="900" fontSize={r * 1.05} fill={t[3]}>
        {v}
      </text>
      <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.38} ry={r * 0.2} fill="#fff" opacity="0.55" transform={`rotate(-30 ${-r * 0.35} ${-r * 0.45})`} />
    </g>
  );
}

export function CoinRowScene({ id, colors }: SceneProps) {
  const leg = YB - Y0 - R;
  const L = 2 * leg + Math.PI * R + (X1 - X0 - 2 * R);
  const s = 33;
  const pts = VALS.map((_, i) => along(L / 2 + (i - (VALS.length - 1) / 2) * s));
  const [lx, ly] = pts[0];
  const [rx, ry] = pts[pts.length - 1];
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(TONES).map(([k, t]) => (
          <radialGradient key={k} id={id(`c-${k}`)} cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor={t[0]} />
            <stop offset="0.5" stopColor={t[1]} />
            <stop offset="1" stopColor={t[2]} />
          </radialGradient>
        ))}
      </defs>
      {/* the rail: dark groove, teal felt, gold stitching */}
      <g filter={url(id('shadow'))}>
        <path d={ARCH} fill="none" stroke="#1d120a" strokeWidth="34" strokeLinecap="round" />
      </g>
      <path d={ARCH} fill="none" stroke="#0f4c4f" strokeWidth="28" strokeLinecap="round" />
      <path d={ARCH} fill="none" stroke="#ffd54f" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="2 6" />
      {/* the two ends ringed: take from either */}
      <circle cx={lx} cy={ly} r="17.5" fill="none" stroke="#69f0ae" strokeWidth="2.6" />
      <circle cx={rx} cy={ry} r="17.5" fill="none" stroke="#69f0ae" strokeWidth="2.6" strokeDasharray="4 3" />
      {VALS.map(([v, k], i) => (i === VALS.length - 1 ? null : <Coin key={i} id={id} x={pts[i][0]} y={pts[i][1]} v={v} k={k} />))}
      {/* the right end coin on its way to a winnings stack */}
      <path d={`M${rx - 6} ${ry - 12}Q${rx + 6} ${ry - 60} ${rx + 26} ${ry - 82}`} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" />
      <g filter={url(id('shadow'))}>
        <Coin id={id} x={rx + 26} y={ry - 92} v={VALS[VALS.length - 1][0]} k={VALS[VALS.length - 1][1]} r={15} />
      </g>
      {/* the won stack inside the arch */}
      <g filter={url(id('shadow'))} transform="translate(154 150)">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i % 2 ? 1.5 : -1.5} ${-i * 6})`}>
            <ellipse cy="4" rx="22" ry="7.5" fill="#8a5a00" />
            <ellipse rx="22" ry="7.5" fill={url(id('c-au'))} />
            <ellipse rx="15" ry="4.8" fill="none" stroke="#8a5a00" strokeOpacity="0.45" strokeWidth="1" />
          </g>
        ))}
      </g>
      <Spark x={rx + 48} y={ry - 104} r={6} />
      <Spark x={rx + 6} y={ry - 110} r={3.5} />
      <Spark x={130} y={118} r={4} fill="#fff3b0" />
      <Spark x={184} y={124} r={3} />
    </g>
  );
}
