// Chess's sample board: a position plus moves played through the game's own rule code (an impossible move throws). Dots, rings and crosses are the real legal moves
import '../../styles/learn-chess.css';
import type { CSSProperties } from 'react';
import { Position, parseSquare, squareName, type Move, type Piece, type Square } from '../../chess/position';
import { PieceSvg } from '../../games/chess/pieceArt';
import { cx } from '../../lib/cards';
import type { ChessVariant } from '../../types';

export interface ChessScene {
  fen: string;
  variant?: ChessVariant;
  /** moves played from there ("e2e4", "a7a8q", "N@f5"); the last one slides in */
  play?: string[];
  /** this piece is picked up: dots where it may go, rings where it may take, crosses where a king may not go */
  show?: string;
}

/** the selector of a square, "e4" */
export const sq = (name: string): string => `[data-sq="${name}"]`;

export function replay(s: ChessScene): { pos: Position; before: Position | null; last: Move | null } {
  let pos = Position.fromFen(s.fen, s.variant ?? 'standard');
  let before: Position | null = null;
  let last: Move | null = null;
  for (const u of s.play ?? []) {
    const m = pos.parseUci(u);
    if (!m || !pos.isLegal(m)) throw new Error(`${u} is not a legal move in ${s.fen}`);
    before = pos;
    pos = pos.play(m);
    last = m;
  }
  return { pos, before, last };
}

const same = (a: Piece | null, b: Piece | null) => a?.color === b?.color && a?.role === b?.role;
const colOf = (s: Square) => s % 8;
const rowOf = (s: Square) => 7 - Math.floor(s / 8);
/** the squares round this one */
const round = (s: Square): Square[] => Array.from({ length: 64 }, (_, t) => t).filter((t) => t !== s && Math.abs(colOf(t) - colOf(s)) <= 1 && Math.abs(rowOf(t) - rowOf(s)) <= 1);

/** what the last move did: who slid from where, and which pieces left the board */
function changes(before: Position | null, pos: Position, last: Move | null): { from: Map<Square, Square>; gone: Map<Square, Piece>; fresh: Set<Square> } {
  const from = new Map<Square, Square>();
  const gone = new Map<Square, Piece>();
  const fresh = new Set<Square>();
  if (!before || !last) return { from, gone, fresh };
  const a = before.board();
  const b = pos.board();
  const left = a.flatMap((p, s) => (p && !same(p, b[s]) ? [s] : []));
  const used = new Set<Square>();
  b.forEach((p, s) => {
    if (!p || same(p, a[s])) return;
    const src = left.find((t) => !used.has(t) && same(a[t], p)) ?? left.find((t) => t === last.from && a[t]?.color === p.color);
    if (src === undefined) fresh.add(s);
    else {
      used.add(src);
      from.set(s, src);
    }
  });
  for (const s of left) if (!used.has(s)) gone.set(s, a[s]!);
  return { from, gone, fresh };
}

export function ChessScenes({ scene }: { scene: ChessScene }) {
  const { pos, before, last } = replay(scene);
  const board = pos.board();
  const { from, gone, fresh } = changes(before, pos, last);
  const at = scene.show ? parseSquare(scene.show) : undefined;
  const dests = new Set(at === undefined ? [] : (pos.dests().get(at) ?? []));
  const takes = new Set(pos.legalMoves().flatMap((m) => (m.from === at && !m.drop && pos.isCapture(m) ? [m.to] : [])));
  const picked = at === undefined ? null : board[at];
  const crosses = new Set(at !== undefined && picked?.role === 'k' && pos.variant !== 'antichess' ? round(at).filter((t) => !dests.has(t) && board[t]?.color !== picked.color) : []);
  const king = pos.inCheck() ? pos.kingSquare(pos.turn) : undefined;
  const id = `${scene.fen}|${(scene.play ?? []).join(' ')}`;
  return (
    <div className="lxc" role="img" aria-label="Chess board">
      {Array.from({ length: 64 }, (_, i) => {
        const s = (7 - Math.floor(i / 8)) * 8 + (i % 8);
        const p = board[s];
        const src = from.get(s);
        const lost = gone.get(s);
        const name = squareName(s);
        return (
          <div key={s} data-sq={name} className={cx('lxc-sq', (colOf(s) + rowOf(s)) % 2 === 1 && 'dark', last && (s === last.from || s === last.to) && 'last', s === at && 'picked', s === king && 'check')}>
            {rowOf(s) === 7 && <i className="lxc-file">{name[0]}</i>}
            {colOf(s) === 0 && <i className="lxc-rank">{name[1]}</i>}
            {lost && (
              <span key={`x${id}`} className="lxc-piece gone">
                <PieceSvg role={lost.role} color={lost.color} />
              </span>
            )}
            {p && (
              <span
                key={src === undefined ? 'p' : id}
                className={cx('lxc-piece', src !== undefined && 'slide', fresh.has(s) && 'fresh')}
                style={src === undefined ? undefined : ({ '--dx': colOf(src) - colOf(s), '--dy': rowOf(src) - rowOf(s) } as CSSProperties)}
              >
                <PieceSvg role={p.role} color={p.color} />
              </span>
            )}
            {takes.has(s) ? <i className="lxc-ring" /> : dests.has(s) && !p && <i className="lxc-dot" />}
            {crosses.has(s) && <i className="lxc-no">✕</i>}
          </div>
        );
      })}
      {pos.variant === 'crazyhouse' && (
        <div className="lxc-pocket">
          <span aria-hidden>🎒</span>
          {(Object.entries(pos.pockets()?.w ?? {}) as [Piece['role'], number][]).flatMap(([role, n]) => Array.from({ length: n }, (_, k) => <PieceSvg key={role + k} role={role} color="w" />))}
        </div>
      )}
    </div>
  );
}
