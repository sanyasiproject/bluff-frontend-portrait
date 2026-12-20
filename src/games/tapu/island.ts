// Tapu island shapes and small helpers: which sides of a tile are open water, beach or grass, the goti marks
import { tapuMoves } from '../../types';

/** a tile's open sides (water or the board's edge), whether it touches water at all, and where its grass ends */
export interface TileShape {
  n: boolean;
  e: boolean;
  s: boolean;
  w: boolean;
  /** any of the 8 tiles around is water or off the board: a beach tile */
  coast: boolean;
  /** inland tiles: the sides where the grass stops (the next tile is beach) */
  gn: boolean;
  ge: boolean;
  gs: boolean;
  gw: boolean;
  /** deep inland: every tile around is grass too */
  heart: boolean;
}

export function tileShape(tiles: readonly boolean[], size: number, i: number): TileShape {
  const r = Math.floor(i / size);
  const c = i % size;
  const land = (rr: number, cc: number) => rr >= 0 && cc >= 0 && rr < size && cc < size && !!tiles[rr * size + cc];
  const inland = (rr: number, cc: number) => {
    if (!land(rr, cc)) return false;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && !land(rr + dr, cc + dc)) return false;
    return true;
  };
  const coast = !inland(r, c);
  let heart = !coast;
  for (let dr = -1; dr <= 1 && heart; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && !inland(r + dr, c + dc)) heart = false;
  return {
    n: !land(r - 1, c),
    e: !land(r, c + 1),
    s: !land(r + 1, c),
    w: !land(r, c - 1),
    coast,
    gn: !inland(r - 1, c),
    ge: !inland(r, c + 1),
    gs: !inland(r + 1, c),
    gw: !inland(r, c - 1),
    heart,
  };
}

/** the class list for a land tile: its open sides */
export function landClass(t: TileShape): string {
  return ['tp-land', t.n && 'o-n', t.e && 'o-e', t.s && 'o-s', t.w && 'o-w'].filter(Boolean).join(' ');
}

/** the class list for the grass on an inland tile: rounded where the beach starts */
export function grassClass(t: TileShape): string {
  return ['tp-grass', t.gn && 'o-n', t.ge && 'o-e', t.gs && 'o-s', t.gw && 'o-w'].filter(Boolean).join(' ');
}

/** a small fixed decoration for some tiles: a palm in the heart, grass tufts inland, shells and pebbles on the beach */
export function decoOf(i: number, t: TileShape): 'palm' | 'tuft' | 'shell' | 'pebble' | null {
  const h = (i * 73 + 19) % 11;
  if (t.heart && h % 3 === 0) return 'palm';
  if (t.coast) return h === 3 ? 'shell' : h === 7 ? 'pebble' : null;
  return h === 2 || h === 8 ? 'tuft' : null;
}

/** each seat's moves free right now (0 when off the board) */
export const movesBySeat = (tiles: readonly boolean[], pieces: readonly number[], size: number): number[] =>
  pieces.map((at) => (at < 0 ? 0 : tapuMoves(tiles, pieces, size, at).length));

/** a mark on each goti so colours never have to be told apart by hue alone (dot, diamond, triangle, star; seats 5 to 8 square, plus, hexagon, heart; viewBox 0 0 10 10) */
export const GOTI_MARKS = [
  'M5 2.2a2.8 2.8 0 1 0 0.01 0Z',
  'M5 1.4 8.6 5 5 8.6 1.4 5Z',
  'M5 1.6 8.8 8.2H1.2Z',
  'M5 1 6.2 3.8 9.2 4 6.9 6 7.6 9 5 7.4 2.4 9 3.1 6 0.8 4 3.8 3.8Z',
  'M2.4 2.4H7.6V7.6H2.4Z',
  'M4 1.5H6V4H8.5V6H6V8.5H4V6H1.5V4H4Z',
  'M5 1.3 8.2 3.15V6.85L5 8.7 1.8 6.85V3.15Z',
  'M5 8.6 1.7 5.3C0.6 4.1 1.2 2 3 2 4 2 4.6 2.6 5 3.3 5.4 2.6 6 2 7 2 8.8 2 9.4 4.1 8.3 5.3Z',
] as const;

/** row and column of a cell, for CSS */
export const rc = (i: number, size: number) => ({ '--c': i % size, '--r': Math.floor(i / size) });
