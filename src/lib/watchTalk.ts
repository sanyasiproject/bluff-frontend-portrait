import type { RoomView } from '../types';

// Watcher talk: the host lets watchers chat, throw emoji and talk in live voice, or mutes them

/** I'm watching this room (not seated) */
export const amWatching = (view: RoomView | null | undefined): boolean => !!view && !view.seatId && view.watchers.some((w) => w.id === view.meId); // a seat partner has a seatId

/** I'm a watcher and the host muted watchers (older servers say nothing: chat stays open) */
export const watcherMuted = (view: RoomView | null | undefined): boolean => amWatching(view) && view!.watchTalk === false;
