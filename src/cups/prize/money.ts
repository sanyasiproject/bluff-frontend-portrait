// Prize numbers for the screens: what a cup gives now, what one more player adds, and the words around them
import { CUP_PRIZE_FIRST, CUP_PRIZE_MIN, CUPS, type CupCard, type CupSettings } from '../../types';
import { cupPlayers, cupPrizes, cupSideRange, potByPlace } from '../engine';

/** the biggest 1st prize any cup can give */
export const TOP_PRIZE = CUP_PRIZE_FIRST[CUP_PRIZE_FIRST.length - 1];

/** the smallest and biggest cup in sides */
export const prizeRange = (teams: boolean): { min: number; max: number } => (teams ? { min: CUPS.minTeams, max: CUPS.maxTeams } : { min: CUP_PRIZE_MIN, max: CUPS.maxSolo });

/** 1st place's coins with this many sides (0: no prize yet) */
export const firstPrize = (sides: number, teams: boolean): number => cupPrizes(sides, teams)[0] ?? 0;

/** how full the coin pile looks for a prize (a big prize fills it; a curve, so small cups still show some) */
export const pileLevel = (coins: number): number => Math.sqrt(coins / TOP_PRIZE);

/** what the next side to join does: how many people it takes, the new 1st prize and how much more that is */
export interface NextPrize {
  people: number;
  first: number;
  more: number;
  /** a 3rd prize opens with it */
  third: boolean;
}

/** the next rise after these people (null: the cup's size is reached) */
export function nextPrize(people: number, s: Pick<CupSettings, 'teams' | 'maxSides'>): NextPrize | null {
  const { min } = prizeRange(s.teams);
  const each = s.teams ? 2 : 1;
  const now = Math.floor(people / each);
  const to = Math.max(min, now + 1);
  if (to > s.maxSides) return null;
  const first = firstPrize(to, s.teams);
  return { people: to * each - people, first, more: first - firstPrize(now, s.teams), third: cupPrizes(now, s.teams).length === 2 && cupPrizes(to, s.teams).length === 3 };
}

/** the biggest 1st prize this cup can reach at its size */
export const topOf = (s: Pick<CupSettings, 'teams' | 'maxSides'>): number => firstPrize(s.maxSides, s.teams);

/** the size this kind of cup could be raised to, when that means more coins (null: already the biggest) */
export function biggerSize(s: CupSettings): number | null {
  const { max } = cupSideRange(s);
  return max > s.maxSides ? max : null;
}

/** a card's 1st prize right now, with its part of the entries (null: unknown, from an older server or a cup without a prize) */
export function cardPrize(c: CupCard): number | null {
  if (c.prizeSides === undefined) return null;
  const first = firstPrize(c.prizeSides, c.teams);
  return first && first + (potByPlace(c.pot ?? 0, c.prizeSides, c.teams)[0] ?? 0);
}

export { cupPlayers, cupPrizes };
