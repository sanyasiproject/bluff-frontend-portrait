// A cup card's times in a few words: my list, friends' cups and Home's strip. Light: no engine, as the strip is in the app's first download
import type { CupCard, CupFormat } from '../types';
import { whenText } from './when';

export const FORMAT_CHIP: Record<CupFormat, string> = { knockout: '⚔️ Knockout', league: '📊 Points table', groups: '🧩 Groups', open: '🌙 Open cup' };

/** an open cup: who wants a game, when everyone meets, when it closes */
export function openText(c: CupCard, now: number): string {
  if (c.closeAt && now >= c.closeAt) return 'Time is up · last games';
  if (c.waiting) return c.waiting === 1 ? '1 person wants a game' : `${c.waiting} people want a game`;
  if (c.startAt && now < c.startAt) return `Everyone meets at ${whenText(c.startAt, now)}`;
  return c.closeAt ? `Open till ${whenText(c.closeAt, now)}` : 'Open now';
}

/** a lobby's start time (null: the host starts it) */
export function startText(c: CupCard, now: number): string | null {
  if (!c.startAt) return null;
  return now < c.startAt ? `Starts at ${whenText(c.startAt, now)}` : "It's time · waiting for players";
}

/** a friend's cup: when to come, else how full it is */
export const friendCupText = (c: CupCard, now: number): string => (c.format === 'open' ? openText(c, now) : (startText(c, now) ?? `Lobby ${c.sides}/${c.maxSides}`));

/** someone new can still come in (the server has the last word) */
export const canJoinCard = (c: CupCard, now: number): boolean => c.sides < c.maxSides && (c.status === 'lobby' || (c.format === 'open' && c.status === 'running' && (!c.closeAt || now < c.closeAt)));

/** "Priya, Kabir and 2 more are in" ("played" once it's over), from the names a link may show (null: nobody, or an older server) */
export function whoText(c: CupCard): string | null {
  const names = (c.people ?? []).map((p) => p.name);
  const all = Math.max(names.length, c.teams ? c.sides * 2 : c.sides);
  const over = c.status === 'done' || c.status === 'ended';
  if (names.length === 0) return null;
  if (names.length === 1) return `${names[0]} ${over ? 'played' : 'is in'}`;
  const are = over ? 'played' : 'are in';
  return all === 2 ? `${names[0]} and ${names[1]} ${are}` : `${names[0]}, ${names[1]} and ${all - 2} more ${are}`;
}
