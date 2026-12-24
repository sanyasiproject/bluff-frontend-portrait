// Five in a Row's sample board: drawn like the game's own (warm wood, ink lines, glossy stones). A position is the real order of play, so the first stone is always on the middle point
import '../../styles/learn-gomoku.css';
import type { CSSProperties } from 'react';
// lines are counted the same way in both games, and this file is the same in both apps
import { runAt } from '../../games/sikka/lib';
import { cx } from '../../lib/cards';
import { gomokuCentre, gomokuSizeOf, gomokuWinOf, PARTY_COLORS_8 } from '../../types';

export interface GomokuScene {
  /** points on each side */
  size: number;
  /** stones in a line that win: 5, or 4 with many players */
  win: number;
  /** row by row from the top: -1 free, else the seat whose stone it is */
  cells: number[];
  /** the stone put down now */
  last?: number;
  /** a stone you tapped once: faint, until the second tap */
  ghost?: string;
  /** points this player wants ("7-5"): faint stones */
  wish?: [seat: number, ...points: string[]];
  /** the first stone must go on the middle point */
  middle?: boolean;
  /** numbers on stones */
  tags?: Record<string, string>;
  /** a closer look at the middle, as after two quick taps */
  zoom?: true;
}

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const SIZE = 9;

/** "7-5": column 7 from the left, height 5 from the bottom */
const at = (size: number, point: string) => {
  const [col, up] = point.split('-').map(Number);
  return (size - up) * size + col - 1;
};
const nameOf = (size: number, i: number) => `${(i % size) + 1}-${size - Math.floor(i / size)}`;

/** the selector of a point */
export const pt = (point: string): string => `[data-pt="${point}"]`;

export const board = (more: Partial<GomokuScene> = {}): GomokuScene => {
  const size = more.size ?? SIZE;
  return { size, win: 5, cells: Array.from({ length: size * size }, () => -1), ...more };
};

/** the player puts a stone on a free point */
export function put(s: GomokuScene, seat: number, point: string): GomokuScene {
  const i = at(s.size, point);
  if (s.cells[i] !== -1) throw new Error(`${point} is taken`);
  return { size: s.size, win: s.win, cells: s.cells.map((c, k) => (k === i ? seat : c)), last: i };
}

/** the stones in the order they were put down, players in turn; `first` starts */
export function play(moves: string, { players = 2, first = 0, ...more }: Partial<GomokuScene> & { players?: number; first?: number } = {}): GomokuScene {
  const list = moves.split(' ');
  return { ...list.reduce((s, m, i) => put(s, (first + i) % players, m), board(more)), last: undefined };
}

/** a picture row by row from the top: y your stone, a Asha's, "." free */
export function picture(rows: string): GomokuScene {
  const cells = [...rows.replace(/\s/g, '')].map((c) => 'ya'.indexOf(c));
  return board({ size: Math.sqrt(cells.length), cells });
}

/** a room's real board after everyone's first stone */
export function realBoard(players: number): GomokuScene {
  const size = gomokuSizeOf(players);
  const c = (size + 1) / 2;
  const ways = [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [0, -2]];
  return play(ways.slice(0, players).map(([x, y]) => `${c + x}-${c + y}`).join(' '), { players, size, win: gomokuWinOf(players) });
}

/** the line that wins, through the stone put down now */
export function winOf(s: GomokuScene): number[] | null {
  if (s.last === undefined) return null;
  const run = runAt(s.cells, s.size, s.size, s.last);
  return run.length >= s.win ? run : null;
}

/** everyone's longest line, as the number on their seat in the game */
export const longest = (s: GomokuScene, players = 2): number[] =>
  Array.from({ length: players }, (_, p) => Math.max(0, ...s.cells.map((c, i) => (c === p ? runAt(s.cells, s.size, s.size, i).length : 0))));

const ID = 'lxgom';
const PAD = 0.85;
const colour = (seat: number) => PARTY_COLORS_8[seat % PARTY_COLORS_8.length];

/** the dots on the lines, as on the real boards; the small sample boards have the middle and four round it */
function stars(size: number): number[] {
  const m = (size - 1) / 2;
  const ks = size >= 15 ? [3, m, size - 4] : size >= 9 ? [2, size - 3] : [];
  return [...new Set([gomokuCentre(size), ...ks.flatMap((r) => ks.map((c) => r * size + c))])];
}

/** faint grain of the wood */
const grain = (size: number) =>
  Array.from({ length: 9 }, (_, i) => {
    const y = ((i + 0.5) / 9) * (size - 1 + PAD * 2) - PAD;
    return `M${-PAD} ${y}C${size * 0.3} ${y - 0.2} ${size * 0.6} ${y + 0.24} ${size - 1 + PAD} ${y - 0.1}`;
  }).join('');

export function GomokuScenes({ scene: s }: { scene: GomokuScene }) {
  const { size, cells, last } = s;
  const W = size - 1 + PAD * 2;
  // two quick taps show the middle 2.2 times as big, like the real board
  const view = s.zoom ? [(W - W / 2.2) / 2 - PAD, (W - W / 2.2) / 2 - PAD, W / 2.2, W / 2.2] : [-PAD, -PAD, W, W];
  const xy = (i: number) => ({ x: i % size, y: Math.floor(i / size) });
  const place = (i: number) => `translate(${xy(i).x} ${xy(i).y})`;
  const win = winOf(s);
  const [a, b] = win ? [xy(win[0]), xy(win[win.length - 1])] : [];
  const [wisher, ...wished] = s.wish ?? [0];
  const faint = (i: number, seat: number, cls: string) => (
    <g key={`${cls}${i}`} transform={place(i)} className={cls} style={{ '--c': colour(seat) } as CSSProperties}>
      <circle r={0.44} />
    </g>
  );
  return (
    <div className="lxgom">
      <svg viewBox={view.join(' ')} role="img" aria-label="Board">
        <defs>
          {PARTY_COLORS_8.map((c, i) => (
            <radialGradient key={c} id={`${ID}-${i}`} cx="0.36" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.18" stopColor={c} />
              <stop offset="0.85" stopColor={c} />
              <stop offset="1" stopColor="#000" stopOpacity="0.55" />
            </radialGradient>
          ))}
        </defs>
        <path className="lxgom-grain" d={grain(size)} />
        <path className="lxgom-lines" d={Array.from({ length: size }, (_, i) => `M0 ${i}H${size - 1}M${i} 0V${size - 1}`).join('')} />
        <path className="lxgom-edge" d={`M0 0H${size - 1}V${size - 1}H0Z`} />
        {stars(size).map((i) => (
          <circle key={i} className="lxgom-star" cx={xy(i).x} cy={xy(i).y} r={0.11} />
        ))}
        {/* every point can be pointed at */}
        {cells.map((_, i) => (
          <circle key={i} data-pt={nameOf(size, i)} cx={xy(i).x} cy={xy(i).y} r={0.44} fill="transparent" />
        ))}
        {s.middle && faint(gomokuCentre(size), 0, 'lxgom-middle')}
        {cells.map((seat, i) => {
          if (seat < 0) return null;
          const tag = s.tags?.[nameOf(size, i)];
          return (
            <g key={`${i}${i === last ? 'f' : ''}`} transform={place(i)}>
              <g className={cx('lxgom-stone', i === last && 'fresh', win && !win.includes(i) && !tag && 'dim', win?.includes(i) && 'won')}>
                <circle r={0.44} cy={0.07} fill="rgba(40,20,0,.45)" />
                <circle r={0.44} fill={`url(#${ID}-${seat % PARTY_COLORS_8.length})`} />
                <ellipse rx={0.2} ry={0.12} cx={-0.13} cy={-0.18} fill="#fff" opacity={0.55} />
                {tag && (
                  <text className="lxgom-tag" y={0.19} data-no-translate>
                    {tag}
                  </text>
                )}
              </g>
            </g>
          );
        })}
        {wished.map((p) => faint(at(size, p), wisher, 'lxgom-wish'))}
        {s.ghost && faint(at(size, s.ghost), 0, 'lxgom-ghost')}
        {last !== undefined && !win && !s.tags?.[nameOf(size, last)] && <circle key={`l${last}`} className="lxgom-last" cx={xy(last).x} cy={xy(last).y} r={0.24} />}
        {a && b && <path key={`w${win!.join()}`} className="lxgom-strike" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} pathLength={1} />}
      </svg>
    </div>
  );
}
