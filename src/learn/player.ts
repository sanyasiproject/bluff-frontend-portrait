// The clock of the samples: which case and step is on, how long a step stays, and moving on
import { createContext, useCallback, useEffect, useState, type RefObject } from 'react';
import { loadPref, savePref } from '../lib/storage';
import type { LearnCase, LearnStep } from './types';

export const SPEEDS = [1, 1.25, 1.5, 2];
const PREF = 'learnSpeed';

/** how fast the voice and the pictures go: one choice for every game, remembered on this phone */
export function useSpeed(): [speed: number, choose: (x: number) => void] {
  const [speed, setSpeed] = useState(() => SPEEDS.find((x) => String(x) === loadPref(PREF)) ?? 1);
  const choose = useCallback((x: number) => {
    savePref(PREF, String(x));
    setSpeed(x);
  }, []);
  return [speed, choose];
}

/** the speed, for boards that count time themselves */
export const Pace = createContext(1);

/** all that moves in the player goes at this speed, also what starts a moment later; `when` changes with the picture */
export function usePace(root: RefObject<HTMLElement>, speed: number, when: string): void {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof el.getAnimations !== 'function') return;
    let frame = 0;
    const set = () => {
      frame = 0;
      for (const a of el.getAnimations({ subtree: true })) if (a.playbackRate !== speed) a.playbackRate = speed;
    };
    set();
    if (speed === 1) return;
    const soon = () => {
      frame ||= requestAnimationFrame(set);
    };
    el.addEventListener('animationstart', soon);
    el.addEventListener('transitionrun', soon);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('animationstart', soon);
      el.removeEventListener('transitionrun', soon);
    };
  }, [root, speed, when]);
}

/** long enough to read the line and see the move */
export function stepMs(step: LearnStep<unknown>): number {
  return Math.min(9000, Math.max(3000, 1500 + step.say.length * 52 + (step.sum ? 1300 : 0) + (step.runs?.length ? 900 : 0) + (step.tap ? 900 : 0)));
}

export interface Spot {
  c: number;
  s: number;
}

/** `told`: a voice explains the pictures and moves on by itself, so the clock rests */
export function usePlayer(cases: LearnCase<unknown>[], start: Spot = { c: 0, s: 0 }, autoplay = true, told = false, speed = 1) {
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
    const id = window.setTimeout(next, stepMs(step) / speed);
    return () => window.clearTimeout(id);
  }, [playing, told, next, step, speed]);

  return { spot, now, step, card, playing, seen, next, back, open, setPlaying };
}
