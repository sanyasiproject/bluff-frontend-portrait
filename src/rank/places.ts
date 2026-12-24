// Game over: everyone sees the place they finished in, because the place moves their rank. The same file in both apps.
import { placeLabel } from '../lib/cards';
import type { PublicPlayer, RoomView } from '../types';

type Result = Pick<RoomView, 'players' | 'loserIds' | 'winnerIds' | 'teams'>;

/** the lowest place at the table (🙈): many games call everyone but the winner a loser, here only the last ones are. 2v2: the whole side */
export function isLast(view: Result, p: PublicPlayer): boolean {
  if (!view.loserIds.includes(p.id) || view.winnerIds.includes(p.id)) return false;
  const place = p.place;
  return !!view.teams || !place || view.players.every((o) => (o.place ?? 0) <= place);
}

/** "2nd", or "5th · Loser" for the last; left: what they still held (" · 25 value") */
export const placeText = (place: number, last: boolean, left: string): string => `${placeLabel(place)}${left || (last ? ' · Loser' : '')}`;
