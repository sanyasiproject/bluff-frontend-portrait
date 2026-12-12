import { useEffect, useRef, type PointerEvent } from 'react';

// Sadak Sprint controls: tap the left or right half of the road (or swipe) for one lane over; keys on a computer (←/→ A/D lanes, ↑/W Gas, Space Nitro, E/Enter Power)

export interface SprintKeys {
  /** one lane over: -1 left, 1 right */
  nudge: (dir: number) => void;
  /** a lane counted from the one I had when the finger went down */
  laneFrom: (base: number, dir: number) => void;
  /** the lane wanted now */
  lane: () => number;
  boost: (on: boolean) => void;
  gas: (on: boolean) => void;
  /** the Power button */
  use: () => void;
}

const SWIPE_PX = 24;
const GAS_KEYS = ['ArrowUp', 'KeyW'];
const BOOST_KEYS = ['Space'];
const USE_KEYS = ['KeyE', 'Enter'];

const typing = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};

/** pointer handlers for the road and the keyboard while the table is open */
export function useSprintControls(keys: SprintKeys) {
  const ref = useRef(keys);
  ref.current = keys;
  const touches = useRef(new Map<number, { x: number; y: number; base: number; side: number; swiped: boolean }>());

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      if (BOOST_KEYS.includes(e.code) || GAS_KEYS.includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) (BOOST_KEYS.includes(e.code) ? ref.current.boost : ref.current.gas)(true);
        return;
      }
      // Enter on a focused button stays that button's
      if (USE_KEYS.includes(e.code) && !(e.code === 'Enter' && (e.target as HTMLElement | null)?.closest?.('button, a'))) {
        e.preventDefault();
        if (!e.repeat) ref.current.use();
        return;
      }
      const dir = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : 0;
      if (!dir) return;
      e.preventDefault();
      if (!e.repeat) ref.current.nudge(dir);
    };
    const up = (e: KeyboardEvent) => {
      const boost = BOOST_KEYS.includes(e.code);
      if (!boost && !GAS_KEYS.includes(e.code)) return;
      if (!typing(e)) e.preventDefault();
      (boost ? ref.current.boost : ref.current.gas)(false);
    };
    const off = () => {
      ref.current.boost(false);
      ref.current.gas(false);
    };
    const hidden = () => document.hidden && off();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', off);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', off);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, []);

  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button > 0) return;
      e.preventDefault();
      const r = e.currentTarget.getBoundingClientRect();
      const side = e.clientX < r.left + r.width / 2 ? -1 : 1;
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY, base: ref.current.lane(), side, swiped: false });
      ref.current.nudge(side);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const t = touches.current.get(e.pointerId);
      if (!t || t.swiped) return;
      const dx = e.clientX - t.x;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(e.clientY - t.y)) return;
      t.swiped = true;
      // a swipe the other way than the half it started on: the swipe wins
      const dir = Math.sign(dx);
      if (dir !== t.side) ref.current.laneFrom(t.base, dir);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => void touches.current.delete(e.pointerId),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => void touches.current.delete(e.pointerId),
  };
}
