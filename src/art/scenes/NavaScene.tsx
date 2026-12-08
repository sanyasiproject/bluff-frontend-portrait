// Navakankari: a wooden board of three nested squares, light and dark gotis, a glowing line of three and a dark goti being taken
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const CX = 156;
const CY = 110;
const SQ = 0.62;
const TH = (-4 * Math.PI) / 180;
/** a board point (board units, centre 0,0) on the tilted board */
const at = (x: number, y: number): [number, number] => [CX + x * Math.cos(TH) - y * Math.sin(TH), CY + (x * Math.sin(TH) + y * Math.cos(TH)) * SQ];
const RINGS = [78, 52, 26];
const POINTS: [number, number][] = RINGS.flatMap((h) => [[-h, -h], [0, -h], [h, -h], [h, 0], [h, h], [0, h], [-h, h], [-h, 0]] as [number, number][]);
const MILL: [number, number][] = [[-78, -78], [0, -78], [78, -78]];
const LIGHT: [number, number][] = [...MILL, [-52, 0], [52, 52]];
const DARK: [number, number][] = [[-52, -52], [78, 0], [0, 78], [-78, 78], [-26, 26]];
const TAKEN: [number, number] = [26, 26];
const TONE = { l: ['#fffdf5', '#f0dfbd', '#bf9e6b', '#c9a572', '#b8935c'], d: ['#7a6858', '#2a211b', '#0b0806', '#120d0a', '#6b5848'] };

/** a wooden coin goti standing on a point; lift raises it off the board */
function Goti({ id, x, y, k, lift = 0, rot = 0, rx = 12 }: { id: IdFn; x: number; y: number; k: 'l' | 'd'; lift?: number; rot?: number; rx?: number }) {
  const ry = rx * 0.58;
  const th = rx * 0.42;
  const t = TONE[k];
  return (
    <g transform={`translate(${x} ${y - lift}) rotate(${rot})`}>
      {!lift && <ellipse cx="1.5" cy="2" rx={rx * 1.05} ry={ry * 1.05} fill="#1a0a04" opacity="0.4" />}
      <path d={`M${-rx} ${-th}V0A${rx} ${ry} 0 0 0 ${rx} 0V${-th}Z`} fill={t[3]} />
      <ellipse cy={-th} rx={rx} ry={ry} fill={url(id(`nv-${k}`))} />
      <ellipse cy={-th} rx={rx * 0.66} ry={ry * 0.66} fill="none" stroke={t[4]} strokeWidth={rx * 0.09} opacity="0.9" />
      <ellipse cy={-th} rx={rx * 0.34} ry={ry * 0.34} fill="none" stroke={t[4]} strokeWidth={rx * 0.07} opacity="0.7" />
      <ellipse cx={-rx * 0.35} cy={-th - ry * 0.42} rx={rx * 0.36} ry={ry * 0.22} fill="#fff" opacity={k === 'l' ? 0.85 : 0.35} />
    </g>
  );
}

export function NavaScene({ id, colors }: SceneProps) {
  const lines: ReactElement[] = [];
  RINGS.forEach((h) => lines.push(<rect key={h} x={-h} y={-h} width={h * 2} height={h * 2} />));
  lines.push(<path key="j" d="M0 -78V-26M0 26V78M-78 0H-26M26 0H78" />);
  const all = [...LIGHT.map((p) => ({ p, k: 'l' as const })), ...DARK.map((p) => ({ p, k: 'd' as const }))].sort((a, b) => at(...a.p)[1] - at(...b.p)[1]);
  const m0 = at(-78, -78);
  const m2 = at(78, -78);
  const tk = at(...TAKEN);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {(['l', 'd'] as const).map((k) => (
          <radialGradient key={k} id={id(`nv-${k}`)} cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor={TONE[k][0]} />
            <stop offset="0.5" stopColor={TONE[k][1]} />
            <stop offset="1" stopColor={TONE[k][2]} />
          </radialGradient>
        ))}
        <linearGradient id={id('board')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c98d52" />
          <stop offset="0.55" stopColor="#a5652f" />
          <stop offset="1" stopColor="#7a4520" />
        </linearGradient>
        <pattern id={id('grain')} width="50" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(6)">
          <path d="M0 5Q12.5 2 25 5T50 5" fill="none" stroke="#8a5223" strokeOpacity="0.18" strokeWidth="1.3" />
        </pattern>
        <linearGradient id={id('strike')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff8d0" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#fffbe6" />
          <stop offset="1" stopColor="#fff8d0" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {/* the board: thick edge, wooden face, inlaid lines and points */}
      <g transform={`translate(${CX} ${CY}) scale(1 ${SQ}) rotate(-4)`}>
        <g filter={url(id('shadow'))}>
          <rect x="-100" y="-100" width="200" height="200" rx="14" fill="#5c3312" transform="translate(0 18)" />
        </g>
        <rect x="-100" y="-100" width="200" height="200" rx="14" fill={url(id('board'))} />
        <rect x="-100" y="-100" width="200" height="200" rx="14" fill={url(id('grain'))} />
        <rect x="-100" y="-100" width="200" height="200" rx="14" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
        <rect x="-90" y="-90" width="180" height="180" rx="8" fill="none" stroke="#8a5223" strokeOpacity="0.4" strokeWidth="1.5" />
        <g fill="none" stroke="#3e210b" strokeOpacity="0.6" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" transform="translate(1 2.5)">
          {lines}
        </g>
        <g fill="none" stroke="#fbe9c6" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          {lines}
        </g>
        {POINTS.map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill="#fbe9c6" stroke="#3e210b" strokeOpacity="0.5" strokeWidth="1.5" />
        ))}
        {/* the line of three glows under its gotis */}
        <path d="M-78 -78H78" stroke="#ffd54f" strokeWidth="30" strokeLinecap="round" filter={url(id('soft'))} />
        <path d="M-78 -78H78" stroke="#ffe680" strokeWidth="7" strokeLinecap="round" />
        <circle cx={TAKEN[0]} cy={TAKEN[1]} r="11" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2" strokeDasharray="3 3" />
      </g>
      {all.map(({ p, k }) => {
        const [x, y] = at(...p);
        return <Goti key={`${p[0]}${p[1]}`} id={id} x={x} y={y} k={k} />;
      })}
      {/* the strike through the three */}
      {MILL.map((p) => {
        const [x, y] = at(...p);
        return <ellipse key={p[0]} cx={x} cy={y - 5} rx="15.5" ry="9.5" fill="none" stroke="#ffe066" strokeWidth="2.4" />;
      })}
      <path d={`M${m0[0] - 18} ${m0[1] - 5}L${m2[0] + 18} ${m2[1] - 5}`} stroke="#ffd54f" strokeOpacity="0.8" strokeWidth="9" strokeLinecap="round" filter={url(id('soft'))} />
      <path d={`M${m0[0] - 18} ${m0[1] - 5}L${m2[0] + 18} ${m2[1] - 5}`} stroke={url(id('strike'))} strokeWidth="4" strokeLinecap="round" />
      {/* a dark goti lifted off and carried away */}
      <path d={`M${tk[0] + 18} ${tk[1] - 30}q16 -6 26 -20M${tk[0] + 20} ${tk[1] - 22}q16 -2 28 -12`} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx={tk[0] + 2} cy={tk[1] + 1} rx="11" ry="5.5" fill="#1a0a04" opacity="0.25" />
      <g filter={url(id('shadow'))}>
        <Goti id={id} x={tk[0] + 4} y={tk[1]} k="d" lift={26} rot={-16} />
      </g>
      {/* gotis already taken, piled beside the board */}
      <g filter={url(id('shadow'))}>
        <Goti id={id} x={274} y={172} k="d" rx={13} />
        <Goti id={id} x={274} y={172} k="d" rx={13} lift={6} />
        <Goti id={id} x={292} y={186} k="d" rx={13} />
      </g>
      <Spark x={282} y={36} r={8} />
      <Spark x={36} y={140} r={7} fill="#fff6c2" />
      <Spark x={248} y={188} r={5} />
    </g>
  );
}
