// Upright app's adapter for the shared extras (src/fun): the room and its actions, the admin's switches, mute and the connection.
// Every other file in src/fun is the same in both apps (the Wide app's tools/sync-cups-ui.sh copies them); only this one differs.
import { useContext } from 'react';
import { RoomVoteContext } from '../components/RemoveVote';
import { onCupEvent, serverNow as clockNow } from '../cups/kit';
import { chatOn, useAppSettings } from '../lib/appSettings';
import { selfIdOf } from '../lib/seats';
import { useOffline } from '../offline/context';
import type { PublicSettings, RoomView } from '../types';
import type { Actions } from '../useBluff';

export { mutedMember } from '../lib/mute';
export { watcherMuted } from '../lib/watchTalk';
export { centerOf, memberEl } from '../components/fx/stage';

/** what the extras need from the room's actions; each answers true once it's paid and done (a refusal is toasted) */
export type FunActions = Pick<Actions, 'sound' | 'big' | 'throwAll' | 'throwBack' | 'buyExtra'>;

/** the room I'm in and its actions; null on Home and offline */
export function useFunRoom(): { view: RoomView; actions: FunActions } | null {
  const room = useContext(RoomVoteContext);
  const offline = useOffline() !== null;
  return room && !offline ? { view: room.view, actions: room.actions } : null;
}

/** the admin's switches and prices (null: not known yet) */
export const useFunSettings = (): PublicSettings | null => useAppSettings();
/** an admin chat switch: quick (sounds, throws) or room (typed lines, big messages) */
export const talkOn = (s: PublicSettings | null, kind: 'quick' | 'room'): boolean => chatOn(kind, s);
/** my own member id, also while I share a partner's seat */
export const funSelfId = (view: RoomView): string => selfIdOf(view);
/** the server's clock on this phone */
export const serverNow = (): number => clockNow();
/** listens to a server event; returns a function that stops listening */
export const onFunEvent = <T,>(event: string, fn: (payload: T) => void): (() => void) => onCupEvent<T>(event, fn);
