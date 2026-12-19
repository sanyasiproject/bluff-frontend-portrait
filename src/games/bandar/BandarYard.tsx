// The Bandar Aaya! courtyard for both apps: grass squares on felt, tree trunks, gates, monkey homes, mangoes, kids and monkeys sliding between squares
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { BANDAR_BANANA_RADIUS, gridKing, type BandarKid, type BandarMonkey } from '../../types';
import { MOVE_NAMES } from './bits';

export interface BandarPop {
  cell: number;
  text: string;
  tone: 'good' | 'bad' | 'gold';
}

interface Props {
  size: number;
  trees: readonly boolean[];
  gates: readonly number[];
  homes: readonly number[];
  mangoes: readonly number[];
  kids: readonly BandarKid[];
  monkeys: readonly BandarMonkey[];
  colors: readonly string[];
  marks: readonly string[];
  /** my seat, -1 for watchers */
  me: number;
  /** cells I may move to this round: cell -> move index */
  targets?: Map<number, number>;
  sel?: number | null;
  /** each monkey's next cell for my picked move (dashed ghosts) */
  ghosts?: readonly number[] | null;
  danger?: boolean;
  /** my banana's reach: monkeys within 4 of this cell sit out */
  pinFrom?: number | null;
  /** the reveal's pops, re-keyed each round */
  pops?: { key: number; list: BandarPop[] } | null;
  onTap?: (cell: number) => void;
  label?: string;
  small?: boolean;
}

const at = (size: number, cell: number) => ({ '--r': Math.floor(cell / size), '--c': cell % size }) as CSSProperties;
/** the arrow from a monkey to its next cell */
const arrowOf = (size: number, from: number, to: number): string => {
  const dr = Math.sign(Math.floor(to / size) - Math.floor(from / size));
  const dc = Math.sign((to % size) - (from % size));
  return dr < 0 ? '↑' : dr > 0 ? '↓' : dc < 0 ? '←' : dc > 0 ? '→' : '';
};

export function BandarYard({ size, trees, gates, homes, mangoes, kids, monkeys, colors, marks, me, targets, sel = null, ghosts, danger, pinFrom = null, pops, onTap, label = 'Courtyard', small }: Props) {
  const mango = new Set(mangoes);
  const homeSet = new Set(homes);
  const ghostSet = new Set(ghosts ? ghosts.filter((c, j) => c !== monkeys[j]?.cell) : []);
  // kids sharing a square sit side by side
  const shared = new Map<number, number>();
  const offsetOf = kids.map((k) => {
    if (k.cell < 0) return 0;
    const n = shared.get(k.cell) ?? 0;
    shared.set(k.cell, n + 1);
    return n;
  });
  const cells = Array.from({ length: size * size }, (_, i) => i);
  return (
    <div className={cx('bn-yard', small && 'small')} style={{ '--n': size } as CSSProperties} aria-label={label}>
      {cells.map((i) => {
        const gate = gates.indexOf(i);
        const move = targets?.get(i);
        const can = move !== undefined;
        const pin = pinFrom !== null && pinFrom >= 0 && gridKing(size, pinFrom, i) <= BANDAR_BANANA_RADIUS;
        return (
          <button
            key={i}
            type="button"
            className={cx('bn-cell', (Math.floor(i / size) + (i % size)) % 2 === 1 && 'alt', trees[i] && 'tree', gate >= 0 && 'gate', can && 'can', sel === i && 'sel', sel === i && danger && 'bad', pin && 'pin', ghostSet.has(i) && 'ghost')}
            style={gate >= 0 ? ({ '--pc': colors[gate] } as CSSProperties) : undefined}
            disabled={!can || !onTap}
            tabIndex={can && onTap ? 0 : -1}
            aria-label={can ? `Move ${MOVE_NAMES[move]}` : undefined}
            aria-hidden={can ? undefined : true}
            onClick={() => can && onTap?.(i)}
          >
            {trees[i] && <i className="bn-tree">🌳</i>}
            {!trees[i] && homeSet.has(i) && <i className="bn-home" />}
            {mango.has(i) && <i className="bn-mango">🥭</i>}
          </button>
        );
      })}
      <div className="bn-pieces" aria-hidden>
        {monkeys.map((m, j) => {
          const to = ghosts?.[j];
          const arrow = to !== undefined && to !== m.cell ? arrowOf(size, m.cell, to) : '';
          return (
            <span key={`m${j}`} className={cx('bn-piece bn-monkey', m.pinned > 0 && 'pinned')} style={at(size, m.cell)}>
              <i className="bn-face">🐒</i>
              {m.pinned > 0 && <b className="bn-pin">{`🍌${m.pinned}`}</b>}
              {arrow && <b className="bn-arrow">{arrow}</b>}
            </span>
          );
        })}
        {kids.map((k, s) =>
          k.cell < 0 ? null : (
            <span key={`k${s}`} className={cx('bn-piece bn-kid', s === me && 'me', offsetOf[s] > 0 && 'twin')} style={{ ...at(size, k.cell), '--pc': colors[s] } as CSSProperties}>
              <i className="bn-kidface">{marks[s]}</i>
            </span>
          ),
        )}
        {pops?.list.map((p, i) => (
          <span key={`${pops.key}-${i}`} className={cx('bn-piece bn-pop', p.tone)} style={at(size, p.cell)}>
            <b>{p.text}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
