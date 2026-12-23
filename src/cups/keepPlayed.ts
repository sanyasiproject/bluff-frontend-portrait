// A cup match that is over: the other player often moves on to the next table at once, so the result keeps who played
import type { RoomView } from '../types';

/** the new view of the room; in a cup match that is over, people who left since stay in the list (shown as away) */
export function keepPlayed(prev: RoomView | null, next: RoomView): RoomView {
  if (!next.cupMatch || next.phase !== 'over' || !prev || prev.phase === 'lobby' || prev.code !== next.code) return next;
  const known = new Set([...next.players, ...next.leftPlayers].map((p) => p.id));
  const gone = prev.players.filter((p) => !known.has(p.id));
  return gone.length > 0 ? { ...next, players: [...next.players, ...gone.map((p) => ({ ...p, connected: false }))] } : next;
}
