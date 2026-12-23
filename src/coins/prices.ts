// What games and messages cost now (PublicSettings.coins, RoomView.fee). No prices (an older server, or one without accounts): everything is free. The same file in both apps.
import type { CoinPrices, GameKind, PublicPlayer, PublicSettings, RoomView } from '../types';

/** coins one player pays for one game of this kind now (0: free) */
export const priceOf = (s: PublicSettings | null | undefined, kind: GameKind): number => s?.coins?.games[kind] ?? 0;

/** some games cost coins now, so prices and "Free" tags show */
export const anyPriced = (s: PublicSettings | null | undefined): boolean => Object.values(s?.coins?.games ?? {}).some((n) => (n ?? 0) > 0);

/** guests can't play this game: it costs coins, and they have none */
export const guestMustLogIn = (s: PublicSettings | null | undefined, kind: GameKind): boolean => priceOf(s, kind) > 0 && !s?.coins?.guestsFree;

/** what each player pays when this room's next game starts: the game's price and the stake */
export const startCost = (view: RoomView): number => (view.fee ?? 0) + view.config.stake;

/** seated guests who must log in first, because the game costs coins */
export const feeGuests = (view: RoomView, s: PublicSettings | null | undefined): PublicPlayer[] =>
  view.fee && !s?.coins?.guestsFree ? view.players.filter((p) => !p.bot && !p.registered) : [];

/** seated people who don't have enough coins for the next game */
export const shortPlayers = (view: RoomView): PublicPlayer[] => {
  const cost = startCost(view);
  return cost > 0 ? view.players.filter((p) => p.registered && (p.coins ?? 0) < cost) : [];
};

/** the three kinds of message with a price */
export type TalkKind = keyof Pick<CoinPrices, 'emoji' | 'ready' | 'typed'>;

/** some games cost coins and guests can't play those */
export const guestsFreeOnly = (s: PublicSettings | null | undefined): boolean => anyPriced(s) && !s?.coins?.guestsFree;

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
