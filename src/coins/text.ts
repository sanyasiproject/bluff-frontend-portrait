// Every line about prices on the play screens, once for both apps (Hindi: lib/i18n/hi.coins.ts). Each is one piece of text, so the translator sees it whole.
import { compactCoins, formatCoins } from '../lib/coins';
import { RESCUE, STAKE_SHARE } from '../types';

const c = (n: number) => `🪙\u00a0${formatCoins(n)}`;

/** a price in a small tag: 500, 12.5K */
export const tagCoins = (n: number): string => (n >= 10_000 ? compactCoins(n) : formatCoins(n));

export const COIN_UI = {
  // ---- game pictures, the big Home card, the Play panel ----
  free: 'Free',
  perGame: (n: number) => `${c(n)} a game`,
  /** a game that gives coins to whoever plays it to the end */
  gives: (n: number) => `🪙\u00a0+${formatCoins(n)} for playing`,
  /** a game's price, what it gives, or Free */
  gameLine: (price: number, give: number): string => (price > 0 ? COIN_UI.perGame(price) : give > 0 ? COIN_UI.gives(give) : COIN_UI.free),
  givesWhy: 'Win or lose, play to the end. The less a game is played, the more it gives',
  givesShort: 'Win or lose, play to the end',
  givesGuest: 'Log in to get them',
  /** for screen readers, after the game's name */
  costs: (n: number, give = 0) => (n > 0 ? `Costs ${formatCoins(n)} coins a game` : give > 0 ? `Gives ${formatCoins(give)} coins for playing` : 'No coins needed'),
  panel: (n: number) => `${c(n)} per player, each game`,
  freeToPlay: 'No coins needed',
  why: 'The more a game is played, the more it costs',
  whyFree: 'Only the most played games cost coins',
  need: (have: number, price: number) => `You have ${c(have)}, so you need ${c(price - have)} more`,
  earn: 'Free games, missions and the daily spin give coins',
  guest: 'Log in to play it: it costs coins',
  // ---- lobby ----
  gamePrice: (n: number) => `Game price ${c(n)}`,
  gamePriceEach: (n: number) => `Game price ${c(n)} each`,
  stakeEach: (n: number) => `Stake ${c(n)} each`,
  noStake: 'No stake',
  noStakeNote: (fee: number) => `Everyone pays only the game price, ${c(fee)}`,
  /** under the stake chips: why the higher ones are locked (name null: my own coins) */
  stakeLimit: (cap: number, name: string | null) =>
    cap > 0 ? `🔒 Up to ${c(cap)}: ${STAKE_SHARE}% of what ${name ?? 'you'} ${name ? 'has' : 'have'}` : `🔒 No stake: ${name ?? 'you'} ${name ? 'has' : 'have'} too few coins`,
  start: (players: number, cost: number) => `Start · ${players} players, ${c(cost)} each`,
  whenStarts: (cost: number) => `${c(cost)} when the game starts`,
  /** the Ready button when the game takes coins; the amount follows it */
  readyPay: "👍 I'm ready to pay",
  mustLogIn: (names: string) => `${names} must log in: this game costs coins`,
  /** a guest's own button there: they log in and keep the seat */
  logIn: 'Log in to play',
  /** the log in sheet, while guests can play only the free games */
  accountWhy: 'Your wins, stats and coins are saved to your account. Guests can play only the free games.',
  // ---- result page ----
  again: (cost: number) => `🔁 Play again · ${c(cost)} each`,
  next: (cost: number) => `Next game: ${c(cost)} each`,
  paid: (n: number) => `Game price ${c(n)} each, paid at the start`,
  back: (n: number) => `Your ${c(n)} for the game came back`,
  /** the line of what a game gave me for playing it */
  gave: '🎁 For playing to the end',
  /** the Stop question of a game that cost coins (FEE_BACK_SEC) */
  stopBody: 'Nobody wins or loses. Everyone goes back to the lobby. What the game cost comes back only in its first minute.',
  /** ends the question about a game with a stake, which is lost */
  priceBack: 'The game price comes back only in the first minute.',
  // ---- rescue coins ----
  rescue: 'Rescue coins!',
  rescueGot: (n: number) => `+${formatCoins(n)} coins`,
  rescueWhy: `You had less than ${formatCoins(RESCUE.below)} coins`,
  rescueLeft: (left: number) => (left > 0 ? `${left} more today` : 'That was the last one today'),
  rescueRow: `🛟 Rescue coins +${formatCoins(RESCUE.coins)}`,
  rescueRowNote: (left: number) => (left > 0 ? `when you have less than ${formatCoins(RESCUE.below)} · ${left} of ${RESCUE.perDay} left today` : `all ${RESCUE.perDay} used today · more tomorrow`),
  // ---- messages ----
  emoji: (n: number) => `Emoji · ${c(n)} each`,
  ready: (n: number) => `Ready messages · ${c(n)} each`,
  typed: (n: number) => `Your own message · ${c(n)} each`,
  throw: (n: number) => `Throw an emoji · ${c(n)} each`,
  have: (n: number) => `You have ${c(n)}`,
  talkNeed: (n: number) => `You need ${c(n)} to send one`,
  talkLogin: 'Log in to chat: messages cost coins',
} as const;
