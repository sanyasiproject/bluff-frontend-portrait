// Every line about a cup's entry (the coins each player pays to come in), once for all cup screens in both apps (Hindi: lib/i18n/hi.cupsEntry.ts).
// Each is one piece of text, so the translator sees it whole. Light: no engine here, as cards, invites and a cup's link read it too
import { COIN_UI } from '../../coins/text';
import { formatCoins } from '../../lib/coins';
import type { CupEntryEvent, CupPrizeEvent } from '../../types';

const c = (n: number) => `🪙\u00a0${formatCoins(n)}`;

/** why an entry came back, in a few words */
const WHY_BACK: Record<CupEntryEvent['why'], string> = {
  left: 'You left before you played',
  removed: 'The host took you out',
  ended: 'The cup ended without a winner',
  unplayed: "You didn't play a game",
};

const PLACES = ['1st', '2nd', '3rd'];

export const ENTRY_UI = {
  // ---- the cup's page, its cards, the invite popup and a cup's link ----
  free: 'Free entry',
  entryEach: (n: number) => `Entry ${c(n)} each`,
  /** a small chip on a card */
  chip: (n: number) => `Entry ${c(n)}`,
  /** a cup's link, in place of "Free entry" */
  forWinners: (n: number) => `Entry ${c(n)} each. All of it goes to the winners`,
  // ---- making a cup ----
  title: 'Entry per player',
  freeChip: 'Free',
  other: 'Other',
  own: 'Your own amount',
  range: (min: number, max: number) => `${formatCoins(min)} to ${formatCoins(max)} coins`,
  nobodyPays: 'Nobody pays. The prizes are the same',
  everyonePays: (n: number) => `Each player pays ${c(n)} to join, you too. All of it goes to the winners, on top of the prizes`,
  make: (n: number) => `🏆 Make the cup · ${c(n)}`,
  /** to fix: an entry outside the limits */
  pickOne: (min: number, max: number) => `Pick an entry of ${formatCoins(min)} to ${formatCoins(max)} coins, or Free`,
  /** to fix: the host pays too */
  hostShort: (n: number, have: number) => `You pay the entry too: you need ${c(n)} and have ${c(have)}`,
  /** a lobby cup's rules are being edited */
  fixed: (n: number) => `Entry ${c(n)} each. It can't change after the cup is made`,
  // ---- prizes with the entries in them ----
  /** under the amounts for 1st, 2nd and 3rd */
  fromEntries: (n: number) => `Entries add ${c(n)} to the prizes`,
  /** the same once the cup is over */
  fromEntriesDone: (n: number) => `Entries added ${c(n)} to the prizes`,
  /** too few people for a prize yet */
  soFar: (n: number) => `${c(n)} from entries so far`,
  // ---- coming in ----
  joinTitle: (n: number) => `Join for ${c(n)}?`,
  joinWhy: 'All entries go to the winners, on top of the prizes. If you leave before the cup starts, your coins come back',
  joinWhyOpen: 'All entries go to the winners, on top of the prizes. If you leave before your first game, your coins come back',
  have: COIN_UI.have,
  pay: (n: number) => `Pay ${c(n)} and join`,
  paying: 'Paying…',
  notNow: 'Not now',
  shortTitle: (n: number) => `You need ${c(n)} to join`,
  /** how many are missing, and where coins come from */
  need: COIN_UI.need,
  earn: COIN_UI.earn,
  /** a button that opens the confirm, in place of "Join free" */
  joinFor: (n: number) => `Join for ${c(n)}`,
  // ---- the host's next cup with the same rules ----
  again: (n: number) => `🏆 New cup, same rules · ${c(n)}`,
  againTitle: (n: number) => `Make the new cup for ${c(n)}?`,
  againWhy: 'Each player pays the same to join. All of it goes to the winners, on top of the prizes',
  payMake: (n: number) => `Pay ${c(n)} and make it`,
  againShort: (n: number) => `You need ${c(n)} to make the new cup`,
  // ---- going out: the last sentence of each question ----
  leaveBack: (n: number) => `Your ${c(n)} comes back.`,
  leaveStays: (n: number) => `Your ${c(n)} stays in the pot.`,
  removeBack: (n: number) => `Their ${c(n)} goes back to them.`,
  endBack: (n: number) => `Everyone gets their ${c(n)} back.`,
  // ---- short messages ----
  /** cup:entry */
  cameBack: (e: Pick<CupEntryEvent, 'coins' | 'name' | 'why'>) => `${c(e.coins)} came back from ${e.name}. ${WHY_BACK[e.why]}`,
  /** cup:prize with a part of the entries (that part comes also when the day's cup prizes are used up) */
  won: (e: Pick<CupPrizeEvent, 'coins' | 'pot' | 'paid' | 'place' | 'name'>) => {
    const pot = e.pot ?? 0;
    if (!e.paid) return `🪙 +${formatCoins(pot)} coins from the entries of ${e.name}. You've reached today's cup prizes`;
    return `🪙 +${formatCoins(e.coins + pot)} coins · ${PLACES[e.place - 1] ?? 'Prize'} in ${e.name} · ${c(pot)} of it from entries`;
  },
  // ---- what I won ----
  mine: (n: number) => `${c(n)} of it from the entries`,
  /** the day's cup prizes are used up, so only this came */
  mineOnly: 'Your part of the entries',
  // ---- the prize calculator's rules, and lines true for free cups and cups with an entry ----
  rulePays: (n: number) => `Each player pays ${c(n)} to join. All of it goes to the winners`,
  ruleBoth: 'Free cups cost nothing. Where a cup has an entry, all of it goes to the winners',
  ruleLeave: 'Leave before the cup starts and your entry comes back. After that it stays in the pot',
  ruleLeaveOpen: 'Leave before your first game and your entry comes back. After that it stays in the pot',
  ruleEnds: 'A cup that ends early gives no prizes, and every entry goes back',
  ruleDay: (n: number) => `You can win ${n} cup prizes a day. Your part of the entries always comes on top`,
  /** too few for a prize */
  ruleSmall: (n: number) => `Fewer than ${n} people play: no prizes, and 1st place gets all the entries`,
  /** How it works, with the most 1st place can win */
  how: (n: number, top: number) => `Entry ${c(n)} each. 1st wins up to ${formatCoins(top)} coins`,
  home: 'Free, or with an entry for the winners. More players, bigger prize',
  // ---- WhatsApp and link previews (plain words, English only) ----
  share: (n: number) => (n > 0 ? `Entry ${formatCoins(n)} coins` : 'Free entry'),
} as const;
