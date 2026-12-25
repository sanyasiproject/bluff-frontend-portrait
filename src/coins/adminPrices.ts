// The admin's coin prices (Switches tab): the numbers as typed, what is wrong with them, every game's price worked out live, and the patch to save. The same file in both apps.
import { formatCoins } from '../lib/coins';
import { byPopularity, COIN_RULES, COIN_RULES_MAX, CUPS, GAME_CATALOG, gameGives, gamePrices, POPULAR_DAYS, type AppSettings, type CoinRules, type ExtraKind, type GameInfo, type GameKind, type SettingsPatch } from '../types';

const c = (n: number) => `🪙 ${formatCoins(n)}`;
const games = (n: number, one: string, many: string) => `${n} ${n === 1 ? `game ${one}` : `games ${many}`}`;

/** every line of the editor, each one piece of text (Hindi: lib/i18n/hi.coins.ts, under "admin") */
export const ADMIN_COINS = {
  title: '🪙 Coin prices',
  untilSave: 'Nothing changes for players until you press Save',
  notSaved: 'Not saved yet',
  fix: 'Fix the red boxes first',
  fixList: 'Fix the red boxes to see the new prices',
  allFree: 'All games are free',
  allFreeOn: 'Nobody pays for a game. Messages, extras and cup entries keep their prices',
  allFreeOff: 'Switch it on and nobody pays for a game. Messages, extras and cup entries keep their prices',
  // ---- games ----
  games: '🎮 Game prices',
  top: 'Most played game',
  topNote: 'Coins each player pays for one game',
  low: 'Last game that costs coins',
  lowNote: 'The ones in between fall step by step',
  share: 'How many games cost coins',
  shareNote: 'The most played ones',
  // ---- coins for playing ----
  gives: '🎁 Coins for playing',
  givesNote: 'Everyone logged in who plays to the end gets them, win or lose, every time. A game that costs coins never gives any',
  giveTop: 'Least played game',
  giveTopNote: 'Coins each player gets for one game. 0: no game gives coins',
  getNote: 'Coins each player gets for one game',
  giveLow: 'Last game that gives coins',
  giveShare: 'How many games give coins',
  giveShareNote: 'The least played ones. The games between are free',
  // ---- the live list ----
  list: 'Price of every game',
  listNote: `Most played first, from the last ${POPULAR_DAYS} days. Tap a game to change its price`,
  /** how many games cost coins, their average, and how many are free */
  sum: (paid: number, average: number, free: number, giving = 0) =>
    paid === 0
      ? giving > 0
        ? `${games(free, 'is', 'are')} free`
        : 'Every game is free'
      : free === 0
        ? giving > 0
          ? `${games(paid, 'costs', 'cost')} coins, ${c(average)} on average`
          : `Every game costs coins, ${c(average)} on average`
        : `${games(paid, 'costs', 'cost')} coins, ${c(average)} on average · ${games(free, 'is', 'are')} free`,
  /** how many games give coins, and their average */
  sumGives: (giving: number, average: number) => `${games(giving, 'gives', 'give')} coins, ${c(average)} on average`,
  search: 'Search games',
  none: 'No game found',
  showAll: (n: number) => `Show all ${n}`,
  showFewer: 'Show fewer',
  auto: 'Automatic',
  own: 'Own price',
  gift: 'Gives coins',
  alwaysFree: 'Always free',
  notPlayed: 'Not played lately',
  /** under a game whose price this draft changes: what players pay today */
  now: (n: number) => (n > 0 ? `Now ${c(n)}` : n < 0 ? `Now 🪙 +${formatCoins(-n)}` : 'Now free'),
  // ---- messages, cups, guests ----
  messages: '💬 Message prices',
  messagesNote: 'Coins for each one sent. 0 makes it free',
  emoji: 'Emoji',
  ready: 'Ready message',
  typed: 'Own message',
  typedNote: 'A line someone types',
  // ---- extras: a name for each, and its hint in EXTRA_HINTS ----
  extras: '✨ Extras',
  extrasNote: '0 switches it off: nobody sees the button',
  sound: 'Sound button',
  big: 'Big message',
  throwAll: 'Throw at everyone',
  throwBack: 'Throw 3 back',
  comeback: 'Come back in Bomb Pass',
  rethrow: 'Throw again in Darts',
  radar: 'Radar in Sea Battle',
  twoDice: 'Two dice in Ludo',
  hardMission: 'Hard mission',
  cups: '🏆 Cup entry',
  cupEntryMax: 'Highest cup entry',
  cupEntryMaxNote: 'The most a host can ask each player to pay. 0 makes every cup free',
  guests: 'Guests play and chat for free',
  guestsNote: 'Guests have no coins. With this off, they must log in for what costs coins',
  usual: 'Back to usual prices',
  usualNote: 'Sets everything here back, also games with their own price',
  // ---- what is wrong with a box ----
  number: (min: number, max: number) => `Type a whole number from ${formatCoins(min)} to ${formatCoins(max)}`,
  cupNumber: (min: number, max: number) => `Type 0, or a whole number from ${formatCoins(min)} to ${formatCoins(max)}`,
  lowOver: "This can't be more than the most played game",
  giveOver: "This can't be more than the least played game",
} as const;

/** what the price of an extra is for, under its name */
export const EXTRA_HINTS: Record<ExtraKind, string> = {
  sound: 'For each tap. Everyone in the room hears it',
  big: 'Their own words, big on every screen',
  throwAll: 'For each person it hits',
  throwBack: 'An answer to an emoji thrown at them',
  comeback: 'Back with one heart, once a game',
  rethrow: 'The same dart again, once a game',
  radar: 'One radar, once a game',
  twoDice: "Each player, on top of Ludo's price. Friday to Sunday only",
  hardMission: 'One a week. It gives XP, no coins',
};

/** the numbers an admin types: their name on the save list and the server's limits */
export const COIN_NUMBERS = {
  top: { name: ADMIN_COINS.top, min: 0, max: COIN_RULES_MAX.game },
  low: { name: ADMIN_COINS.low, min: 1, max: COIN_RULES_MAX.game },
  share: { name: 'Games that cost coins', min: 0, max: 100 },
  giveTop: { name: 'Least played game gives', min: 0, max: COIN_RULES_MAX.game },
  giveLow: { name: ADMIN_COINS.giveLow, min: 1, max: COIN_RULES_MAX.game },
  giveShare: { name: 'Games that give coins', min: 0, max: 100 },
  emoji: { name: 'Emoji price', min: 0, max: COIN_RULES_MAX.message },
  ready: { name: 'Ready message price', min: 0, max: COIN_RULES_MAX.message },
  typed: { name: 'Own message price', min: 0, max: COIN_RULES_MAX.message },
  sound: { name: 'Sound button price', min: 0, max: COIN_RULES_MAX.extra },
  big: { name: 'Big message price', min: 0, max: COIN_RULES_MAX.extra },
  throwAll: { name: 'Throw at everyone price (each person)', min: 0, max: COIN_RULES_MAX.extra },
  throwBack: { name: 'Throw 3 back price', min: 0, max: COIN_RULES_MAX.extra },
  comeback: { name: 'Bomb Pass come back price', min: 0, max: COIN_RULES_MAX.extra },
  rethrow: { name: 'Darts throw again price', min: 0, max: COIN_RULES_MAX.extra },
  radar: { name: 'Sea Battle radar price', min: 0, max: COIN_RULES_MAX.extra },
  twoDice: { name: 'Ludo two dice price (each player)', min: 0, max: COIN_RULES_MAX.extra },
  hardMission: { name: 'Hard mission price', min: 0, max: COIN_RULES_MAX.extra },
  cupEntryMax: { name: ADMIN_COINS.cupEntryMax, min: 0, max: COIN_RULES_MAX.cupEntry },
} as const;
export type CoinNumber = keyof typeof COIN_NUMBERS;
const NUMBERS = Object.keys(COIN_NUMBERS) as CoinNumber[];

/** in `fixed`: this game never costs coins */
export const ALWAYS_FREE = 'free';
/** in `fixed`: in front of what this game gives ("+300") */
export const GIVES = '+';

/** the prices as typed, so a box can be empty for a moment; a game missing in `fixed` is priced by how much it's played */
export interface CoinDraft extends Record<CoinNumber, string> {
  allFree: boolean;
  guestsFree: boolean;
  /** a game's own price, GIVES and what it gives, or ALWAYS_FREE */
  fixed: Partial<Record<GameKind, string>>;
}

/** what is wrong with each box, in words */
export interface CoinProblems {
  numbers: Partial<Record<CoinNumber, string>>;
  games: Partial<Record<GameKind, string>>;
}

/** the whole number in a box ("1,00,000" and "100000" are the same); null: it's empty or something else */
const numberIn = (text: string): number | null => {
  const t = text.replace(/[,\s]/g, '');
  return /^\d{1,9}$/.test(t) ? Number(t) : null;
};

/** a game's own price as a number (0: always free, below 0: what it gives); undefined: automatic; null: the box is wrong */
const ownIn = (text: string | undefined): number | null | undefined => {
  if (text === undefined) return undefined;
  if (text === ALWAYS_FREE) return 0;
  if (!text.startsWith(GIVES)) return numberIn(text);
  const n = numberIn(text.slice(GIVES.length));
  // a game that gives 0 is an always free one
  return n ? -n : null;
};

/** the saved prices, with the usual ones for anything missing */
const savedRules = (s: AppSettings): CoinRules => ({ ...COIN_RULES, ...s.coins, fixed: { ...s.coins?.fixed } });

function draftOfRules(r: CoinRules): CoinDraft {
  const fixed: CoinDraft['fixed'] = {};
  for (const { kind } of GAME_CATALOG) {
    const n = r.fixed[kind];
    if (n !== undefined) fixed[kind] = n > 0 ? formatCoins(n) : n < 0 ? GIVES + formatCoins(-n) : ALWAYS_FREE;
  }
  const typed = Object.fromEntries(NUMBERS.map((f) => [f, formatCoins(r[f])])) as Record<CoinNumber, string>;
  return { ...typed, allFree: r.allFree, guestsFree: r.guestsFree, fixed };
}

/** the prices as saved on the server; null: an older server without prices, so there's nothing to edit */
export const coinDraftOf = (s: AppSettings | null): CoinDraft | null => (s?.coins ? draftOfRules(savedRules(s)) : null);

/** the prices every server starts with */
export const usualCoins = (): CoinDraft => draftOfRules(COIN_RULES);
const USUAL = JSON.stringify(usualCoins());
export const isUsual = (d: CoinDraft): boolean => JSON.stringify(d) === USUAL;

/** what is wrong with the draft (the server checks the same again) */
export function coinProblems(d: CoinDraft): CoinProblems {
  const out: CoinProblems = { numbers: {}, games: {} };
  for (const f of NUMBERS) {
    const { min, max } = COIN_NUMBERS[f];
    const n = numberIn(d[f]);
    if (n === null || n < min || n > max) out.numbers[f] = ADMIN_COINS.number(min, max);
  }
  // 0 switches paid cups off, else a host needs at least the smallest entry
  const cup = numberIn(d.cupEntryMax);
  if (out.numbers.cupEntryMax || (cup !== null && cup > 0 && cup < CUPS.entryMin)) out.numbers.cupEntryMax = ADMIN_COINS.cupNumber(CUPS.entryMin, COIN_RULES_MAX.cupEntry);
  const top = numberIn(d.top);
  if (!out.numbers.top && !out.numbers.low && top! > 0 && numberIn(d.low)! > top!) out.numbers.low = ADMIN_COINS.lowOver;
  const most = numberIn(d.giveTop);
  if (!out.numbers.giveTop && !out.numbers.giveLow && most! > 0 && numberIn(d.giveLow)! > most!) out.numbers.giveLow = ADMIN_COINS.giveOver;
  for (const [kind, text] of Object.entries(d.fixed) as [GameKind, string][]) {
    const n = ownIn(text);
    if (n === null || Math.abs(n!) > COIN_RULES_MAX.game) out.games[kind] = ADMIN_COINS.number(text.startsWith(GIVES) ? 1 : 0, COIN_RULES_MAX.game);
  }
  return out;
}

/** every box is right, so it can be saved (null: nothing to edit) */
export function coinsReady(d: CoinDraft | null): boolean {
  if (!d) return true;
  const p = coinProblems(d);
  return Object.keys(p.numbers).length + Object.keys(p.games).length === 0;
}

/** the rules this draft would save; a box that is wrong counts as it was until it's right */
export function rulesOf(d: CoinDraft, saved: AppSettings): CoinRules {
  const was = savedRules(saved);
  const wrong = coinProblems(d);
  const numbers = Object.fromEntries(NUMBERS.map((f) => [f, wrong.numbers[f] ? was[f] : numberIn(d[f])])) as Record<CoinNumber, number>;
  const fixed: CoinRules['fixed'] = {};
  for (const [kind, text] of Object.entries(d.fixed) as [GameKind, string][]) {
    const n = wrong.games[kind] ? was.fixed[kind] : ownIn(text);
    if (typeof n === 'number') fixed[kind] = n;
  }
  return { ...numbers, allFree: d.allFree, guestsFree: d.guestsFree, fixed };
}

/** the games' switches, saved or in the page's draft */
export type GamesOn = Partial<Record<GameKind, { enabled: boolean }>>;

export interface PriceRow {
  g: GameInfo;
  /** its place by plays; missing: nobody played it lately */
  place?: number;
  /** what it costs; below 0: what it gives */
  price: number;
  /** the same today; missing: the game is switched off today */
  now?: number;
}

/** every game switched on, most played first, with its price by these rules and today's */
export function priceRows(rules: CoinRules, saved: AppSettings, on: GamesOn, popular: GameKind[] = []): PriceRow[] {
  const isOn = (list: GamesOn) => (kind: GameKind) => list[kind]?.enabled !== false;
  const today = isOn(saved.games);
  const listOf = (r: CoinRules, isOn: (kind: GameKind) => boolean) => {
    const [costs, gives] = [gamePrices(r, popular, isOn), gameGives(r, popular, isOn)];
    return (kind: GameKind) => (costs[kind] ?? 0) - (gives[kind] ?? 0);
  };
  const next = listOf(rules, isOn(on));
  const now = listOf(savedRules(saved), today);
  return byPopularity(GAME_CATALOG.filter((g) => isOn(on)(g.kind)), popular).map((g, i) => ({
    g,
    ...(popular.includes(g.kind) && { place: i + 1 }),
    price: next(g.kind),
    ...(today(g.kind) && { now: now(g.kind) }),
  }));
}

const onOff = (on: boolean) => (on ? 'on' : 'off');

/** adds the changed prices to the patch, with a line per change for the confirm popup */
export function addCoinsDiff(saved: AppSettings, draft: CoinDraft | null, patch: SettingsPatch, lines: string[]): void {
  if (!draft || !saved.coins) return;
  const was = savedRules(saved);
  const part: NonNullable<SettingsPatch['coins']> = {};
  if (draft.allFree !== was.allFree) {
    part.allFree = draft.allFree;
    lines.push(`${ADMIN_COINS.allFree}: ${onOff(draft.allFree)}`);
  }
  for (const f of NUMBERS) {
    const n = numberIn(draft[f]);
    if (n === was[f]) continue;
    // a wrong box counts as a change too, so Undo shows; Save waits until it's right
    if (n !== null) part[f] = n;
    const to = n === null ? '?' : formatCoins(n);
    lines.push(f === 'share' || f === 'giveShare' ? `${COIN_NUMBERS[f].name}: ${was[f]}% → ${to}%` : `${COIN_NUMBERS[f].name}: ${formatCoins(was[f])} → ${to} coins`);
  }
  if (draft.guestsFree !== was.guestsFree) {
    part.guestsFree = draft.guestsFree;
    lines.push(`${ADMIN_COINS.guests}: ${onOff(draft.guestsFree)}`);
  }
  const fixed: NonNullable<typeof part.fixed> = {};
  for (const { kind, name } of GAME_CATALOG) {
    const n = ownIn(draft.fixed[kind]);
    if (n === was.fixed[kind]) continue;
    // null on the wire: back to a price by how much it's played
    if (n !== null) fixed[kind] = n ?? null;
    lines.push(`${name}: ${n === undefined ? 'automatic price' : n === null ? 'own price ?' : n === 0 ? 'always free' : n < 0 ? `gives ${formatCoins(-n)} coins` : `own price ${formatCoins(n)} coins`}`);
  }
  if (Object.keys(fixed).length > 0) part.fixed = fixed;
  if (Object.keys(part).length > 0) patch.coins = part;
}

/** something here isn't saved yet */
export function coinsChanged(saved: AppSettings, draft: CoinDraft): boolean {
  const lines: string[] = [];
  addCoinsDiff(saved, draft, {}, lines);
  return lines.length > 0;
}
