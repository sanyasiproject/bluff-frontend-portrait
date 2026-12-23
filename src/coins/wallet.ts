// My coins as the server last said them, for places far from the account (the chat tray, a player's sheet). null: a guest. The same file in both apps.
import { useSyncExternalStore } from 'react';

let coins: number | null = null;
const subs = new Set<(n: number | null) => void>();

/** a new balance: from the account, or from the answer to something I just paid for */
export function setMyCoins(n: number | null): void {
  if (n === coins) return;
  coins = n;
  subs.forEach((fn) => fn(n));
}

/** hears every new balance; returns the unsubscribe */
export function onMyCoins(fn: (n: number | null) => void): () => void {
  subs.add(fn);
  return () => void subs.delete(fn);
}

const snapshot = () => coins;

/** my coins now; null: a guest */
export const useMyCoins = (): number | null => useSyncExternalStore(onMyCoins, snapshot, snapshot);
