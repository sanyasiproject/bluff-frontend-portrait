// My looks for every game but Ludo, Saanp Seedhi (Ludo looks) and the card games (card backs, table themes):
// the designs are shared with the server (GAME_LOOKS in types.ts); my picks are saved per phone and sent to the room
// as `game:looks`; everyone sees each player's picks for the room's game as PublicPlayer.look
import { useEffect, useState } from 'react';
import { defaultGameLook, GAME_LOOKS, gameLookChoice, gameLookOk, type GameKind, type GameLookChoice, type GameLooks, type PublicPlayer } from '../types';
import { loadPref, savePref } from './storage';

const keyOf = (kind: GameKind, slot: string) => `look.${kind}.${slot}`;
const listeners = new Set<() => void>();

/** the games that have looks of their own */
export const LOOK_GAMES = Object.keys(GAME_LOOKS) as GameKind[];

/** my picks for one game on this phone, each kept only while my level unlocks it */
export function loadGameLook(kind: GameKind, level: number): GameLookChoice {
  const out: GameLookChoice = {};
  for (const s of GAME_LOOKS[kind] ?? []) out[s.slot] = gameLookOk(kind, s.slot, loadPref(keyOf(kind, s.slot)), level);
  return out;
}

/** my picks for every game, as sent to the room */
export function loadGameLooks(level: number): GameLooks {
  const out: GameLooks = {};
  for (const kind of LOOK_GAMES) out[kind] = loadGameLook(kind, level);
  return out;
}

/** something was picked in this app; until then it stays quiet, so looks picked in the other app (Wide ↔ Upright) stay on the seat */
const picked = (): boolean => LOOK_GAMES.some((kind) => (GAME_LOOKS[kind] ?? []).some((s) => loadPref(keyOf(kind, s.slot)) !== null));

/** pick a design for one slot (the caller checks it's unlocked); the room hears it at once */
export function saveGameLook(kind: GameKind, slot: string, id: string): void {
  savePref(keyOf(kind, slot), id);
  listeners.forEach((fn) => fn());
}

/** called whenever my picks change anywhere */
export function onGameLookChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** this phone's picks for one game, kept in step when they change anywhere */
export function useGameLook(kind: GameKind, level: number): GameLookChoice {
  const [picks, setPicks] = useState(() => loadGameLook(kind, level));
  useEffect(() => {
    const fn = () => setPicks(loadGameLook(kind, level));
    fn();
    return onGameLookChange(fn);
  }, [kind, level]);
  return picks;
}

/** a player's look in the room's game, every slot filled; the default when the player is missing or the server is older */
export function gameLookOf(players: readonly PublicPlayer[], kind: GameKind, id: string | null | undefined): GameLookChoice {
  const p = players.find((x) => x.id === id);
  return p?.look ? gameLookChoice(kind, p.look, Number.MAX_SAFE_INTEGER) : defaultGameLook(kind);
}

/** keeps the room told my picks for every game: when `roomKey` changes (entering, reconnecting), on level up and on every change */
export function useSendGameLooks(roomKey: string | null, level: number, send: (looks: GameLooks) => void): void {
  useEffect(() => {
    if (!roomKey) return;
    const fn = () => send(loadGameLooks(level));
    if (picked()) fn();
    return onGameLookChange(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomKey, level]);
}
