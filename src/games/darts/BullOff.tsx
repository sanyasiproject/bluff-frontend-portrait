import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { DartThrow, DartsBullOff, DartsView } from '../../types';
import { BOARD_R } from './Board';

// Darts bull-off: players who hit zero in the same round throw one dart each at the bull, closest places higher.
// The round's darts stay on the board with a distance tag; the closest gets 🏆, an exact tie says Throw again

/** how long the finished bull-off stays up when the server has already moved on (ms) */
const HOLD_MS = 2200;

/** a distance from the centre as millimetres on a real board (170 mm out to the double ring) */
export const mm = (dist: number) => `${Math.round(dist * 170)} mm`;

export interface BullState {
  bo: DartsBullOff;
  /** darts after this seq are this round's (a throw-again starts a new round) */
  from: number;
  /** this round's dart per player, in throwing order */
  darts: DartThrow[];
  allIn: boolean;
  /** the closest once everyone has thrown; null while throwing or on an exact tie */
  best: string | null;
  /** exactly tied for closest: they throw again */
  again: string[];
  /** still running on the server (false: the last picture, held a moment) */
  live: boolean;
}

function stateOf(bo: DartsBullOff, from: number, live: boolean): BullState {
  const latest = new Map<string, DartThrow>();
  for (const d of bo.thrown) if (d.seq > from && d.dist !== undefined && bo.ids.includes(d.playerId)) latest.set(d.playerId, d);
  const darts = bo.ids.map((id) => latest.get(id)).filter((d): d is DartThrow => !!d);
  const allIn = bo.ids.length > 0 && darts.length === bo.ids.length;
  let best: string | null = null;
  let again: string[] = [];
  if (allIn) {
    const min = Math.min(...darts.map((d) => d.dist ?? 9));
    const at = darts.filter((d) => d.dist === min);
    if (at.length === 1) best = at[0].playerId;
    else again = at.map((d) => d.playerId);
  }
  return { bo, from, darts, allIn, best, again, live };
}

/** the bull-off on screen: the server's while it runs, then its last picture for a moment (with the deciding dart) */
export function useBullOff(dv: DartsView): BullState | null {
  const live = dv.bullOff ?? null;
  const key = live ? `${live.place}:${live.round}` : '';
  // a new bull-off or a throw-again: count the darts after the newest one seen now
  const from = useRef({ key: '', seq: -1 });
  if (live && from.current.key !== key) from.current = { key, seq: live.round > 1 ? Math.max(-1, ...live.thrown.map((d) => d.seq)) : -1 };
  const st = live ? stateOf(live, from.current.seq, true) : null;
  const [held, setHeld] = useState<BullState | null>(null);
  const prev = useRef<BullState | null>(null);
  useEffect(() => {
    if (st) {
      prev.current = st;
      if (held) setHeld(null);
      return;
    }
    const was = prev.current;
    prev.current = null;
    if (!was) return;
    const last = dv.last;
    const thrown = last && last.dist !== undefined && !was.bo.thrown.some((d) => d.seq === last.seq) ? [...was.bo.thrown, last] : was.bo.thrown;
    setHeld(stateOf({ ...was.bo, thrown }, was.from, false));
    const id = window.setTimeout(() => setHeld(null), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [live]);
  // the next ordinary dart clears the held picture
  useEffect(() => {
    if (held && dv.last && dv.last.dist === undefined && !held.bo.thrown.some((d) => d.seq === dv.last!.seq)) setHeld(null);
  }, [dv.last?.seq]);
  return st ?? held;
}

const ORD = ['1st', '2nd', '3rd', '4th'];
/** "1st" for a place */
export const placeWord = (n: number) => ORD[n - 1] ?? `${n}th`;

/** the chalkboard's right side during a bull-off: who throws, each distance, the closest */
export function BullPanel({ st, turnId, colorOf, nameOf, meId }: { st: BullState; turnId: string | null; colorOf: (id: string) => string; nameOf: (id: string) => string; meId: string }) {
  const sub = st.again.length ? 'Exact tie: throw again' : st.bo.round > 1 ? 'Throw again: closest wins' : 'Closest to the centre wins';
  return (
    <div className="dt-chalk-turn dt-bull">
      <p className="dt-bull-title">🎯 Bull-off</p>
      <p className="dt-bull-sub">{sub}</p>
      <ul className="dt-bull-list">
        {st.bo.ids.map((id) => {
          const d = st.darts.find((x) => x.playerId === id);
          return (
            <li key={id} className={cx(id === st.best && 'best', st.again.includes(id) && 'again', !d && id === turnId && st.live && 'now')} style={{ '--pc': colorOf(id) } as CSSProperties}>
              <span data-no-translate={id === meId ? undefined : true}>{nameOf(id)}</span>
              <b>{d?.dist !== undefined ? mm(d.dist) : id === turnId && st.live ? '⏳' : '·'}</b>
              {id === st.best && <i aria-hidden>🏆</i>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** on the board: a glowing ring round the bull, and each dart's distance tag in its thrower's colour */
export function BullMarks({ st, colorOf }: { st: BullState; colorOf: (id: string) => string }) {
  return (
    <>
      <span className={cx('dt-bullseye', st.allIn && 'done')} aria-hidden />
      {st.darts.map((d) => (
        <span
          key={d.seq}
          className={cx('dt-dist', d.playerId === st.best && 'best', st.again.includes(d.playerId) && 'again')}
          style={{ left: `${50 + (d.x / BOARD_R) * 50}%`, top: `${50 - (d.y / BOARD_R) * 50}%`, '--pc': colorOf(d.playerId) } as CSSProperties}
          aria-hidden
        >
          {d.playerId === st.best ? '🏆 ' : ''}
          {d.dist !== undefined ? mm(d.dist) : ''}
        </span>
      ))}
    </>
  );
}
