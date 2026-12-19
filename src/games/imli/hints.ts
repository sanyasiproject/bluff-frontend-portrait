// Imli Daana "Landing hints": a badge on every pit with what sowing it would bring me now; a choice kept on this phone. Identical in both apps
import { useSyncExternalStore } from 'react';

const KEY = 'gb.imliHints.v1';
const EVENT = 'gb-imli-hints';

const read = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

function write(on: boolean): void {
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

/** off by default: the game is about counting */
export function useImliHints(): [boolean, (on: boolean) => void] {
  return [useSyncExternalStore(subscribe, read, () => false), write];
}
