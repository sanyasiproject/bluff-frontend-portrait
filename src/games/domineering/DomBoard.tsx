// Domineering: a slate board of squares, dominoes in each player's colour (2 or 4 seats); tap a square for a ghost domino my way, tap again or Place
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { useBox } from '../coinrow/coinArt';

export type DomDir = 'down' | 'across';

/** the second square a domino from `cell` covers */
export const domPartner = (cell: number, size: number, dir: DomDir): number => (dir === 'down' ? cell + size : cell + 1);

/** can `dir` lay a domino with its top (down) or left (across) square on `cell`? (display only: the server decides) */
export function domFits(cells: readonly number[], size: number, cell: number, dir: DomDir): boolean {
  if (!Number.isInteger(cell) || cell < 0 || cell >= size * size) return false;
  if (dir === 'down' ? Math.floor(cell / size) >= size - 1 : cell % size >= size - 1) return false;
  return cells[cell] === -1 && cells[domPartner(cell, size, dir)] === -1;
}

/** every domino on the board, rebuilt from the squares: runs of one seat pair up from the top (down) or the left (across) */
export function dominoes(cells: readonly number[], size: number, dirOf: (seat: number) => DomDir): { cell: number; seat: number; dir: DomDir }[] {
  const out: { cell: number; seat: number; dir: DomDir }[] = [];
  const used = new Set<number>();
  for (let cell = 0; cell < size * size; cell++) {
    const seat = cells[cell];
    if (seat < 0 || used.has(cell)) continue;
    const dir = dirOf(seat);
    const two = domPartner(cell, size, dir);
    const ok = dir === 'down' ? two < size * size : cell % size < size - 1;
    if (!ok || cells[two] !== seat) continue;
    used.add(cell);
    used.add(two);
    out.push({ cell, seat, dir });
  }
  return out;
}

interface Props {
  size: number;
  cells: number[];
  /** each seat's colour and direction */
  colors: readonly string[];
  dirs: readonly DomDir[];
  last: { seq: number; cell: number; dir: DomDir } | null;
  live: boolean;
  myDir: DomDir | null;
  mySeat: number;
  onPlace?: (cell: number) => void;
  onNope?: () => void;
  onPick?: () => void;
  /** the seat that ran out of room (the end) */
  stuck?: number;
  /** seats whose dominoes stay dim at the end (2 vs 2: the stuck seat's team; default: the stuck seat) */
  lost?: readonly number[];
  /** under the board: the moves-left line */
  info?: ReactNode;
  mini?: boolean;
  /** a ghost to draw on a still picture */
  ghost?: number;
}

export function DomBoard({ size, cells, colors, dirs, last, live, myDir, mySeat, onPlace, onNope, onPick, stuck = -1, lost, info, mini, ghost: still }: Props) {
  const [ghost, setGhost] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const side = Math.max(0, Math.floor(Math.min(box.w, box.h - 60)));
  const seq = last?.seq ?? 0;
  useEffect(() => setGhost(null), [seq, live]);
  const pieces = useMemo(() => dominoes(cells, size, (s) => dirs[s] ?? 'down'), [cells, size, dirs]);
  // squares my domino could still cover; the rest are dimmed on my turn
  const usable = useMemo(() => {
    const s = new Set<number>();
    if (!live || !myDir) return s;
    for (let c = 0; c < size * size; c++)
      if (domFits(cells, size, c, myDir)) {
        s.add(c);
        s.add(domPartner(c, size, myDir));
      }
    return s;
  }, [live, myDir, cells, size]);
  const shown = still ?? ghost;
  const dim = lost ?? [stuck];
  const tap = (i: number) => {
    if (!live || !myDir) return;
    if (ghost !== null && (i === ghost || i === domPartner(ghost, size, myDir))) return onPlace?.(ghost);
    const step = myDir === 'down' ? size : 1;
    const at = [i, i - step].find((c) => domFits(cells, size, c, myDir));
    if (at === undefined) return onNope?.();
    onPick?.();
    setGhost(at);
  };
  const place = (cell: number, dir: DomDir, w = 1): CSSProperties => ({
    left: `${((cell % size) / size) * 100}%`,
    top: `${(Math.floor(cell / size) / size) * 100}%`,
    width: `${((dir === 'across' ? 2 : 1) * w * 100) / size}%`,
    height: `${((dir === 'down' ? 2 : 1) * w * 100) / size}%`,
  });
  const board = (
    <div className={cx('dmn-board', live && 'live', mini && 'mini', stuck >= 0 && 'stuck')} style={{ '--n': size, '--me': colors[mySeat] ?? '#fff', ...(mini ? {} : { width: side, height: side }) } as CSSProperties}>
      <div className="dmn-grid">
        {cells.map((v, i) => (
          <button
            key={i}
            type="button"
            className={cx('dmn-cell', v < 0 && live && !usable.has(i) && 'dead')}
            disabled={!live || v >= 0 || !usable.has(i)}
            aria-label={`Square ${Math.floor(i / size) + 1}, ${(i % size) + 1}`}
            onClick={() => tap(i)}
          />
        ))}
      </div>
      <div className="dmn-pieces" aria-hidden>
        {pieces.map((p) => (
          <i
            key={`${p.cell}.${p.dir}`}
            className={cx('dmn-dom', p.dir, last && last.cell === p.cell && last.dir === p.dir && 'last', stuck >= 0 && !dim.includes(p.seat) && 'champ')}
            style={{ ...place(p.cell, p.dir), '--dc': colors[p.seat] ?? '#999' } as CSSProperties}
          >
            <b />
          </i>
        ))}
        {shown !== null && myDir && <i className={cx('dmn-dom ghost', myDir)} style={{ ...place(shown, myDir), '--dc': colors[mySeat] ?? '#fff' } as CSSProperties} />}
      </div>
      {stuck >= 0 && (
        <div className="dmn-stamp" style={{ '--dc': colors[stuck] ?? '#fff' } as CSSProperties} aria-hidden>
          <b>No room!</b>
        </div>
      )}
    </div>
  );
  if (mini) return board;
  return (
    <div ref={ref} className="dmn-wrap">
      <div className="dmn-mid">{side > 0 && board}</div>
      <div className="dmn-bar">
        {live && ghost !== null ? (
          <>
            <button type="button" className="btn primary dmn-place" onClick={() => onPlace?.(ghost)}>
              {myDir === 'down' ? 'Place ↕' : 'Place ↔'}
            </button>
            <button type="button" className="btn dmn-x" aria-label="Cancel" onClick={() => setGhost(null)}>
              ✕
            </button>
          </>
        ) : (
          info
        )}
      </div>
    </div>
  );
}
