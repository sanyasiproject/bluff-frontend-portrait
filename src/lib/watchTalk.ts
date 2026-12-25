import type { RoomView } from '../types';

// Watcher talk: the host lets watchers chat, throw emoji and talk in live voice, or mutes them

/** I'm watching this room (not seated) */
export const amWatching = (view: RoomView | null | undefined): boolean => !!view && !view.seatId && view.watchers.some((w) => w.id === view.meId); // a seat partner has a seatId

/** I'm an admin who came in from the Admin section and nobody can see me: no chat, emoji, throws, votes, voice or seat until I show myself */
export const adminHidden = (view: RoomView | null | undefined): boolean => view?.adminWatch?.shown === false;

/** I'm a watcher and the host muted watchers (older servers say nothing: chat stays open) */
// a hidden admin is muted the same way
export const watcherMuted = (view: RoomView | null | undefined): boolean => adminHidden(view) || (amWatching(view) && view!.watchTalk === false);
