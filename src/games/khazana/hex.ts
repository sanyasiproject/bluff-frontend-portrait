// Khazana Khoj on the client: hex geometry for the map, what each tip allows, and what the marks give away
import { KHAZANA_COLS, KHAZANA_DRIVE, KHAZANA_REACH, KHAZANA_ROWS, khazanaDist, khazanaTipAllows, type KhazanaTerrain, type KhazanaView } from '../../types';

export const CELLS = KHAZANA_COLS * KHAZANA_ROWS;
export const rowOf = (cell: number): number => Math.floor(cell / KHAZANA_COLS);
export const colOf = (cell: number): number => cell % KHAZANA_COLS;

/** a hex's size (centre to corner) in map units */
export const HEX = 20;
const HW = Math.sqrt(3) * HEX;
/** the map lying wide: rows across, odd rows half a hex right */
export const MAP_W = HW * (KHAZANA_COLS + 0.5);
export const MAP_H = HEX * (1.5 * (KHAZANA_ROWS - 1) + 2);

/** a cell's centre; tall turns the whole map a quarter turn clockwise (Upright) */
export function centre(cell: number, tall = false): [number, number] {
  const r = rowOf(cell);
  const x = HW * (colOf(cell) + 0.5 + (r & 1 ? 0.5 : 0));
  const y = HEX * (1 + 1.5 * r);
  return tall ? [MAP_H - y, x] : [x, y];
}

/** a hex outline round a cell's centre (scale 1 = the full hex) */
export function hexPoints(cell: number, tall = false, scale = 1): string {
  const [x, y] = centre(cell, tall);
  const out: string[] = [];
  for (let k = 0; k < 6; k++) {
    const a = ((60 * k + (tall ? 0 : -30)) * Math.PI) / 180;
    out.push(`${(x + Math.cos(a) * HEX * scale).toFixed(1)},${(y + Math.sin(a) * HEX * scale).toFixed(1)}`);
  }
  return out.join(' ');
}

/** every pair's hex distance, from the shared khazanaDist */
const DIST = new Uint8Array(CELLS * CELLS);
for (let a = 0; a < CELLS; a++) for (let b = 0; b < CELLS; b++) DIST[a * CELLS + b] = khazanaDist(a, b);
export const dist = (a: number, b: number): number => (a < 0 || b < 0 || a >= CELLS || b >= CELLS ? 99 : DIST[a * CELLS + b]);

const AROUND: number[][][] = [0, 1, 2, 3, 4].map((d) => Array.from({ length: CELLS }, (_, c) => Array.from({ length: CELLS }, (_, x) => x).filter((x) => DIST[c * CELLS + x] <= d)));
/** cells within d steps (itself included) */
export const around = (cell: number, d: number): number[] => (cell < 0 || cell >= CELLS ? [] : AROUND[Math.min(4, Math.max(0, d))][cell]);

export type KhazanaMapData = Pick<KhazanaView, 'terrain' | 'forts' | 'halts' | 'rail'>;

/** whether a tip allows the treasure on a cell: the server's own rule, shared in types.ts (an unknown tip allows everything) */
export const tipAllows = (m: KhazanaMapData, id: string, cell: number): boolean => khazanaTipAllows(m, id, cell);

/** a map's tip checker that remembers each tip's cells */
export type Allows = (tipId: string, cell: number) => boolean;
export function makeAllows(m: KhazanaMapData): Allows {
  const memo = new Map<string, boolean[]>();
  return (id, cell) => {
    let cells = memo.get(id);
    if (!cells) {
      cells = Array.from({ length: CELLS }, (_, c) => tipAllows(m, id, c));
      memo.set(id, cells);
    }
    return cells[cell] ?? true;
  };
}

/** a key that changes only when the map does */
export const mapKey = (m: KhazanaMapData): string => `${m.terrain.map((t) => t[0]).join('')}|${m.forts.join(',')}|${m.halts.join(',')}|${m.rail.join(',')}`;

/** a rival's tips still possible (pool ids): their tip once public, else every pool tip fitting all their marks that isn't mine or public */
export function optionsOf(v: Pick<KhazanaView, 'tips' | 'myTip' | 'marks' | 'tipPool'>, allows: Allows, rival: string): string[] {
  const known = v.tips?.[rival];
  if (known) return [known.id];
  const taken = new Set<string>(v.myTip ? [v.myTip.id] : []);
  for (const [id, t] of Object.entries(v.tips ?? {})) if (id !== rival) taken.add(t.id);
  const theirs = v.marks.filter((k) => k.playerId === rival);
  return v.tipPool.map((t) => t.id).filter((id) => !taken.has(id) && theirs.every((k) => allows(id, k.cell) === (k.kind === 'yes')));
}

export const markOf = (v: Pick<KhazanaView, 'marks'>, playerId: string, cell: number) => v.marks.find((k) => k.playerId === playerId && k.cell === cell);
export const hasNo = (v: Pick<KhazanaView, 'marks'>, cell: number): boolean => v.marks.some((k) => k.cell === cell && k.kind === 'no');

/** why I can't dig a cell (null: I can), reach aside */
export function digBlock(v: Pick<KhazanaView, 'marks' | 'myTip'>, allows: Allows, cell: number): string | null {
  if (hasNo(v, cell)) return 'A no cube rules it out';
  if (v.myTip && !allows(v.myTip.id, cell)) return 'Your own tip rules it out';
  return null;
}

/** cells I may leak on: my tip rules the treasure out and I have no mark there */
export function leakCells(v: Pick<KhazanaView, 'marks' | 'myTip'>, allows: Allows, me: string): number[] {
  if (!v.myTip) return [];
  const tip = v.myTip.id;
  return Array.from({ length: CELLS }, (_, c) => c).filter((c) => !allows(tip, c) && !markOf(v, me, c));
}

export const driveCells = (jeep: number): number[] => around(jeep, KHAZANA_DRIVE);
export const reachCells = (from: number): number[] => around(from, KHAZANA_REACH);

/** where to drive so a cell is in reach: drive-range cells within reach of it, shortest drive first */
export function spotsFor(jeep: number, cell: number): number[] {
  return driveCells(jeep)
    .filter((d) => dist(d, cell) <= KHAZANA_REACH)
    .sort((a, b) => dist(jeep, a) - dist(jeep, b) || dist(a, cell) - dist(b, cell) || a - b);
}

export const TERRAIN_NAME: Record<KhazanaTerrain, string> = { grass: 'Grass', forest: 'Forest', water: 'Water', desert: 'Desert', hills: 'Hills' };

/** a cell in a few words: its terrain and landmark */
export function cellWords(m: KhazanaMapData, cell: number): string {
  const t = TERRAIN_NAME[m.terrain[cell]] ?? 'Land';
  if (m.forts.includes(cell)) return `${t} · Fort`;
  if (m.halts.includes(cell)) return `${t} · Rail halt`;
  if (m.rail.includes(cell)) return `${t} · Rail line`;
  return t;
}

/** a steady small random number per cell, for drawn details */
export const jitter = (cell: number, k: number): number => {
  const s = Math.sin(cell * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
