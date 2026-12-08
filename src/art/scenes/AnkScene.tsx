// Ank Nishana: a chalk slate with the target 331 beside a bullseye, six wooden number tiles below and the four maths signs around
import type { ReactElement } from 'react';
import { ART_FONT, SceneBg, Spark, url, type SceneProps } from './common';

const TILES = [100, 75, 5, 10, 6, 3];
const TILT = [-3, 2, -1, 3, -2, 1];
const PICKED = new Set([0, 3]);
type Op = '+' | '-' | 'x' | '/';
const OPS: { op: Op; x: number; y: number; fill: string; rot: number }[] = [
  { op: '+', x: 44, y: 58, fill: '#26a69a', rot: -8 },
  { op: '-', x: 33, y: 92, fill: '#ec407a', rot: 6 },
  { op: 'x', x: 280, y: 66, fill: '#ff9800', rot: 8 },
  { op: '/', x: 288, y: 103, fill: '#7e57c2', rot: -6 },
];

/** a white maths sign drawn as shapes, centred on 0,0 */
function Glyph({ op }: { op: Op }) {
  if (op === '-') return <rect x="-7" y="-2" width="14" height="4" rx="2" fill="#fff" />;
  if (op === '/')
    return (
      <g fill="#fff">
        <rect x="-7" y="-2" width="14" height="4" rx="2" />
        <circle cy="-6.5" r="2.3" />
        <circle cy="6.5" r="2.3" />
      </g>
    );
  return (
    <g fill="#fff" transform={op === 'x' ? 'rotate(45)' : undefined}>
      <rect x="-7.5" y="-2" width="15" height="4" rx="2" />
      <rect x="-2" y="-7.5" width="4" height="15" rx="2" />
    </g>
  );
}

export function AnkScene({ id, colors }: SceneProps) {
  const tiles: ReactElement[] = TILES.map((n, i) => {
    const x = 16 + i * 49;
    const lift = PICKED.has(i) ? 8 : 0;
    return (
      <g key={n} transform={`translate(${x + 22} ${140 - lift}) rotate(${TILT[i]})`}>
        {lift > 0 && <rect x="-26" y="-21" width="52" height="42" rx="10" fill="#ffd54f" opacity="0.9" filter={url(id('soft'))} />}
        <rect x="-22" y="-17" width="44" height="36" rx="7" fill="#8a5a2b" transform="translate(0 5)" />
        <rect x="-22" y="-17" width="44" height="36" rx="7" fill={url(id('tile'))} />
        <path d="M-17 -15.5H17" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="-22" y="-17" width="44" height="36" rx="7" fill="none" stroke={lift ? '#ffe066' : '#a86f35'} strokeWidth={lift ? 2.2 : 1} />
        <text y="1.5" textAnchor="middle" dominantBaseline="central" fontSize={n >= 100 ? 17 : 21} fontWeight="900" fill="#3a2410" fontFamily={ART_FONT}>
          {n}
        </text>
      </g>
    );
  });
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('frame')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c98f4c" />
          <stop offset="1" stopColor="#6e4220" />
        </linearGradient>
        <linearGradient id={id('slate')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a4b44" />
          <stop offset="1" stopColor="#1c2622" />
        </linearGradient>
        <linearGradient id={id('tile')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8dfae" />
          <stop offset="1" stopColor="#d49a57" />
        </linearGradient>
        <radialGradient id={id('chip')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the slate in its wooden frame */}
      <g transform="translate(152 64) rotate(-2) scale(0.92)">
        <g filter={url(id('shadow'))}>
          <rect x="-88" y="-48" width="176" height="96" rx="9" fill={url(id('frame'))} />
        </g>
        <path d="M-82 -45.5H82" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="-79" y="-39" width="158" height="78" rx="4" fill={url(id('slate'))} />
        <ellipse cx="30" cy="16" rx="50" ry="12" fill="#fff" opacity="0.05" />
        <ellipse cx="-30" cy="-22" rx="34" ry="8" fill="#fff" opacity="0.06" />
        {/* the bullseye: what you aim for */}
        <g transform="translate(-52 0)">
          <circle r="21" fill="#e53935" stroke="#f4f1e6" strokeWidth="2.5" />
          <circle r="14" fill="#f4f1e6" />
          <circle r="8" fill="#e53935" />
          <circle r="3" fill="#f4f1e6" />
          <path d="M3 -3L22 -22" stroke="#f4f1e6" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M17 -24L24 -24L24 -17" fill="none" stroke="#ffd54f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* the target in big chalk digits */}
        <text x="24" y="3" textAnchor="middle" dominantBaseline="central" fontSize="54" fontWeight="900" fill="#f4f1e6" opacity="0.35" fontFamily={ART_FONT} transform="translate(1.2 1)">
          331
        </text>
        <text x="24" y="3" textAnchor="middle" dominantBaseline="central" fontSize="54" fontWeight="900" fill="#f4f1e6" fontFamily={ART_FONT}>
          331
        </text>
        <rect x="56" y="34" width="14" height="5" rx="2" fill="#f4f1e6" transform="rotate(-8 63 36)" />
      </g>
      {tiles}
      {OPS.map(({ op, x, y, fill, rot }) => (
        <g key={op} transform={`translate(${x} ${y}) rotate(${rot})`} filter={url(id('shadow'))}>
          <circle r="15" fill={fill} />
          <circle r="15" fill={url(id('chip'))} />
          <circle r="15" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.8" />
          <Glyph op={op} />
        </g>
      ))}
      <Spark x={206} y={14} r={6} />
      <Spark x={74} y={186} r={6} fill="#fff6c2" />
      <Spark x={300} y={182} r={5} />
    </g>
  );
}
