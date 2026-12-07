// Kanche Jhatka helpers for the table and rules: colours, symbols, the tilt preview and the worked example (all from the shared simulator in types.ts)
import { kancheFreeEdges, kancheKhatra, kancheLocks, kanchePillarsOf, kancheTilt, KANCHE_EMPTY, KANCHE_GREY, KANCHE_PILLAR, PARTY_COLORS, type KancheDir, type KancheGrow } from '../../types';
import { colorName } from '../../components/PlayerColor';

/** colour-blind marks by colour index: dot, ring, stripe, star */
export const KANCHE_SYMBOLS = ['dot', 'ring', 'stripe', 'star'] as const;

/** a seat colour's hex, grey for players who left */
export const kancheHex = (c: number): string => (c === KANCHE_GREY ? '#9e9e9e' : (PARTY_COLORS[c] ?? '#9e9e9e'));
/** a seat colour's name ("Red") */
export const kancheColourName = (c: number): string => (c === KANCHE_GREY ? 'Grey' : colorName(PARTY_COLORS[c] ?? ''));

/** arrows for the pad and the chips */
export const DIR_ARROW: Record<KancheDir, string> = { up: '⬆', down: '⬇', left: '⬅', right: '➡' };
/** one cell's step for each tilt, in cells: [dx, dy] */
export const DIR_STEP: Record<KancheDir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** locked cells as a lookup by index */
export const lockedOf = (n: number, locked: readonly number[]): boolean[] => {
  const out = Array<boolean>(n).fill(false);
  for (const i of locked) out[i] = true;
  return out;
};

export interface TiltPreview {
  dir: KancheDir;
  /** cells after the tilt */
  cells: number[];
  /** rolls [from, to] */
  moves: [number, number][];
  /** cells that would lock */
  locks: number[];
  /** newly locked marbles by colour index (mine too) */
  byColour: Record<number, number>;
}

/** what a tilt would do now: the ghost marbles, the gold groups and the gift chip */
export function previewTilt(cells: readonly number[], locked: readonly boolean[], size: number, dir: KancheDir, lockSize: number, grow: KancheGrow): TiltPreview {
  const t = kancheTilt(cells, locked, size, dir);
  const locks = kancheLocks(t.cells, locked, size, lockSize, grow);
  const byColour: Record<number, number> = {};
  for (const i of locks) byColour[t.cells[i]] = (byColour[t.cells[i]] ?? 0) + 1;
  return { dir, cells: t.cells, moves: t.moves, locks, byColour };
}

/** gifts a preview would hand out: [colour, count] for every colour but mine */
export const giftsOf = (p: TiltPreview | null, mine: number): [number, number][] =>
  p ? Object.entries(p.byColour).map(([c, k]): [number, number] => [Number(c), k]).filter(([c, k]) => c !== mine && k > 0) : [];

/** a fresh tray with its pillars */
export function emptyTray(size: number, pillars: boolean): number[] {
  const cells = Array<number>(size * size).fill(KANCHE_EMPTY);
  if (pillars) for (const p of kanchePillarsOf(size)) cells[p] = KANCHE_PILLAR;
  return cells;
}

/** the swipe direction of a drag, or null while it is still near the centre */
export function dragDir(dx: number, dy: number, min: number): KancheDir | null {
  if (Math.hypot(dx, dy) < min) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
}

export interface ExampleStep {
  cells: number[];
  locked: boolean[];
  /** where this step's marble was dropped and the tilt */
  placed: number | null;
  dir: KancheDir | null;
  /** cells that locked in this step */
  fresh: number[];
  khatra: number[];
  text: string;
}

/** the worked example (same as the Wide app): Classic 7 × 7, 2 players (Red 0, Blue 1), lock 4, Touch; each turn [colour, cell, tilt] played by the simulator */
const EXAMPLE_TURNS: [number, number, KancheDir][] = [
  [0, 42, 'right'], [1, 0, 'down'], [0, 43, 'right'], [1, 0, 'down'], [0, 6, 'down'],
  [1, 43, 'right'], [0, 5, 'down'], [1, 7, 'down'], [0, 0, 'right'], [1, 1, 'down'],
];

/** which turns the sheet shows (index into EXAMPLE_TURNS) and what they say */
const EXAMPLE_SHOWN: [number, string][] = [
  [0, 'Red drops a kancha on the bottom edge and tilts right. It rolls to the wall.'],
  [5, 'A few turns later: Blue has 3 touching in the bottom row, Red has 3 in the corner.'],
  [6, 'Red drops on the top edge and tilts down: 4 reds touch. Jam gaya! Red +4'],
  [7, 'Blue drops on the left. Khatra: one tilt right would lock 4 blues.'],
  [8, 'Red drops in the corner and tilts right without looking. Gift! Blue +4'],
  [9, 'Blue tilts down: a blue joins its locked group (+1), and Red’s loose kancha rolls onto Red’s group. Red +1, a gift from Blue.'],
];

export function workedExample(): ExampleStep[] {
  const size = 7;
  let cells = emptyTray(size, true);
  const locked = Array<boolean>(size * size).fill(false);
  const out: ExampleStep[] = [];
  EXAMPLE_TURNS.forEach(([c, at, dir], k) => {
    if (!kancheFreeEdges(cells, size).includes(at)) return;
    cells[at] = c;
    const t = kancheTilt(cells, locked, size, dir);
    cells = t.cells;
    const fresh = kancheLocks(cells, locked, size, 4, 'touch');
    for (const i of fresh) locked[i] = true;
    const shown = EXAMPLE_SHOWN.find(([i]) => i === k);
    if (!shown) return;
    const khatra = k === 7 ? kancheKhatra(cells, locked, size, 4, 'touch') : [];
    out.push({ cells: [...cells], locked: [...locked], placed: at, dir, fresh, khatra, text: shown[1] });
  });
  return out;
}
