// Filters and sorting for Home's game list. Nothing is saved: a refresh starts with every game in the usual order. The same file in both apps.
import { giveOf, priceOf } from '../coins/prices';
import { getLang } from '../lib/i18n/lang';
import { byPopularity, type GameInfo, type GameKind, type PublicSettings, type PublicUser } from '../types';

export type Pace = 'fast' | 'calm';
export type Price = 'free' | 'mine' | 'gives';
export type Mine = 'fav' | 'played' | 'fresh';
export type Sort = 'usual' | 'popular' | 'mine' | 'az' | 'many' | 'few' | 'cheap' | 'dear';

export interface HubFilter {
  /** what's typed in the search box: part of a game's name, English or Hindi */
  text: string;
  /** this many people can play it; null: any number */
  players: number | null;
  teams: boolean;
  offline: boolean;
  pace: Pace | null;
  price: Price | null;
  mine: Mine | null;
  sort: Sort;
}

/** 2 vs 2 is for exactly this many, so it never goes together with another number */
const TEAM_PLAYERS = 4;

export const NO_FILTER: HubFilter = { text: '', players: null, teams: false, offline: false, pace: null, price: null, mine: null, sort: 'usual' };

export interface HubFacts {
  settings: PublicSettings | null;
  /** null: a guest, who has no coins, favourites or games played */
  user: PublicUser | null;
  offline: (kind: GameKind) => boolean;
  /** a name in Hindi; null until those are loaded (useHindiNames) */
  hindi: ((name: string) => string) | null;
}

/** how often I've played it; the three card games also from the older totals, kept before each game was counted */
function plays(user: PublicUser | null, kind: GameKind): number {
  const s = user?.stats;
  if (!s) return 0;
  const crazy7 = s.crazy7Games ?? 0;
  const rang = s.rangGames ?? 0;
  const older = kind === 'crazy7' ? crazy7 : kind === 'rang' ? rang : kind === 'bluff' ? s.gamesPlayed - crazy7 - rang - (s.perGame?.ludo?.played ?? 0) : 0;
  return Math.max(s.perGame?.[kind]?.played ?? 0, older);
}

/** only letters and digits count, so "tic tac" finds Tic-Tac-Toe; a Hindi dot under a letter may be left out */
const plain = (s: string): string => s.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]|[\u0300-\u036f\u093c]/gu, '').replace(/ँ/g, 'ं');

function named(g: GameInfo, text: string, hindi: HubFacts['hindi']): boolean {
  const want = plain(text);
  // the kind is often the name people know it by: snakes, rmcs
  return !want || [g.name, g.kind, hindi?.(g.name) ?? ''].some((n) => plain(n).includes(want));
}

function fits(g: GameInfo, f: HubFilter, { settings, user, offline, hindi }: HubFacts): boolean {
  if (!named(g, f.text, hindi)) return false;
  if (f.players !== null && (f.players < g.minPlayers || f.players > g.maxPlayers)) return false;
  if (f.teams && (!g.teams || g.maxPlayers < TEAM_PLAYERS)) return false;
  if (f.offline && !offline(g.kind)) return false;
  if (f.pace && (f.pace === 'fast') !== !!g.realtime) return false;
  if (f.price === 'gives' && giveOf(settings, g.kind) === 0) return false;
  if (f.price && priceOf(settings, g.kind) > (f.price === 'mine' ? (user?.coins ?? 0) : 0)) return false;
  if (f.mine === 'fav') return !!user?.favGames?.includes(g.kind);
  if (f.mine) return plays(user, g.kind) > 0 === (f.mine === 'played');
  return true;
}

/** the games that fit, sorted; equal ones keep Home's usual order (how they come in) */
export function filterGames(games: GameInfo[], f: HubFilter, facts: HubFacts): GameInfo[] {
  const list = games.filter((g) => fits(g, f, facts));
  const nameOf = (g: GameInfo) => (getLang() === 'hi' && facts.hindi ? facts.hindi(g.name) : g.name);
  // what it gives counts as below free
  const price = (g: GameInfo) => priceOf(facts.settings, g.kind) - giveOf(facts.settings, g.kind);
  switch (f.sort) {
    case 'usual':
      return list;
    case 'popular':
      return byPopularity(list, facts.settings?.popular);
    case 'mine':
      return list.sort((a, b) => plays(facts.user, b.kind) - plays(facts.user, a.kind));
    case 'az':
      // by the name on the screen, in Hindi too
      return list.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    case 'many':
      return list.sort((a, b) => b.maxPlayers - a.maxPlayers);
    case 'few':
      return list.sort((a, b) => a.maxPlayers - b.maxPlayers);
    case 'cheap':
      return list.sort((a, b) => price(a) - price(b));
    case 'dear':
      return list.sort((a, b) => price(b) - price(a));
  }
}

export interface Choice {
  id: string;
  label: string;
  on: boolean;
  /** what a tap changes; tapping a chosen filter again takes it away */
  tap: Partial<HubFilter>;
}
export interface Group {
  id: string;
  title: string;
  choices: Choice[];
}

/** everything the sheet offers now: prices only when games cost coins, "mine" only with an account */
export function filterGroups(games: GameInfo[], f: HubFilter, { settings, user }: HubFacts, priced: boolean): Group[] {
  const most = Math.max(2, ...games.map((g) => g.maxPlayers));
  const pick = <K extends 'pace' | 'price' | 'mine'>(key: K, id: NonNullable<HubFilter[K]>, label: string): Choice => ({
    id: `${key}-${id}`,
    label,
    on: f[key] === id,
    tap: { [key]: f[key] === id ? null : id },
  });
  const sort = (id: Sort, label: string): Choice => ({ id: `sort-${id}`, label, on: f.sort === id, tap: { sort: id } });
  return [
    {
      id: 'players',
      title: 'How many players?',
      choices: Array.from({ length: most - 1 }, (_, i) => i + 2).map((n) => ({ id: `players-${n}`, label: `${n}`, on: f.players === n, tap: { players: f.players === n ? null : n, ...(n !== TEAM_PLAYERS && { teams: false }) } })),
    },
    {
      id: 'play',
      title: 'Kind of game',
      choices: [
        { id: 'teams', label: '🤝 2 vs 2 teams', on: f.teams, tap: { teams: !f.teams, ...(!f.teams && f.players !== TEAM_PLAYERS && { players: null }) } },
        pick('pace', 'fast', '⚡ Fast games'),
        pick('pace', 'calm', '🍵 No hurry'),
        { id: 'offline', label: '📴 Works offline', on: f.offline, tap: { offline: !f.offline } },
      ],
    },
    ...(priced ? [{ id: 'price', title: 'Coins', choices: [pick('price', 'free', '🆓 Free games'), ...(games.some((g) => giveOf(settings, g.kind) > 0) ? [pick('price', 'gives', '🎁 Gives coins')] : []), ...(user ? [pick('price', 'mine', '🪙 I have enough coins')] : [])] }] : []),
    ...(user ? [{ id: 'mine', title: 'My games', choices: [pick('mine', 'fav', '⭐ My favourites'), pick('mine', 'played', '✅ Played before'), pick('mine', 'fresh', '✨ Never played')] }] : []),
    {
      id: 'sort',
      title: 'Sort by',
      choices: [
        sort('usual', 'Usual order'),
        ...(settings?.popular?.length ? [sort('popular', '🔥 Most played')] : []),
        ...(user ? [sort('mine', '❤️ I play most')] : []),
        sort('az', '🔤 Name'),
        sort('many', '👥 Most players'),
        sort('few', '👤 Fewest players'),
        ...(priced ? [sort('cheap', '🪙 Lowest price'), sort('dear', '💰 Highest price')] : []),
      ],
    },
  ];
}

/** what is switched on, for the pills beside the button; undo takes one away */
export function filterPills(groups: Group[]): { id: string; label: string; undo: Partial<HubFilter> }[] {
  return groups.flatMap((g) =>
    g.choices
      .filter((c) => c.on && c.id !== 'sort-usual')
      .map((c) => ({ id: c.id, label: g.id === 'players' ? `👥 ${c.label} players` : c.label, undo: g.id === 'sort' ? { sort: 'usual' } : c.tap })),
  );
}
