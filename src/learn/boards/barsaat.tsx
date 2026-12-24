// Barsaat's sample board: one small island (and one small Baandh board), drawn by the game's own board and counted by its own rain rule
import { BarsaatBoard } from '../../games/barsaat/Board';
import { boardNow } from '../../games/barsaat/logic';
import { barsaatDrain, type BarsaatView } from '../../types';
import type { LearnPop } from '../types';

/** a river comes down the middle (C3, D3, D4, D5) and can leave on the left (C5) or on the right (E5) */
const ISLAND = [
  [6, 9, 9, 8, 5],
  [9, 8, 7, 8, 4],
  [3, 9, 6, 7, 2],
  [1, 4, 5, 3, 1],
  [2, 7, 8, 6, 2],
];
/** Baandh: your fields B2, C2, B3 leak at A3; Asha's are D3, C4, D4 */
const FARM = [
  [3, 3, 3, 2, 1],
  [3, 1, 1, 3, 2],
  [2, 1, 3, 1, 2],
  [3, 3, 1, 1, 3],
  [2, 3, 3, 2, 2],
];
const FIELDS: Record<string, number> = { B2: 0, C2: 0, B3: 0, D3: 1, C4: 1, D4: 1 };

export interface BarsaatScene {
  /** heights that differ from the sample board now */
  h?: Record<string, number>;
  /** what was just done to a square: "−1" */
  marks?: Record<string, string>;
  /** times a square has changed (3 = rock) */
  changes?: Record<string, number>;
  /** whose sea is where: left and right, each two (as with 2 players), or three players */
  seas?: 'two' | 'four' | 'three';
  farm?: boolean;
  /** Baandh before the fields are picked */
  bare?: boolean;
}

const sizeOf = (s: BarsaatScene) => (s.farm ? 5 : 7);
const nameOf = (size: number, i: number) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;
const at = (size: number, name: string) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;

/** the selector of a square, "C5"; the farm is 5 wide */
export const sq = (name: string, size = 7): string => `.bs-grid > :nth-child(${at(size, name) + 1})`;

function seaOf(seas: BarsaatScene['seas'], r: number, c: number): number {
  if (seas === 'four') return (r <= 3) === (c <= 3) ? 0 : 1;
  if (seas === 'three') return r >= 5 ? 2 : c <= 3 ? 0 : 1;
  return c <= 3 ? 0 : 1;
}

export function viewOf(s: BarsaatScene): BarsaatView {
  const size = sizeOf(s);
  const height: number[] = [];
  const coast: number[] = [];
  const cells = Array.from({ length: size * size }, (_, i) => nameOf(size, i));
  cells.forEach((name, i) => {
    const r = Math.floor(i / size);
    const c = i % size;
    const land = s.farm || (r > 0 && c > 0 && r < size - 1 && c < size - 1);
    height.push(land ? (s.h?.[name] ?? (s.farm ? FARM[r][c] : ISLAND[r - 1][c - 1])) : -1);
    coast.push(land ? -1 : seaOf(s.seas, r, c));
  });
  return {
    seats: s.seas === 'three' ? ['a', 'b', 'c'] : ['a', 'b'],
    scores: {},
    out: [],
    moves: 0,
    over: false,
    winnerIds: [],
    places: {},
    mode: s.farm ? 'baandh' : 'nadi',
    size,
    height,
    coast,
    changes: cells.map((n) => s.changes?.[n] ?? 0),
    level: [],
    draining: [],
    fields: cells.map((n) => (s.farm && !s.bare ? (FIELDS[n] ?? -1) : -1)),
    phase: 'build',
    turnId: null,
    round: 1,
    rounds: 10,
    damLeft: [],
    blocks: {},
    lock: { locked: [], endsAt: null, now: 0 },
    myLock: null,
    last: null,
  };
}

/** what each player gets from this rain (Nadi Chor), or the water on their fields (Baandh) */
export const rain = (s: BarsaatScene): number[] => boardNow(viewOf(s)).score;

/** "+1" on every square that gives a point, flying to its player; `only`: just these squares */
export function rainPops(s: BarsaatScene, only?: string[]): LearnPop[] {
  const v = viewOf(s);
  const { share } = barsaatDrain(v.height, v.coast, v.size, v.seats.length);
  return share.flatMap((w, i) =>
    v.height[i] < 0 || (only && !only.includes(nameOf(v.size, i))) ? [] : w.flatMap((x, seat) => (x > 1e-6 ? [{ at: sq(nameOf(v.size, i)), text: x > 0.99 ? '+1' : '+½', seat }] : [])),
  );
}

const NAMES = ['You', 'Asha', 'Ravi'];

export function BarsaatScenes({ scene }: { scene: BarsaatScene }) {
  const bv = viewOf(scene);
  const shown = boardNow(bv);
  const marks = new Map(Object.entries(scene.marks ?? {}).map(([n, text]) => [at(bv.size, n), { text }]));
  return <BarsaatBoard bv={bv} shown={shown} real={bv.height.map((h, i) => (marks.has(i) ? -9 : h))} names={(s) => NAMES[s] ?? '?'} badges={marks} label={scene.farm ? 'A small farm' : 'A small island'} />;
}
