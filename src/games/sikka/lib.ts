// Sikka Line helpers for the app: lines through a cell, columns that win next (the server decides; these draw and warn)
import { sikkaDropRow, type SikkaView } from '../../types';

const DIRS: [number, number][] = [[0, 1], [1, 0], [1, 1], [1, -1]];

/** the longest run of one colour through a cell, as cells end to end */
export function runAt(cells: readonly number[], cols: number, rows: number, at: number, color = cells[at]): number[] {
  if (color < 0) return [];
  const r = Math.floor(at / cols);
  const c = at % cols;
  let best: number[] = [at];
  for (const [dr, dc] of DIRS) {
    const run = [at];
    for (const s of [1, -1]) {
      for (let k = 1; ; k++) {
        const rr = r + dr * k * s;
        const cc = c + dc * k * s;
        if (rr < 0 || cc < 0 || rr >= rows || cc >= cols || cells[rr * cols + cc] !== color) break;
        if (s === 1) run.push(rr * cols + cc);
        else run.unshift(rr * cols + cc);
      }
    }
    if (run.length > best.length) best = run;
  }
  return best;
}

/** columns where one more coin of this colour makes a line */
export function winningCols(cells: readonly number[], cols: number, rows: number, line: number, color: number): number[] {
  const out: number[] = [];
  for (let c = 0; c < cols; c++) {
    const r = sikkaDropRow(cells, cols, rows, c);
    if (r >= 0 && runAt(cells, cols, rows, r * cols + c, color).length >= line) out.push(c);
  }
  return out;
}

/** the last drop took a cell that would have lined up another colour */
export function wasBlock(v: SikkaView): boolean {
  const last = v.last;
  if (!last) return false;
  const at = last.row * v.cols + last.col;
  const mine = v.cells[at];
  const before = v.cells.slice();
  before[at] = -1;
  return [...new Set(v.colors)].some((c) => c !== mine && runAt(before, v.cols, v.rows, at, c).length >= v.line);
}

/** a full column can't take another coin */
export const colFull = (v: SikkaView, col: number) => v.cells[col] !== -1;
