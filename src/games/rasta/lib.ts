// Rasta Rok display helpers: point mapping, shortest paths, wall previews and their reasons (the server decides)
import { RASTA_SIZE, rastaAtGoal, rastaCanWall, rastaDist, rastaOpen, rastaWallFits, type RastaView, type RastaWall } from '../../types';

const N = RASTA_SIZE;

/** a cell's centre in board units */
export const cellXY = (cell: number) => ({ x: (cell % N) + 0.5, y: Math.floor(cell / N) + 0.5 });

/** the cell under a board point, or -1 off the board */
export function cellAt(x: number, y: number): number {
  const r = Math.floor(y);
  const c = Math.floor(x);
  return r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c;
}

/** the groove crossing nearest a board point, lying along the groove the point is closest to */
export function grooveAt(x: number, y: number): RastaWall {
  const max = N - 2;
  const clamp = (n: number) => Math.max(0, Math.min(max, n));
  const offY = Math.abs(y - Math.round(y));
  const offX = Math.abs(x - Math.round(x));
  return { r: clamp(Math.round(y) - 1), c: clamp(Math.round(x) - 1), o: offY <= offX ? 'h' : 'v' };
}

export const sameSpot = (a: RastaWall | null, b: RastaWall | null) => !!a && !!b && a.r === b.r && a.c === b.c;
export const sameWall = (a: RastaWall | null, b: RastaWall | null) => sameSpot(a, b) && a!.o === b!.o;

/** a wall's rectangle in board units, t thick */
export function wallRect(w: RastaWall, t = 0.2) {
  const h = t / 2;
  return w.o === 'h' ? { x: w.c + 0.06, y: w.r + 1 - h, width: 1.88, height: t } : { x: w.c + 1 - h, y: w.r + 0.06, width: t, height: 1.88 };
}

/** the edge a runner heads for, as a side number (0 bottom, 1 left, 2 top, 3 right) */
export const goalOf = (side: number) => (side + 2) % 4;

/** a strip along an edge, just outside the tiles (gap from them, w thick) */
export function edgeStrip(edge: number, gap: number, w: number) {
  const inset = 0.08;
  if (edge === 0) return { x: inset, y: N + gap, width: N - inset * 2, height: w };
  if (edge === 1) return { x: -gap - w, y: inset, width: w, height: N - inset * 2 };
  if (edge === 2) return { x: inset, y: -gap - w, width: N - inset * 2, height: w };
  return { x: N + gap, y: inset, width: w, height: N - inset * 2 };
}

/** the cells of an edge's row or column */
export function edgeCells(edge: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < N; i++) out.push(edge === 0 ? (N - 1) * N + i : edge === 1 ? i * N : edge === 2 ? i : i * N + N - 1);
  return out;
}

/** why a wall can't go there (the server's own texts), or null when it can */
export function wallWhy(v: RastaView, w: RastaWall, left: number): string | null {
  if (left <= 0) return 'No walls left';
  if (!rastaWallFits(v.walls, w)) return "That wall doesn't fit there";
  if (!rastaCanWall(v.walls, w, v.pawns, v.sides)) return 'That wall would shut someone in';
  return null;
}

/** how many steps a wall adds to each goti still on the board */
export function wallCost(v: RastaView, w: RastaWall): { id: string; plus: number }[] {
  const next = [...v.walls, w];
  return v.seats
    .map((id, i) => {
      const at = v.pawns[i];
      if (at < 0) return { id, plus: 0 };
      return { id, plus: rastaDist(next, at, v.sides[i]) - rastaDist(v.walls, at, v.sides[i]) };
    })
    .filter((x) => x.plus > 0);
}

/** steps to a side's goal edge from every cell (walls only), -1 when cut off */
export function goalDists(walls: readonly RastaWall[], side: number): number[] {
  const d = new Array<number>(N * N).fill(-1);
  const queue: number[] = [];
  for (let c = 0; c < N * N; c++) {
    if (rastaAtGoal(side, c)) {
      d[c] = 0;
      queue.push(c);
    }
  }
  for (let q = 0; q < queue.length; q++) {
    for (const n of rastaOpen(walls, queue[q])) {
      if (d[n] < 0) {
        d[n] = d[queue[q]] + 1;
        queue.push(n);
      }
    }
  }
  return d;
}

/** one shortest way from a cell to a side's goal (cells after the start), keeping straight where it can */
export function pathOf(walls: readonly RastaWall[], from: number, side: number): number[] {
  if (from < 0) return [];
  const d = goalDists(walls, side);
  if (d[from] < 0) return [];
  const out: number[] = [];
  let at = from;
  let dir = [-N, 1, N, -1][side];
  while (d[at] > 0 && out.length < N * N) {
    const next = rastaOpen(walls, at).filter((n) => d[n] === d[at] - 1);
    const pick = next.find((n) => n - at === dir) ?? next[0];
    if (pick === undefined) break;
    dir = pick - at;
    out.push(pick);
    at = pick;
  }
  return out;
}

/** a seat's place for the podium: the server's places, else 1 for the winner */
export const placeIn = (v: RastaView, id: string) => v.places[id] ?? (v.winner === id ? 1 : 2);

/** "1 step to go" / "n steps to go" */
export const stepsText = (n: number) => (n === 1 ? '1 step to go' : `${n} steps to go`);
