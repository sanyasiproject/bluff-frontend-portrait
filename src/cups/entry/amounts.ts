// Numbers about a cup's entry: what it costs, the pot of paid entries, prizes with the pot in them, what the next player adds, and what I'd pay to come in.
// A free cup, or one from an older server: 0 everywhere, so every amount is the prize alone
import type { CupSettings, CupView } from '../../types';
import { cupPrizes, openRows, potByPlace, sidePlayed } from '../engine';
import { nextPrize, type NextPrize } from '../prize/money';

/** coins each player pays to come in, from a cup's settings or its card (0: free) */
export const entryOf = (from: Pick<CupSettings, 'entry'> | null | undefined): number => from?.entry ?? 0;

/** these rules with this entry; a free cup leaves it out, so an older server gets what it knows */
export function withEntry(s: CupSettings, entry: number): CupSettings {
  const next: CupSettings = { ...s, entry };
  if (entry <= 0) delete next.entry;
  return next;
}

/** the entries paid in, from a cup or its card (0: free, or they went back) */
export const potOf = (from: Pick<CupView, 'pot'> | null | undefined): number => from?.pot ?? 0;

/** what 1st, 2nd and 3rd win with this many sides: the prize and that place's part of the entries (a cup too small for prizes: all of them to 1st) */
export function prizesWith(sides: number, teams: boolean, pot: number): number[] {
  const prizes = cupPrizes(sides, teams);
  const parts = potByPlace(pot, sides, teams);
  return Array.from({ length: Math.max(prizes.length, parts.length) }, (_, i) => (prizes[i] ?? 0) + (parts[i] ?? 0));
}

/** the pot when this many sides have paid */
export const potFor = (sides: number, s: Pick<CupSettings, 'teams' | 'entry'>): number => entryOf(s) * sides * (s.teams ? 2 : 1);

/** the most 1st place can win once the cup is full, entries included ("win up to"; a cup's card works too) */
export const topWith = (s: Pick<CupSettings, 'teams' | 'maxSides' | 'entry'>): number => prizesWith(s.maxSides, s.teams, potFor(s.maxSides, s))[0] ?? 0;

/** the next rise after these people, with the entries they bring (null: the cup's size is reached) */
export function nextWith(people: number, s: Pick<CupSettings, 'teams' | 'maxSides' | 'entry'>, pot: number): NextPrize | null {
  const next = nextPrize(people, s);
  const entry = entryOf(s);
  if (!next || !entry) return next;
  const each = s.teams ? 2 : 1;
  const now = Math.floor(people / each);
  const first = prizesWith((people + next.people) / each, s.teams, pot + entry * next.people)[0];
  return { ...next, first, more: first - (prizesWith(now, s.teams, pot)[0] ?? 0) };
}

/** what coming in costs me now: 0 for a free cup, and when my entry is still in the pot (back into an open cup) */
export const dueOf = (cup: Pick<CupView, 'settings' | 'entrants'>, meId: string | null | undefined): number =>
  cup.entrants.some((e) => e.id === meId && e.paid) ? 0 : entryOf(cup.settings);

/** my entry if I leave now: back to me before the cup starts (open cups: before my first game), else it stays in the pot; null: none of mine is in it */
export function entryOnLeave(cup: CupView, meId: string | null | undefined): 'back' | 'stays' | null {
  if (!entryOf(cup.settings) || !cup.entrants.some((e) => e.id === meId && e.paid)) return null;
  if (cup.status === 'lobby') return 'back';
  if (cup.settings.format !== 'open' || !meId) return 'stays';
  // the last one out ends the cup, so every entry goes back
  if (!cup.entrants.some((e) => e.id !== meId && !e.left)) return 'back';
  // a game that really started counts, however it ended; the page gets the newest games only, so the table answers for the older ones
  const started = cup.matches.some((m) => m.result?.how !== 'void' && m.tables.some((t) => !!t.gameId && t.players.includes(meId)));
  return started || sidePlayed(cup, meId) || openRows(cup).some((r) => r.side === meId && (r.real ?? 0) > 0) ? 'stays' : 'back';
}

/** this person can come in now: a lobby with room, or an open cup until it closes, where whoever left keeps their place (the server has the last word) */
export function canJoin(cup: CupView, meId: string | null | undefined, now: number): boolean {
  const s = cup.settings;
  const mine = cup.entrants.find((e) => e.id === meId);
  if (mine && !mine.left) return false;
  const room = cup.entrants.filter((e) => !e.left).length < s.maxSides * (s.teams ? 2 : 1);
  if (cup.status === 'lobby') return room;
  return s.format === 'open' && cup.status === 'running' && !cup.closed && (!s.closeAt || now < s.closeAt) && (room || !!mine);
}
