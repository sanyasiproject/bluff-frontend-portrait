// Ultimate Tic-Tac-Toe's sample board: a short real game, played by the game's own rule code (an impossible move throws), on the slate of the real board
import '../../styles/learn-uttt.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { UtttCore } from '../../offline/engine/games/uttt/core';

export const X_COLOR = '#ff5252';
export const O_COLOR = '#40c4ff';

export interface UtttScene {
  /** the game from its start, X first: "4.2 2.6" is small board 4, square 2, then board 2, square 6. Both count 0–8 from the top left */
  play?: string;
  /** only X marks and no game: what counts as a line */
  marks?: string;
  /** lines through squares: "3.3 3.5" */
  lines?: string[];
  /** an arrow from the last square to the small board it picks */
  send?: boolean;
  /** a square that is only thought about: its arrow is red */
  idea?: string;
  /** a square that is pressed and held: a pale sign, the arrow and a frame round the board it picks */
  hold?: string;
  /** locks on the small boards that are not open now */
  locks?: boolean;
  /** no small board glows */
  quiet?: boolean;
}

/** the selectors of a small board and of a square */
export const board = (b: number): string => `[data-ub="${b}"]`;
export const cell = (name: string): string => `[data-uc="${name}"]`;

const words = (s: string | undefined): string[] => (s ? s.split(' ') : []);
const parse = (name: string): [number, number] => [Number(name[0]), Number(name[2])];

/** the game after these moves */
export function replay(play: string | undefined): UtttCore {
  const core = new UtttCore();
  for (const name of words(play)) {
    const [b, c] = parse(name);
    if (!core.isLegal(b * 9 + c)) throw new Error(`${name} is not possible in ${play}`);
    core.play(b * 9 + c);
  }
  return core;
}

/** small boards won: yours and Asha's */
export function won(s: UtttScene): number[] {
  const boards = [...replay(s.play).boards];
  return [1, 2].map((side) => boards.filter((v) => v === side).length);
}

/** X or O as on the real board, drawn by hand */
function Mark({ side, big, fresh, pale }: { side: number; big?: boolean; fresh?: boolean; pale?: boolean }) {
  return (
    <svg className={cx('lxut-mark', big && 'big', fresh && 'fresh', pale && 'pale')} viewBox="0 0 100 100" style={{ '--c': side === 1 ? X_COLOR : O_COLOR } as CSSProperties} aria-hidden>
      {side === 1 ? (
        <>
          <path d="M22 20Q50 52 80 82" pathLength={1} />
          <path d="M79 21Q48 50 20 80" pathLength={1} />
        </>
      ) : (
        <path d="M50 16C72 15 84 32 84 50C84 70 68 85 49 84C29 83 16 68 16 49C17 30 31 17 52 18" pathLength={1} />
      )}
    </svg>
  );
}

// the drawing is 90 wide: small boards of 30 with a margin of 7%
const EDGE = 2.1;
const STEP = (30 - 2 * EDGE) / 3;
const midOfBoard = (b: number): [number, number] => [(b % 3) * 30 + 15, Math.floor(b / 3) * 30 + 15];
const midOfCell = (name: string): [number, number] => {
  const [b, c] = parse(name);
  return [(b % 3) * 30 + EDGE + ((c % 3) + 0.5) * STEP, Math.floor(b / 3) * 30 + EDGE + (Math.floor(c / 3) + 0.5) * STEP];
};

/** from a square to the small board with the same place; it stops before the middle, so the signs there stay readable */
function Arrow({ from, bad }: { from: string; bad?: boolean }) {
  const [x1, y1] = midOfCell(from);
  const [x2, y2] = midOfBoard(parse(from)[1]);
  const len = Math.hypot(x2 - x1, y2 - y1);
  // the square picks its own board: nothing to draw, that board glows
  if (len < 12) return null;
  const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
  const d = `M${x1 + ux * 5} ${y1 + uy * 5}L${x2 - ux * 9} ${y2 - uy * 9}`;
  const color = bad ? '#ff6b61' : '#ffe57f';
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="rgba(0,0,0,0.65)" strokeWidth="3.4" />
      <path d={d} stroke={color} strokeWidth="1.7" strokeDasharray="2.6 2.8" />
      <path d="M-2.6 -3.4L4 0L-2.6 3.4Z" transform={`translate(${x2 - ux * 8} ${y2 - uy * 8}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} fill={color} stroke="rgba(0,0,0,0.65)" strokeWidth="0.7" />
    </g>
  );
}

export function UtttScenes({ scene }: { scene: UtttScene }) {
  const core = replay(scene.play);
  const moves = words(scene.play);
  const last = moves[moves.length - 1];
  const drawn = new Set(words(scene.marks));
  const open = new Set(scene.quiet || scene.marks ? [] : core.activeBoards());
  const aim = scene.hold ? parse(scene.hold)[1] : -1;
  const line = core.bigLine();
  const lines = [...(scene.lines ?? []).map((l) => words(l).map(midOfCell)), ...(line ? [[midOfBoard(line[0]), midOfBoard(line[2])]] : [])];
  return (
    <div className="lxut" role="img" aria-label="Board" style={{ '--tc': core.toMove === 1 ? X_COLOR : O_COLOR } as CSSProperties}>
      <div className="lxut-big">
        <svg className="lxut-over" viewBox="0 0 90 90" aria-hidden>
          {scene.send && last && <Arrow from={last} />}
          {scene.hold && <Arrow from={scene.hold} />}
          {scene.idea && <Arrow from={scene.idea} bad />}
        </svg>
        {Array.from({ length: 9 }, (_, b) => {
          const owner = core.boards[b];
          return (
            <div key={b} data-ub={b} className={cx('lxut-small', open.has(b) && 'open', b === aim && 'sent', owner > 0 && 'done', owner === 3 && 'full')}>
              {Array.from({ length: 9 }, (_, c) => {
                const name = `${b}.${c}`;
                const who = drawn.has(name) ? 1 : core.cells[b * 9 + c];
                return (
                  <span key={c} data-uc={name} className={cx('lxut-cell', name === last && 'last')}>
                    {who > 0 && <Mark key={name === last ? moves.length : 'm'} side={who} fresh={name === last} />}
                    {scene.hold === name && <Mark side={core.toMove} pale />}
                  </span>
                );
              })}
              {(owner === 1 || owner === 2) && (
                <span className="lxut-stamp">
                  <Mark side={owner} big fresh={last !== undefined && parse(last)[0] === b} />
                </span>
              )}
              {scene.locks && !open.has(b) && <span className="lxut-lock">🔒</span>}
            </div>
          );
        })}
        <svg className="lxut-over" viewBox="0 0 90 90" aria-hidden>
          {lines.map(([[x1, y1], [x2, y2]], k) => (
            <path key={k} className={cx('lxut-line', line && 'big')} d={`M${x1} ${y1}L${x2} ${y2}`} pathLength={1} />
          ))}
        </svg>
      </div>
    </div>
  );
}
