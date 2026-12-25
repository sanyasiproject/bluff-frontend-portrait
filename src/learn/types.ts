// "See how to play": a game's rules as short played cases on its real board. The same files in both apps (tools/sync-cups-ui.sh); only kit.ts is each app's own
import type { ComponentType } from 'react';
import type { GameConfig, GameKind } from '../types';

/** the usual headings; a game may add its own (a second mode) */
export const GROUPS = { basic: 'How to play', points: 'Points', special: 'Special cases' } as const;

/** a little sign over an element; with `seat` it flies to that player's points */
export interface LearnPop {
  at: string;
  text: string;
  seat?: number;
  tone?: 'good' | 'bad';
}

/** something that runs along these elements: water, a piece, a wind */
export interface LearnRun {
  path: string[];
  icon?: string;
  color?: string;
  /** moved this much of a square to the lower right, so the numbers stay readable */
  off?: number;
}

/** what the voice says: for every case its pictures in order, each in English and Hindi */
export type Talk = Record<string, [en: string, hi: string][]>;

/** one picture of a case: the board, what the finger taps, what the points do and one short line. at / tap / glow / path are CSS selectors inside the board */
export interface LearnStep<S> {
  /** one short line in simple words */
  say: string;
  scene: S;
  tap?: string;
  glow?: string[];
  pops?: LearnPop[];
  runs?: LearnRun[];
  /** everyone's points now, by seat; the change is worked out from the step before */
  score?: number[];
  /** the sum in numbers: "3 squares × 1 = +3" */
  sum?: string;
  tone?: 'good' | 'bad';
}

export interface LearnCase<S> {
  id: string;
  icon: string;
  title: string;
  /** the heading it is listed under */
  group: string;
  /** what the numbers beside the names are here: "Total points" */
  count?: string;
  /** fewer is better here (darts to go, points of the cards in hand): the colours of + and − change places */
  fewer?: true;
  steps: LearnStep<S>[];
}

export interface LearnSeat {
  name: string;
  color: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface LearnGame<S = any> {
  kind: GameKind;
  /** the goal in one line, always on screen */
  goal: string;
  /** who plays in the samples: you first */
  seats: LearnSeat[];
  cases: LearnCase<S>[];
  /** the case to open first for a room's settings (its mode), when it is not the first one */
  first?: (config: GameConfig) => string | undefined;
  /** draws a scene with the game's real board */
  Board: ComponentType<{ scene: S }>;
}
