import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { BINGO_LINES, BINGO_SIZE, BINGO_WORD } from '../../types';

// Bingo's ticket: printed B-I-N-G-O header, 5 × 5 numbers on paper, dabber ink (or my marker) on called ones, highlighter lines; also the mini tickets and balls

/** a line's ends on the 5 × 5 drawing, pushed a little past the end cells */
function lineEnds(idx: number): [number, number, number, number] {
  const l = BINGO_LINES[idx];
  const a = l[0];
  const b = l[l.length - 1];
  const x1 = (a % BINGO_SIZE) + 0.5;
  const y1 = Math.floor(a / BINGO_SIZE) + 0.5;
  const x2 = (b % BINGO_SIZE) + 0.5;
  const y2 = Math.floor(b / BINGO_SIZE) + 0.5;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const dx = ((x2 - x1) / len) * 0.3;
  const dy = ((y2 - y1) / len) * 0.3;
  return [x1 - dx, y1 - dy, x2 + dx, y2 + dy];
}

/** the marker stamps other than the ink dab, drawn on a 100 × 100 box; translucent so the number reads through */
const MARKS: Record<string, ReactNode> = {
  star: <path d="M50 4 L64.1 32.6 L95.7 37.2 L72.8 59.4 L78.2 90.8 L50 76 L21.8 90.8 L27.2 59.4 L4.3 37.2 L35.9 32.6 Z" />,
  heart: <path d="M50 90 C18 68 4 48 11 29 C18 12 40 10 50 27 C60 10 82 12 89 29 C96 48 82 68 50 90 Z" />,
  fire: (
    <>
      <path d="M50 96 C25 96 13 80 15 61 C17 45 29 37 31 20 C39 28 42 36 42 43 C47 31 53 17 51 3 C68 16 86 37 86 61 C86 81 73 96 50 96 Z" />
      <path className="core" d="M50 93 C38 93 31 85 32 75 C33 65 41 61 43 51 C49 58 52 63 52 69 C56 65 58 59 58 55 C66 63 69 71 68 77 C67 87 60 93 50 93 Z" />
    </>
  ),
};

export function BingoGrid({
  cells,
  called,
  lines = [],
  fresh,
  live,
  canTap,
  onCell,
  mini,
  gold,
  label,
  lit,
  className,
  marker,
}: {
  /** 25 cells, 0 empty */
  cells: readonly number[];
  called?: ReadonlySet<number>;
  /** completed lines (indexes into BINGO_LINES) */
  lines?: readonly number[];
  /** the number just called, re-keyed by its call so the stamp replays */
  fresh?: { num: number; seq: number } | null;
  live?: boolean;
  canTap?: (i: number) => boolean;
  onCell?: (i: number) => void;
  mini?: boolean;
  /** the winner's lines glow gold */
  gold?: boolean;
  label?: string;
  /** letters lit in the printed header; no header when undefined */
  lit?: number;
  className?: string;
  /** my marker design on my own card (GAME_LOOKS bingo): ink (the dab) when missing */
  marker?: string;
}) {
  const mark = marker ? MARKS[marker] : undefined;
  return (
    <div className={cx('bg-ticket', mini && 'mini', live && 'live', gold && 'gold', mark && `mk-${marker}`, className)}>
      {lit !== undefined && <BingoLetters n={lit} className="bg-head-band" />}
      <div className="bg-grid" role={mini ? 'img' : 'grid'} aria-label={label}>
        {cells.map((n, i) => {
          const hit = n > 0 && !!called?.has(n);
          const isFresh = hit && fresh?.num === n;
          const tappable = !mini && !!onCell && (canTap ? canTap(i) : true);
          const cls = cx('bg-cell', n === 0 && 'empty', hit && 'hit', isFresh && 'fresh', tappable && live && 'tap');
          const style = { '--k': (i % 5) + Math.floor(i / 5) } as CSSProperties;
          const body = (
            <>
              {hit && (
                <i key={isFresh ? `s${fresh!.seq}` : 's'} className="bg-stamp" aria-hidden>
                  {mark && (
                    <svg className="bg-mark" viewBox="0 0 100 100">
                      {mark}
                    </svg>
                  )}
                </i>
              )}
              {n > 0 && <span className="bg-num">{n}</span>}
            </>
          );
          if (mini || !onCell) {
            return (
              <span key={i} className={cls} style={style}>
                {body}
              </span>
            );
          }
          return (
            <button
              key={i}
              type="button"
              className={cls}
              style={style}
              disabled={!tappable}
              aria-label={n === 0 ? 'Empty cell' : hit ? `${n} called` : `${n}`}
              onClick={() => onCell(i)}
            >
              {body}
            </button>
          );
        })}
        {lines.length > 0 && (
          <svg className="bg-lines" viewBox={`0 0 ${BINGO_SIZE} ${BINGO_SIZE}`} aria-hidden>
            {lines.map((idx) => {
              const [x1, y1, x2, y2] = lineEnds(idx);
              return <line key={idx} className="bg-strike" x1={x1} y1={y1} x2={x2} y2={y2} style={{ transformOrigin: `${x1}px ${y1}px` }} />;
            })}
          </svg>
        )}
      </div>
    </div>
  );
}

/** B-I-N-G-O: one letter lit per completed line */
export function BingoLetters({ n, small, className }: { n: number; small?: boolean; className?: string }) {
  return (
    <span className={cx('bg-letters', small && 'small', className)} aria-label={`${Math.min(n, BINGO_WORD.length)} of 5 letters`}>
      {BINGO_WORD.split('').map((ch, i) => (
        <b key={`${i}-${i < n}`} className={cx('bg-letter', i < n && 'lit')} style={{ '--i': i } as CSSProperties} data-no-translate>
          {ch}
        </b>
      ))}
    </span>
  );
}

/** the numbers 1–25 in order, called ones stamped: what watchers see */
export const CALL_BOARD: readonly number[] = Array.from({ length: BINGO_SIZE * BINGO_SIZE }, (_, i) => i + 1);

/** a bingo ball's colour for a number, so recent calls are easy to tell apart */
export const BALL_HUES = ['#e2246f', '#f07a12', '#0a9e86', '#7446e8', '#1f7fdc'];
export const ballHue = (n: number) => BALL_HUES[(Math.max(1, n) - 1) % BALL_HUES.length];

/** a glossy bingo ball: coloured shell, white label with the number */
export function Ball({ n, size, className }: { n: number; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  return (
    <span className={cx('bg-ballx', size ?? 'md', className)} style={{ '--bh': ballHue(n) } as CSSProperties} data-no-translate>
      <b>{n}</b>
    </span>
  );
}
