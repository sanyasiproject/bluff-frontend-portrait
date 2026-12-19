// Dhoop Chhaon's shared pieces (byte-identical in Upright): seat colours, words, the draft checks and the sunshine preview, from the shared helpers in types.ts
import {
  DHOOP_ACTIONS, DHOOP_CENTRE_BONUS, DHOOP_PHASE_NAMES, DHOOP_SHADOW, PARTY_COLORS, dhoopApply, dhoopCentre, dhoopCost,
  type DhoopAction, type DhoopView,
} from '../../types';

/** seat colours by seat index: the party colours, then purple for a fifth seat */
export const DHOOP_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
const COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const seatColor = (seat: number): string => DHOOP_COLORS[seat] ?? '#cfcfcf';
export const seatColorName = (seat: number): string => COLOR_NAMES[seat] ?? 'Colour';

/** heights 0..3 */
export const KIND_NAME = ['pole', 'panel', 'array', 'tower'] as const;
export const KIND_ICON = ['📍', '▫️', '🔲', '🗼'] as const;
export const ACT_ICON: Record<DhoopAction['kind'], string> = { plant: '🌱', grow: '⬆️', sell: '💰' };

export const pts = (n: number): string => (n === 1 ? '1 point' : `${n} points`);
export const sunText = (n: number): string => `${n} ☀️`;
/** "C4": column letter, row number */
export const cellName = (size: number, i: number): string => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;

export const dayOf = (phase: number): number => Math.floor(phase / 3) + 1;
export const phaseName = (phase: number): string => DHOOP_PHASE_NAMES[phase % 3];
const FALL = ['west', 'north', 'east'] as const;
const ARROW = ['←', '↑', '→'] as const;
export const fallWord = (phase: number): string => FALL[phase % 3];
export const fallArrow = (phase: number): string => ARROW[phase % 3];

export interface DhoopBoardNow {
  owner: number[];
  height: number[];
}

/** what an action on this cell would be for me now: empty -> plant, my piece -> grow (sell a tower), else nothing */
export function kindAt(b: DhoopBoardNow, seat: number, cell: number): DhoopAction['kind'] | null {
  if (b.owner[cell] === -1) return 'plant';
  if (b.owner[cell] !== seat) return null;
  return b.height[cell] >= 3 ? 'sell' : 'grow';
}

export interface DraftCheck {
  /** the actions that still hold, in order, with their costs */
  list: (DhoopAction & { cost: number })[];
  total: number;
  /** the board after them */
  board: DhoopBoardNow;
}

/** the draft checked in order on the board after each action (as the server does); an action that no longer holds is dropped */
export function checkDraft(dv: DhoopView, seat: number, sun: number, draft: readonly DhoopAction[]): DraftCheck {
  let board: DhoopBoardNow = { owner: dv.owner, height: dv.height };
  let total = 0;
  const list: DraftCheck['list'] = [];
  for (const a of draft) {
    const cost = dhoopCost(board.owner, board.height, dv.size, seat, a);
    if (cost === null || total + cost > sun || list.some((x) => x.cell === a.cell)) continue;
    total += cost;
    list.push({ ...a, cost });
    board = dhoopApply(board.owner, board.height, seat, a);
  }
  return { list, total, board };
}

/** a tap on a cell: take a planned action back, or add the cell's action (with a reason when it can't be added) */
export function tapDraft(dv: DhoopView, seat: number, sun: number, draft: readonly DhoopAction[], cell: number): { draft: DhoopAction[]; error?: string } {
  if (draft.some((a) => a.cell === cell)) {
    const rest = draft.filter((a) => a.cell !== cell);
    return { draft: checkDraft(dv, seat, sun, rest).list.map(({ kind, cell: c }) => ({ kind, cell: c })) };
  }
  const now = checkDraft(dv, seat, sun, draft);
  if (now.list.length >= DHOOP_ACTIONS) return { draft: [...draft], error: 'Two actions a phase: tap one to take it back' };
  const kind = kindAt(now.board, seat, cell);
  if (!kind) return { draft: [...draft], error: "That piece isn't yours" };
  const cost = dhoopCost(now.board.owner, now.board.height, dv.size, seat, { kind, cell });
  if (cost === null) return { draft: [...draft], error: 'Too far: plant within 2 steps of your pieces' };
  if (now.total + cost > sun) return { draft: [...draft], error: `Not enough sunshine: that needs ${sunText(cost)}` };
  return { draft: [...now.list.map(({ kind: k, cell: c }) => ({ kind: k, cell: c })), { kind, cell }] };
}

/** for each cell, the cell of the piece shading it this phase (-1: in the sun); same rule as dhoopShaded */
export function shadeFrom(b: DhoopBoardNow, size: number, phase: number): number[] {
  const [dr, dc] = DHOOP_SHADOW[phase % 3];
  const from = b.owner.map(() => -1);
  b.owner.forEach((o, i) => {
    if (o < 0 || b.height[i] < 1) return;
    const r = Math.floor(i / size);
    const c = i % size;
    for (let k = 1; k <= b.height[i]; k++) {
      const rr = r + k * dr;
      const cc = c + k * dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) break;
      const t = rr * size + cc;
      if (b.owner[t] >= 0 && b.height[t] <= b.height[i] && from[t] < 0) from[t] = i;
    }
  });
  return from;
}

/** cells under a shadow this phase, pieces or not (empty cells look darker) */
export function shadowCover(b: DhoopBoardNow, size: number, phase: number): boolean[] {
  const [dr, dc] = DHOOP_SHADOW[phase % 3];
  const cover = b.owner.map(() => false);
  b.owner.forEach((o, i) => {
    if (o < 0 || b.height[i] < 1) return;
    const r = Math.floor(i / size);
    const c = i % size;
    for (let k = 1; k <= b.height[i]; k++) {
      const rr = r + k * dr;
      const cc = c + k * dc;
      if (rr < 0 || cc < 0 || rr >= size || cc >= size) break;
      cover[rr * size + cc] = true;
    }
  });
  return cover;
}

export interface SunPreview {
  /** sunshine I earn at the end of this phase on this board */
  earn: number;
  /** my pieces in shade, with who shades them (seat index) and the caster's height */
  shaded: { cell: number; by: number; byHeight: number }[];
}

/** my sunshine this phase on a board: unshaded pieces earn their height */
export function sunPreview(b: DhoopBoardNow, size: number, phase: number, seat: number): SunPreview {
  const from = shadeFrom(b, size, phase);
  let earn = 0;
  const shaded: SunPreview['shaded'] = [];
  b.owner.forEach((o, i) => {
    if (o !== seat || b.height[i] < 1) return;
    if (from[i] < 0) earn += b.height[i];
    else shaded.push({ cell: i, by: b.owner[from[i]], byHeight: b.height[from[i]] });
  });
  return { earn, shaded };
}

/** what a sale scores this phase (every sale this phase scores the same tariff) */
export const saleValue = (dv: DhoopView, cell: number): number => dv.tariff + (dhoopCentre(dv.size, cell) ? DHOOP_CENTRE_BONUS : 0);

/** "Asha", "Asha and Ravi", "Asha, Ravi and Meera" */
export const joinNames = (xs: string[]): string => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** one line for my plan: what it costs and does */
export function planLine(dv: DhoopView, list: DraftCheck['list']): string {
  if (list.length === 0) return 'No actions: you wait and keep your sunshine';
  const parts = list.map((a) => {
    if (a.kind === 'sell') return `sell ${cellName(dv.size, a.cell)} for ${pts(saleValue(dv, a.cell))}`;
    if (a.kind === 'plant') return `plant ${cellName(dv.size, a.cell)}`;
    return `grow ${cellName(dv.size, a.cell)} to a ${KIND_NAME[Math.min(3, dv.height[a.cell] + 1)]}`;
  });
  const cost = list.reduce((s, a) => s + a.cost, 0);
  return `${parts.join(', then ')} · costs ${sunText(cost)}`;
}
