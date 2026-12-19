// Domineering: a slate board of squares, dominoes in each player's colour (2 or 4 seats); tap a square for a ghost domino my way, then Place (tap again too when the phone's "Tap again to place" is on)
// With corners on, an L corner too; with Both ways, Down ↕ / Across ↔ for the domino (the piece switch by the board)
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { useTapAgainToPlace } from '../../lib/tapPlace';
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

/** every square a domino laid `dir` could still cover */
function fitSquares(cells: readonly number[], size: number, dir: DomDir): Set<number> {
  const s = new Set<number>();
  for (let c = 0; c < size * size; c++)
    if (domFits(cells, size, c, dir)) {
      s.add(c);
      s.add(domPartner(c, size, dir));
    }
  return s;
}

const otherWay = (d: DomDir): DomDir => (d === 'down' ? 'across' : 'down');
const DOM_WAYS: readonly DomDir[] = ['down', 'across'];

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

/** the ghost: a domino (corner null) laid `dir`, or an L, and the square tapped for it */
interface Pick {
  cell: number;
  corner: DomineeringCorner | null;
  at: number;
  dir: DomDir;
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
  /** Both ways: my domino goes down or across, picked on the piece switch (myDir is only the first pick) */
  both?: boolean;
  /** dir: the way the domino is laid (my own way unless Both ways) */
  onPlace?: (cell: number, dir: DomDir) => void;
  onCorner?: (cell: number, corner: DomineeringCorner) => void;
  /** a tap where nothing fits: the domino (laid `dir`), the L, or no other turn of the L */
  onNope?: (why: 'domino' | 'corner' | 'turn', dir: DomDir) => void;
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

export function DomBoard({ size, cells, colors, dirs, last, live, myDir, mySeat, laid, corners, both, onPlace, onCorner, onNope, onPick, stuck = -1, lost, info, mini, ghost: still }: Props) {
  const [ghost, setGhost] = useState<Pick | null>(null);
  // corners on: the piece I lay and the L's turn (kept from turn to turn)
  const [kind, setKind] = useState<'domino' | 'corner'>('domino');
  const [turn, setTurn] = useState<DomineeringCorner>(2);
  // Both ways: the way my domino goes (kept from turn to turn)
  const [way, setWay] = useState<DomDir>(myDir ?? 'down');
  const dir: DomDir | null = myDir && (both ? way : myDir);
  // off (the default): a tap only shows the piece, Place lays it; a tap on the ghost nudges Place
  const [tapAgain, setTapAgain] = useTapAgainToPlace();
  const [nudge, setNudge] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const kit = (!!corners || !!both) && !mini && !!myDir;
  // the piece switch goes beside the board or under it, whichever leaves the bigger board
  const colSide = Math.min(box.w - KIT_W, box.h - BAR);
  const rowSide = Math.min(box.w, box.h - BAR - KIT_H);
  const kitCol = colSide >= rowSide;
  const side = Math.max(0, Math.floor(kit ? Math.max(colSide, rowSide) : Math.min(box.w, box.h - BAR)));
  const seq = last?.seq ?? 0;
  useEffect(() => setGhost(null), [seq, live]);
  const pieces = useMemo(() => shapes(laid, cells, size, (s) => dirs[s] ?? 'down'), [laid, cells, size, dirs]);
  const lMode = !!corners && kind === 'corner';
  // squares my domino could still cover (each way), and those some L could; the rest are dimmed on my turn
  const ways = useMemo(() => (myDir ? { down: fitSquares(cells, size, 'down'), across: fitSquares(cells, size, 'across') } : null), [myDir, cells, size]);
  const domSquares = ways && dir ? ways[dir] : NONE;
  const lSquares = useMemo(() => (corners ? cornerSquares(cells, size) : NONE), [corners, cells, size]);
  const usable = !live || !myDir ? NONE : lMode ? lSquares : domSquares;
  // my turn starts on a piece (or way) with no room left: switch to one that has room
  useEffect(() => {
    if (!live || !kit || !dir || !ways) return;
    const flip = both && ways[otherWay(dir)].size > 0;
    if (kind === 'corner' && lSquares.size === 0) {
      if (domSquares.size > 0 || flip) setKind('domino');
      if (domSquares.size === 0 && flip) setWay(otherWay(dir));
    }
    if (kind === 'domino' && domSquares.size === 0) {
      if (flip) setWay(otherWay(dir));
      else if (lSquares.size > 0) setKind('corner');
    }
  }, [live, seq]);
  const shown: Pick | null = still !== undefined ? { cell: still, corner: null, at: still, dir: myDir ?? 'down' } : ghost;
  const squaresOf = (g: Pick): number[] => (g.corner !== null ? (domineeringCornerCells(size, g.cell, g.corner) ?? []) : [g.cell, domPartner(g.cell, size, g.dir)]);
  const dim = lost ?? [stuck];
  const pickAt = (i: number, as: 'domino' | 'corner', d: DomDir | null = dir): Pick | null => {
    if (!myDir || !d) return null;
    if (as === 'corner') {
      const l = cornerPick(cells, size, i, turn);
      return l && { ...l, at: i, dir: d };
    }
    const at = [i, i - (d === 'down' ? size : 1)].find((c) => domFits(cells, size, c, d));
    return at === undefined ? null : { cell: at, corner: null, at: i, dir: d };
  };
  const show = (g: Pick) => {
    onPick?.();
    setNudge(0);
    if (g.corner !== null) setTurn(g.corner);
    setGhost(g);
  };
  const lay = (g: Pick) => (g.corner === null ? onPlace?.(g.cell, g.dir) : onCorner?.(g.cell, g.corner));
  const tap = (i: number) => {
    if (!live || !myDir || !dir) return;
    // a tap on the ghost lays it only with "Tap again to place" on
    if (ghost && squaresOf(ghost).includes(i)) return tapAgain ? lay(ghost) : setNudge((n) => n + 1);
    const g = pickAt(i, lMode ? 'corner' : 'domino');
    if (!g) return onNope?.(lMode ? 'corner' : 'domino', dir);
    show(g);
  };
  // the switch: the ghost moves to the other piece (or way) on the same square when it fits there
  const choose = (k: 'domino' | 'corner', d: DomDir = way) => {
    if (k === kind && (k === 'corner' || !both || d === way)) return;
    setKind(k);
    if (both && k === 'domino') setWay(d);
    const g = ghost && live ? pickAt(ghost.at, k, both && k === 'domino' ? d : dir) : null;
    if (g) show(g);
    else setGhost(null);
  };
  // ⟳ Turn: the next turn of the L that fits on the tapped square (no ghost yet: just the next turn)
  const spin = () => {
    if (!ghost || ghost.corner === null) return setTurn((t) => ((t + 1) % 4) as DomineeringCorner);
    const l = nextFit(cells, size, ghost.at, ghost.corner);
    if (l) show({ ...l, at: ghost.at, dir: ghost.dir });
    else onNope?.('turn', ghost.dir);
  };
  const spot = (cell: number, w: number, h: number): CSSProperties => ({
    left: `${((cell % size) / size) * 100}%`,
    top: `${(Math.floor(cell / size) / size) * 100}%`,
    width: `${(w * 100) / size}%`,
    height: `${(h * 100) / size}%`,
  });
  const place = (cell: number, d: DomDir) => spot(cell, d === 'across' ? 2 : 1, d === 'down' ? 2 : 1);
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
        {shown && myDir && shown.corner === null && <i className={cx('dmn-dom ghost', shown.dir)} style={{ ...place(shown.cell, shown.dir), '--dc': myColor } as CSSProperties} />}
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
        <div className={cx('dmn-kit', both && corners && 'many')} role="group" aria-label="Pick a piece" style={{ '--dc': myColor } as CSSProperties}>
          {both ? (
            DOM_WAYS.map((d) => (
              <button key={d} type="button" className={cx('dmn-pick', kind === 'domino' && way === d && 'on')} aria-pressed={kind === 'domino' && way === d} disabled={!live} onClick={() => choose('domino', d)}>
                <i className={cx('dmn-mini', d)} aria-hidden />
                <span>{d === 'across' ? 'Across ↔' : 'Down ↕'}</span>
              </button>
            ))
          ) : (
            <button type="button" className={cx('dmn-pick', kind === 'domino' && 'on')} aria-pressed={kind === 'domino'} disabled={!live} onClick={() => choose('domino')}>
              <i className={cx('dmn-mini', myDir)} aria-hidden />
              <span>{myDir === 'across' ? 'Domino ↔' : 'Domino ↕'}</span>
            </button>
          )}
          {corners && (
            <>
              <button type="button" className={cx('dmn-pick', kind === 'corner' && 'on')} aria-pressed={kind === 'corner'} disabled={!live} onClick={() => choose('corner')}>
                <DomL corner={turn} className="icon" />
                <span>L corner</span>
              </button>
              <button type="button" className="dmn-pick dmn-spin" disabled={!live || kind !== 'corner'} onClick={spin}>
                <span>⟳ Turn</span>
              </button>
            </>
          )}
        </div>
      )}
      <div className="dmn-bar">
        {live && ghost !== null ? (
          <>
            <button key={nudge} type="button" className={cx('btn primary dmn-place', nudge > 0 && 'nudge')} onClick={() => lay(ghost)}>
              {ghost.corner !== null ? 'Place L' : ghost.dir === 'down' ? 'Place ↕' : 'Place ↔'}
            </button>
            <button type="button" className="btn dmn-x" aria-label="Cancel" onClick={() => setGhost(null)}>
              ✕
            </button>
            {/* this phone's "Tap again to place" (no per-game row in the table menu) */}
            <button type="button" className={cx('dmn-tap2', tapAgain && 'on')} aria-pressed={tapAgain} title="Off: lay pieces with the Place button" onClick={() => setTapAgain(!tapAgain)}>
              <small>Tap again to place</small>
              <b>{tapAgain ? 'On' : 'Off'}</b>
            </button>
          </>
        ) : (
          info
        )}
      </div>
    </div>
  );
}
