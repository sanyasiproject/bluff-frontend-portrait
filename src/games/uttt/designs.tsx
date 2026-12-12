// Ultimate Tic-Tac-Toe mark designs (GAME_LOOKS uttt `marks`): each player's X or O in their own design, seen by everyone.
// The X / O colour never changes: every design is drawn in currentColor (the seat colour) with only faint white or
// black touches. Clean is each app's own drawing; the others are drawn here in a 100 × 100 box and cached.
import { useRef, type ReactNode } from 'react';
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer, UtttMark } from '../../types';

type Pt = readonly [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;
const quad = (a: Pt, c: Pt, b: Pt) => (t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];
const pts = (f: (t: number) => Pt, n: number, t0 = 0, t1 = 1): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(t0 + ((t1 - t0) * i) / n));
const poly = (p: Pt[]) => `M${p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}`;

/** the unit normal at point i of a polyline */
function normal(p: Pt[], i: number): Pt {
  const a = p[Math.max(0, i - 1)];
  const b = p[Math.min(p.length - 1, i + 1)];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
}

/** a filled stroke whose width follows wd(t) along the points: a brush stroke */
function ribbon(p: Pt[], wd: (t: number) => number): string {
  const n = p.length - 1;
  const left: Pt[] = [];
  const right: Pt[] = [];
  p.forEach((q, i) => {
    const [nx, ny] = normal(p, i);
    const h = wd(i / n) / 2;
    left.push([q[0] + nx * h, q[1] + ny * h]);
    right.push([q[0] - nx * h, q[1] - ny * h]);
  });
  return `${poly([...left, ...right.reverse()])}Z`;
}

/** a line beside the stroke at `side` × its local width: dry-brush bristle gaps */
function beside(p: Pt[], wd: (t: number) => number, side: number, from: number, to: number): string {
  const n = p.length - 1;
  const out: Pt[] = [];
  p.forEach((q, i) => {
    const t = i / n;
    if (t < from || t > to) return;
    const [nx, ny] = normal(p, i);
    const h = wd(t) * side;
    out.push([q[0] + nx * h, q[1] + ny * h]);
  });
  return poly(out);
}

/** ink brush: a pressed start tapering to a flick; O is an open ensō circle */
function brush(mark: UtttMark, w: number): ReactNode {
  const taper = (k: number) => (t: number) => w * k * (1.2 * Math.pow(1 - t, 0.55) + 0.14);
  const strokes: [Pt[], (t: number) => number][] =
    mark === 'X'
      ? [
          [pts(quad([24, 21], [45, 54], [80, 81]), 20), taper(1)],
          [pts(quad([78, 21], [55, 47], [21, 80]), 20), taper(0.9)],
        ]
      : [
          [
            pts((t) => {
              const a = rad(-115 + 322 * t);
              const r = 31 + 1.6 * Math.sin(2 * a + 1);
              return [50 + r * Math.cos(a), 51 + r * Math.sin(a)];
            }, 36),
            taper(1),
          ],
        ];
  const gap = { fill: 'none', stroke: '#000', strokeOpacity: 0.3, strokeWidth: Math.max(0.5, w * 0.07), strokeLinecap: 'round' as const };
  return (
    <>
      {strokes.map(([p, wd], i) => (
        <g key={i}>
          <path d={ribbon(p, wd)} fill="currentColor" />
          <circle cx={r1(p[0][0])} cy={r1(p[0][1])} r={r1(wd(0) / 2)} fill="currentColor" />
          <path d={beside(p, wd, 0.22, 0.3, 0.78)} {...gap} />
          <path d={beside(p, wd, -0.16, 0.45, 0.85)} {...gap} />
        </g>
      ))}
    </>
  );
}

/** wax crayon: two rough passes that overshoot, paper grain showing through; O goes round a little more than once */
function crayon(mark: UtttMark, w: number): ReactNode {
  const grain = { fill: 'none', stroke: '#fff', strokeOpacity: 0.34, strokeWidth: w * 0.3, strokeLinecap: 'round' as const, strokeDasharray: '0.6 3.4 1.6 5.2' };
  if (mark === 'X') {
    const main = ['M25 23Q51 47 78 79', 'M77 23Q49 49 23 78'];
    const rough = ['M20 20Q47 56 83 84', 'M82 19Q56 54 18 82'];
    return (
      <>
        {main.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="currentColor" strokeWidth={w * 0.74} strokeLinecap="round" />
            <path d={rough[i]} fill="none" stroke="currentColor" strokeOpacity={0.7} strokeWidth={w * 0.5} />
            <path d={d} {...grain} />
          </g>
        ))}
      </>
    );
  }
  const loop = poly(
    pts((t) => {
      const a = rad(-80 + 405 * t);
      const r = 30.5 + 1.8 * Math.sin(3 * a + 0.6) - 3.4 * t;
      return [50 + r * Math.cos(a), 51 + r * Math.sin(a)];
    }, 44),
  );
  return (
    <>
      <path d={loop} fill="none" stroke="currentColor" strokeWidth={w * 0.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={loop} {...grain} />
    </>
  );
}

/** neon tube: a soft halo, the tube, a white-hot core that stops short of the ends; O leaves a gap for its wires */
function neon(mark: UtttMark, w: number): ReactNode {
  const a = rad(104);
  const z = rad(76);
  const ds = mark === 'X' ? ['M22 22L78 78', 'M78 22L22 78'] : [`M${r1(50 + 31 * Math.cos(a))} ${r1(51 + 31 * Math.sin(a))}A31 31 0 1 1 ${r1(50 + 31 * Math.cos(z))} ${r1(51 + 31 * Math.sin(z))}`];
  return (
    <>
      {ds.map((d, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={d} stroke="currentColor" strokeOpacity={0.22} strokeWidth={w * 2} />
          <path d={d} stroke="currentColor" strokeWidth={w * 0.9} />
          <path d={d} stroke="#fff" strokeOpacity={0.85} strokeWidth={w * 0.26} pathLength={100} strokeDasharray="86 14" strokeDashoffset={-7} />
        </g>
      ))}
    </>
  );
}

const DRAW: Record<string, (mark: UtttMark, w: number) => ReactNode> = { brush, crayon, neon };
const cache = new Map<string, ReactNode>();

/** a designed mark in a 100 × 100 box (stroke weight `w` in that box), drawn in currentColor; null for Clean (the app's own) */
export function markArt(mark: UtttMark, look: string | undefined, w: number): ReactNode | null {
  const draw = look ? DRAW[look] : undefined;
  if (!draw) return null;
  const key = `${look}${mark}${w}`;
  if (!cache.has(key)) cache.set(key, draw(mark, w));
  return cache.get(key);
}

/** each side's design; a player who left keeps the design they had */
export function useMarkLooks(players: readonly PublicPlayer[], x: string, o: string): Record<UtttMark, string> {
  const seen = useRef<Record<string, string>>({});
  const of = (id: string) => {
    if (players.some((p) => p.id === id)) seen.current[id] = gameLookOf(players, 'uttt', id).marks;
    return seen.current[id] ?? 'clean';
  };
  return { X: of(x), O: of(o) };
}

/** dev previews: X's and O's designs from `&looks=x,o`, else a pair per preview mode so every design shows */
export function previewMarkLooks(query: string, mode: string): [string, string] {
  const asked = new URLSearchParams(query).get('looks')?.split(',');
  const pairs: Record<string, [string, string]> = { mid: ['crayon', 'brush'], free: ['neon', 'crayon'], over: ['brush', 'clean'] };
  const pair = pairs[mode] ?? ['brush', 'neon'];
  return [asked?.[0] || pair[0], asked?.[1] || pair[1]];
}
