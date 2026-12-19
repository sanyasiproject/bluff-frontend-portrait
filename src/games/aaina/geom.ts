// Aaina Mahal on the drawn board: grid units, slots round the edge, push arrows, and a push previewed with the shared aainaPush / aainaTrace
import { AAINA_PUSH_LINES, AAINA_SIZE, aainaPush, aainaTrace, sameAainaSlot, type AainaBeam, type AainaMural, type AainaSide, type AainaSlot, type AainaTile } from '../../types';

/** one tile is U units wide in the board's SVG */
export const U = 10;
export const N = AAINA_SIZE;
export const SPAN = N * U;
/** lanterns and murals sit half a tile outside the floor, the push arrows further out */
export const SLOT_OUT = U / 2;
export const ARROW_OUT = 13.5;
export const PAD = 22;
export const VIEW_SIZE = SPAN + 2 * PAD;
export const VIEW = `${-PAD} ${-PAD} ${VIEW_SIZE} ${VIEW_SIZE}`;

export const SIDES: readonly AainaSide[] = ['T', 'R', 'B', 'L'];

/** a slot's centre, `out` units outside the floor */
export function slotXY(s: AainaSlot, out = SLOT_OUT): [number, number] {
  const a = (s.index + 0.5) * U;
  return s.side === 'T' ? [a, -out] : s.side === 'B' ? [a, SPAN + out] : s.side === 'L' ? [-out, a] : [SPAN + out, a];
}

/** the way a push from this side moves its line, in tiles */
export const pushDir = (side: AainaSide): [number, number] => (side === 'L' ? [1, 0] : side === 'R' ? [-1, 0] : side === 'T' ? [0, 1] : [0, -1]);

/** a push line's cells from the end it goes in at to the far end */
export function lineCells(at: AainaSlot): number[] {
  const cells = Array.from({ length: N }, (_, i) => (at.side === 'L' || at.side === 'R' ? at.index * N + i : i * N + at.index));
  return at.side === 'R' || at.side === 'B' ? cells.reverse() : cells;
}

/** every push slot, side by side */
export const PUSH_SLOTS: readonly AainaSlot[] = SIDES.flatMap((side) => AAINA_PUSH_LINES.map((index) => ({ side, index })));

export const flipTile = (t: AainaTile): AainaTile => (t === 1 ? 2 : t === 2 ? 1 : 0);

/** "column 4 down", "row 2 left": the server's own words */
export function lineName(s: AainaSlot): string {
  const k = s.index + 1;
  return s.side === 'T' ? `column ${k} down` : s.side === 'B' ? `column ${k} up` : s.side === 'L' ? `row ${k} right` : `row ${k} left`;
}

export const tileName = (t: AainaTile): string => (t === 0 ? 'Plain tile' : t === 1 ? 'Mirror /' : 'Mirror \\');

export const muralAt = (murals: readonly AainaMural[], s: AainaSlot): AainaMural | null => murals.find((m) => sameAainaSlot(m, s)) ?? null;

/** the points a beam lights now (0: none) */
export const litBy = (murals: readonly AainaMural[], beam: AainaBeam | undefined): number => (beam ? (muralAt(murals, beam.exit)?.value ?? 0) : 0);

export interface AainaPlan {
  at: AainaSlot;
  tile: AainaTile;
  tiles: number[];
  out: AainaTile;
  beams: Record<string, AainaBeam>;
  /** points each player still in would score */
  gained: Record<string, number>;
}

/** a push worked out here: the shifted floor, every beam traced again and who would score */
export function planPush(tiles: readonly number[], lanterns: Record<string, AainaSlot>, murals: readonly AainaMural[], at: AainaSlot, tile: AainaTile, scoring: readonly string[]): AainaPlan {
  const next = aainaPush(tiles, at, tile);
  const beams: Record<string, AainaBeam> = {};
  const gained: Record<string, number> = {};
  for (const [id, lamp] of Object.entries(lanterns)) {
    beams[id] = aainaTrace(next.tiles, lamp);
    if (scoring.includes(id)) gained[id] = litBy(murals, beams[id]);
  }
  return { at, tile, tiles: next.tiles, out: next.out, beams, gained };
}

/** light sweeps along a beam at this many units per ms */
export const RAY_SPEED = 0.42;
/** how long the slide of a push takes before the light comes back (ms) */
export const SLIDE_MS = 340;

/** a beam's length in tiles, for the light sweep */
export function beamLength(points: readonly [number, number][]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) len += Math.abs(points[i][0] - points[i - 1][0]) + Math.abs(points[i][1] - points[i - 1][1]);
  return len;
}

/** when the light reaches the end of a beam after a push (ms) */
export const arriveMs = (points: readonly [number, number][]): number => SLIDE_MS - 40 + (beamLength(points) * U) / RAY_SPEED;

/** stable 0..k-1 from a cell, for the marble's veins */
export const veinOf = (cell: number, k: number): number => ((cell * 7 + ((cell / N) | 0) * 3) % k + k) % k;
