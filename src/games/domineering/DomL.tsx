// Domineering L corners (the same file in both apps): where an L fits, the tap-to-ghost pick, and the glossy L drawn in its 2 x 2 box
import { useId } from 'react';
import { cx } from '../../lib/cards';
import { domineeringCornerCells, type DomineeringCorner } from '../../types';

/** the 4 turns of an L, by the empty square of its 2 x 2 box (0 top-left, 1 top-right, 2 bottom-right, 3 bottom-left) */
export const DOM_TURNS: readonly DomineeringCorner[] = [0, 1, 2, 3];

const nextTurn = (k: DomineeringCorner, s = 1) => ((k + s) % 4) as DomineeringCorner;

/** can an L with its box's top-left on `cell` and `corner` empty go there? (display only: the server decides) */
export function cornerFits(cells: readonly number[], size: number, cell: number, corner: DomineeringCorner): boolean {
  const three = domineeringCornerCells(size, cell, corner);
  return !!three && three.every((c) => cells[c] === -1);
}

/** every square some L could still cover */
export function cornerSquares(cells: readonly number[], size: number): Set<number> {
  const s = new Set<number>();
  for (let c = 0; c < size * size; c++)
    for (const k of DOM_TURNS) {
      const three = domineeringCornerCells(size, c, k);
      if (three && three.every((x) => cells[x] === -1)) three.forEach((x) => s.add(x));
    }
  return s;
}

/** the L covering square `at`: this turn first (the box at `at` nudged inside the board, then the nearest other box), then the other turns unless `only` */
export function cornerPick(cells: readonly number[], size: number, at: number, turn: DomineeringCorner, only = false): { cell: number; corner: DomineeringCorner } | null {
  const r = Math.floor(at / size);
  const c = at % size;
  const pr = Math.min(r, size - 2);
  const pc = Math.min(c, size - 2);
  const far = ([br, bc]: number[]) => Math.abs(br - pr) + Math.abs(bc - pc);
  const boxes = [[r, c], [r, c - 1], [r - 1, c], [r - 1, c - 1]].filter(([br, bc]) => br >= 0 && bc >= 0 && br <= size - 2 && bc <= size - 2).sort((a, b) => far(a) - far(b));
  for (const k of only ? [turn] : DOM_TURNS.map((s) => nextTurn(turn, s)))
    for (const [br, bc] of boxes) {
      const box = br * size + bc;
      if (domineeringCornerCells(size, box, k)?.includes(at) && cornerFits(cells, size, box, k)) return { cell: box, corner: k };
    }
  return null;
}

/** the next turn of the L on square `at` that fits there, after `from` */
export function nextFit(cells: readonly number[], size: number, at: number, from: DomineeringCorner): { cell: number; corner: DomineeringCorner } | null {
  for (let s = 1; s < 4; s++) {
    const l = cornerPick(cells, size, at, nextTurn(from, s), true);
    if (l) return l;
  }
  return null;
}

/** an L's box (top-left square) and empty corner from its 3 squares, or null if they aren't an L */
export function cornerOf(three: readonly number[], size: number): { cell: number; corner: DomineeringCorner } | null {
  if (three.length !== 3) return null;
  const box = Math.min(...three.map((x) => Math.floor(x / size))) * size + Math.min(...three.map((x) => x % size));
  const key = [...three].sort((a, b) => a - b).join();
  const corner = DOM_TURNS.find((k) => (domineeringCornerCells(size, box, k) ?? []).sort((a, b) => a - b).join() === key);
  return corner === undefined ? null : { cell: box, corner };
}

// drawn in a 200 x 200 box (a square is 100): the L with its top-left empty, turned a quarter clockwise per corner
const turnPt = ([x, y]: readonly number[], k: number): number[] => (k > 0 ? turnPt([200 - y, x], k - 1) : [x, y]);

/** the L's outline `a` in from the squares' edges, its corners rounded by `r` */
function lPath(k: number, a: number, r: number): string {
  const pts = [[100 + a, a], [200 - a, a], [200 - a, 200 - a], [a, 200 - a], [a, 100 + a], [100 + a, 100 + a]].map((p) => turnPt(p, k));
  const n = pts.length;
  const toward = (v: number[], w: number[]) => {
    const len = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1;
    return `${v[0] + ((w[0] - v[0]) * r) / len} ${v[1] + ((w[1] - v[1]) * r) / len}`;
  };
  return `${pts.map((v, i) => `${i ? 'L' : 'M'}${toward(v, pts[(i + n - 1) % n])}Q${v[0]} ${v[1]} ${toward(v, pts[(i + 1) % n])}`).join('')}Z`;
}

// the grooves between the elbow square and its two arms (top-left empty)
const GROOVES = [
  [[122, 100], [178, 100]],
  [[100, 122], [100, 178]],
];

/** a glossy L corner filling its 2 x 2 box in --dc (ghost: see-through with a glow) */
export function DomL({ corner, ghost, className }: { corner: DomineeringCorner; ghost?: boolean; className?: string }) {
  const id = `dl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const d = lPath(corner, 7, 18);
  return (
    <svg className={cx('dmn-l', ghost && 'ghost', className)} viewBox="0 0 200 200" aria-hidden>
      {!ghost && (
        <defs>
          <linearGradient id={`${id}s`} x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
          <radialGradient id={`${id}h`} cx="0.3" cy="0.2" r="0.55">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      <path className="dmn-l-body" d={d} />
      {!ghost && (
        <>
          <path d={d} fill={`url(#${id}s)`} />
          <path d={d} fill={`url(#${id}h)`} />
          {GROOVES.map(([p, q], i) => {
            const [x1, y1] = turnPt(p, corner);
            const [x2, y2] = turnPt(q, corner);
            return (
              <g key={i} className="dmn-l-groove">
                <line x1={x1} y1={y1 + 2.5} x2={x2} y2={y2 + 2.5} />
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
              </g>
            );
          })}
          <path className="dmn-l-rim" d={d} />
        </>
      )}
    </svg>
  );
}

/** the newest L's white ring round its outline */
export const DomLRing = ({ corner }: { corner: DomineeringCorner }) => (
  <svg className="dmn-l-ring" viewBox="0 0 200 200" aria-hidden>
    <path d={lPath(corner, -3, 24)} />
  </svg>
);
