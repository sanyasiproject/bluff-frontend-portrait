// The sample table of the coin piles: the game's own coins, piles and take buttons (games/mindkit) on its felt. Nim here; Wythoff's sample uses it too
import '../../styles/learn-nim.css';
import { Fragment, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { EDGE, FACE, PileSlot, PITCH, towersOf } from '../../games/mindkit/coins';
import { CountDock } from '../../games/mindkit/Dock';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { cx } from '../../lib/cards';
import { PARTY_COLORS } from '../../types';
import { calmMotion } from '../Overlay';
import { Pace } from '../player';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

/** coins from these piles (0 is the first), so many from each */
export interface Coins {
  from: number[];
  count: number;
}

export interface NimScene {
  piles: number[];
  /** how many play: you, Asha, Ravi, Meera; 0: only the piles */
  players: number;
  /** whose turn it is, by seat; null: nobody's */
  turn: number | null;
  /** 2 vs 2: you and Ravi, Asha and Meera */
  teams?: boolean;
  /** the most coins a turn may take; without it any number */
  max?: number;
  /** how many takes so far, and the ones this picture shows */
  moves: number;
  takes?: (Coins & { seat: number })[];
  /** the coins you picked but have not taken yet; `each`: another number from each pile */
  pick?: Coins & { each?: number[] };
  /** the buttons under the piles, or the words what to tap */
  dock?: boolean;
  /** the room's rule, as the table writes it */
  rule?: string;
  /** beside a name: 🏆, 🥇, ❌, 👋 */
  marks?: Record<number, string>;
  /** no longer playing, by seat */
  out?: number[];
  /** seconds left on the clock */
  clock?: number;
  /** the words under the piles */
  names?: string[];
  /** the most coins a pile has in this case, so the coins keep their size */
  tall?: number;
  /** the case it belongs to */
  key?: string;
}

/** the selectors of a pile, one of its coins (0 is the lowest), the place the finger taps, a player's name, the rule and the buttons */
export const pile = (i: number): string => `[data-pile="${i}"]`;
export const coin = (i: number, n: number): string => `${pile(i)} .mk-coin:nth-of-type(${n + 2})`;
export const tip = (i: number): string => `[data-tip="${i}"]`;
export const who = (seat: number): string => `[data-who="${seat}"]`;
export const RULE = '.mk-rule';
export const coins = (i: number): string => `${pile(i)} .mk-pile`;
export const MORE = '.mk-stepper .mk-btn:last-child';
export const GO = '[data-tip="go"]';

/** the piles at the start of a case */
export const table = (piles: number[], more: Partial<NimScene> = {}): NimScene => ({ piles, players: 2, turn: 0, moves: 0, ...more });

/** the next player still in, round the table */
function after(s: NimScene, seat: number): number {
  for (let k = 1; k <= s.players; k++) if (!s.out?.includes((seat + k) % s.players)) return (seat + k) % s.players;
  return seat;
}

/** one take by the player whose turn it is, as the server does it; then it is the next player's turn. `more`: the take before stays in the picture */
export function take(s: NimScene, from: number | number[], count: number, more = false): NimScene {
  const seat = s.turn ?? 0;
  const at = [from].flat();
  if (count < 1 || at.some((i) => count > Math.min(s.piles[i], s.max ?? s.piles[i]))) throw new Error(`sample: ${count} coins from ${at.join('+')} of ${s.piles.join(',')}`);
  const piles = s.piles.map((n, i) => (at.includes(i) ? n - count : n));
  return { ...s, piles, moves: s.moves + 1, takes: [...(more ? (s.takes ?? []) : []), { seat, from: at, count }], turn: piles.some((n) => n > 0) ? after(s, seat) : null, pick: undefined };
}

const colorOf = (s: NimScene, seat: number): string => (s.teams ? TEAM_COLORS[seat % 2] : PARTY_COLORS[seat]);

/** true for a moment after a take: its coins fly off (not when a case opens) */
function useFresh(id: number): boolean {
  const [seen, setSeen] = useState(id);
  const pace = useContext(Pace);
  useEffect(() => {
    if (id === seen) return;
    const t = window.setTimeout(() => setSeen(id), calmMotion() ? 0 : 950 / pace);
    return () => window.clearTimeout(t);
  }, [id, seen, pace]);
  return id > seen;
}

/** everything is drawn 300 units wide (--u is one unit): the coins' width in units, so that all piles fit */
function coinSize(piles: number[], cap: number, tall: number, high: number, mid: number): number {
  const n = piles.length;
  const towers = piles.reduce((sum, k) => sum + towersOf(k, cap), 0);
  const wide = (264 - n * 8 - mid) / (PITCH * towers - (PITCH - 1) * n + 0.6 * (mid ? n : n - 1));
  return Math.min(72, wide, (high - 64) / (EDGE * Math.min(tall, cap) + FACE));
}

const nothing = () => undefined;

interface TableParts {
  s: NimScene;
  /** the words under the piles */
  names: string[];
  /** stands after the first pile, so many units wide */
  mid?: ReactNode;
  midWide?: number;
  /** the most coins your pick may have */
  limit: number;
  /** what the table says when it is your turn */
  hint: string;
  /** the words on the take button */
  go?: string;
}

/** the felt: who plays, the piles and the buttons */
export function CoinTable({ s, names, mid, midWide = 0, limit, hint, go }: TableParts) {
  const fresh = useFresh(s.moves);
  const last = s.takes?.[s.takes.length - 1];
  const cap = s.piles.length === 1 ? 20 : 25;
  const high = 268 - (s.players ? 26 : 0) - (s.rule ? 40 : 0) - (s.dock ? 46 : 0);
  const tall = s.tall ?? Math.max(...s.piles);
  const cw = coinSize(s.piles, cap, tall, high, midWide);
  // the room over the tallest pile, half of it goes under the piles
  const low = Math.max(0, (high - 64 - cw * (EDGE * Math.min(tall, cap) + FACE)) / 2);
  return (
    <div className="lxnim" style={{ '--me': colorOf(s, 0) } as CSSProperties}>
      <div className={cx('mk-felt lxnim-felt', s.turn === 0 && 'live')}>
        {s.rule && <p className="mk-rule">{s.rule}</p>}
        {s.players > 0 && (
          <div className={cx('lxnim-who', s.players > 3 && 'four')}>
            {NAMES.slice(0, s.players).map((name, seat) => (
              <span key={name} data-who={seat} className={cx(s.turn === seat && 'turn', s.out?.includes(seat) && 'out')} style={{ '--c': colorOf(s, seat) } as CSSProperties}>
                <i aria-hidden />
                <b>{name}</b>
                {s.marks?.[seat] && <em>{s.marks[seat]}</em>}
                {s.turn === seat && s.clock !== undefined && <em>{`⏰ ${s.clock}`}</em>}
              </span>
            ))}
          </div>
        )}
        <div className={cx('lxnim-piles', s.piles.length > 4 && 'many')} style={{ '--cw': `calc(var(--u) * ${cw.toFixed(1)})`, paddingBottom: `calc(var(--u) * ${low.toFixed(1)})` } as CSSProperties}>
          {s.piles.map((n, i) => {
            const took = s.takes?.find((t) => t.from.includes(i));
            const flies = fresh && last?.from.includes(i) ? last.count : 0;
            const picked = s.pick?.from.includes(i) ? (s.pick.each?.[i] ?? s.pick.count) : 0;
            const shape = { '--pw': PITCH * towersOf(n + flies, cap) - (PITCH - 1), '--ph': EDGE * Math.min(cap, Math.max(1, n + flies)) + FACE };
            return (
              <Fragment key={i}>
                <div data-pile={i} className="lxnim-spot" style={shape as CSSProperties}>
                  <PileSlot
                    n={n}
                    cw={30}
                    cap={cap}
                    name={names[i]}
                    sel={picked > 0}
                    pick={picked}
                    mark={picked && !s.dock ? { text: `−${picked}`, color: colorOf(s, 0) } : took && !picked ? { text: `−${took.count}`, color: colorOf(s, took.seat), seq: s.moves } : null}
                    fly={flies ? { key: s.moves, count: flies, dx: ((last?.seat ?? 0) - (s.players - 1) / 2) * 60, dy: -130 } : null}
                  />
                  <i className="lxnim-tip" data-tip={i} />
                </div>
                {i === 0 && mid}
              </Fragment>
            );
          })}
        </div>
        {s.dock && (
          <div className="lxnim-dock">
            <i className="lxnim-tip" data-tip="go" />
            {s.pick ? (
              <CountDock count={s.pick.count} max={limit} onCount={nothing} sub={`of ${limit}`} go={go ?? `Take ${s.pick.count}`} onGo={nothing} noMax />
            ) : (
              s.turn === 0 && <p className="mk-hint">{hint}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function NimScenes({ scene: s }: { scene: NimScene }) {
  const one = s.piles.length === 1;
  const at = s.pick?.from[0] ?? 0;
  return (
    <CoinTable
      key={s.key}
      s={s}
      names={s.names ?? s.piles.map((n, i) => (one ? (n === 1 ? 'coin left' : 'coins left') : `Pile ${i + 1}`))}
      limit={Math.min(s.piles[at], s.max ?? s.piles[at])}
      hint="Tap a pile to take from"
    />
  );
}
