import { useRef } from 'react';
import type { LudoLastMove, LudoSeat, LudoTwoDice, LudoView } from '../../types';

// Ludo with two dice: which die is picked, what a tapped goti does, and moves waiting for the one before them

export type Die = 0 | 1;
const DICE: Die[] = [0, 1];

export const isDouble = (two: LudoTwoDice): boolean => !!two.dice && two.dice[0] === two.dice[1];
/** dice that still have a goti to move */
export const freeDice = (two: LudoTwoDice): Die[] => DICE.filter((d) => two.movable[d].length > 0);
/** the die in use: the tapped one while it can move something, else the first that can */
export const dieInUse = (two: LudoTwoDice, tapped: Die | null): Die | null => {
  const free = freeDice(two);
  return tapped !== null && free.includes(tapped) ? tapped : (free[0] ?? null);
};
/** both dice are open and differ, so the player may pick one */
export const canPickDie = (two: LudoTwoDice): boolean => !isDouble(two) && freeDice(two).length === 2;
/** the die a tapped goti uses: the one in use, else the other when only that one moves it */
export const dieFor = (two: LudoTwoDice, die: Die, token: number): Die => (two.movable[die].includes(token) ? die : die === 0 ? 1 : 0);

/** more than one real choice left (gotis on the same square count once), as the server counts it */
export function hasChoice(two: LudoTwoDice, seat: LudoSeat | undefined): boolean {
  const dice = isDouble(two) ? freeDice(two).slice(0, 1) : freeDice(two);
  return new Set(dice.flatMap((d) => two.movable[d].map((t) => `${d}|${seat?.tokens[t]}`))).size > 1;
}

/** two dice: how long the newest move waits for the one before it to land; always 0 with one die */
export function useMoveWait(ld: LudoView, moveMs: (last: LudoLastMove) => number): number {
  const queue = useRef({ seq: ld.last?.seq ?? null, wait: 0, end: 0 });
  const last = ld.last;
  if (last && last.seq !== queue.current.seq) {
    const now = performance.now();
    const wait = ld.two ? Math.max(0, queue.current.end - now) : 0;
    queue.current = { seq: last.seq, wait, end: now + wait + moveMs(last) };
  }
  return queue.current.wait;
}
