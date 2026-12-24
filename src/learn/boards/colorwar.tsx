// Colour Wars's sample board: 4 by 4 cells that look like the game's own; every tap and every burst follows the game's rule (4 dots burst, 1 dot to each side), one wave a picture
import '../../styles/learn-colorwar.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { COLORWAR_BURST, COLORWAR_FIRST, PARTY_COLORS_8 } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmkbcd';

export interface Cell {
  /** whose cell (seat), -1 nobody's */
  owner: number;
  dots: number;
}

export interface ColorwarScene {
  size: number;
  cells: Cell[];
  /** white rings: the cells this player may tap now; `first`: any empty cell */
  live?: number;
  first?: boolean;
  /** whose turn it is: the edge of the board has their colour */
  turn?: number;
  /** the cell just tapped */
  tapped?: number;
  /** the cells that just burst: their dots fly to the sides. `was`: the board while they fly */
  burst?: { cells: number[]; seat: number; was: Cell[] };
  /** red crosses: not here */
  no?: string[];
  /** the position it began with: a new one is not a move */
  key?: string;
  /** how many pictures since then, so every burst plays again */
  n?: number;
}

const at = (name: string, size: number) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;
const nameOf = (i: number, size: number) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;

/** the selector of a cell ("B2"), and of the places for signs in its upper and lower right corner */
export const cell = (name: string): string => `[data-c="${name}"]`;
export const sign = (name: string, low?: boolean): string => `[data-${low ? 'l' : 's'}="${name}"]`;

/** a board as you see it: "y3" your cell with 3 dots, "a1" Asha's with 1 (r Ravi, m Meera), "." empty */
export function field(map: string, more: Partial<ColorwarScene> = {}): ColorwarScene {
  const cells = map.trim().split(/\s+/);
  return { size: Math.sqrt(cells.length), cells: cells.map((c) => (c === '.' ? { owner: -1, dots: 0 } : { owner: LETTERS.indexOf(c[0]), dots: Number(c[1]) })), key: cells.join(''), n: 0, ...more };
}

/** the cells beside one: up, down, left, right */
export function sides(size: number, i: number): number[] {
  const r = Math.floor(i / size);
  const c = i % size;
  return [r > 0 && i - size, r < size - 1 && i + size, c > 0 && i - 1, c < size - 1 && i + 1].filter((x): x is number => x !== false);
}

const next = (s: ColorwarScene, cells: Cell[]): ColorwarScene => ({ size: s.size, cells, key: s.key, n: (s.n ?? 0) + 1 });

/** a tap: the first one puts 3 dots on an empty cell, later ones 1 more dot on a cell of your own */
export function tap(s: ColorwarScene, seat: number, name: string): ColorwarScene {
  const i = at(name, s.size);
  const first = s.cells.every((c) => c.owner !== seat);
  if (s.cells[i].owner !== (first ? -1 : seat)) throw new Error(`seat ${seat} cannot tap ${name}`);
  return { ...next(s, s.cells.map((c, k) => (k === i ? { owner: seat, dots: first ? COLORWAR_FIRST : c.dots + 1 } : c))), tapped: i, turn: seat };
}

/** the cells with 4 dots or more: they burst together. Nothing bursts any more when only one colour is left */
export const ripe = (s: ColorwarScene, seat: number): number[] => (s.cells.some((c) => c.owner >= 0 && c.owner !== seat) ? s.cells.flatMap((c, i) => (c.dots >= COLORWAR_BURST ? [i] : [])) : []);

/** one wave: every full cell empties, and each cell beside it gets 1 dot and the player's colour */
export function burst(s: ColorwarScene, seat: number): ColorwarScene {
  const full = ripe(s, seat);
  if (full.length === 0) throw new Error('no cell bursts here');
  const was = s.cells.map((c, i) => (full.includes(i) ? { owner: -1, dots: 0 } : c));
  const cells = [...was];
  for (const i of full) for (const j of sides(s.size, i)) cells[j] = { owner: seat, dots: cells[j].dots + 1 };
  return { ...next(s, cells), turn: seat, burst: { cells: full, seat, was } };
}

/** the same board a moment later: nothing flies any more */
export const calm = (s: ColorwarScene): ColorwarScene => ({ ...s, burst: undefined, tapped: undefined });

/** a player leaves: their cells are empty */
export const leave = (s: ColorwarScene, seat: number): ColorwarScene => next(s, s.cells.map((c) => (c.owner === seat ? { owner: -1, dots: 0 } : c)));

/** how many cells each player has now */
export const count = (s: ColorwarScene, players = 2): number[] => Array.from({ length: players }, (_, seat) => s.cells.filter((c) => c.owner === seat).length);

/** "+1" on every cell a player got and "−1" on every one they lost (in the middle of a cell that burst), flying to their number */
export const signs = (from: ColorwarScene, to: ColorwarScene): LearnPop[] =>
  to.cells.flatMap((c, i) => {
    const was = from.cells[i].owner;
    if (was === c.owner) return [];
    const name = nameOf(i, to.size);
    return [...(c.owner >= 0 ? [{ at: sign(name), text: '+1', seat: c.owner }] : []), ...(was >= 0 ? [{ at: c.owner < 0 ? cell(name) : sign(name, true), text: '−1', seat: was }] : [])];
  });

/** where the dots sit in a cell (percent), for 1 to 5 dots */
const SPOTS: [number, number][][] = [
  [],
  [[50, 50]],
  [[32, 50], [68, 50]],
  [[50, 31], [31, 65], [69, 65]],
  [[32, 32], [68, 32], [32, 68], [68, 68]],
  [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
];

function CellFace({ cell: c, className }: { cell: Cell; className?: string }) {
  return (
    <div
      className={cx('lxcw-cell', c.owner >= 0 && 'owned', c.dots === COLORWAR_BURST - 1 && 'hot', c.dots >= COLORWAR_BURST && 'full', className)}
      style={{ '--pc': PARTY_COLORS_8[c.owner] ?? 'transparent' } as CSSProperties}
    >
      <i className="lxcw-tile" />
      {(SPOTS[c.dots] ?? []).map(([x, y], k) => (
        <i key={k} className="lxcw-dot" style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
    </div>
  );
}

export function ColorwarScenes({ scene: s }: { scene: ColorwarScene }) {
  const place = (i: number, more?: object) => ({ '--c': i % s.size, '--r': Math.floor(i / s.size), ...more }) as CSSProperties;
  const flies = (s.burst?.cells ?? []).flatMap((i) => sides(s.size, i).map((j) => ({ i, j, dx: (j % s.size) - (i % s.size), dy: Math.floor(j / s.size) - Math.floor(i / s.size) })));
  const turn = s.turn ?? s.live;
  return (
    <div key={s.key} className={cx('lxcw', s.size > 5 && 'small')} role="img" aria-label="Board" style={{ '--n': s.size, ...(turn !== undefined && { '--rim': PARTY_COLORS_8[turn] }) } as CSSProperties}>
      <div className="lxcw-in">
        {s.cells.map((c, i) => {
          const can = s.live !== undefined && (s.first ? c.owner < 0 : c.owner === s.live);
          // a dot is on its way here: the old cell stays until it lands
          const was = flies.some((f) => f.j === i) ? s.burst!.was[i] : undefined;
          return (
            <div key={i} data-c={nameOf(i, s.size)} className="lxcw-spot" style={place(i)}>
              <i className="lxcw-tile" />
              {was && was.owner >= 0 && <CellFace key={`w${s.n}`} cell={was} className="was" />}
              {(c.owner >= 0 || can) && (
                <CellFace key={was || s.tapped === i ? s.n : 'c'} cell={c} className={cx(can && 'live', was && (was.owner === c.owner ? 'land' : 'flip'), s.tapped === i && 'tap')} />
              )}
              <i className="lxcw-sign" data-s={nameOf(i, s.size)} />
              <i className="lxcw-sign low" data-l={nameOf(i, s.size)} />
            </div>
          );
        })}
        {s.burst?.cells.map((i) => (
          <i key={`b${s.n}-${i}`} className="lxcw-boom" style={place(i)} />
        ))}
        {flies.map(({ i, j, dx, dy }) => (
          <span key={`f${s.n}-${i}-${j}`} className="lxcw-fly" style={place(i, { '--dx': dx, '--dy': dy, '--rot': `${dx ? (dx > 0 ? 0 : 180) : dy * 90}deg`, '--pc': PARTY_COLORS_8[s.burst!.seat] })}>
            <svg className="lxcw-arrow" viewBox="0 0 20 20" aria-hidden>
              <path d="M2 7.5h7V3l9 7-9 7v-4.5H2Z" />
            </svg>
            <span className="lxcw-move">
              <i className="lxcw-dot" />
            </span>
          </span>
        ))}
        {s.no?.map((name) => (
          <span key={name} className={cx('lxcw-no', s.cells[at(name, s.size)].dots > 0 && 'on')} style={place(at(name, s.size))} aria-hidden>
            <b>✕</b>
          </span>
        ))}
      </div>
    </div>
  );
}
