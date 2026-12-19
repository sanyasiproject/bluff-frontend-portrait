import { useSyncExternalStore } from 'react';

// "Tap again to place": a choice kept on this phone. Off (the default): a tap only shows the piece and the Place button
// lays it, so a quick double tap never lays one by mistake. On: tapping the shown piece again lays it too.
// Used by every table that places in two steps (Domineering, Chomp, Coins in a Row, Row of Piles, Khazana's leak).
// Identical in both apps.

const KEY = 'gb.tapAgainToPlace.v1';
const EVENT = 'gb-tap-place';

export function tapAgainToPlace(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setTapAgainToPlace(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // private mode: the choice lasts until reload
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

/** the current choice and a setter; re-renders when it changes anywhere */
export function useTapAgainToPlace(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, tapAgainToPlace, () => false);
  return [on, setTapAgainToPlace];
}
