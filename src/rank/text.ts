// Every word about "all games are ranked", for both apps (Hindi: lib/i18n/hi.rank.ts)
import { MIN_REWARD_GAME_LABEL } from '../types';

export const RANK_UI = {
  title: 'RANKED GAME',
  /** the short chip and the settings summary */
  chip: '🏅 Ranked',
  /** second line of the lobby strip */
  you: (division: string) => `You: ${division} · win to climb`,
  needPeople: "Rank points move when 2 logged-in people play. Bots don't count",
  guest: 'Log in to earn rank points',
  watching: 'Watching a ranked game',
  ladder: 'Your place decides your rank points',
  /** the settings summary people who aren't the host see */
  summary: "🏅 Every game is ranked: your place moves your rank points",
  /** game over: why my rank didn't move */
  noPeople: '🏅 No rank points: only bots or guests to beat',
  tooShort: `🏅 No rank points: the game was under ${MIN_REWARD_GAME_LABEL}`,
  /** the Stop confirm when I come last by it */
  stopTitle: 'Stop the game for everyone?',
  stopBody: "You come last and lose rank points. The others don't lose any.",
  /** the same, after the words about coins */
  alsoLast: 'You also come last in rank.',
  /** the Leave confirm, after "It counts as a loss" */
  leave: 'You come last in rank.',
  /** the guide */
  guide: `Every game counts, cups too. The higher you finish, the more you gain; the lowest places lose. Beating stronger players gives more. If you stop or leave a game, you come last. Bots, guests and games under ${MIN_REWARD_GAME_LABEL} don't count. No daily limit. Points never go below 0.`,
} as const;

/** the guide's list: what moves rank points, and how */
export const RANK_WAYS: [string, string, string][] = [
  ['🥇', 'Finish 1st', 'most points up'],
  ['🔼', 'Finish near the top', 'points up'],
  ['🔽', 'Finish near the bottom', 'fewer points down'],
  ['💪', 'Beat stronger players', 'more points'],
  ['🚪', 'Stop or leave a game', 'counts as last'],
  ['🛡️', 'Rank Shield (coin shop)', 'next loss costs 0'],
];
