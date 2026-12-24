// Chomp's sample: the game's own chocolate bar, and under it the players: whose turn it is, who ate the poison
import '../../styles/learn-chomp.css';
import { useEffect, useRef, type CSSProperties } from 'react';
import { biteOf, ChompBar, poisonOnly, Skull } from '../../games/chomp/ChompBar';
import { cx } from '../../lib/cards';
import { PARTY_COLORS, type ChompView } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
export const COLORS = PARTY_COLORS;
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];

export interface ChompScene {
  /** the squares left in each row, the top row first, and how many a whole row has */
  widths: number[];
  cols: number;
  /** how many play, and whose turn it is, by seat */
  players: number;
  turn: number;
  /** the bite just taken */
  last: ChompView['last'];
  /** who left the game, first out first */
  out?: number[];
  /** the host removed them and the game stopped: a stop sign, and it is nobody's turn */
  removed?: boolean;
  /** who ate the poison */
  loser?: number;
  /** the game is over: medals */
  over?: boolean;
  /** the squares a bite here would take are striped */
  shade?: [number, number];
  /** this square is tapped: the bar's own Eat button shows, in place of the players */
  pick?: [number, number];
  /** a new bar, not what is left of the step before: nothing crumbles */
  key?: string;
}

/** a bar with these squares left in each row, the top row first */
export function bar(cols: number, widths: number[], more: Partial<ChompScene> = {}): ChompScene {
  return { widths, cols, players: 2, turn: 0, last: null, ...more };
}

/** a whole bar */
export const whole = (rows: number, cols: number, more: Partial<ChompScene> = {}): ChompScene => bar(cols, new Array<number>(rows).fill(cols), more);

const after = (s: ChompScene): number => {
  let turn = s.turn;
  do turn = (turn + 1) % s.players;
  while (s.out?.includes(turn));
  return turn;
};

/** the player whose turn it is bites here; then it is the next one's turn */
export function bite(s: ChompScene, row: number, col: number, more: Partial<ChompScene> = {}): ChompScene {
  return {
    ...s,
    widths: s.widths.map((w, r) => (r >= row && w > col ? col : w)),
    turn: after(s),
    last: { seq: (s.last?.seq ?? 0) + 1, playerId: `lx${s.turn}`, auto: false, row, col, eaten: biteOf(s.widths, row, col).size },
    shade: undefined,
    pick: undefined,
    ...more,
  };
}

/** only the poison is left: the player whose turn it is eats it, and the game is over */
export function poison(s: ChompScene, more: Partial<ChompScene> = {}): ChompScene {
  return { ...s, widths: s.widths.map(() => 0), loser: s.turn, over: true, last: { seq: (s.last?.seq ?? 0) + 1, playerId: `lx${s.turn}`, auto: true, row: 0, col: 0, eaten: 1 }, shade: undefined, pick: undefined, ...more };
}

/** places at the end, as the server gives them: the poison eater is last of those who stayed, who left is behind them */
export function places(s: ChompScene): number[] {
  const out = s.out ?? [];
  const still = s.players - out.length;
  return Array.from({ length: s.players }, (_, i) => (out.includes(i) ? still + 1 + [...out].reverse().indexOf(i) : i === s.loser ? still : 1));
}

/** selectors: a square's place on the plate (there after it is eaten too), a player, the arrow's place over a player, the Eat button */
export const square = (cols: number, row: number, col: number): string => `.chp-grid > :nth-child(${row * cols + col + 1})`;
export const player = (seat: number): string => `[data-seat="${seat}"]`;
export const over = (seat: number): string => `[data-turn="${seat}"]`;
export const EAT = '.chp-eat, .lxchp-eat';

export function ChompScenes({ scene: s }: { scene: ChompScene }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = s.turn === 0 && !s.over && !s.removed && !poisonOnly(s.widths);
  const tapped = s.pick !== undefined;
  const place = s.over ? places(s) : [];

  // the finger's tap reaches the game's own bar, so its Eat button shows; going back lets the square go
  useEffect(() => {
    if (!s.pick) return ref.current?.querySelector<HTMLElement>('.chp-x')?.click();
    const [row, col] = s.pick;
    const nth = s.widths.slice(0, row).reduce((a, b) => a + b, 0) + col + 1;
    const tap = () => {
      const b = ref.current?.querySelector<HTMLElement>(`.chp-grid > button:nth-of-type(${nth})`);
      if (b && !b.classList.contains('pick')) b.click();
      return !!b;
    };
    if (tap()) return;
    // a bar that has just come up measures itself first
    const t = window.setTimeout(tap, 20);
    return () => window.clearTimeout(t);
  }, [s]);

  return (
    <div className={cx('lxchp', tapped && 'lxchp-tapped')}>
      <div ref={ref} className="lxchp-in">
        <ChompBar key={s.key} rows={s.widths.length} cols={s.cols} widths={s.widths} last={s.last} lastColor={s.last ? COLORS[Number(s.last.playerId.slice(2))] : undefined} live={live} myColor={COLORS[0]} poisoned={s.loser !== undefined} shade={s.shade} />
        <i className="lxchp-eat" />
        {!tapped && (
          <div className={cx('lxchp-seats', s.players > 2 && 'lxchp-many')}>
            {Array.from({ length: s.players }, (_, seat) => {
              const gone = s.out?.includes(seat);
              return (
                <div key={seat} data-seat={seat} className={cx('lxchp-seat', seat === s.turn && !s.over && !s.removed && 'on', gone && 'out')} style={{ '--sc': COLORS[seat] } as CSSProperties}>
                  {(gone || s.over) && (
                    <i className="lxchp-tag">
                      {gone && (s.removed ? '🚫' : '👋')}
                      {seat === s.loser && <Skull />}
                      {s.over && (seat !== s.loser || s.players > 2) && MEDALS[place[seat] - 1]}
                    </i>
                  )}
                  <b>{NAMES[seat]}</b>
                  <i data-turn={seat} className="lxchp-turn" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
