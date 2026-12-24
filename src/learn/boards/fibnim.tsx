// Fibonacci Nim's sample table: a small felt with the game's own coins and its two boxes (last take, take up to). A scene holds only the takes; coins left, turn and limit follow from them as on the server (FibNimGame)
import '../../styles/learn-fibnim.css';
import type { CSSProperties, ReactNode } from 'react';
import { fitCoins, PileSlot, towersOf, useBox } from '../../games/mindkit/coins';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { cx } from '../../lib/cards';
import { PARTY_COLORS } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

/** who sits at the table and what stands beside each name (both coin games) */
export interface Table {
  players: number;
  /** 2 vs 2: you and Ravi against Asha and Meera */
  teams?: boolean;
  /** seats that no longer play */
  out?: number[];
  /** a medal, 🏆 or 👋 beside a name */
  notes?: Record<number, string>;
  /** seconds left on the clock of whoever's turn it is */
  clock?: number;
  /** ended before the last move: someone left */
  over?: boolean;
}

export interface FibnimScene extends Table {
  /** coins at the start, who goes first, and every take since: who and how many */
  start: number;
  first: number;
  takes: [seat: number, count: number][];
  /** coins picked, with the − + Take buttons */
  pick?: number;
  /** all coins that may be taken now are gold and lifted */
  can?: boolean;
  /** the takes so far with their limits, under the coins */
  list?: boolean;
  /** coins in a tower: 5 here so they are easy to count, 20 in the game */
  cap?: number;
}

/** partners share their team's colour, as in the game */
export const colorOf = (seat: number, teams?: boolean): string => (teams ? TEAM_COLORS[seat % 2] : PARTY_COLORS[seat]);

/** whose turn after `moves` moves: round the table; a partner plays for a seat that left, a knockout passes it by */
export function seatAfter(t: Table, last: number | null, first: number, moves: number): number {
  const gone = t.out ?? [];
  if (t.teams) {
    const seat = (first + moves) % 4;
    return gone.includes(seat) ? (seat + 2) % 4 : seat;
  }
  for (let k = last === null ? 0 : 1; k <= t.players; k++) {
    const seat = ((last ?? first) + k) % t.players;
    if (!gone.includes(seat)) return seat;
  }
  return first;
}

const lastOf = (s: FibnimScene) => s.takes[s.takes.length - 1];
export const left = (s: FibnimScene): number => s.start - s.takes.reduce((a, [, n]) => a + n, 0);
/** the most that may be taken now: all but one at first, then twice the last take */
export const most = (s: FibnimScene): number => (s.takes.length ? Math.min(left(s), 2 * lastOf(s)[1]) : s.start - 1);
export const mover = (s: FibnimScene): number => seatAfter(s, s.takes.length ? lastOf(s)[0] : null, s.first, s.takes.length);
/** how many coins each player has taken in all */
export const taken = (s: FibnimScene): number[] => NAMES.slice(0, s.players).map((_, seat) => s.takes.reduce((a, [who, n]) => a + (who === seat ? n : 0), 0));

/** a fresh pile */
export const deal = (start: number, more: Partial<FibnimScene> = {}): FibnimScene => ({ start, first: 0, takes: [], players: 2, ...more });
/** whoever's turn it is takes so many coins */
export const take = (s: FibnimScene, ...counts: number[]): FibnimScene =>
  counts.reduce<FibnimScene>((x, n) => ({ ...x, takes: [...x.takes, [mover(x), n]], pick: undefined, can: undefined, clock: undefined }), s);

/** a coin of the pile, counted from the top: 1 is the last one */
export const coin = (s: FibnimScene, fromTop: number): string => `.mk-pile > :nth-child(${left(s) - fromTop + 2})`;
export const at = (name: 'last' | 'most' | 'pile' | 'go' | 'plus' | 'minus' | 'list'): string => `[data-at="${name}"]`;
export const seatAt = (seat: number): string => `[data-seat="${seat}"]`;

/** the names above the coins: whoever's turn it is shines in their colour */
export function Seats({ t, turn, won }: { t: Table; turn: number | null; won?: number[] }) {
  return (
    <div className="lxfib-seats">
      {NAMES.slice(0, t.players).map((name, seat) => {
        const note = t.notes?.[seat] ?? (won?.includes(seat) ? '🏆' : null);
        return (
          <span key={seat} data-seat={seat} className={cx('lxfib-seat', turn === seat && 'on', (note === '👋' || note === '🚫') && 'gone')} style={{ '--c': colorOf(seat, t.teams) } as CSSProperties}>
            <b>{name}</b>
            {note && <i>{note}</i>}
            {turn === seat && t.clock !== undefined && <i className="lxfib-clock">{`⏱ ${t.clock}`}</i>}
          </span>
        );
      })}
    </div>
  );
}

/** the game's − number + and its gold button; always in its place, so the finger finds it */
export function Dock({ count, sub, go, off, hide }: { count: number; sub: string; go: string; off?: boolean; hide?: boolean }) {
  return (
    <div className={cx('lxfib-dock', hide && 'hide')} aria-hidden>
      <span className="mk-stepper">
        <i className="mk-btn" data-at="minus">
          −
        </i>
        <span className="mk-num">
          <b>{count}</b>
          <small>{sub}</small>
        </span>
        <i className="mk-btn" data-at="plus">
          +
        </i>
      </span>
      <span className={cx('mk-go', off && 'blocked')} data-at="go">
        {go}
      </span>
    </div>
  );
}

/** the walnut table with its green felt: names, coins, and a row for the buttons */
export function Felt({ me, top, foot, children }: { me: string; top: ReactNode; foot: ReactNode; children: ReactNode }) {
  return (
    <div className="mk-felt lxfib" style={{ '--me': me } as CSSProperties}>
      {top}
      <div className="lxfib-mid">{children}</div>
      <div className="lxfib-foot">{foot}</div>
    </div>
  );
}

export function FibnimScenes({ scene: s }: { scene: FibnimScene }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const n = left(s);
  const last = s.takes.length ? lastOf(s) : null;
  const done = n === 0 || !!s.over;
  const turn = done ? null : mover(s);
  const limit = most(s);
  const cap = s.cap ?? 5;
  // sized by the first pile, so the coins keep their size while they get fewer
  const cw = fitCoins(box.w, box.h, [towersOf(s.start, cap)], Math.min(cap, s.start), 1, box.h < 160 ? 68 : 80, 70);
  const picked = s.can ? limit : (s.pick ?? 0);
  // while the buttons are hidden they keep the last number, so the finger stays on them
  const number = s.pick ?? last?.[1] ?? 1;
  const won = n === 0 && last ? (s.teams ? [last[0], (last[0] + 2) % 4].filter((x) => !s.out?.includes(x)) : [last[0]]) : undefined;
  return (
    <Felt
      me={colorOf(0, s.teams)}
      top={<Seats t={s} turn={turn} won={won} />}
      foot={
        <>
          <Dock count={number} sub={`of ${Math.max(1, limit)}`} go={`Take ${number}`} hide={s.pick === undefined} />
          {s.list && s.pick === undefined && (
            <div className="lxfib-list" data-at="list">
              {s.takes.map(([seat, count], i) => {
                const max = most({ ...s, takes: s.takes.slice(0, i) });
                return (
                  <span key={i} style={{ '--c': colorOf(seat, s.teams) } as CSSProperties}>
                    {i > 0 && <small>{max}</small>}
                    <b>{count}</b>
                  </span>
                );
              })}
            </div>
          )}
        </>
      }
    >
      <div className="mk-fib" style={{ '--mc': last ? colorOf(last[0], s.teams) : 'transparent' } as CSSProperties}>
        <span className="mk-fib-box" data-at="last">
          <small>Last take</small>
          <b>{last ? last[1] : '–'}</b>
        </span>
        <i className="mk-fib-arrow" aria-hidden>
          {last ? '× 2 ↓' : '↓'}
        </i>
        <span className="mk-fib-box now" data-at="most">
          <small>{last ? 'Take up to' : 'First take'}</small>
          <b>{done ? '–' : limit}</b>
        </span>
      </div>
      <div ref={ref} className={cx('lxfib-pile', s.can && 'can')} style={{ '--tw': towersOf(n, cap) } as CSSProperties} data-at="pile">
        <PileSlot
          n={n}
          cw={cw}
          cap={cap}
          name={n === 1 ? 'coin left' : 'coins left'}
          pick={picked}
          sel={s.pick !== undefined}
          mark={last ? { text: `−${last[1]}`, color: colorOf(last[0], s.teams), seq: s.takes.length } : null}
          fly={last ? { key: s.takes.length, count: last[1], dx: ((last[0] + 0.5) / s.players - 0.5) * 200, dy: -120 } : null}
        />
      </div>
    </Felt>
  );
}
