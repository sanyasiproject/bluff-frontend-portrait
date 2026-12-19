// Dhoop Chhaon's lock clock (byte-identical in Upright): the step's deadline lined up with the server's time, and a ticking count
import { useEffect, useMemo, useState } from 'react';
import { cx } from '../../lib/cards';
import type { LockStep } from '../../types';

/** the step's deadline on this phone's clock (lock.now is the server's time when the view was made) */
export function useLockDeadline(lock: LockStep, fallback: number | null): number | null {
  return useMemo(() => (lock.endsAt ? Date.now() + Math.max(0, lock.endsAt - lock.now) : fallback), [lock.endsAt, lock.now, fallback]);
}

/** seconds left, red for the last 5; ticks itself so the table doesn't redraw */
export function LockClock({ endsAt, className }: { endsAt: number | null; className?: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!endsAt) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [endsAt]);
  if (!endsAt) return null;
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  return (
    <span className={cx('dh-clock', left <= 5 && 'low', className)} role="timer" aria-label={`${left} seconds left`}>
      {`⏱ ${left}s`}
    </span>
  );
}
