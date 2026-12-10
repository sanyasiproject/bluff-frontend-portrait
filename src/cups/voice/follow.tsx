// Which cup's voice this phone follows: the cup of the match room it's in, else the cup page on screen; nothing else, voice goes off
import { useEffect, useSyncExternalStore } from 'react';
import { useCupMe, useCupVoiceOn } from '../kit';
import { followCupVoice } from './engine';

let pageCup: string | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

/** a cup page on screen: its voice follows while it's shown */
export function useCupVoicePage(cupId: string | null): void {
  useEffect(() => {
    if (!cupId) return;
    pageCup = cupId;
    notify();
    return () => {
      if (pageCup !== cupId) return;
      pageCup = null;
      notify();
    };
  }, [cupId]);
}

/** mounted once in App: keeps cup voice on the cup on screen (roomCup: the cup of the match room this phone is in) */
export function CupVoiceSync({ roomCup }: { roomCup: string | null }) {
  const page = useSyncExternalStore(subscribe, () => pageCup);
  const me = useCupMe();
  const on = useCupVoiceOn();
  const target = on ? (roomCup ?? page) : null;
  useEffect(() => followCupVoice(target, me?.id ?? null), [target, me?.id]);
  return null;
}
