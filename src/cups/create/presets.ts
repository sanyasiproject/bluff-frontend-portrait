// The create wizard's styles, the rules each one sets, and every rule's value in a few words
import { CUPS, type CupGamePick, type CupPlayoff, type CupSettings, type GameInfo, type GameKind } from '../../types';
import { cupGameSizes, cupPhases, cupSideRange, defaultCupSettings } from '../engine';
import { serverNow } from '../kit';
import { defaultClose, defaultMeet } from '../when';

/** the picture cards of step 1 */
export type CupStyle = 'open' | 'ko' | 'tables' | 'league' | 'groups';
export const STYLES: CupStyle[] = ['open', 'ko', 'tables', 'league', 'groups'];

/** rounds 0: Auto (everyone meets about once) */
export const AUTO_ROUNDS = 0;

/** playoffs after a points table, in the order the chips show them; final tables are for solo cups */
export const PLAYOFF_CHIPS: { id: CupPlayoff; chip: string; solo?: boolean }[] = [
  { id: 'final', chip: 'Top 2' },
  { id: 'ladder3', chip: 'Top 3' },
  { id: 'semis4', chip: 'Top 4' },
  { id: 'ipl4', chip: 'IPL' },
  { id: 'table4', chip: 'Top-4 final table', solo: true },
  { id: 'none', chip: 'No playoffs' },
];

/** where a points table leads: "Final", "Semis → Final" */
const PLAYOFF_FLOW: Record<CupPlayoff, string[]> = {
  final: ['Final'],
  ladder3: ['Ladder', 'Final'],
  semis4: ['Semis', 'Final'],
  ipl4: ['IPL playoffs', 'Final'],
  table3: ['Final table of 3'],
  table4: ['Final table of 4'],
  none: [],
};

/** the style some rules are */
export function styleOf(s: CupSettings): CupStyle {
  if (s.format === 'league') return 'league';
  if (s.format === 'groups') return 'groups';
  if (s.format === 'open') return 'open';
  return !s.teams && s.koSize > 2 ? 'tables' : 'ko';
}

/** these rules' style as steps, shown joined by arrows: ["Tables of 4", "Semis", "Final"] (a card that isn't picked: pass applyStyle(s, style)) */
export function styleFlow(s: CupSettings): string[] {
  const style = styleOf(s);
  if (style === 'ko') return [s.teams ? 'Knockout' : '1v1 Knockout'];
  if (style === 'tables') return [`Tables of ${s.koSize}`, ...(s.koDuelFinals ? ['Semis'] : []), 'Final'];
  if (style === 'groups') return ['Groups', 'Knockout'];
  if (style === 'open') return ['Open all evening', `Best ${CUPS.openBest} games`];
  return ['Points table', ...PLAYOFF_FLOW[s.playoff]];
}

/** these rules' style in one line of plain words */
export function styleLine(s: CupSettings): string {
  const style = styleOf(s);
  if (style === 'ko') return "Win and go on. Lose and you're out";
  if (style === 'tables') return s.koAdvance === 1 ? 'The winner of each table goes on' : 'Top 2 of each table go on';
  if (style === 'groups') return 'Small tables first, then a knockout';
  if (style === 'open') return 'Friends join any time and play whoever is free';
  const playoff = s.playoff;
  return {
    final: 'Everyone plays. Top 2 meet in the final',
    ladder3: '2nd plays 3rd. The winner plays 1st',
    semis4: 'Top 4 play semi-finals, then the final',
    ipl4: 'Top 2 get two chances, like the IPL',
    table3: 'Top 3 play one final game',
    table4: 'Top 4 play one final game',
    none: 'Top of the table wins the cup',
  }[playoff];
}

/** maxSides kept inside what these rules allow (one game of everyone: no more than every picked game seats) */
function fitSides(s: CupSettings): CupSettings {
  const r = { ...cupSideRange(s) };
  if (!s.teams && s.leagueSize === 0 && s.format !== 'knockout' && s.format !== 'open' && s.games.list.length > 0) {
    const seats = Math.min(...s.games.list.map((g) => Math.max(0, ...cupGameSizes(g))));
    if (seats >= 2) r.max = Math.min(r.max, s.format === 'groups' ? s.groupCount * seats : seats);
  }
  return r.min > r.max ? s : { ...s, maxSides: Math.min(r.max, Math.max(r.min, s.maxSides)) };
}

/** an open cup's times from now: closes at 11 at night, and everyone meets at 9 */
function openTimes(now = serverNow()): Pick<CupSettings, 'startAt' | 'closeAt'> {
  const closeAt = defaultClose(now);
  return { closeAt, startAt: defaultMeet(now, closeAt) };
}

/** a copied cup's times are over: an open cup gets new ones, a start time that has passed goes */
export function freshTimes(s: CupSettings, now = serverNow()): CupSettings {
  if (s.format === 'open') return { ...s, ...openTimes(now) };
  return s.startAt && s.startAt <= now ? { ...s, startAt: undefined } : s;
}

/** minutes to join a ready game: short while everyone is around (open cups) */
const OPEN_JOIN = 3;

/** the rules a style card sets (name, trophy, games, start time and time to join stay as they are) */
export function applyStyle(s: CupSettings, style: CupStyle, playoff?: CupPlayoff): CupSettings {
  const wasOpen = s.format === 'open';
  const base: CupSettings = {
    ...s,
    // an open cup's times are its own
    startAt: wasOpen ? undefined : s.startAt,
    closeAt: undefined,
    turnUpMin: wasOpen ? 5 : s.turnUpMin,
    koSize: 2,
    koAdvance: 1,
    koDuelFinals: false,
    bestOf: 1,
    finalBestOf: 1,
    thirdPlace: false,
    leagueSize: 2,
    rounds: AUTO_ROUNDS,
    points: 'classic',
    playoff: 'final',
    groupCount: 2,
    groupAdvance: 2,
    draw: 'random',
  };
  if (style === 'open') {
    // no stages, so no game per stage
    const games: CupSettings['games'] = s.games.mode === 'phase' ? { mode: 'rotate', list: s.games.list } : s.games;
    return { ...base, ...openTimes(), format: 'open', playoff: 'none', leagueSize: 4, maxSides: CUPS.maxSolo, turnUpMin: OPEN_JOIN, games };
  }
  if (style === 'tables') return fitSides({ ...base, format: 'knockout', koSize: 4, koAdvance: 2, koDuelFinals: true, maxSides: 16 });
  if (style === 'league') {
    const po = playoff ?? (s.format === 'league' ? s.playoff : 'final');
    const ok = !s.teams || !PLAYOFF_CHIPS.find((c) => c.id === po)?.solo;
    return fitSides({ ...base, format: 'league', playoff: ok ? po : 'semis4', maxSides: s.teams ? 4 : 6 });
  }
  if (style === 'groups') return fitSides({ ...base, format: 'groups', maxSides: 8 });
  return fitSides({ ...base, format: 'knockout', maxSides: s.teams ? 4 : 8 });
}

/** what comes after the points table (other rules stay; the player cap moves into range) */
export const withPlayoff = (s: CupSettings, playoff: CupPlayoff): CupSettings => fitSides({ ...s, playoff });

/** any rule change, with the player cap moved into what the new rules allow */
export const withRules = (s: CupSettings, change: Partial<CupSettings>): CupSettings => fitSides({ ...s, ...change });

/** solo or teams of 2: teams play team v team, so tables of 3 or 4 (and open cups) become a knockout and a final table a semi-final */
export function withTeams(s: CupSettings, teams: boolean): CupSettings {
  if (teams === s.teams) return s;
  const sides = teams ? Math.round(s.maxSides / 2) : s.maxSides * 2;
  let next: CupSettings = { ...s, teams, maxSides: sides };
  // Pair up is for team cups only
  if (!teams && next.pairs) next = { ...next, pairs: false };
  if (teams && (styleOf(s) === 'tables' || styleOf(s) === 'open')) next = applyStyle(next, 'ko');
  if (teams && (next.playoff === 'table3' || next.playoff === 'table4')) next = { ...next, playoff: next.playoff === 'table3' ? 'ladder3' : 'semis4' };
  return fitSides(next);
}

/** the wizard's first rules: a copy with fresh times (edit: the lobby cup just as it is), or a 1v1 knockout of the most played game that fits one */
export function startSettings(initial: CupSettings | undefined, hostName: string, games: GameInfo[], edit = false): CupSettings {
  if (initial) return edit ? structuredClone(initial) : freshTimes(structuredClone(initial));
  const first = games.find((g) => cupGameSizes({ game: g.kind }).includes(2)) ?? games[0];
  return applyStyle(defaultCupSettings(hostName, first?.kind), 'ko');
}

// ---------- games ----------

/** "Ludo", "Ludo + 2" */
export function gamesText(list: CupGamePick[], nameOf: (k: GameKind) => string): string {
  if (list.length === 0) return 'No game yet';
  return list.length === 1 ? nameOf(list[0].game) : `${list.length} games`;
}

export const MODE_INFO = {
  rotate: { icon: '🔁', name: 'Take turns', hint: 'Each round, the next game' },
  surprise: { icon: '🎲', name: 'Surprise', hint: 'A random game each match' },
  phase: { icon: '🏁', name: 'Per stage', hint: 'You pick one for each stage' },
  one: { icon: '🎮', name: 'One game', hint: 'Every match plays it' },
} as const;

/** match sizes this cup plays (solo), smallest first; teams always play team v team */
export function cupSizes(s: CupSettings): number[] {
  if (s.teams) return [2];
  // open cups: every size up to the biggest game
  if (s.format === 'open') return [2, 3, 4, 5].filter((k) => k <= (s.leagueSize || 5));
  return [...new Set(cupPhases(s, s.maxSides).flatMap((p) => p.sizes))].sort((a, b) => a - b);
}

/** "1v1", "tables of 4" */
export const sizeWords = (k: number): string => (k === 2 ? '1v1' : `games of ${k}`);

/** how a game fits this cup's match sizes: all, some (with what's missing) or none (with why); any: one size is enough (open cups make games of whoever is free) */
export function gameFit(pick: CupGamePick, sizes: number[], any = false): { fit: 'all' | 'some' | 'none'; why: string } {
  const can = cupGameSizes(pick);
  const ok = sizes.filter((k) => can.includes(k));
  if (ok.length === sizes.length || (any && ok.length > 0)) return { fit: 'all', why: '' };
  if (ok.length > 0) return { fit: 'some', why: `Not for ${sizes.filter((k) => !can.includes(k)).map(sizeWords).join(' or ')}` };
  if (can.length && can[0] > sizes[sizes.length - 1]) return { fit: 'none', why: `Needs ${can[0]} players` };
  return { fit: 'none', why: can.length === 1 ? `For ${can[0]} players only` : `For ${can[0]}–${can[can.length - 1]} players` };
}

// ---------- every rule in a few words ----------

export const sidesText = (s: CupSettings, n = s.maxSides): string => (s.teams ? `${n} teams · ${n * 2} players` : `${n} players`);

export function perGameText(s: CupSettings): string {
  if (s.teams) return 'Team v team';
  if (s.format === 'knockout') return s.koSize === 2 ? '1v1' : `Tables of ${s.koSize}`;
  if (s.format === 'open') return s.leagueSize === 2 ? '1v1' : `Up to ${s.leagueSize || 5} in a game`;
  return s.leagueSize === 0 ? 'Everyone together' : s.leagueSize === 2 ? '1v1' : `Games of ${s.leagueSize}`;
}

export const roundsText = (n: number): string => (n === AUTO_ROUNDS ? 'Auto' : `${n} ${n === 1 ? 'round' : 'rounds'}`);

export const bestOfText = (s: CupSettings): string => (s.bestOf === s.finalBestOf ? `Best of ${s.bestOf}` : `Best of ${s.bestOf} · final ${s.finalBestOf}`);

/** "5 min to join", "2 h to join", "No time limit" */
export const joinText = (min: number): string => (min <= 0 ? 'No time limit' : min < 60 ? `${min} min to join` : `${Math.round(min / 60)} h to join`);

/** "When do you play?": the three easy picks */
export const WHEN = [
  { min: 5, icon: '⚡', name: 'Together now', line: '5 min to join' },
  { min: 120, icon: '☀️', name: 'Over the day', line: '2 h to join' },
  { min: 1440, icon: '📅', name: 'Over a few days', line: '24 h to join' },
] as const;

/** time-to-join choices the server takes (minutes; 0 = no limit) */
export const JOIN_CHOICES: number[] = [...CUPS.turnUpChoices];
