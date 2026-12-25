// The clock of the samples: which case and step is on, how long a step stays, and moving on
import { useCallback, useEffect, useState } from 'react';
import type { LearnCase, LearnStep } from './types';

/** long enough to read the line and see the move */
export function stepMs(step: LearnStep<unknown>): number {
  return Math.min(9000, Math.max(3000, 1500 + step.say.length * 52 + (step.sum ? 1300 : 0) + (step.runs?.length ? 900 : 0) + (step.tap ? 900 : 0)));
}

export interface Spot {
  c: number;
  s: number;
}

/** `told`: a voice explains the pictures and moves on by itself, so the clock rests */
export function usePlayer(cases: LearnCase<unknown>[], start: Spot = { c: 0, s: 0 }, autoplay = true, told = false) {
  const [spot, setSpot] = useState<Spot>(start);
  const [playing, setPlaying] = useState(autoplay);
  /** cases seen to their last step */
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  /** a card over the board: the basics are done, or everything is */
  const [card, setCard] = useState<'basics' | 'end' | null>(null);
  const now = cases[spot.c];
  const step = now.steps[spot.s];

  const next = useCallback(() => {
    if (card === 'end') return;
    if (spot.s < now.steps.length - 1) return setSpot({ c: spot.c, s: spot.s + 1 });
    setSeen((x) => new Set(x).add(now.id));
    const after = cases[spot.c + 1];
    // the first group is enough to start playing: say so once, and wait
    if (autoplay && !card && after && now.group === cases[0].group && after.group !== now.group) {
      setPlaying(false);
      return setCard('basics');
    }
    if (after) {
      if (card) setPlaying(true);
      setCard(null);
      setSpot({ c: spot.c + 1, s: 0 });
    } else {
      setPlaying(false);
      setCard('end');
    }
  }, [autoplay, card, cases, now, spot]);
  const back = useCallback(() => {
    if (card) setCard(null);
    else if (spot.s > 0) setSpot({ c: spot.c, s: spot.s - 1 });
    else if (spot.c > 0) setSpot({ c: spot.c - 1, s: 0 });
  }, [card, spot]);
  const open = useCallback((c: number) => {
    setCard(null);
    setSpot({ c, s: 0 });
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || told) return;
    const id = window.setTimeout(next, stepMs(step));
    return () => window.clearTimeout(id);
  }, [playing, told, next, step]);

  return { spot, now, step, card, playing, seen, next, back, open, setPlaying };
}
