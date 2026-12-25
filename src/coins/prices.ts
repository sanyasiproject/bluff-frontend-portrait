// What games and messages cost now (PublicSettings.coins, RoomView.fee). No prices (an older server, or one without accounts): everything is free. The same file in both apps.
import { extraPrice, gameInfo, paidChoices, stakeCapFor, type CoinPrices, type GameKind, type GameOptionSpec, type PublicPlayer, type PublicSettings, type RoomView } from '../types';

/** coins one player pays for one game of this kind now (0: free) */
export const priceOf = (s: PublicSettings | null | undefined, kind: GameKind): number => s?.coins?.games[kind] ?? 0;

/** coins each person with an account gets for playing one game of this kind to its end (0: none) */
export const giveOf = (s: PublicSettings | null | undefined, kind: GameKind): number => s?.coins?.gives?.[kind] ?? 0;

/** some games cost or give coins now, so prices and "Free" tags show */
export const anyPriced = (s: PublicSettings | null | undefined): boolean => [s?.coins?.games, s?.coins?.gives].some((list) => Object.values(list ?? {}).some((n) => (n ?? 0) > 0));

/** guests can't play this game: it costs coins, and they have none */
export const guestMustLogIn = (s: PublicSettings | null | undefined, kind: GameKind): boolean => priceOf(s, kind) > 0 && !s?.coins?.guestsFree;

/** what each player pays when this room's next game starts: the game's price and the stake */
export const startCost = (view: RoomView): number => (view.fee ?? 0) + (view.nextStake ?? view.config.stake);

/** the highest stake here: STAKE_SHARE of what the poorest person at the table has, and who that is; null: nobody's coins are known */
export function stakeLimit(view: RoomView): { cap: number; name: string; me: boolean } | null {
  const [poorest] = view.players.filter((p) => p.registered && !p.bot && p.coins !== null).sort((a, b) => a.coins! - b.coins!);
  return poorest && !view.cupMatch ? { cap: stakeCapFor(poorest.coins!), name: poorest.name, me: poorest.id === view.meId } : null;
}

/** what I agree to pay by tapping Ready: the game's price and the stake (0: nothing; a guest who may play free pays no game price) */
export function readyCost(view: RoomView): number {
  const me = view.players.find((p) => p.id === view.meId);
  if (!me || view.cupMatch) return 0;
  return me.registered || view.config.stake > 0 ? startCost(view) : 0;
}

/** what this room's game price is made of while a paid choice is picked (Ludo with two dice); null: none is, or it costs nothing */
export function feeParts(view: RoomView, s: PublicSettings | null | undefined): { game: number; choice: number } | null {
  if (view.cupMatch) return null;
  const choice = paidChoices(view.config).reduce((sum, k) => sum + extraPrice(s?.coins, k), 0);
  const fee = view.fee ?? 0;
  return choice > 0 && fee >= choice ? { game: fee - choice, choice } : null;
}

/** a game's chosen options without the ones that cost coins (those go back to the default): offline play */
export const freeOpts = (kind: GameKind, opts: Record<string, GameOptionSpec['default']>): Record<string, GameOptionSpec['default']> =>
  Object.fromEntries(Object.entries(opts).filter(([id, v]) => !gameInfo(kind).options.find((o) => o.id === id)?.choices.find((c) => c.value === v)?.extra));

/** seated guests who must log in first, because the game costs coins (a paid choice like two dice: also when guests play free) */
export const feeGuests = (view: RoomView, s: PublicSettings | null | undefined): PublicPlayer[] =>
  view.fee && (!s?.coins?.guestsFree || paidChoices(view.config).length > 0) ? view.players.filter((p) => !p.bot && !p.registered) : [];

/** seated people who don't have enough coins for the next game */
export const shortPlayers = (view: RoomView): PublicPlayer[] => {
  const cost = startCost(view);
  return cost > 0 ? view.players.filter((p) => p.registered && (p.coins ?? 0) < cost) : [];
};

/** the three kinds of message with a price */
export type TalkKind = keyof Pick<CoinPrices, 'emoji' | 'ready' | 'typed'>;

/** some games cost coins and guests can't play those */
export const guestsFreeOnly = (s: PublicSettings | null | undefined): boolean => Object.values(s?.coins?.games ?? {}).some((n) => (n ?? 0) > 0) && !s?.coins?.guestsFree;

/** what one message costs me: 0 is free; login: a guest must log in first; short: I don't have enough */
export interface TalkCost {
  price: number;
  login: boolean;
  short: boolean;
}

/** what a message of this kind costs me (my coins; null: a guest) */
export function talkCost(s: PublicSettings | null | undefined, kind: TalkKind, coins: number | null): TalkCost {
  const price = s?.coins?.[kind] ?? 0;
  if (price === 0 || (coins === null && s?.coins?.guestsFree)) return { price: 0, login: false, short: false };
  return { price, login: coins === null, short: coins !== null && coins < price };
}
