// What a watcher sees above the table: "you'll play next game" in a room, but a cup match's seats are fixed, so there it's just watching
import type { RoomView } from '../types';

export const CUP_WATCH_NOTE = '👀 Watching this cup match';

/** the watcher line for this room: the cup wording in a cup match, else the room's own line */
export const watchNoteFor = (view: Pick<RoomView, 'cupMatch'>, roomNote: string): string => (view.cupMatch ? CUP_WATCH_NOTE : roomNote);
