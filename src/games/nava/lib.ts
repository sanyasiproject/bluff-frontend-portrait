// Navakankari helpers for the table: seat looks, board spots and reading the server's legal lists (no rules of our own)
import { navaXY, type NavaView } from '../../types';

/** seat 0 plays the light gotis, seat 1 the dark ones */
export const SEAT_KIND = ['w', 'b'] as const;
export const SEAT_NAMES = ['Light', 'Dark'] as const;
export const SEAT_COLORS = ['#f3e3c3', '#a1887f'] as const;

/** the seat (0 / 1) of a player, -1 for a watcher */
export const seatOf = (nv: NavaView, id: string | null | undefined): number => (id ? nv.seats.indexOf(id) : -1);

/** a point's centre in board units (the board is 7 × 7) */
export const spotOf = (p: number): [number, number] => {
  const [x, y] = navaXY(p);
  return [x + 0.5, y + 0.5];
};

/** the point nearest to a spot in board units, or null when none is close */
export function pointNear(x: number, y: number): number | null {
  let best: number | null = null;
  let dist = 0.62;
  for (let p = 0; p < 24; p++) {
    const [px, py] = spotOf(p);
    const d = Math.hypot(px - x, py - y);
    if (d < dist) {
      dist = d;
      best = p;
    }
  }
  return best;
}

/** where a goti may go from `from`, from the server's legal moves */
export const targetsOf = (legal: [number, number][], from: number | null): number[] => (from === null ? [] : legal.filter((m) => m[0] === from).map((m) => m[1]));

/** a player may fly now: Flying is on, moving phase, exactly 3 on the board and none in hand */
export const canFly = (nv: NavaView, id: string): boolean => nv.flying && nv.phase === 'move' && nv.onBoard[id] === 3 && (nv.inHand[id] ?? 0) === 0;
