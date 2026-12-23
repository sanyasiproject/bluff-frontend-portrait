// What a cup's invite says: its code and name, its game, the most 1st place can win, what coming in costs, and when to come
import type { CupView, GameKind } from '../types';
import { entryOf, topWith } from './entry/amounts';
import { whenText } from './when';

export interface CupInvite {
  code: string;
  name: string;
  /** the cup's game, when it has just one */
  game: GameKind | null;
  /** the most 1st place can win (the entries too) */
  top: number;
  /** coins each player pays to come in (0: free entry) */
  entry: number;
  /** "Starts at 9:00 PM", "Open till 11:00 PM · everyone meets at 9:00 PM" (null: the host starts it, or it's on or over) */
  when: string | null;
}

export function inviteOf(cup: CupView, now: number): CupInvite {
  const { name, games, startAt, closeAt, format } = cup.settings;
  const meet = startAt && startAt > now ? startAt : null;
  let when: string | null = null;
  if (format === 'open' && cup.status === 'running' && closeAt && closeAt > now) when = `Open till ${whenText(closeAt, now)}${meet ? ` · everyone meets at ${whenText(meet, now)}` : ''}`;
  else if (cup.status === 'lobby' && meet) when = `Starts at ${whenText(meet, now)}`;
  return { code: cup.code, name, game: games.list.length === 1 ? games.list[0].game : null, top: topWith(cup.settings), entry: entryOf(cup.settings), when };
}
