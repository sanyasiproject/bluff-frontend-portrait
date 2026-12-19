// Domineering: a slate board of squares, dominoes in each player's colour (2 or 4 seats); tap a square for a ghost domino my way, tap again or Place; with corners on, an L corner too (piece switch and ⟳ Turn by the board)
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { domineeringCornerCells, type DomineeringCorner, type DomineeringPiece } from '../../types';
import { useBox } from '../coinrow/coinArt';
import { cornerOf, cornerPick, cornerSquares, DomL, DomLRing, nextFit } from './DomL';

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

/** a piece to draw: a domino (corner null: its top or left square and way) or an L corner (its 2 x 2 box's top-left square and empty corner) */
interface Shape {
  seat: number;
  cell: number;
  dir: DomDir;
  corner: DomineeringCorner | null;
}

/** the pieces on the board: from the laid list when the server sends it (corners make the squares ambiguous), else the dominoes rebuilt from the squares */
function shapes(laid: readonly DomineeringPiece[] | undefined, cells: readonly number[], size: number, dirOf: (seat: number) => DomDir): Shape[] {
  if (!laid) return dominoes(cells, size, dirOf).map((d) => ({ ...d, corner: null }));
  return laid.flatMap((p): Shape[] => {
    if (p.cells.length === 3) {
      const l = cornerOf(p.cells, size);
      return l ? [{ seat: p.seat, cell: l.cell, dir: dirOf(p.seat), corner: l.corner }] : [];
    }
    const [a, b] = [...p.cells].sort((x, y) => x - y);
    if (p.cells.length !== 2 || (b - a !== size && b - a !== 1)) return [];
    return [{ seat: p.seat, cell: a, dir: b - a === size ? 'down' : 'across', corner: null }];
  });
}

/** the ghost: a domino (corner null) or an L, and the square tapped for it */
interface Pick {
  cell: number;
  corner: DomineeringCorner | null;
  at: number;
}

// room under the board for the bar, and for the piece switch beside it (wide stages) or under it (tall ones)
const BAR = 60;
const KIT_W = 96;
const KIT_H = 50;
const NONE = new Set<number>();

interface Props {
  size: number;
  cells: number[];
  /** each seat's colour and direction */
  colors: readonly string[];
  dirs: readonly DomDir[];
  /** corner: the L's empty square (cell is then its box's top-left), null or missing for a domino */
  last: { seq: number; cell: number; dir: DomDir; corner?: DomineeringCorner | null } | null;
  live: boolean;
  myDir: DomDir | null;
  mySeat: number;
  /** every laid piece in order; without it the dominoes are rebuilt from the squares */
  laid?: readonly DomineeringPiece[];
  /** L corners are on: the piece switch and ⟳ Turn by the board */
  corners?: boolean;
  onPlace?: (cell: number) => void;
  onCorner?: (cell: number, corner: DomineeringCorner) => void;
  /** a tap where nothing fits: the domino, the L, or no other turn of the L */
  onNope?: (why: 'domino' | 'corner' | 'turn') => void;
  onPick?: () => void;
  /** the seat that ran out of room (the end) */
  stuck?: number;
  /** seats whose pieces stay dim at the end (2 vs 2: the stuck seat's team; default: the stuck seat) */
  lost?: readonly number[];
  /** under the board: the moves-left line */
  info?: ReactNode;
  mini?: boolean;
  /** a ghost to draw on a still picture */
  ghost?: number;
}

export function DomBoard({ size, cells, colors, dirs, last, live, myDir, mySeat, laid, corners, onPlace, onCorner, onNope, onPick, stuck = -1, lost, info, mini, ghost: still }: Props) {
  const [ghost, setGhost] = useState<Pick | null>(null);
  // corners on: the piece I lay and the L's turn (kept from turn to turn)
  const [kind, setKind] = useState<'domino' | 'corner'>('domino');
  const [turn, setTurn] = useState<DomineeringCorner>(2);
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const kit = !!corners && !mini && !!myDir;
  // the piece switch goes beside the board or under it, whichever leaves the bigger board
  const colSide = Math.min(box.w - KIT_W, box.h - BAR);
  const rowSide = Math.min(box.w, box.h - BAR - KIT_H);
  const kitCol = colSide >= rowSide;
  const side = Math.max(0, Math.floor(kit ? Math.max(colSide, rowSide) : Math.min(box.w, box.h - BAR)));
  const seq = last?.seq ?? 0;
  useEffect(() => setGhost(null), [seq, live]);
  const pieces = useMemo(() => shapes(laid, cells, size, (s) => dirs[s] ?? 'down'), [laid, cells, size, dirs]);
  const lMode = !!corners && kind === 'corner';
  // squares my domino could still cover, and those some L could; the rest are dimmed on my turn
  const domSquares = useMemo(() => {
    const s = new Set<number>();
    if (!myDir) return s;
    for (let c = 0; c < size * size; c++)
      if (domFits(cells, size, c, myDir)) {
        s.add(c);
        s.add(domPartner(c, size, myDir));
      }
    return s;
  }, [myDir, cells, size]);
  const lSquares = useMemo(() => (corners ? cornerSquares(cells, size) : NONE), [corners, cells, size]);
  const usable = !live || !myDir ? NONE : lMode ? lSquares : domSquares;
  // my turn starts on a piece with no room left: switch to the one that has room
  useEffect(() => {
    if (!live || !corners) return;
    if (kind === 'corner' && lSquares.size === 0 && domSquares.size > 0) setKind('domino');
    if (kind === 'domino' && domSquares.size === 0 && lSquares.size > 0) setKind('corner');
  }, [live, seq]);
  const shown: Pick | null = still !== undefined ? { cell: still, corner: null, at: still } : ghost;
  const squaresOf = (g: Pick): number[] => (g.corner !== null ? (domineeringCornerCells(size, g.cell, g.corner) ?? []) : myDir ? [g.cell, domPartner(g.cell, size, myDir)] : []);
  const dim = lost ?? [stuck];
  const pickAt = (i: number, as: 'domino' | 'corner'): Pick | null => {
    if (!myDir) return null;
    if (as === 'corner') {
      const l = cornerPick(cells, size, i, turn);
      return l && { ...l, at: i };
    }
    const at = [i, i - (myDir === 'down' ? size : 1)].find((c) => domFits(cells, size, c, myDir));
    return at === undefined ? null : { cell: at, corner: null, at: i };
  };
  const show = (g: Pick) => {
    onPick?.();
    if (g.corner !== null) setTurn(g.corner);
    setGhost(g);
  };
  const lay = (g: Pick) => (g.corner === null ? onPlace?.(g.cell) : onCorner?.(g.cell, g.corner));
  const tap = (i: number) => {
    if (!live || !myDir) return;
    if (ghost && squaresOf(ghost).includes(i)) return lay(ghost);
    const g = pickAt(i, lMode ? 'corner' : 'domino');
    if (!g) return onNope?.(lMode ? 'corner' : 'domino');
    show(g);
  };
  // the switch: the ghost moves to the other piece on the same square when it fits there
  const choose = (k: 'domino' | 'corner') => {
    if (k === kind) return;
    setKind(k);
    const g = ghost && live ? pickAt(ghost.at, k) : null;
    if (g) show(g);
    else setGhost(null);
  };
  // ⟳ Turn: the next turn of the L that fits on the tapped square (no ghost yet: just the next turn)
  const spin = () => {
    if (!ghost || ghost.corner === null) return setTurn((t) => ((t + 1) % 4) as DomineeringCorner);
    const l = nextFit(cells, size, ghost.at, ghost.corner);
    if (l) show({ ...l, at: ghost.at });
    else onNope?.('turn');
  };
  const spot = (cell: number, w: number, h: number): CSSProperties => ({
    left: `${((cell % size) / size) * 100}%`,
    top: `${(Math.floor(cell / size) / size) * 100}%`,
    width: `${(w * 100) / size}%`,
    height: `${(h * 100) / size}%`,
  });
  const place = (cell: number, dir: DomDir) => spot(cell, dir === 'across' ? 2 : 1, dir === 'down' ? 2 : 1);
  const isLast = (p: Shape) => !!last && last.cell === p.cell && (p.corner === null ? (last.corner ?? null) === null && last.dir === p.dir : last.corner === p.corner);
  const myColor = colors[mySeat] ?? '#fff';
  const board = (
    <div className={cx('dmn-board', live && 'live', mini && 'mini', stuck >= 0 && 'stuck')} style={{ '--n': size, '--me': myColor, ...(mini ? {} : { width: side, height: side }) } as CSSProperties}>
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
        {pieces.map((p) => {
          const style = { ...(p.corner === null ? place(p.cell, p.dir) : spot(p.cell, 2, 2)), '--dc': colors[p.seat] ?? '#999' } as CSSProperties;
          const cls = [isLast(p) && 'last', stuck >= 0 && !dim.includes(p.seat) && 'champ'];
          return p.corner === null ? (
            <i key={`${p.cell}.${p.dir}`} className={cx('dmn-dom', p.dir, ...cls)} style={style}>
              <b />
            </i>
          ) : (
            <i key={`${p.cell}.c${p.corner}`} className={cx('dmn-dom l', ...cls)} style={style}>
              <DomL corner={p.corner} />
              {isLast(p) && <DomLRing corner={p.corner} />}
            </i>
          );
        })}
        {shown && myDir && shown.corner === null && <i className={cx('dmn-dom ghost', myDir)} style={{ ...place(shown.cell, myDir), '--dc': myColor } as CSSProperties} />}
        {shown && myDir && shown.corner !== null && (
          <i className="dmn-dom l ghost" style={{ ...spot(shown.cell, 2, 2), '--dc': myColor } as CSSProperties}>
            <DomL corner={shown.corner} ghost />
          </i>
        )}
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
    <div ref={ref} className={cx('dmn-wrap', kit && (kitCol ? 'kit-col' : 'kit-row'))}>
      <div className="dmn-mid">{side > 0 && board}</div>
      {kit && (
        <div className="dmn-kit" role="group" aria-label="Pick a piece" style={{ '--dc': myColor } as CSSProperties}>
          <button type="button" className={cx('dmn-pick', kind === 'domino' && 'on')} aria-pressed={kind === 'domino'} disabled={!live} onClick={() => choose('domino')}>
            <i className={cx('dmn-mini', myDir)} aria-hidden />
            <span>{myDir === 'across' ? 'Domino ↔' : 'Domino ↕'}</span>
          </button>
          <button type="button" className={cx('dmn-pick', kind === 'corner' && 'on')} aria-pressed={kind === 'corner'} disabled={!live} onClick={() => choose('corner')}>
            <DomL corner={turn} className="icon" />
            <span>L corner</span>
          </button>
          <button type="button" className="dmn-pick dmn-spin" disabled={!live || kind !== 'corner'} onClick={spin}>
            <span>⟳ Turn</span>
          </button>
        </div>
      )}
      <div className="dmn-bar">
        {live && ghost !== null ? (
          <>
            <button type="button" className="btn primary dmn-place" onClick={() => lay(ghost)}>
              {ghost.corner !== null ? 'Place L' : myDir === 'down' ? 'Place ↕' : 'Place ↔'}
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
