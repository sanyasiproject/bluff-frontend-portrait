// Dev only: hand-made cups for every state (?cupsPreview=…) and a fake source that keeps changes in memory
import type {
  CupCard,
  CupEntrant,
  CupFeedItem,
  CupGamePick,
  CupHow,
  CupMatchLink,
  CupMatchView,
  CupPrize,
  CupRow,
  CupSettings,
  CupSlot,
  CupSrc,
  CupTable,
  CupTeamView,
  CupTrophy,
  CupView,
  FriendView,
  GameKind,
  MyCupsResponse,
  PublicPlayer,
  RoomView,
} from '../types';
import { formatCoins } from '../lib/coins';
import { CUP_TEAM_LOOKS } from '../types';
import { cupFinishers, cupWinners, potWinners, prizeSides } from './engine';
import { dueOf, entryOf, entryOnLeave, potOf, withEntry } from './entry/amounts';
import type { CupMe } from './kit';
import type { CupsSource } from './source';

const NOW = Date.now();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const ME: CupMe = { id: 'u-aarav', name: 'Aarav', avatar: 'aarav.ocean', level: 12 };

/** the people in the fake cups: id, name, avatar ("face.bg" or null), level */
const PEOPLE: [string, string, string | null, number][] = [
  ['u-aarav', 'Aarav', 'aarav.ocean', 12],
  ['u-priya', 'Priya', 'priya.sunset', 18],
  ['u-ravi', 'Ravi', null, 7],
  ['u-kabir', 'Kabir', 'kabir.forest', 9],
  ['u-zoya', 'Zoya', 'zoya.grape', 14],
  ['u-meera', 'Meera', 'meera.candy', 21],
  ['u-arjun', 'Arjun', 'arjun.fire', 5],
  ['u-diya', 'Diya', 'diya.mint', 11],
  ['u-rohan', 'Rohan', null, 3],
  ['u-sana', 'Sana', 'sana.aurora', 16],
  ['u-vikram', 'Vikram', 'vikram.night', 25],
  ['u-anaya', 'Anaya', 'anaya.peacock', 8],
  ['u-ishaan', 'Ishaan', 'ishaan.galaxy', 13],
  ['u-tara', 'Tara', 'tara.rainbow', 10],
  ['u-yash', 'Yash', null, 4],
  ['u-neha', 'Neha', 'neha.ice', 19],
];

/** a person's account id by first name, lower case ("priya" → "u-priya") */
const P = (name: string) => `u-${name}`;

/** entrants by first name; offline: names of those away right now */
function entrants(names: string[], offline: string[] = [], teamOf: Record<string, string> = {}, left: string[] = []): CupEntrant[] {
  return names.map((n, i) => {
    const [id, name, avatar, level] = PEOPLE.find((p) => p[0] === P(n))!;
    return { id, name, username: n, avatar, level, joinedAt: NOW - 3 * HOUR + i * 4 * MIN, team: teamOf[n] ?? null, left: left.includes(n), online: !offline.includes(n) };
  });
}

/** teams t1.. from pairs of first names, in CUP_TEAM_LOOKS order */
function teams(pairs: [string, string][]): CupTeamView[] {
  return pairs.map(([a, b], i) => ({ id: `t${i + 1}`, ...CUP_TEAM_LOOKS[i], members: [P(a), P(b)] }));
}

export function baseSettings(over: Partial<CupSettings> = {}): CupSettings {
  return {
    name: "Aarav's Cup",
    trophy: 'gold',
    format: 'knockout',
    teams: false,
    maxSides: 8,
    games: { mode: 'one', list: [{ game: 'ludo' }] },
    koSize: 2,
    koAdvance: 1,
    koDuelFinals: false,
    bestOf: 1,
    finalBestOf: 1,
    thirdPlace: false,
    leagueSize: 2,
    rounds: 3,
    points: 'classic',
    playoff: 'final',
    groupCount: 2,
    groupAdvance: 2,
    draw: 'random',
    turnUpMin: 5,
    ...over,
  };
}

const pick = (game: GameKind, opts?: Record<string, string>): CupGamePick => (opts ? { game, opts } : { game });
const side = (s: string | null, src: CupSrc | null = null): CupSlot => ({ side: s, src });
const from = (match: string, place = 1): CupSrc => ({ match, place });

let matchNo = 0;

/** a match with sensible empties; sides by first name or team id */
function match(id: string, stage: string, round: number, label: string, phase: string, slots: CupSlot[], over: Partial<CupMatchView> = {}): CupMatchView {
  matchNo++;
  return {
    id,
    stage,
    round,
    no: Number(id.replace(/\D/g, '')) || matchNo,
    label,
    phase,
    slots,
    advance: 1,
    bestOf: 1,
    game: null,
    status: 'waiting',
    games: [],
    score: {},
    result: null,
    tables: [],
    deadline: null,
    readyAt: null,
    replays: 0,
    hold: null,
    stops: 0,
    tiebreak: null,
    ...over,
  };
}

/** a finished match: places by side (ties grouped), its games and series score */
function finish(m: CupMatchView, places: string[][], how: CupHow = 'played', at = NOW - 2 * HOUR, games?: string[][][]): CupMatchView {
  const list = games ?? [places];
  const score: Record<string, number> = {};
  if (m.bestOf > 1) for (const g of list) if (g[0].length === 1) score[g[0][0]] = (score[g[0][0]] ?? 0) + 1;
  return {
    ...m,
    status: 'done',
    result: { places, how },
    score,
    games: how === 'played' ? list.map((g, i) => ({ places: g, at: at - (list.length - 1 - i) * 12 * MIN, gameId: `${m.id}-g${i + 1}` })) : [],
    tables: how === 'played' ? [{ board: 0, players: places.flat(), room: null, status: 'done', places, gameId: `${m.id}-g${list.length}`, here: [] }] : [],
  };
}

/** a match whose room is being played now */
function live(m: CupMatchView, room: string, at = NOW - 9 * MIN): CupMatchView {
  const players = m.slots.map((s) => s.side!).filter(Boolean);
  return { ...m, status: 'live', readyAt: at, tables: [{ board: 0, players, room, status: 'live', places: null, gameId: `${m.id}-g${m.games.length + 1}`, here: players }] };
}

/** a match ready to play, with its turn-up clock running */
function ready(m: CupMatchView, leftMs = 4 * MIN + 10_000, sinceMs = 50_000): CupMatchView {
  const players = m.slots.map((s) => s.side!).filter(Boolean);
  return { ...m, status: 'ready', readyAt: NOW - sinceMs, deadline: leftMs > 0 ? NOW + leftMs : null, tables: [{ board: 0, players, room: null, status: 'waiting', places: null, gameId: null, here: [] }] };
}

const feed = (items: [number, CupFeedItem['kind'], string, string?][]): CupFeedItem[] =>
  items.map(([ago, kind, text, m]) => ({ at: NOW - ago, kind, text, ...(m && { match: m }) }));

/** the CupView shell around a cup's moving parts */
function view(id: string, code: string, hostId: string, settings: CupSettings, parts: Partial<CupView>): CupView {
  const v: CupView = {
    id,
    code,
    hostId,
    settings,
    status: 'running',
    sides: [],
    gone: [],
    stages: [],
    matches: [],
    championId: null,
    podium: [],
    tossOrder: [],
    entrants: [],
    teams: [],
    tables: {},
    feed: [],
    createdAt: NOW - 3 * HOUR,
    startedAt: NOW - 2 * HOUR - 30 * MIN,
    endedAt: null,
    nextCode: null,
    endedWhy: null,
    now: NOW,
    ...parts,
  };
  // account ids by side (solo: itself; teams: the pair); tables ranked by points per game when played counts differ
  const members = v.members ?? Object.fromEntries(v.sides.map((s) => [s, v.teams.find((t) => t.id === s)?.members ?? [s]]));
  return { ...v, members, stages: v.stages.map((st) => ({ byAverage: false, ...st })) };
}

/** a league or group table from the finished games (classic points; ties by firsts, then seconds, then draw order) */
function tableOf(matches: CupMatchView[], stage: string, sides: string[], cut: number): CupRow[] {
  const rows = new Map<string, CupRow>(
    sides.map((s) => [s, { side: s, rank: 0, played: 0, won: 0, drawn: 0, lost: 0, firsts: 0, seconds: 0, points: 0, form: [], toss: false, goesOn: false }]),
  );
  for (const m of matches) {
    if (m.stage !== stage || !m.result || m.result.how === 'void') continue;
    const size = m.result.places.flat().length;
    let place = 1;
    for (const group of m.result.places) {
      for (const s of group) {
        const r = rows.get(s);
        if (!r) continue;
        r.played++;
        if (size === 2) {
          if (group.length > 1) (r.drawn++, (r.points += 1), r.form.push('D'));
          else if (place === 1) (r.won++, r.firsts++, (r.points += 3), r.form.push('W'));
          else (r.lost++, r.form.push('L'));
        } else {
          r.points += [3, 2, 1][place - 1] ?? 0;
          if (place === 1) (r.firsts++, r.won++);
          else if (place === 2) r.seconds++;
          r.form.push(String(place));
        }
      }
      place += group.length;
    }
  }
  const order = [...rows.values()].sort((a, b) => b.points - a.points || b.firsts - a.firsts || b.seconds - a.seconds || sides.indexOf(a.side) - sides.indexOf(b.side));
  return order.map((r, i) => ({ ...r, rank: i + 1, form: r.form.slice(-5), goesOn: i < cut }));
}

// ---------- knockout of 8, one against one: quarter-finals done, my semi-final ready, the other live ----------
const KO_DRAW = ['aarav', 'ravi', 'zoya', 'arjun', 'priya', 'kabir', 'meera', 'diya'].map(P);
const koSettings = baseSettings({
  name: 'Diwali Cup',
  trophy: 'gold',
  finalBestOf: 3,
  games: { mode: 'phase', list: [pick('ludo'), pick('carrom', { mode: 'classic' }), pick('chess')], byPhase: { quarter: 0, semi: 1, final: 2 } },
});
const ludo = pick('ludo');
const carrom = pick('carrom', { mode: 'classic' });

export const KO: CupView = view('c-ko', 'DIWAL', P('priya'), koSettings, {
  sides: KO_DRAW,
  tossOrder: [...KO_DRAW].reverse(),
  stages: [{ id: 'ko', kind: 'knockout', name: 'Knockout', cut: 0, done: false }],
  entrants: entrants(['priya', 'aarav', 'ravi', 'kabir', 'zoya', 'meera', 'arjun', 'diya'], ['zoya', 'arjun']),
  matches: [
    finish(match('m1', 'ko', 0, 'Quarter-final 1', 'quarter', [side(P('aarav')), side(P('diya'))], { game: ludo }), [[P('aarav')], [P('diya')]], 'played', NOW - 100 * MIN),
    finish(match('m2', 'ko', 0, 'Quarter-final 2', 'quarter', [side(P('arjun')), side(P('priya'))], { game: ludo }), [[P('priya')], [P('arjun')]], 'played', NOW - 95 * MIN),
    finish(match('m3', 'ko', 0, 'Quarter-final 3', 'quarter', [side(P('ravi')), side(P('meera'))], { game: ludo }), [[P('ravi')], [P('meera')]], 'played', NOW - 80 * MIN),
    finish(match('m4', 'ko', 0, 'Quarter-final 4', 'quarter', [side(P('zoya')), side(P('kabir'))], { game: ludo }), [[P('kabir')], [P('zoya')]], 'walkover', NOW - 70 * MIN),
    ready(match('m5', 'ko', 1, 'Semi-final 1', 'semi', [side(P('aarav'), from('m1')), side(P('priya'), from('m2'))], { game: carrom })),
    live(match('m6', 'ko', 1, 'Semi-final 2', 'semi', [side(P('ravi'), from('m3')), side(P('kabir'), from('m4'))], { game: carrom }), 'KQZT'),
    match('m7', 'ko', 2, 'Final', 'final', [side(null, from('m5')), side(null, from('m6'))], { game: pick('chess'), bestOf: 3 }),
  ],
  feed: feed([
    [50_000, 'ready', 'Semi-final 1 is ready: Aarav v Priya', 'm5'],
    [9 * MIN, 'start', 'Semi-final 2 has started: Ravi v Kabir', 'm6'],
    [70 * MIN, 'walkover', "Kabir goes on: Zoya didn't turn up", 'm4'],
    [80 * MIN, 'result', 'Ravi beat Meera in Quarter-final 3', 'm3'],
    [95 * MIN, 'result', 'Priya beat Arjun in Quarter-final 2', 'm2'],
    [100 * MIN, 'result', 'Aarav beat Diya in Quarter-final 1', 'm1'],
    [150 * MIN, 'start', 'The cup has started! 8 players', undefined],
  ]),
});

// ---------- knockout of 16 in games of 4, top 2 go on: quarter-finals done, my semi-final live ----------
const KO4_DRAW = ['aarav', 'rohan', 'sana', 'yash', 'priya', 'vikram', 'anaya', 'neha', 'ravi', 'ishaan', 'tara', 'meera', 'kabir', 'zoya', 'arjun', 'diya'].map(P);
const four = (ids: string[]) => ids.map((n) => side(P(n)));
const one = (ids: string[]) => ids.map((n) => [P(n)]);

export const KO4: CupView = view('c-ko4', 'HOLIK', P('aarav'), baseSettings({
  name: 'Holi Ludo Mela',
  trophy: 'kalash',
  maxSides: 16,
  koSize: 4,
  koAdvance: 2,
  games: { mode: 'surprise', list: [ludo, pick('snakes'), pick('carrom', { mode: 'freestyle' })] },
}), {
  sides: KO4_DRAW,
  tossOrder: [...KO4_DRAW].reverse(),
  stages: [{ id: 'ko', kind: 'knockout', name: 'Knockout', cut: 0, done: false }],
  entrants: entrants(['aarav', 'rohan', 'sana', 'yash', 'priya', 'vikram', 'anaya', 'neha', 'ravi', 'ishaan', 'tara', 'meera', 'kabir', 'zoya', 'arjun', 'diya'], ['yash', 'tara', 'anaya']),
  matches: [
    finish(match('m1', 'ko', 0, 'Quarter-final 1', 'quarter', four(['aarav', 'rohan', 'sana', 'yash']), { game: ludo, advance: 2 }), one(['aarav', 'sana', 'rohan', 'yash']), 'played', NOW - 90 * MIN),
    finish(match('m2', 'ko', 0, 'Quarter-final 2', 'quarter', four(['priya', 'vikram', 'anaya', 'neha']), { game: pick('snakes'), advance: 2 }), one(['vikram', 'priya', 'neha', 'anaya']), 'played', NOW - 85 * MIN),
    finish(match('m3', 'ko', 0, 'Quarter-final 3', 'quarter', four(['ravi', 'ishaan', 'tara', 'meera']), { game: pick('carrom', { mode: 'freestyle' }), advance: 2 }), one(['meera', 'ishaan', 'ravi', 'tara']), 'played', NOW - 75 * MIN),
    finish(match('m4', 'ko', 0, 'Quarter-final 4', 'quarter', four(['kabir', 'zoya', 'arjun', 'diya']), { game: ludo, advance: 2 }), one(['zoya', 'diya', 'kabir', 'arjun']), 'played', NOW - 60 * MIN),
    live(match('m5', 'ko', 1, 'Semi-final 1', 'semi', [side(P('aarav'), from('m1')), side(P('meera'), from('m3')), side(P('diya'), from('m4', 2)), side(P('priya'), from('m2', 2))], { game: pick('snakes'), advance: 2 }), 'SNKE'),
    ready(match('m6', 'ko', 1, 'Semi-final 2', 'semi', [side(P('vikram'), from('m2')), side(P('zoya'), from('m4')), side(P('ishaan'), from('m3', 2)), side(P('sana'), from('m1', 2))], { game: ludo, advance: 2 }), 2 * MIN + 40_000, 2 * MIN + 20_000),
    match('m7', 'ko', 2, 'Final', 'final', [side(null, from('m5')), side(null, from('m6')), side(null, from('m6', 2)), side(null, from('m5', 2))], { advance: 1 }),
  ],
  feed: feed([
    [2 * MIN, 'ready', 'Semi-final 2 is ready: 🎲 Ludo!', 'm6'],
    [6 * MIN, 'start', 'Semi-final 1 has started', 'm5'],
    [60 * MIN, 'result', 'Zoya and Diya go on from Quarter-final 4', 'm4'],
    [75 * MIN, 'result', 'Meera and Ishaan go on from Quarter-final 3', 'm3'],
  ]),
});

// ---------- league of 4, everyone in one game, 5 matchdays: after 3, top 2 to a final ----------
const L4 = ['aarav', 'priya', 'ravi', 'meera'].map(P);
const day = (n: number, over: Partial<CupMatchView> = {}) =>
  match(`m${n}`, 'league', n - 1, `Matchday ${n}`, 'league', L4.map((s) => side(s)), { advance: 0, ...over });
const leagueMatches: CupMatchView[] = [
  finish(day(1, { game: ludo }), one(['priya', 'aarav', 'meera', 'ravi']), 'played', NOW - 2 * DAY),
  finish(day(2, { game: pick('bluff') }), one(['aarav', 'ravi', 'priya', 'meera']), 'played', NOW - DAY - 3 * HOUR),
  finish(day(3, { game: pick('snakes') }), [[P('aarav')], [P('priya'), P('ravi')], [P('meera')]], 'played', NOW - 5 * HOUR),
  ready(day(4, { game: ludo }), 3 * MIN + 20_000, 100_000),
  day(5, { game: pick('bluff') }),
  match('m6', 'po', 0, 'Final', 'final', [side(null, { stage: 'league', rank: 1 }), side(null, { stage: 'league', rank: 2 })], { game: pick('snakes') }),
];

export const LEAGUE: CupView = view('c-league', 'GHARL', P('meera'), baseSettings({
  name: 'Ghar ki League',
  trophy: 'silver',
  format: 'league',
  maxSides: 4,
  leagueSize: 0,
  rounds: 5,
  playoff: 'final',
  turnUpMin: 10,
  games: { mode: 'rotate', list: [ludo, pick('bluff'), pick('snakes')] },
}), {
  sides: L4,
  tossOrder: [P('ravi'), P('aarav'), P('meera'), P('priya')],
  stages: [
    { id: 'league', kind: 'league', name: 'League', cut: 2, done: false },
    { id: 'po', kind: 'playoff', name: 'Final', cut: 0, done: false },
  ],
  entrants: entrants(['meera', 'aarav', 'priya', 'ravi']),
  matches: leagueMatches,
  tables: { league: tableOf(leagueMatches, 'league', L4, 2) },
  startedAt: NOW - 2 * DAY - HOUR,
  feed: feed([
    [100_000, 'ready', 'Matchday 4 is ready: 🎲 Ludo', 'm4'],
    [5 * HOUR, 'result', 'Aarav wins Matchday 3', 'm3'],
    [DAY + 3 * HOUR, 'result', 'Aarav wins Matchday 2', 'm2'],
    [2 * DAY, 'result', 'Priya wins Matchday 1', 'm1'],
  ]),
});

// ---------- groups: 2 groups of 4, one against one, top 2 to the semi-finals ----------
const GA = ['aarav', 'ravi', 'zoya', 'arjun'].map(P);
const GB = ['priya', 'kabir', 'meera', 'diya'].map(P);
let gNo = 0;
const g = (grp: 'A' | 'B', d: number, a: string, b: string, over: Partial<CupMatchView> = {}) =>
  match(`m${++gNo}`, `g${grp}`, d - 1, `Group ${grp} · Day ${d}`, 'groups', [side(P(a)), side(P(b))], { advance: 0, game: carrom, ...over });
const W = (a: string, b: string) => [[P(a)], [P(b)]];
const groupMatches: CupMatchView[] = [
  finish(g('A', 1, 'aarav', 'arjun'), W('aarav', 'arjun'), 'played', NOW - 3 * HOUR),
  finish(g('A', 1, 'ravi', 'zoya'), W('zoya', 'ravi'), 'played', NOW - 3 * HOUR),
  finish(g('B', 1, 'priya', 'diya'), W('priya', 'diya'), 'played', NOW - 3 * HOUR),
  finish(g('B', 1, 'kabir', 'meera'), [[P('kabir'), P('meera')]], 'played', NOW - 3 * HOUR),
  finish(g('A', 2, 'aarav', 'zoya'), [[P('aarav'), P('zoya')]], 'played', NOW - 2 * HOUR),
  finish(g('A', 2, 'arjun', 'ravi'), W('ravi', 'arjun'), 'played', NOW - 2 * HOUR),
  finish(g('B', 2, 'priya', 'meera'), W('meera', 'priya'), 'played', NOW - 2 * HOUR),
  finish(g('B', 2, 'diya', 'kabir'), W('kabir', 'diya'), 'walkover', NOW - 2 * HOUR),
  finish(g('A', 3, 'aarav', 'ravi'), W('aarav', 'ravi'), 'played', NOW - 40 * MIN),
  finish(g('A', 3, 'zoya', 'arjun'), W('zoya', 'arjun'), 'played', NOW - 35 * MIN),
  live(g('B', 3, 'priya', 'kabir'), 'CRMB'),
  ready(g('B', 3, 'meera', 'diya'), 0, 4 * MIN),
];
const koFromGroups: CupMatchView[] = [
  match('m13', 'ko', 0, 'Semi-final 1', 'semi', [side(null, { stage: 'gA', rank: 1 }), side(null, { stage: 'gB', rank: 2 })], { game: pick('chess') }),
  match('m14', 'ko', 0, 'Semi-final 2', 'semi', [side(null, { stage: 'gB', rank: 1 }), side(null, { stage: 'gA', rank: 2 })], { game: pick('chess') }),
  match('m15', 'ko', 1, 'Final', 'final', [side(null, from('m13')), side(null, from('m14'))], { game: pick('chess'), bestOf: 3 }),
];
const allGroups = [...groupMatches, ...koFromGroups];

export const GROUPS: CupView = view('c-groups', 'MASTI', P('aarav'), baseSettings({
  name: 'Masti Champions',
  trophy: 'diamond',
  format: 'groups',
  maxSides: 8,
  leagueSize: 2,
  rounds: 3,
  groupCount: 2,
  groupAdvance: 2,
  finalBestOf: 3,
  turnUpMin: 0,
  games: { mode: 'phase', list: [carrom, pick('chess')], byPhase: { groups: 0, semi: 1, final: 1 } },
}), {
  sides: [...GA, ...GB],
  tossOrder: [...GB, ...GA],
  stages: [
    { id: 'gA', kind: 'group', name: 'Group A', cut: 2, done: true },
    { id: 'gB', kind: 'group', name: 'Group B', cut: 2, done: false },
    { id: 'ko', kind: 'knockout', name: 'Knockout', cut: 0, done: false },
  ],
  entrants: entrants(['aarav', 'ravi', 'zoya', 'arjun', 'priya', 'kabir', 'meera', 'diya'], ['diya']),
  matches: allGroups,
  tables: { gA: tableOf(allGroups, 'gA', GA, 2), gB: tableOf(allGroups, 'gB', GB, 2) },
  feed: feed([
    [4 * MIN, 'ready', 'Group B · Day 3 is ready: Meera v Diya', 'm12'],
    [12 * MIN, 'start', 'Priya v Kabir has started', 'm11'],
    [35 * MIN, 'result', 'Group A is done: Aarav and Zoya go on', 'm10'],
  ]),
});

// ---------- IPL style: a league of 6 (one against one), then Qualifier 1, Eliminator, Qualifier 2 and the Final ----------
const IPL6 = ['priya', 'aarav', 'kabir', 'ravi', 'zoya', 'arjun'].map(P);
/** the circle method: matchday r's pairs among n (even) sides, by index */
function circle(n: number, r: number): [number, number][] {
  const rest = Array.from({ length: n - 1 }, (_, i) => 1 + ((i + r) % (n - 1)));
  const order = [0, ...rest];
  return Array.from({ length: n / 2 }, (_, i) => [order[i], order[n - 1 - i]] as [number, number]);
}
const UPSETS = new Set(['u-ravi|u-aarav', 'u-arjun|u-zoya']);
const DRAWS = new Set(['u-kabir|u-zoya', 'u-zoya|u-kabir']);
let iNo = 0;
const iplLeague: CupMatchView[] = [];
for (let r = 0; r < 5; r++) {
  for (const [a, b] of circle(6, r)) {
    const [x, y] = [IPL6[a], IPL6[b]];
    const m = match(`m${++iNo}`, 'league', r, `Matchday ${r + 1}`, 'league', [side(x), side(y)], { advance: 0, game: pick('chess') });
    const strong = a < b ? x : y;
    const weak = strong === x ? y : x;
    const places = DRAWS.has(`${x}|${y}`) ? [[x, y]] : UPSETS.has(`${weak}|${strong}`) ? [[weak], [strong]] : [[strong], [weak]];
    iplLeague.push(finish(m, places, 'played', NOW - (5 - r) * 6 * HOUR));
  }
}
const iplTable = tableOf(iplLeague, 'league', IPL6, 4);
const rank = (n: number) => iplTable[n - 1].side;
const iplPlayoffs: CupMatchView[] = [
  finish(match('m16', 'po', 0, 'Qualifier 1', 'playoffs', [side(rank(1), { stage: 'league', rank: 1 }), side(rank(2), { stage: 'league', rank: 2 })], { game: pick('chess') }), [[rank(1)], [rank(2)]], 'played', NOW - 70 * MIN),
  finish(match('m17', 'po', 0, 'Eliminator', 'playoffs', [side(rank(3), { stage: 'league', rank: 3 }), side(rank(4), { stage: 'league', rank: 4 })], { game: pick('chess') }), [[rank(3)], [rank(4)]], 'played', NOW - 65 * MIN),
  live(match('m18', 'po', 1, 'Qualifier 2', 'playoffs', [side(rank(2), from('m16', 2)), side(rank(3), from('m17'))], { game: pick('chess') }), 'CHSS'),
  match('m19', 'po', 2, 'Final', 'final', [side(rank(1), from('m16')), side(null, from('m18'))], { game: pick('chess'), bestOf: 3 }),
];

export const IPL: CupView = view('c-ipl', 'CHESS', P('kabir'), baseSettings({
  name: 'Chess Premier League',
  trophy: 'gold',
  format: 'league',
  maxSides: 6,
  leagueSize: 2,
  rounds: 5,
  playoff: 'ipl4',
  finalBestOf: 3,
  games: { mode: 'one', list: [pick('chess')] },
}), {
  sides: IPL6,
  tossOrder: [...IPL6].reverse(),
  stages: [
    { id: 'league', kind: 'league', name: 'League', cut: 4, done: true },
    { id: 'po', kind: 'playoff', name: 'Playoffs', cut: 0, done: false },
  ],
  entrants: entrants(['kabir', 'priya', 'aarav', 'ravi', 'zoya', 'arjun']),
  matches: [...iplLeague, ...iplPlayoffs],
  tables: { league: iplTable },
  startedAt: NOW - 32 * HOUR,
  feed: feed([
    [8 * MIN, 'start', 'Qualifier 2 has started', 'm18'],
    [65 * MIN, 'result', 'Eliminator: the loser is out', 'm17'],
    [70 * MIN, 'result', 'Qualifier 1: the winner goes to the Final', 'm16'],
  ]),
});

// ---------- done: teams of 2, knockout with a third-place match, best-of-3 final ----------
const T = ['t1', 't2', 't3', 't4'];
const doneMatches: CupMatchView[] = [
  finish(match('m1', 'ko', 0, 'Semi-final 1', 'semi', [side('t1'), side('t4')], { game: ludo }), [['t1'], ['t4']], 'played', NOW - 90 * MIN),
  finish(match('m2', 'ko', 0, 'Semi-final 2', 'semi', [side('t2'), side('t3')], { game: ludo }), [['t2'], ['t3']], 'played', NOW - 85 * MIN),
  finish(match('m3', 'ko', 1, 'Third place', 'semi', [side('t4', from('m1', 2)), side('t3', from('m2', 2))], { game: ludo }), [['t3'], ['t4']], 'played', NOW - 50 * MIN),
  finish(match('m4', 'ko', 1, 'Final', 'final', [side('t1', from('m1')), side('t2', from('m2'))], { game: ludo, bestOf: 3 }), [['t2'], ['t1']], 'played', NOW - 20 * MIN, [[['t2'], ['t1']], [['t1'], ['t2']], [['t2'], ['t1']]]),
];

export const DONE: CupView = view('c-done', 'JODIS', P('aarav'), baseSettings({
  name: 'Jodi No. 1 Cup',
  trophy: 'diamond',
  teams: true,
  maxSides: 4,
  thirdPlace: true,
  finalBestOf: 3,
  games: { mode: 'one', list: [ludo] },
}), {
  status: 'done',
  sides: T,
  tossOrder: ['t3', 't1', 't4', 't2'],
  stages: [{ id: 'ko', kind: 'knockout', name: 'Knockout', cut: 0, done: true }],
  entrants: entrants(['aarav', 'priya', 'ravi', 'kabir', 'zoya', 'meera', 'arjun', 'diya'], ['arjun'], { aarav: 't1', priya: 't1', ravi: 't2', kabir: 't2', zoya: 't3', meera: 't3', arjun: 't4', diya: 't4' }),
  teams: teams([['aarav', 'priya'], ['ravi', 'kabir'], ['zoya', 'meera'], ['arjun', 'diya']]),
  matches: doneMatches,
  championId: 't2',
  podium: [['t2'], ['t1'], ['t3']],
  endedAt: NOW - 20 * MIN,
  feed: feed([
    [20 * MIN, 'champion', '🏆 Team Baaz win the Jodi No. 1 Cup!', 'm4'],
    [50 * MIN, 'result', 'Team Haathi take third place', 'm3'],
  ]),
});

// ---------- lobbies: 5 of 8 joined; teams being made ----------
export const LOBBY: CupView = view('c-lobby', 'SUNDY', P('priya'), baseSettings({ name: 'Sunday Ludo Cup', trophy: 'gold' }), {
  status: 'lobby',
  startedAt: null,
  createdAt: NOW - 25 * MIN,
  entrants: entrants(['priya', 'aarav', 'ravi', 'meera', 'kabir'], ['kabir']),
  feed: feed([[25 * MIN, 'start', 'Priya made the cup']]),
});

export const TEAMS: CupView = view('c-teams', 'JODIC', P('aarav'), baseSettings({
  name: 'Jodi Carrom Cup',
  trophy: 'kalash',
  teams: true,
  maxSides: 4,
  games: { mode: 'one', list: [carrom] },
}), {
  status: 'lobby',
  startedAt: null,
  createdAt: NOW - 12 * MIN,
  entrants: entrants(['aarav', 'priya', 'ravi', 'kabir', 'zoya', 'arjun'], ['arjun'], { aarav: 't1', priya: 't1', ravi: 't2', kabir: 't2' }),
  teams: teams([['aarav', 'priya'], ['ravi', 'kabir']]),
});

// ---------- a tie at the cut: Semi-final 2 (games of 4, top 2 go on) — Vikram through, Ishaan and Sana play again for the last spot ----------
const tieFirst: string[][] = [[P('vikram')], [P('ishaan'), P('sana')], [P('zoya')]];
export const TIEBREAK: CupView = {
  ...KO4,
  id: 'c-tie',
  code: 'TIEBK',
  settings: { ...KO4.settings, name: 'Tie Night Cup' },
  matches: KO4.matches.map((m) =>
    m.id !== 'm6'
      ? m
      : {
          ...m,
          replays: 1,
          games: [{ places: tieFirst, at: NOW - 4 * MIN, gameId: 'm6-g1' }],
          tiebreak: { through: [P('vikram')], tied: [P('ishaan'), P('sana')], spots: 1 },
          tables: [{ board: 0, players: [P('ishaan'), P('sana')], room: null, status: 'waiting', places: null, gameId: null, here: [] }],
        },
  ),
};

// ---------- a 1v1 league of 5 over 2 rounds: someone rests each round, so the table is by points per game ----------
const R5 = ['meera', 'aarav', 'kabir', 'ravi', 'priya'].map(P);
let rNo = 0;
const rd = (d: number, a: string, b: string, places: string[][]) =>
  finish(match(`m${++rNo}`, 'league', d - 1, `Round ${d}`, 'league', [side(P(a)), side(P(b))], { advance: 0, game: ludo }), places, 'played', NOW - (3 - d) * DAY);
const restsMatches = [
  rd(1, 'aarav', 'priya', [[P('aarav')], [P('priya')]]),
  rd(1, 'ravi', 'meera', [[P('meera')], [P('ravi')]]),
  rd(2, 'aarav', 'ravi', [[P('aarav'), P('ravi')]]),
  rd(2, 'priya', 'kabir', [[P('kabir')], [P('priya')]]),
];
const perGame = (r: CupRow) => (r.played ? r.points / r.played : 0);
const restsTable = tableOf(restsMatches, 'league', R5, 0)
  .sort((a, b) => perGame(b) - perGame(a) || b.firsts - a.firsts || R5.indexOf(a.side) - R5.indexOf(b.side))
  .map((r, i) => ({ ...r, rank: i + 1 }));
export const RESTS: CupView = view('c-rests', 'RESTS', P('priya'), baseSettings({ name: 'Weekend League', trophy: 'kalash', format: 'league', maxSides: 5, leagueSize: 2, rounds: 2, playoff: 'none' }), {
  status: 'done',
  sides: R5,
  tossOrder: [...R5].reverse(),
  stages: [{ id: 'league', kind: 'league', name: 'League', cut: 0, done: true, byAverage: true }],
  entrants: entrants(['priya', 'aarav', 'ravi', 'meera', 'kabir']),
  matches: restsMatches,
  tables: { league: restsTable },
  championId: restsTable[0].side,
  podium: restsTable.slice(0, 3).map((r) => [r.side]),
  startedAt: NOW - 3 * DAY,
  endedAt: NOW - DAY,
  feed: feed([[DAY, 'champion', '🏆 Meera wins the Weekend League!']]),
});

// ---------- a lobby with a start time ----------
export const TIMED: CupView = { ...LOBBY, id: 'c-timed', code: 'RAVIW', settings: { ...LOBBY.settings, name: 'Weekend Ludo Cup', startAt: NOW + 22 * MIN }, goAt: NOW + 22 * MIN };

// ---------- an open cup: six friends in, six games done and one on, everyone meets in half an hour ----------
const snakes = pick('snakes');
let oNo = 0;
const og = (names: string[], game: CupGamePick) => match(`m${++oNo}`, 'league', 0, `Game ${oNo}`, 'league', names.map((n) => side(P(n))), { advance: 0, game });
const openDone: CupMatchView[] = [
  finish(og(['ravi', 'aarav'], carrom), one(['aarav', 'ravi']), 'played', NOW - 100 * MIN),
  finish(og(['ravi', 'priya', 'aarav'], ludo), one(['priya', 'ravi', 'aarav']), 'played', NOW - 85 * MIN),
  finish(og(['meera', 'ravi', 'aarav', 'priya'], snakes), one(['meera', 'aarav', 'ravi', 'priya']), 'played', NOW - 70 * MIN),
  finish(og(['kabir', 'meera'], carrom), one(['meera', 'kabir']), 'played', NOW - 52 * MIN),
  finish(og(['priya', 'ravi', 'kabir'], ludo), one(['kabir', 'priya', 'ravi']), 'played', NOW - 40 * MIN),
  finish(og(['zoya', 'meera', 'priya', 'ravi'], snakes), one(['zoya', 'meera', 'priya', 'ravi']), 'played', NOW - 24 * MIN),
];
const OPEN6 = ['ravi', 'aarav', 'priya', 'meera', 'kabir', 'zoya'];

export const OPEN: CupView = view('c-open', 'SHAAM', P('ravi'), baseSettings({
  name: 'Friday Night Open',
  trophy: 'gold',
  format: 'open',
  maxSides: 16,
  leagueSize: 4,
  playoff: 'none',
  turnUpMin: 3,
  games: { mode: 'rotate', list: [carrom, ludo, snakes] },
  startAt: NOW + 35 * MIN,
  closeAt: NOW + 95 * MIN,
}), {
  sides: OPEN6.map(P),
  tossOrder: OPEN6.map(P),
  stages: [{ id: 'league', kind: 'league', name: 'Open table', cut: 0, done: false }],
  entrants: entrants(OPEN6, ['meera']),
  matches: [...openDone, live(og(['priya', 'kabir', 'zoya'], ludo), 'OPEN', NOW - 6 * MIN)],
  waiting: [],
  seatAt: null,
  startedAt: NOW - 110 * MIN,
  createdAt: NOW - 110 * MIN,
  feed: feed([
    [6 * MIN, 'start', 'Game 7 has started: Priya, Kabir and Zoya', 'm7'],
    [24 * MIN, 'result', 'Zoya wins Game 6', 'm6'],
    [30 * MIN, 'join', '👋 Zoya joined'],
    [40 * MIN, 'result', 'Kabir wins Game 5', 'm5'],
    [52 * MIN, 'result', 'Meera beat Kabir in Game 4', 'm4'],
    [110 * MIN, 'start', '🌙 The cup is open until 11:00 PM'],
  ]),
});

/** the same evening after closing time: Meera wins, I (4th) get the finish prize */
const lastGames: CupMatchView[] = [
  finish(og(['priya', 'kabir', 'zoya'], ludo), one(['priya', 'zoya', 'kabir']), 'played', NOW - 40 * MIN),
  finish(og(['zoya', 'meera'], carrom), one(['zoya', 'meera']), 'played', NOW - 30 * MIN),
];
export const OPEN_DONE: CupView = view('c-opend', 'RAATK', P('ravi'), { ...OPEN.settings, name: 'Saturday Night Open', startAt: NOW - 90 * MIN, closeAt: NOW - 20 * MIN }, {
  status: 'done',
  closed: true,
  sides: OPEN6.map(P),
  tossOrder: OPEN6.map(P),
  stages: [{ id: 'league', kind: 'league', name: 'Open table', cut: 0, done: true, byAverage: false }],
  entrants: entrants(OPEN6),
  matches: [...openDone, ...lastGames],
  championId: P('priya'),
  podium: [[P('priya')], [P('zoya')], [P('meera')]],
  startedAt: NOW - 150 * MIN,
  endedAt: NOW - 18 * MIN,
  feed: feed([[18 * MIN, 'champion', '🏆 Priya wins the Saturday Night Open!'], [20 * MIN, 'time', '🔔 Time is up: games on now still count']]),
});

// ---------- cups with an entry ----------

/** what a finished cup gave: the prizes, and the winners' parts of the entries */
function prizesOf(cup: CupView): CupPrize[] {
  const parts = potWinners(cup, [], potOf(cup));
  const won = [...cupWinners(cup), ...cupFinishers(cup)].map((p): CupPrize => {
    const part = parts.find((w) => w.id === p.id);
    return { ...p, state: 'paid', ...(part && { pot: part.coins }) };
  });
  const only = parts.filter((w) => !won.some((p) => p.id === w.id));
  return [...won, ...only.map((w): CupPrize => ({ id: w.id, place: w.place, coins: 0, state: 'paid', pot: w.coins }))];
}

/** this cup with an entry that everyone in it has paid; a finished one shared them out too */
export function withPaid(cup: CupView, entry: number): CupView {
  const paid: CupView = { ...cup, settings: withEntry(cup.settings, entry), pot: entry * cup.entrants.length, entrants: cup.entrants.map((e) => ({ ...e, paid: true })) };
  return cup.prizes ? { ...paid, prizes: prizesOf(paid) } : paid;
}

/** a lobby I've paid 500 to join */
export const ENTRY: CupView = withPaid({ ...LOBBY, id: 'c-entry', code: 'SIKKA', settings: { ...LOBBY.settings, name: 'Friday Coin Cup' } }, 500);

/** a friend's lobby I'm not in: 1,000 to join */
const ENTRY_JOIN: CupView = withPaid(
  view('c-fr3', 'VIKRM', P('vikram'), baseSettings({ name: 'Vikram Masters', trophy: 'diamond', games: { mode: 'one', list: [carrom] } }), {
    status: 'lobby',
    startedAt: null,
    createdAt: NOW - 50 * MIN,
    entrants: entrants(['vikram', 'priya', 'sana', 'neha'], ['neha']),
    feed: feed([[50 * MIN, 'start', 'Vikram made the cup']]),
  }),
  1_000,
);

// ---------- friends' cups I'm not in: Kabir's open evening (he wants a game), Meera's lobby with a start time and Vikram's with an entry ----------
const FRIEND_CUPS: CupView[] = [
  view('c-fr1', 'KABIR', P('kabir'), { ...OPEN.settings, name: 'Kabir ki Shaam', trophy: 'kalash', closeAt: NOW + 130 * MIN, startAt: undefined, games: { mode: 'one', list: [ludo] } }, {
    sides: ['kabir', 'zoya', 'diya'].map(P),
    stages: [{ id: 'league', kind: 'league', name: 'Open table', cut: 0, done: false }],
    entrants: entrants(['kabir', 'zoya', 'diya'], ['diya']),
    waiting: [{ id: P('kabir'), at: NOW - 40_000 }],
    seatAt: null,
    feed: feed([[20 * MIN, 'join', '👋 Diya joined']]),
  }),
  view('c-fr2', 'MEERA', P('meera'), baseSettings({ name: "Meera's Cup", trophy: 'silver', startAt: NOW + 48 * MIN }), {
    status: 'lobby',
    startedAt: null,
    goAt: NOW + 48 * MIN,
    entrants: entrants(['meera', 'priya', 'vikram', 'anaya', 'tara']),
    feed: feed([[40 * MIN, 'start', 'Meera made the cup']]),
  }),
  ENTRY_JOIN,
];

/** every fake cup by its preview name */
for (const c of [DONE, RESTS, OPEN_DONE]) c.prizes = prizesOf(c);

/** a finished league everyone paid 500 to join: I'm 3rd, with a part of the entries */
const ENTRY_DONE: CupView = withPaid({ ...RESTS, id: 'c-entryd', code: 'JEETA', settings: { ...RESTS.settings, name: 'Coin League' } }, 500);

export const FIXTURES: Record<string, CupView> = {
  open: OPEN,
  opendone: OPEN_DONE,
  timed: TIMED,
  visit: FRIEND_CUPS[0],
  entry: ENTRY,
  entryjoin: ENTRY_JOIN,
  entrydone: ENTRY_DONE,
   lobby: LOBBY, teams: TEAMS, ko: KO, ko4: KO4, league: LEAGUE, groups: GROUPS, ipl: IPL, done: DONE, tiebreak: TIEBREAK, rests: RESTS };

export const MY_TROPHIES: CupTrophy[] = [
  { cupId: 'new-1', name: 'Diwali Knockout', trophy: 'gold', format: 'knockout', sides: 16, teams: false, partner: null, at: NOW - 2 * DAY, kind: 'knockout', tier: 'legend', players: 16, wins: 4 },
  { cupId: 'new-2', name: 'Sunday Tables', trophy: 'silver', format: 'knockout', sides: 9, teams: false, partner: null, at: NOW - 6 * DAY, kind: 'tables', tier: 'silver', players: 9, wins: 2 },
  { cupId: 'new-3', name: 'Office League', trophy: 'kalash', format: 'league', sides: 8, teams: false, partner: null, at: NOW - 9 * DAY, kind: 'league', tier: 'gold', players: 8, wins: 5 },
  { cupId: 'new-4', name: 'Quick Knockout', trophy: 'gold', format: 'knockout', sides: 4, teams: false, partner: null, at: NOW - 12 * DAY, kind: 'knockout', tier: 'bronze', players: 4, wins: 2 },
  { cupId: 'old-1', name: 'Navratri Knockout', trophy: 'gold', format: 'knockout', sides: 8, teams: false, partner: null, at: NOW - 20 * DAY },
  { cupId: 'old-2', name: 'Chai Break League', trophy: 'kalash', format: 'league', sides: 5, teams: false, partner: null, at: NOW - 41 * DAY },
  { cupId: 'old-3', name: 'Jodi Masters', trophy: 'diamond', format: 'groups', sides: 6, teams: true, partner: 'Priya', at: NOW - 70 * DAY },
];

// ---------- my cups list and the fake source ----------

/** my side in a cup (solo: me; teams: my team) */
const mySide = (cup: CupView): string | null => (cup.settings.teams ? (cup.teams.find((t) => t.members.includes(ME.id))?.id ?? null) : cup.entrants.some((e) => e.id === ME.id) ? ME.id : null);

/** where I stand in a cup, as GET /api/me/cups says it */
function mineOf(cup: CupView): CupCard['mine'] {
  if (!cup.entrants.some((e) => e.id === ME.id && !e.left)) return null;
  if (cup.status === 'lobby') return 'lobby';
  const s = mySide(cup);
  if (cup.championId && cup.championId === s) return 'champion';
  const mine = cup.matches.filter((m) => m.slots.some((x) => x.side === s));
  if (mine.some((m) => m.status === 'ready')) return 'ready';
  if (mine.some((m) => m.status === 'live')) return 'playing';
  if (cup.status === 'running' && cup.settings.format === 'open') return 'waiting';
  if (cup.status !== 'running') return 'out';
  return mine.some((m) => m.status === 'waiting') || cup.matches.some((m) => m.status === 'waiting' && m.slots.some((x) => x.side === null)) ? 'waiting' : 'out';
}

export function cardOf(cup: CupView): CupCard {
  const games = [...new Set(cup.settings.games.list.map((p) => p.game))];
  const champion = cup.championId ? (cup.teams.find((t) => t.id === cup.championId)?.name ?? cup.entrants.find((e) => e.id === cup.championId)?.name ?? null) : null;
  const prize = cup.prizes?.find((p) => p.id === ME.id);
  // over the day's limit only the part of the entries is paid
  const won = prize ? (prize.state === 'limit' ? 0 : prize.coins) + potOf(prize) : 0;
  return {
    id: cup.id,
    code: cup.code,
    name: cup.settings.name,
    trophy: cup.settings.trophy,
    format: cup.settings.format,
    teams: cup.settings.teams,
    status: cup.status,
    sides: cup.settings.teams ? Math.floor(cup.entrants.filter((e) => !e.left).length / 2) : cup.entrants.filter((e) => !e.left).length,
    maxSides: cup.settings.maxSides,
    games,
    hostName: cup.entrants.find((e) => e.id === cup.hostId)?.name ?? 'Someone',
    championName: champion,
    mine: mineOf(cup),
    next: nextOf(cup),
    prizeSides: cup.status === 'lobby' ? Math.floor(cup.entrants.filter((e) => !e.left).length / (cup.settings.teams ? 2 : 1)) : prizeSides(cup),
    ...(won ? { won } : {}),
    ...(entryOf(cup.settings) ? { entry: entryOf(cup.settings) } : {}),
    ...(potOf(cup) ? { pot: potOf(cup) } : {}),
    startAt: cup.settings.startAt,
    closeAt: cup.settings.closeAt,
    ...(cup.waiting ? { waiting: cup.waiting.length } : {}),
    people: cup.entrants.filter((e) => !e.left).slice(0, 8).map((e) => ({ name: e.name, avatar: e.avatar })),
    updatedAt: cup.feed[0]?.at ?? cup.createdAt,
  };
}

/** my next match's label and join deadline, as the list shows it */
function nextOf(cup: CupView): CupCard['next'] {
  const s = mySide(cup);
  const m = s ? cup.matches.find((x) => x.status !== 'done' && x.slots.some((y) => y.side === s)) : null;
  return m ? { label: m.label, deadline: m.status === 'ready' ? m.deadline : null } : null;
}

const FRIENDS: FriendView[] = PEOPLE.slice(1, 9).map(([id, name, avatar, level], i) => ({
  id,
  username: name.toLowerCase(),
  displayName: name,
  avatar,
  online: i % 3 !== 2,
  lastSeen: i % 3 === 2 ? new Date(NOW - (i + 1) * HOUR).toISOString() : null,
  level,
  inRoom: i === 1 ? 'other' : null,
  roomPhase: i === 1 ? 'playing' : null,
}));

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = () => Array.from({ length: 5 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
const wait = (ms = 250) => new Promise<void>((done) => window.setTimeout(done, ms));

/** an in-memory CupsSource over the fixtures (dev previews); say(text) shows what the server would do; extra cups replace those with their code; pay(coins): an entry of mine went in (minus: it came back) */
export function fakeSource(say: (text: string) => void = (t) => console.info('cups preview:', t), extra: CupView[] = [], pay: (coins: number) => void = () => undefined): CupsSource {
  const cups = new Map<string, CupView>([...FRIEND_CUPS, ...Object.values(FIXTURES), ...extra].map((c) => [c.code, structuredClone(c)]));
  /** the friends' cups I haven't joined */
  const friendCups = () => FRIEND_CUPS.map((c) => cups.get(c.code)!).filter((c) => mineOf(c) === null).map((c) => ({ ...cardOf(c), friend: { name: cardOf(c).hostName, avatar: c.entrants[0]?.avatar ?? null } }));
  const listeners = new Set<(cup: CupView) => void>();
  const byId = (id: string) => {
    const cup = [...cups.values()].find((c) => c.id === id);
    if (!cup) throw new Error('That cup has ended');
    return cup;
  };
  /** my entry in this cup's pot */
  const mineIn = (cup: CupView | undefined) => (cup?.entrants.some((e) => e.id === ME.id && e.paid) ? entryOf(cup.settings) : 0);
  const put = (cup: CupView) => {
    // the pot is what the people in it paid, and my coins follow my entry
    const pot = entryOf(cup.settings) * cup.entrants.filter((e) => e.paid).length;
    const next = { ...cup, pot: pot || undefined, now: Date.now() };
    const paid = mineIn(next) - mineIn(cups.get(next.code));
    cups.set(next.code, next);
    if (paid) pay(paid);
    listeners.forEach((l) => l(next));
    return next;
  };
  /** me coming into a cup, with my entry */
  const meIn = (entry: number): CupEntrant => ({ id: ME.id, name: ME.name, username: 'aarav', avatar: ME.avatar, level: ME.level, joinedAt: Date.now(), team: null, left: false, online: true, ...(entry > 0 && { paid: true }) });
  const lobbyNew = (settings: CupSettings): CupView =>
    view(`c-${newCode().toLowerCase()}`, newCode(), ME.id, settings, {
      status: 'lobby',
      startedAt: null,
      createdAt: Date.now(),
      entrants: [meIn(entryOf(settings))],
    });
  return {
    me: () => ({ id: ME.id, name: ME.name, avatar: ME.avatar }),
    mine: async () => {
      await wait();
      const cards = [...cups.values()].map(cardOf).filter((c) => c.mine !== null);
      return { cups: cards.sort((a, b) => Number(b.mine === 'ready') - Number(a.mine === 'ready') || b.updatedAt - a.updatedAt), trophies: MY_TROPHIES, prizesToday: 1, friends: friendCups() } satisfies MyCupsResponse;
    },
    card: async (code) => {
      await wait();
      const cup = cups.get(code.toUpperCase());
      if (!cup) throw new Error('No cup with that code');
      return cardOf(cup);
    },
    open: async (code) => {
      await wait(350);
      const cup = cups.get(code.toUpperCase());
      if (!cup) throw new Error('No cup with that code');
      return { ...cup, now: Date.now() };
    },
    close: () => undefined,
    onUpdate: (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    create: async (settings) => {
      await wait();
      return put(lobbyNew(settings));
    },
    join: async (code, entry = 0) => {
      await wait();
      const cup = cups.get(code.toUpperCase());
      if (!cup) throw new Error('No cup with that code');
      const open = cup.settings.format === 'open' && cup.status === 'running';
      if (cup.status !== 'lobby' && !open) throw new Error('This cup has already started');
      const back = cup.entrants.find((e) => e.id === ME.id);
      if (back && !back.left) return cup;
      const due = dueOf(cup, ME.id);
      if (due > entry) throw new Error(`This cup costs ${formatCoins(due)} coins to join. Reload the app and join again`);
      if (back) return put({ ...cup, gone: cup.gone.filter((s) => s !== ME.id), entrants: cup.entrants.map((e) => (e.id === ME.id ? { ...e, left: false, paid: e.paid || due > 0 } : e)) });
      return put({ ...cup, ...(open && { sides: [...cup.sides, ME.id] }), entrants: [...cup.entrants, meIn(due)] });
    },
    leave: async (id) => {
      const cup = byId(id);
      const stays = entryOnLeave(cup, ME.id) === 'stays';
      put(cup.status === 'lobby' ? { ...cup, entrants: cup.entrants.filter((e) => e.id !== ME.id) } : { ...cup, entrants: cup.entrants.map((e) => (e.id === ME.id ? { ...e, left: true, paid: stays } : e)), gone: [...cup.gone, mySide(cup) ?? ME.id] });
    },
    setSettings: async (id, settings) => void put({ ...byId(id), settings }),
    setTeams: async (id, pairs) => {
      const cup = byId(id);
      const made = pairs.map(([a, b], i) => ({ id: `t${i + 1}`, ...CUP_TEAM_LOOKS[i], members: [a, b] as [string, string] }));
      put({ ...cup, teams: made, entrants: cup.entrants.map((e) => ({ ...e, team: made.find((t) => t.members.includes(e.id))?.id ?? null })) });
    },
    setSeeds: async (id, order) => void put({ ...byId(id), sides: order }),
    remove: async (id, entrant) => void put({ ...byId(id), entrants: byId(id).entrants.filter((e) => e.id !== entrant) }),
    start: async () => say('Starting a cup needs the server (preview)'),
    queue: async (id, on) => {
      await wait(150);
      const cup = byId(id);
      const rest = (cup.waiting ?? []).filter((w) => w.id !== ME.id);
      return put({ ...cup, waiting: on ? [...rest, { id: ME.id, at: Date.now() }] : rest, seatAt: on && rest.length > 0 ? Date.now() + 9_000 : null });
    },
    play: async (_id, match) => (say(`Opening the room for match ${match} (preview)`), true),
    watch: async (_id, match) => (say(`Watching match ${match} (preview)`), true),
    host: async (_id, match, action) => say(`Host: ${action} on ${match} (preview)`),
    // no winner: every entry goes back
    end: async (id) => void put({ ...byId(id), status: 'ended', endedWhy: 'host', endedAt: Date.now(), entrants: byId(id).entrants.map((e) => ({ ...e, paid: false })) }),
    again: async (id) => {
      const old = byId(id);
      const next = put(lobbyNew(old.settings));
      put({ ...old, nextCode: next.code });
      return next;
    },
    invite: async (_id, userId) => say(`Invite sent to ${FRIENDS.find((f) => f.id === userId)?.displayName ?? 'a friend'} (preview)`),
    nudge: async () => say('Nudged: they get the ready popup again (preview)'),
    friends: async () => {
      await wait();
      return [...FRIENDS].sort((a, b) => Number(b.online) - Number(a.online));
    },
  };
}

// ---------- match rooms for ?cupsPreview=match and over ----------

const seat = (n: string, connected = true, place: number | null = null): PublicPlayer => {
  const [, name, avatar, level] = PEOPLE.find((x) => x[0] === P(n))!;
  return { id: `mem-${n}`, name, avatar, back: 'classic', table: 'classic', cardCount: 0, handValue: null, connected, place, registered: true, coins: null, username: n, level, bot: false, ready: true, saza: null };
};

function room(game: GameKind, phase: 'lobby' | 'over', players: PublicPlayer[], link: NonNullable<RoomView['cupMatch']>, over: Partial<RoomView> = {}): RoomView {
  return {
    code: 'KRMQ',
    meId: 'mem-aarav',
    hostId: players[0]?.id ?? 'mem-aarav',
    phase,
    config: { game, opts: {}, stake: 0, teams: false, voice: false, turnTimer: true, turnSec: 30, ranked: false, decks: 1, bluffRule: 'one' },
    players,
    watchers: [],
    turnId: null,
    winnerIds: [],
    loserIds: [],
    leftPlayers: [],
    watchRequests: [],
    swapAsks: [],
    teams: null,
    slots: null,
    awards: [],
    coinResults: null,
    stopped: false,
    endedEarly: false,
    secrets: [],
    secret: null,
    sazaPick: null,
    lieRecap: null,
    plugged: null,
    cupMatch: link,
    ...over,
  } as unknown as RoomView;
}

/** who the room expects, as the server says it: a seated player's member id, here = seated and connected */
function expect(names: string[], seats: PublicPlayer[]): NonNullable<CupMatchLink['expected']> {
  return names.map((n) => {
    const [id, name, avatar] = PEOPLE.find((p) => p[0] === P(n))!;
    const s = seats.find((x) => x.id === `mem-${n}`) ?? null;
    return { id, name, avatar, member: s?.id ?? null, here: !!s?.connected };
  });
}

/** a cup match room's link for one match of a fixture cup */
function linkOf(cup: CupView, matchId: string, over: Partial<CupMatchLink> = {}): CupMatchLink {
  const m = cup.matches.find((x) => x.id === matchId)!;
  return {
    cupId: cup.id, code: cup.code, name: cup.settings.name, trophy: cup.settings.trophy, matchId, label: m.label, board: 0, bestOf: m.bestOf,
    score: [], players: [], deadline: null, decided: null, nextGameAt: null, ...over,
  };
}

/** a match room's lobby: my semi-final (Priya on her way), everyone here (all), a 2v2 (teams), a game of 4 I watch (four) or an open cup's game of 3 (open) */
export function matchRoom(kind: 'solo' | 'all' | 'teams' | 'four' | 'open'): RoomView {
  if (kind === 'open') {
    const names = ['aarav', 'ravi', 'meera'];
    const seats = [seat('aarav'), seat('ravi')];
    return room('snakes', 'lobby', seats, linkOf(OPEN, 'm7', { label: 'Game 8', matchId: 'm8', players: names.map(P), expected: expect(names, seats), deadline: NOW + 2 * MIN + 30_000 }));
  }
  if (kind === 'teams') {
    const seats = [seat('aarav'), seat('ravi'), seat('priya'), seat('kabir', false)];
    const names = ['aarav', 'ravi', 'priya', 'kabir'];
    return room('ludo', 'lobby', seats, linkOf(DONE, 'm4', {
      bestOf: 3, score: [{ name: 'Team Sher', wins: 1 }, { name: 'Team Baaz', wins: 1 }], players: names.map(P), expected: expect(names, seats), deadline: NOW + 2 * MIN + 30_000,
    }));
  }
  if (kind === 'four') {
    const seats = [seat('vikram'), seat('zoya'), seat('sana', false)];
    const names = ['vikram', 'zoya', 'ishaan', 'sana'];
    return room('ludo', 'lobby', seats, linkOf(KO4, 'm6', { players: names.map(P), expected: expect(names, seats), deadline: NOW + 2 * MIN + 40_000 }), { meId: 'mem-watcher' });
  }
  const seats = kind === 'all' ? [seat('aarav'), seat('priya')] : [seat('aarav')];
  return room('carrom', 'lobby', seats, linkOf(KO, 'm5', {
    score: [{ name: 'Aarav', wins: 0 }, { name: 'Priya', wins: 0 }], players: [P('aarav'), P('priya')], expected: expect(['aarav', 'priya'], seats), deadline: NOW + 4 * MIN + 10_000,
  }));
}

/** the knockout of 8 with my semi-final paused (&hold=1) */
export const KO_HELD: CupView = { ...KO, matches: KO.matches.map((m) => (m.id === 'm5' ? { ...m, hold: 'Paused: Carrom is switched off' } : m)) };

// ---------- game over in a cup match, with the cup as it stands then (the bar reads it to say what's next) ----------

export type OverCase = 'series' | 'champion' | 'play' | 'wait' | 'out' | 'four' | 'boards' | 'decider' | 'open';

const sf1 = KO.matches.find((m) => m.id === 'm5')!;
const sf2 = KO.matches.find((m) => m.id === 'm6')!;
const fin = KO.matches.find((m) => m.id === 'm7')!;

/** the knockout of 8 after Semi-final 1 (and maybe more): won by `sf1Winner`, Semi-final 2 done or live, the Final as given */
function koAfter(sf1Winner: string, sf2Done: boolean, final: (m: CupMatchView) => CupMatchView, over: Partial<CupView> = {}): CupView {
  const loser = sf1Winner === 'aarav' ? 'priya' : 'aarav';
  const matches = KO.matches.map((m) =>
    m.id === 'm5' ? finish(sf1, [[P(sf1Winner)], [P(loser)]], 'played', NOW - 2 * MIN) : m.id === 'm6' ? (sf2Done ? finish(sf2, [[P('ravi')], [P('kabir')]], 'played', NOW - MIN) : sf2) : m.id === 'm7' ? final(fin) : m,
  );
  return { ...KO, matches, ...over };
}

const finalSlots = (a: string | null, b: string | null) => [side(a && P(a), from('m5')), side(b && P(b), from('m6'))];

/** game over in a cup match room and the cup then: series 1–0 (next game soon), champion, ▶ my next match ready, through and waiting,
 *  knocked out, a team game of 4 (points by place), two boards (one still on) and boards level (the captains' decider) */
export function overCase(kind: OverCase): { view: RoomView; cup: CupView } {
  const duel = (game: GameKind, a: string, b: string, link: CupMatchLink) => room(game, 'over', [seat(a, true, 1), seat(b, true, 2)], link, { winnerIds: [`mem-${a}`], loserIds: [`mem-${b}`] });
  if (kind === 'series' || kind === 'champion') {
    const champion = kind === 'champion';
    const games = champion ? [[[P('aarav')], [P('ravi')]], [[P('ravi')], [P('aarav')]], [[P('aarav')], [P('ravi')]]] : [[[P('aarav')], [P('ravi')]]];
    const cup = koAfter(
      'aarav',
      true,
      (m) => {
        const sides = { ...m, slots: finalSlots('aarav', 'ravi') };
        if (champion) return finish(sides, [[P('aarav')], [P('ravi')]], 'played', NOW - 30_000, games);
        return { ...live(sides, 'CHSF', NOW - 12 * MIN), games: games.map((g, i) => ({ places: g, at: NOW - MIN, gameId: `m7-g${i + 1}` })), score: { [P('aarav')]: 1 } };
      },
      champion ? { status: 'done', championId: P('aarav'), podium: [[P('aarav')], [P('ravi')], [P('priya'), P('kabir')]], endedAt: NOW } : {},
    );
    const score = champion ? [{ name: 'Aarav', wins: 2 }, { name: 'Ravi', wins: 1 }] : [{ name: 'Aarav', wins: 1 }, { name: 'Ravi', wins: 0 }];
    const link = linkOf(cup, 'm7', { score, players: [P('aarav'), P('ravi')], decided: champion ? 'Aarav wins the Final and the Diwali Cup!' : null, nextGameAt: champion ? null : NOW + 9_000 });
    return { cup, view: duel('chess', 'aarav', 'ravi', link) };
  }
  if (kind === 'play' || kind === 'wait' || kind === 'out') {
    const won = kind !== 'out';
    const cup = koAfter(won ? 'aarav' : 'priya', kind === 'play', (m) =>
      kind === 'play' ? ready({ ...m, slots: finalSlots('aarav', 'ravi') }) : { ...m, slots: finalSlots(won ? 'aarav' : 'priya', null) },
    );
    const link = linkOf(cup, 'm5', { score: [{ name: 'Aarav', wins: won ? 1 : 0 }, { name: 'Priya', wins: won ? 0 : 1 }], players: [P('aarav'), P('priya')], decided: `${won ? 'Aarav' : 'Priya'} wins Semi-final 1` });
    return { cup, view: won ? duel('carrom', 'aarav', 'priya', link) : duel('carrom', 'priya', 'aarav', link) };
  }
  if (kind === 'open') {
    const last = finish(og(['aarav', 'ravi'], carrom), one(['aarav', 'ravi']), 'played', NOW - 20_000);
    const cup = { ...OPEN, matches: [...OPEN.matches, last] };
    return { cup, view: duel('carrom', 'aarav', 'ravi', linkOf(cup, last.id, { score: [{ name: 'Aarav', wins: 1 }, { name: 'Ravi', wins: 0 }], players: [P('aarav'), P('ravi')], decided: `Aarav wins ${last.label}` })) };
  }
  // team cups: Team Sher (Aarav + Priya) v Team Baaz (Ravi + Kabir) in Semi-final 1
  const teamsCup = (game: GameKind, matches: CupMatchView[]) =>
    view('c-jodi', 'JODIX', P('aarav'), baseSettings({ name: 'Jodi Champions', trophy: 'kalash', teams: true, maxSides: 4, games: { mode: 'one', list: [pick(game)] } }), {
      sides: ['t1', 't2', 't3', 't4'],
      tossOrder: ['t4', 't3', 't2', 't1'],
      stages: [{ id: 'ko', kind: 'knockout', name: 'Knockout', cut: 0, done: false }],
      entrants: entrants(['aarav', 'priya', 'ravi', 'kabir', 'zoya', 'meera', 'arjun', 'diya'], [], { aarav: 't1', priya: 't1', ravi: 't2', kabir: 't2', zoya: 't3', meera: 't3', arjun: 't4', diya: 't4' }),
      teams: teams([['aarav', 'priya'], ['ravi', 'kabir'], ['zoya', 'meera'], ['arjun', 'diya']]),
      matches,
    });
  const semi = (no: number, a: string, b: string, game: GameKind) => match(`m${no}`, 'ko', 0, `Semi-final ${no}`, 'semi', [side(a), side(b)], { game: pick(game) });
  const final = (game: GameKind, first: string | null) => match('m3', 'ko', 1, 'Final', 'final', [side(first, from('m1')), side(null, from('m2'))], { game: pick(game) });
  if (kind === 'four') {
    // Saanp Seedhi has no 2v2: both pairs in one game of 4, places add up (1st 4 · 2nd 3 · 3rd 2 · 4th 1)
    const done = finish(semi(1, 't1', 't2', 'snakes'), [['t1'], ['t2']], 'played', NOW - MIN);
    const m1 = { ...done, games: done.games.map((g) => ({ ...g, pts: { t1: 7, t2: 3 } })) };
    const cup = teamsCup('snakes', [m1, live(semi(2, 't3', 't4', 'snakes'), 'SNK2'), final('snakes', 't1')]);
    const seats = [seat('aarav', true, 1), seat('ravi', true, 3), seat('priya', true, 2), seat('kabir', true, 4)];
    const names = ['aarav', 'ravi', 'priya', 'kabir'];
    const link = linkOf(cup, 'm1', { players: names.map(P), expected: expect(names, seats), decided: 'Team Sher win Semi-final 1' });
    return { cup, view: room('snakes', 'over', seats, link, { winnerIds: ['mem-aarav'] }) };
  }
  // chess is for 2: a team match is two boards at once, and a captains' decider when they come out level
  const level = kind === 'decider';
  const board = (n: number, a: string, b: string, status: CupTable['status'], winner: string | null): CupTable => ({
    board: n,
    players: [P(a), P(b)],
    room: status === 'waiting' ? null : `BRD${n}`,
    status,
    places: winner ? [[winner], [winner === 't1' ? 't2' : 't1']] : null,
    gameId: status === 'waiting' ? null : `m1-b${n}`,
    here: status === 'live' ? [P(a), P(b)] : [],
  });
  const tables = [board(1, 'aarav', 'ravi', 'done', 't1'), board(2, 'priya', 'kabir', level ? 'done' : 'live', level ? 't2' : null), ...(level ? [board(3, 'aarav', 'ravi', 'waiting', null)] : [])];
  const m1: CupMatchView = { ...semi(1, 't1', 't2', 'chess'), status: 'live', readyAt: NOW - 20 * MIN, tables, score: level ? { t1: 1, t2: 1 } : { t1: 1 } };
  const cup = teamsCup('chess', [m1, live(semi(2, 't3', 't4', 'chess'), 'BRD4'), final('chess', null)]);
  const score = [{ name: 'Team Sher', wins: 1 }, { name: 'Team Baaz', wins: level ? 1 : 0 }];
  return { cup, view: duel('chess', 'aarav', 'ravi', linkOf(cup, 'm1', { board: 1, score, players: [P('aarav'), P('ravi')] })) };
}
