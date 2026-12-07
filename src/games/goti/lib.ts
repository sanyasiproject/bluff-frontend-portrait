// Goti Kood helpers for the table: reading the server's legal paths (never rules of our own), board turning, jumped pieces
import type { GotiPiece, GotiSide, GotiStyle } from '../../types';

/** the side a piece belongs to */
export const sideOf = (p: GotiPiece | null | undefined): GotiSide | null => (p === 'w' || p === 'W' ? 'w' : p === 'b' || p === 'B' ? 'b' : null);
export const isKing = (p: GotiPiece | null | undefined) => p === 'W' || p === 'B';

/** square index → [row, col] */
export const rc = (i: number, size: number): [number, number] => [Math.floor(i / size), i % size];

/** the board turned so my side is at the bottom: white is at the bottom already, black turns it round */
export const shownAt = (i: number, size: number, flip: boolean) => (flip ? size * size - 1 - i : i);

/** the square of the piece jumped between two squares on one diagonal, or null for a plain step */
export function jumpedBetween(cells: (GotiPiece | null)[], size: number, a: number, b: number): number | null {
  const [r1, c1] = rc(a, size);
  const [r2, c2] = rc(b, size);
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  if (!dr || Math.abs(r2 - r1) !== Math.abs(c2 - c1)) return null;
  for (let r = r1 + dr, c = c1 + dc; r !== r2; r += dr, c += dc) {
    const i = r * size + c;
    if (cells[i]) return i;
  }
  return null;
}

/** the pieces a path takes, in order */
export function takenBy(cells: (GotiPiece | null)[], size: number, path: number[]): number[] {
  const out: number[] = [];
  for (let k = 1; k < path.length; k++) {
    const j = jumpedBetween(cells, size, path[k - 1], path[k]);
    if (j !== null) out.push(j);
  }
  return out;
}

/** whether a legal path captures (a chain, or one jump of any length) */
export const isCapture = (cells: (GotiPiece | null)[], size: number, path: number[]) => path.length > 2 || (path.length === 2 && jumpedBetween(cells, size, path[0], path[1]) !== null);

const startsWith = (path: number[], prefix: number[]) => prefix.every((x, k) => path[k] === x);

/** the legal paths that begin with what I've picked so far */
export const pathsFrom = (legal: number[][], prefix: number[]) => legal.filter((p) => p.length >= prefix.length && startsWith(p, prefix));

/** where I can land next after the squares picked so far */
export function nextSquares(legal: number[][], prefix: number[]): number[] {
  const out = new Set<number>();
  for (const p of pathsFrom(legal, prefix)) if (p.length > prefix.length) out.add(p[prefix.length]);
  return [...out];
}

/** the full move once the picked squares leave only one way to go on, else null */
export function finished(legal: number[][], prefix: number[]): number[] | null {
  const left = pathsFrom(legal, prefix);
  const exact = left.find((p) => p.length === prefix.length);
  if (exact) return exact;
  return prefix.length >= 2 && left.length === 1 ? left[0] : null;
}

/** pieces left on the board for a side */
export const countOf = (cells: (GotiPiece | null)[], side: GotiSide) => cells.filter((p) => sideOf(p) === side).length;

export const STYLE_NAMES: Record<GotiStyle, string> = { classic: 'Classic 8 × 8', russian: 'Russian 8 × 8', international: 'International 10 × 10' };
export const SIDE_NAMES: Record<GotiSide, string> = { w: 'White', b: 'Black' };
/** chip borders: warm ivory and a light walnut that both show on the felt */
export const SIDE_COLORS: Record<GotiSide, string> = { w: '#f3e3c3', b: '#a1887f' };
