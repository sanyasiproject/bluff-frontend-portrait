// Home's big featured game changes every few seconds: from the usual pick through every game on Home, pausing while held or hidden
import { useEffect, useState } from 'react';
import type { GameKind } from '../types';

/** how long each game stays in the big card */
export const FEATURE_ROTATE_MS = 4500;

/** the game the big card shows now; start: the usual featured pick, list: the games on Home in order */
export function useFeatureRotation(start: GameKind, list: GameKind[], held: boolean): GameKind {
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
  return list.includes(kind) ? kind : start;
}
