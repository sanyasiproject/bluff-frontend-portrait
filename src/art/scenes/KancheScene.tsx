// Kanche Jhatka: a wooden tray of wells with four stone pillars, glass marbles rolled right by a tilt, a locked red group glowing
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const S = 20;
const CX = 150;
const CY = 106;
const TH = (-8 * Math.PI) / 180;
const SQ = 0.7;
/** a cell centre (col, row 0..6) on the tilted tray */
const at = (c: number, r: number): [number, number] => {
  const x = (c - 3) * S;
  const y = (r - 3) * S;
  return [CX + x * Math.cos(TH) - y * Math.sin(TH), CY + (x * Math.sin(TH) + y * Math.cos(TH)) * SQ];
};
const GLASS: Record<string, [string, string, string]> = {
  r: ['#ffd0d0', '#ff5252', '#a8122a'],
  b: ['#d6f5ff', '#40c4ff', '#0868a8'],
  g: ['#dcffee', '#40d98a', '#0a7a48'],
  y: ['#fff6cc', '#ffd740', '#b88600'],
};
// marbles as [row, col, colour] after a tilt to the right; the red four are locked
const MARBLES: [number, number, string][] = [
  [0, 6, 'b'], [0, 5, 'b'], [0, 4, 'g'], [1, 6, 'y'], [1, 5, 'y'], [2, 6, 'r'], [2, 3, 'b'], [3, 6, 'r'], [3, 5, 'r'],
  [4, 6, 'r'], [4, 3, 'g'], [4, 1, 'y'], [5, 6, 'g'], [5, 5, 'y'], [6, 6, 'g'], [6, 5, 'g'], [6, 4, 'y'],
];
const LOCKED = new Set(['2-6', '3-6', '4-6', '3-5']);
const ROLLED = new Set(['2-3', '4-3', '4-1', '0-4', '6-4']);
const PILLARS: [number, number][] = [[2, 2], [2, 4], [4, 2], [4, 4]];

/** a glass marble with a coloured swirl inside */
function Marble({ id, x, y, k, r = 8.6 }: { id: IdFn; x: number; y: number; k: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={r * 0.25} cy={r * 0.85} rx={r * 0.95} ry={r * 0.4} fill="#14062a" opacity="0.4" />
      <circle r={r} fill={url(id(`gl-${k}`))} />
      <path d={`M${-r * 0.7} ${r * 0.1}C${-r * 0.3} ${-r * 0.6} ${r * 0.3} ${r * 0.55} ${r * 0.72} ${-r * 0.15}`} fill="none" stroke={GLASS[k][0]} strokeOpacity="0.75" strokeWidth={r * 0.22} strokeLinecap="round" />
      <ellipse cx={-r * 0.36} cy={-r * 0.42} rx={r * 0.34} ry={r * 0.22} fill="#fff" opacity="0.9" transform={`rotate(-35 ${-r * 0.36} ${-r * 0.42})`} />
      <circle cx={r * 0.42} cy={r * 0.45} r={r * 0.12} fill="#fff" opacity="0.6" />
      <circle r={r} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" />
    </g>
  );
}

/** a short stone pillar standing in a well */
function Pillar({ id, x, y }: { id: IdFn; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="1" rx="10" ry="5" fill="#14062a" opacity="0.4" />
      <path d="M-8.5 0V-15A8.5 5 0 0 1 8.5 -15V0A8.5 5 0 0 1 -8.5 0Z" fill={url(id('stone'))} />
      <ellipse cy="-15" rx="8.5" ry="5" fill="#cfcac2" />
      <ellipse cx="-2" cy="-16" rx="4" ry="2" fill="#fff" opacity="0.45" />
      <circle cx="-3" cy="-7" r="0.9" fill="#4a453f" opacity="0.5" />
      <circle cx="3" cy="-4" r="0.8" fill="#4a453f" opacity="0.5" />
      <circle cx="1" cy="-10" r="0.7" fill="#fff" opacity="0.4" />
    </g>
  );
}

export function KancheScene({ id, colors }: SceneProps) {
  const wells: ReactElement[] = [];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 7; c++)
      wells.push(<circle key={`${r}${c}`} cx={(c - 3) * S} cy={(r - 3) * S} r="8.2" fill={url(id('well'))} />);
  // marbles and pillars far to near so nearer ones overlap
  const items: { y: number; el: ReactElement }[] = [];
  for (const [r, c] of PILLARS) {
    const [x, y] = at(c, r);
    items.push({ y, el: <Pillar key={`p${r}${c}`} id={id} x={x} y={y + 2} /> });
  }
  for (const [r, c, k] of MARBLES) {
    const [x, y] = at(c, r);
    items.push({
      y,
      el: (
        <g key={`m${r}${c}`}>
          {ROLLED.has(`${r}-${c}`) && (
            <path d={`M${x - 13} ${y - 6}h-9M${x - 14} ${y - 1}h-13M${x - 13} ${y + 4}h-8`} stroke="#fff" strokeOpacity="0.85" strokeWidth="1.8" strokeLinecap="round" />
          )}
          <Marble id={id} x={x} y={y - 3} k={k} />
        </g>
      ),
    });
  }
  items.sort((a, b) => a.y - b.y);
  const lockAt = at(6, 2);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        {Object.entries(GLASS).map(([k, g]) => (
          <radialGradient key={k} id={id(`gl-${k}`)} cx="0.38" cy="0.34" r="0.8">
            <stop offset="0" stopColor={g[0]} />
            <stop offset="0.5" stopColor={g[1]} />
            <stop offset="1" stopColor={g[2]} />
          </radialGradient>
        ))}
        <linearGradient id={id('rim')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d99a5a" />
          <stop offset="0.6" stopColor="#a8672f" />
          <stop offset="1" stopColor="#7a4420" />
        </linearGradient>
        <linearGradient id={id('floor')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c98a4e" />
          <stop offset="1" stopColor="#92582a" />
        </linearGradient>
        <radialGradient id={id('well')} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#5c3315" />
          <stop offset="0.8" stopColor="#7a4721" />
          <stop offset="1" stopColor="#b97a3f" />
        </radialGradient>
        <linearGradient id={id('stone')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c4beb5" />
          <stop offset="0.55" stopColor="#8d877f" />
          <stop offset="1" stopColor="#5e5952" />
        </linearGradient>
        <linearGradient id={id('lockg')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="1" stopColor="#f0a800" />
        </linearGradient>
      </defs>
      {/* the tray: its thick side, the raised rim, the floor and the wells */}
      <g transform={`translate(${CX} ${CY}) scale(1 ${SQ}) rotate(-8)`}>
        <g filter={url(id('shadow'))}>
          <rect x="-86" y="-86" width="172" height="172" rx="16" fill="#4a2810" transform="translate(0 16)" />
        </g>
        <rect x="-86" y="-86" width="172" height="172" rx="16" fill={url(id('rim'))} />
        <rect x="-86" y="-86" width="172" height="172" rx="16" fill="none" stroke="#ffd9a8" strokeOpacity="0.5" strokeWidth="1.5" />
        <rect x="-73" y="-73" width="146" height="146" rx="8" fill={url(id('floor'))} />
        <rect x="-73" y="-73" width="146" height="146" rx="8" fill="none" stroke="#3e210b" strokeOpacity="0.5" strokeWidth="2.5" />
        {wells}
      </g>
      {/* the locked red group glows gold */}
      <g filter={url(id('soft'))}>
        {[...LOCKED].map((k) => {
          const [r, c] = k.split('-').map(Number);
          const [x, y] = at(c, r);
          return <circle key={k} cx={x} cy={y - 3} r="14" fill="#ffd54f" opacity="0.9" />;
        })}
      </g>
      {items.map((i) => i.el)}
      {[...LOCKED].map((k) => {
        const [r, c] = k.split('-').map(Number);
        const [x, y] = at(c, r);
        return <circle key={k} cx={x} cy={y - 3} r="10.4" fill="none" stroke="#ffe680" strokeWidth="1.8" />;
      })}
      {/* a padlock on the locked group */}
      <g transform={`translate(${lockAt[0] + 20} ${lockAt[1] - 18}) rotate(10)`} filter={url(id('shadow'))}>
        <path d="M-5 -2V-7a5 5 0 0 1 10 0V-2" fill="none" stroke="#e0e0e0" strokeWidth="2.6" />
        <rect x="-8" y="-3" width="16" height="13" rx="3" fill={url(id('lockg'))} stroke="#a86b00" strokeWidth="1" />
        <circle cy="2.5" r="1.8" fill="#7a4a00" />
      </g>
      {/* the tilt: a big arrow pushing the tray to the right */}
      <g filter={url(id('shadow'))}>
        <path d="M250 98H277V86L300 108L277 130V118H250Z" fill="#fff" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d="M254 102H280V94L294 108L280 122V114H254Z" fill="#ffd54f" opacity="0.9" />
      </g>
      {/* two spare marbles beside the tray */}
      <Marble id={id} x={34} y={160} k="b" r={12} />
      <Marble id={id} x={56} y={174} k="y" r={11} />
      <Spark x={276} y={36} r={8} />
      <Spark x={44} y={118} r={6} fill="#fff6c2" />
      <Spark x={226} y={186} r={5} />
    </g>
  );
}
