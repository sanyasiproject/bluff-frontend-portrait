// Home's big featured game changes every few seconds: from the usual pick through every game on Home, pausing while held or hidden;
// a swipe or the ‹ › arrows move it by hand (the clock starts again)
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { GameKind } from '../types';

/** how long each game stays in the big card */
export const FEATURE_ROTATE_MS = 4500;

/** a swipe this far sideways moves the card */
const SWIPE_PX = 40;

/** the game the big card shows now and a way to move it; start: the usual featured pick, list: the games on Home in order */
export function useFeatureRotation(start: GameKind, list: GameKind[], held: boolean): { kind: GameKind; step: (by: 1 | -1) => void } {
  const [kind, setKind] = useState(start);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  // a new usual pick (an admin change, a new game) starts the turn again from it
  useEffect(() => setKind(start), [start]);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const key = list.join(',');
  useEffect(() => {
    if (held || hidden || list.length < 2) return;
    const t = window.setTimeout(() => {
      const at = list.indexOf(kind);
      setKind(list[(at + 1) % list.length]);
    }, FEATURE_ROTATE_MS);
    return () => window.clearTimeout(t);
  }, [kind, held, hidden, key]);
  // a game taken off Home while shown: back to the usual pick
  const shown = list.includes(kind) ? kind : start;
  const step = (by: 1 | -1) => {
    if (list.length < 2) return;
    const at = Math.max(0, list.indexOf(shown));
    setKind(list[(at + by + list.length) % list.length]);
  };
  return { kind: shown, step };
}

/** swipe handlers for the card; swiped() says a tap that just ended a swipe should not also press Play */
export function useFeatureSwipe(step: (by: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const last = useRef(0);
  return {
    onPointerDown: (e: PointerEvent) => {
      from.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: PointerEvent) => {
      const f = from.current;
      from.current = null;
      if (!f) return;
      const dx = e.clientX - f.x;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(e.clientY - f.y)) return;
      last.current = Date.now();
      step(dx < 0 ? 1 : -1);
    },
    swiped: () => Date.now() - last.current < 400,
  };
}
