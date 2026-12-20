// Barsaat's shared pieces (byte-identical in Upright): seat colours, number words, square names and the previews, worked out with the shared helpers in types.ts
import { BARSAAT_BAANDH_MONSOONS, BARSAAT_DELTA, BARSAAT_MAX_HEIGHT, BARSAAT_ROCK_AFTER, PARTY_COLORS, barsaatDrain, barsaatFieldWater, barsaatLevels, contestTeamSums, type BarsaatAction, type BarsaatView } from '../../types';
import { TEAM_COLORS } from '../mindkit/sides';

/** seat colours by seat index: the party colours, then purple for a fifth seat */
export const BARSAAT_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
const COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const seatColor = (seat: number): string => BARSAAT_COLORS[seat] ?? '#cfcfcf';
export const seatColorName = (seat: number): string => COLOR_NAMES[seat] ?? 'Colour';
/** a seat's colour on this table: 2v2 paints both partners in their team's colour */
export const paintOf = (bv: Pick<BarsaatView, 'teams'>, seat: number): string => (bv.teams && seat >= 0 ? TEAM_COLORS[seat % 2] : seatColor(seat));
/** 2v2: a per-seat number for my team (seats 0 + 2 or 1 + 3); solo: my seat's */
export const forMe = (bv: Pick<BarsaatView, 'teams'>, bySeat: readonly number[], seat: number): number => (bv.teams ? contestTeamSums(bySeat)[seat % 2] : (bySeat[seat] ?? 0));

/** scores to 1 decimal only when needed */
export const fmt = (n: number): string => {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};
export const pts = (n: number): string => (fmt(n) === '1' ? '1 point' : `${fmt(n)} points`);
export const plus = (n: number): string => `+${fmt(n)}`;

/** "C4": column letter, row number */
export const cellName = (size: number, i: number): string => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;

export const ACT_PAST: Record<BarsaatAction['act'], string> = { dig: 'dug', pile: 'piled', dam: 'dammed' };
export const ACT_LABEL: Record<BarsaatAction['act'], string> = { dig: 'Khodo −1', pile: 'Mitti +1', dam: 'Baandh +3' };
export const ACT_SIGN: Record<BarsaatAction['act'], string> = { dig: '−1', pile: '+1', dam: '+3' };

export const isRock = (bv: BarsaatView, i: number): boolean => bv.mode === 'nadi' && (bv.changes[i] ?? 0) >= BARSAAT_ROCK_AFTER;
const clamp = (h: number) => Math.max(0, Math.min(BARSAAT_MAX_HEIGHT, h));

/** the seats sharing the most of each land square's water (Nadi Chor); [] for sea and Baandh */
export function ownersOf(share: number[][], height: readonly number[]): number[][] {
  return share.map((v, i) => {
    if (height[i] < 0) return [];
    const top = Math.max(...v);
    if (!(top > 1e-9)) return [];
    return v.flatMap((x, s) => (x >= top - 1e-6 ? [s] : []));
  });
}

/** the drain stripe under a square: one colour, or even bands when owners tie */
export function stripeOf(own: number[], color: (seat: number) => string = seatColor): string | undefined {
  if (!own.length) return undefined;
  if (own.length === 1) return color(own[0]);
  const w = 100 / own.length;
  return `linear-gradient(90deg, ${own.map((s, k) => `${color(s)} ${k * w}% ${(k + 1) * w}%`).join(', ')})`;
}

export interface BarsaatBoardState {
  height: number[];
  level: number[];
  own: number[][];
  /** per seat index: drained now (Nadi) or water on fields now (Baandh) */
  score: number[];
}

/** the board as it stands (Nadi works out who owns each square with the shared barsaatDrain) */
export function boardNow(bv: BarsaatView): BarsaatBoardState {
  const n = bv.seats.length;
  if (bv.mode === 'nadi') {
    const d = barsaatDrain(bv.height, bv.coast, bv.size, n);
    return { height: bv.height.slice(), level: d.level, own: ownersOf(d.share, bv.height), score: d.drained };
  }
  return { height: bv.height.slice(), level: barsaatLevels(bv.height, bv.size), own: bv.height.map(() => []), score: barsaatFieldWater(bv.height, bv.fields, bv.size, n) };
}

/** Nadi Chor: my one action on a copy of the island, the rest as now */
export function nadiPlan(bv: BarsaatView, action: BarsaatAction): BarsaatBoardState {
  const height = bv.height.slice();
  height[action.cell] = clamp(height[action.cell] + BARSAAT_DELTA[action.act]);
  const d = barsaatDrain(height, bv.coast, bv.size, bv.seats.length);
  return { height, level: d.level, own: ownersOf(d.share, height), score: d.drained };
}

/** Baandh: my blocks (+1 each, repeats stack) on a copy of the board */
export function baandhPlan(bv: BarsaatView, blocks: readonly number[]): BarsaatBoardState {
  const height = bv.height.slice();
  for (const c of blocks) height[c] = clamp(height[c] + 1);
  return { height, level: barsaatLevels(height, bv.size), own: height.map(() => []), score: barsaatFieldWater(height, bv.fields, bv.size, bv.seats.length) };
}

/** squares whose owners differ between two boards */
export function flipsBetween(a: BarsaatBoardState, b: BarsaatBoardState): Set<number> {
  const out = new Set<number>();
  a.own.forEach((o, i) => {
    if (o.join() !== b.own[i].join()) out.add(i);
  });
  return out;
}

/** blocks per square: 3 → "+3" badges */
export function countBlocks(blocks: readonly number[]): Map<number, number> {
  const m = new Map<number, number>();
  for (const c of blocks) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
}

/** Baandh: the monsoon after this round (x1, x2, x3), or 0 */
export const monsoonAfter = (round: number): number => BARSAAT_BAANDH_MONSOONS.find((m) => m.after === round)?.mult ?? 0;
/** Baandh: the next monsoon from this round on */
export const nextMonsoon = (round: number) => BARSAAT_BAANDH_MONSOONS.find((m) => m.after >= round) ?? null;

/** can I put an action on this square (Nadi), a block (Baandh build) or a field (Baandh draft) */
export function canTap(bv: BarsaatView, i: number): boolean {
  if (bv.height[i] < 0) return false;
  if (bv.mode === 'nadi') return !isRock(bv, i);
  if (bv.phase === 'draft') return bv.fields[i] < 0;
  return true;
}
