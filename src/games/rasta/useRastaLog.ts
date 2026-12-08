// Rasta Rok's running log for the recap: each goti's route, steps and jumps, and the wall that cost someone the most (what this table saw)
import { useRef } from 'react';
import type { RastaView } from '../../types';

export interface RastaLog {
  /** cells each seat's goti stood on, in order */
  routes: number[][];
  steps: number[];
  jumps: number[];
  /** the costliest wall: who built it, who it slowed, by how many steps */
  best: { by: string; to: string; plus: number } | null;
}

export function useRastaLog(v: RastaView): RastaLog {
  const log = useRef<RastaLog | null>(null);
  const seen = useRef<number | null>(null);
  const dist = useRef(v.dist);
  if (!log.current || log.current.routes.length !== v.seats.length || (v.moves === 0 && seen.current !== null && !v.last)) {
    log.current = { routes: v.pawns.map((p) => (p >= 0 ? [p] : [])), steps: v.seats.map(() => 0), jumps: v.seats.map(() => 0), best: null };
    seen.current = v.last?.seq ?? null;
  }
  const L = log.current;
  const last = v.last;
  if (last && last.seq !== seen.current) {
    seen.current = last.seq;
    const s = v.seats.indexOf(last.playerId);
    if (last.type === 'step' && s >= 0 && last.to !== null) {
      const r = L.routes[s];
      if (last.from !== null && r[r.length - 1] !== last.from) r.push(last.from);
      r.push(last.to);
      L.steps[s] += 1;
      if (last.jump) L.jumps[s] += 1;
    } else if (last.type === 'wall') {
      for (const id of v.seats) {
        if (id === last.playerId) continue;
        const plus = (v.dist[id] ?? 0) - (dist.current[id] ?? 0);
        if (plus > 0 && (!L.best || plus > L.best.plus)) L.best = { by: last.playerId, to: id, plus };
      }
    }
  }
  dist.current = v.dist;
  return L;
}
