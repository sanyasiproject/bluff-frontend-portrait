import { useEffect, useRef, useState } from 'react';
import type { RoomView } from '../types';

// The finished board stays on screen a moment before any result screen, so the last move can be seen

/** how long the finished board stays before the results */
export const OVER_HOLD_MS = 3000;
/** at least this long after a long last-move animation ends */
export const OVER_TAIL_MS = 2000;
/** never hold longer than this, even if an animation gets stuck */
const OVER_MAX_MS = 15000;

/**
 * true once the result screens may show: at once if the table opened already over or the game was stopped,
 * else after the hold. `anim`: true while the last move still animates, or how many ms it animates from the end.
 */
export function useOverHold(view: Pick<RoomView, 'phase' | 'stopped'>, anim: boolean | number = false): boolean {
  const over = view.phase === 'over';
  const stopped = !!view.stopped;
  const busy = anim === true;
  const [ready, setReady] = useState(over);
  // when this end arrived (0: the table opened already over) and when its last move stopped animating
  const endAt = useRef<number | null>(over ? 0 : null);
  const idleAt = useRef(0);
  useEffect(() => {
    if (!over) {
      endAt.current = null;
      setReady(false);
      return;
    }
    if (endAt.current === null) {
      endAt.current = Date.now();
      idleAt.current = endAt.current + (typeof anim === 'number' ? anim : 0);
    }
    if (stopped || endAt.current === 0) {
      setReady(true);
      return;
    }
    if (busy) idleAt.current = Infinity;
    else if (idleAt.current === Infinity) idleAt.current = Date.now();
    const at = Math.min(endAt.current + OVER_MAX_MS, Math.max(endAt.current + OVER_HOLD_MS, idleAt.current + OVER_TAIL_MS));
    const id = window.setTimeout(() => setReady(true), Math.max(0, at - Date.now()));
    return () => window.clearTimeout(id);
  }, [over, stopped, busy]);
  return over && ready;
}
