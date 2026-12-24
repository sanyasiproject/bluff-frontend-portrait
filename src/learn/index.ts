// which games have a "See how to play" sample; each one downloads only when it is opened
import type { GameKind } from '../types';
import type { LearnGame } from './types';

const LOAD: Partial<Record<GameKind, () => Promise<{ default: LearnGame }>>> = {
  barsaat: () => import('./games/barsaat'),
  chess: () => import('./games/chess'),
  hadd: () => import('./games/hadd'),
  hawa: () => import('./games/hawa'),
  jhoomar: () => import('./games/jhoomar'),
};

export const hasLearn = (kind: GameKind): boolean => kind in LOAD;
export const loadLearn = (kind: GameKind): Promise<{ default: LearnGame }> => LOAD[kind]?.() ?? Promise.reject(new Error(`no sample for ${kind}`));
