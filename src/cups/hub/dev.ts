// Dev previews only (?cupsPreview=…): look at the cup page as someone else or in states the fixtures don't have.
// &as=priya (that entrant) or &as=guest (not in the cup); &hub=missing|ended|arrange|next|full|first|boards;
// open cups: &hub=call|wait|seat|ready|playing|few|late|closing|most|new|left|full; a lobby with a start time: &hub=time;
// &open=menu|how|leave|end|friends|start|tools|match|pay: a sheet or confirm open at once (pay: the question before coins go out); &tab=: the first tab; &trophy=: its look. A no-op in builds.
import type { CupMatchView, CupView } from '../../types';
import { openRows } from '../engine';
import type { CupMe } from '../kit';

const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
const hub = q?.get('hub') ?? null;

/** the code to open ("missing": one that doesn't exist) */
export const devCode = (code: string): string => (q?.has('cupsPreview') && hub === 'missing' ? 'ZZZZZ' : code);

/** a sheet or confirm that starts open (&open=) */
export const devOpen = (what: string): boolean => !!q?.has('cupsPreview') && q.get('open') === what;

/** the tab the cup page opens on (&tab=matches|bracket|table|players) */
export const devTab = (): string | null => (q?.has('cupsPreview') ? q.get('tab') : null);

/** the first-run cards show even if this phone has seen them */
export const devFirstRun = (): boolean => !!q?.has('cupsPreview') && hub === 'first';

/** me as someone else (&as=) */
export function devMe(me: CupMe | null, cup: CupView | null): CupMe | null {
  const as = q?.has('cupsPreview') ? q.get('as') : null;
  if (!as) return me;
  if (as === 'guest') return { id: 'u-guest', name: 'Guest', avatar: null, level: 1 };
  const e = cup?.entrants.find((x) => x.id === `u-${as}`);
  return e ? { id: e.id, name: e.name, avatar: e.avatar, level: e.level } : me;
}

const T0 = Date.now();
const MIN = 60_000;
const ME = 'u-aarav';

/** an open cup: someone (or I) waiting, about to sit, my game ready or on, one game played, nearly or just closed, played out, brand new, left, full */
function openCase(cup: CupView, what: string): CupView {
  const game = (status: 'ready' | 'live'): CupMatchView => {
    const m = cup.matches.find((x) => x.status === 'live')!;
    const players = [ME, 'u-ravi', 'u-meera'];
    return {
      ...m,
      id: 'm99',
      no: 8,
      label: 'Game 8',
      slots: players.map((side) => ({ side, src: null })),
      game: { game: 'snakes' },
      status,
      readyAt: T0 - 20_000,
      deadline: status === 'ready' ? T0 + 160_000 : null,
      tables: [{ ...m.tables[0], players, room: status === 'live' ? 'MINE' : null, status: status === 'live' ? 'live' : 'waiting', here: status === 'live' ? players : [] }],
    };
  };
  const times = (over: Partial<CupView['settings']>): CupView => ({ ...cup, settings: { ...cup.settings, ...over } });
  switch (what) {
    case 'call':
      return { ...cup, waiting: [{ id: 'u-ravi', at: T0 - 20_000 }] };
    case 'wait':
      return { ...cup, waiting: [{ id: ME, at: T0 - 8_000 }] };
    case 'seat':
      return { ...cup, waiting: [{ id: 'u-ravi', at: T0 - 6_000 }, { id: ME, at: T0 - 2_000 }], seatAt: T0 + 14_000 };
    case 'ready':
      return { ...cup, matches: [...cup.matches, game('ready')] };
    case 'playing':
      return { ...cup, matches: [...cup.matches, game('live')] };
    case 'few':
      return { ...cup, matches: cup.matches.filter((m) => !['m2', 'm3'].includes(m.id)) };
    case 'late':
      return times({ closeAt: T0 + 6 * MIN, startAt: T0 - 30 * MIN });
    case 'closing':
      return times({ closeAt: T0 - 30_000, startAt: T0 - 90 * MIN });
    case 'most':
      return { ...cup, tables: { league: openRows(cup).map((r) => (r.side === ME ? { ...r, played: 20, real: 20 } : r)) } };
    case 'new':
      return { ...cup, hostId: ME, sides: [ME], entrants: cup.entrants.filter((e) => e.id === ME), matches: [], feed: cup.feed.slice(-1) };
    case 'left':
      return { ...cup, gone: [ME], entrants: cup.entrants.map((e) => (e.id === ME ? { ...e, left: true } : e)) };
    case 'full':
      return times({ maxSides: cup.entrants.length });
    default:
      return cup;
  }
}

/** the cup in a state the fixtures don't have */
export function devCup(cup: CupView | null): CupView | null {
  if (!cup || !q?.has('cupsPreview')) return cup;
  const look = q.get('trophy');
  if (look === 'gold' || look === 'silver' || look === 'diamond' || look === 'kalash') cup = { ...cup, settings: { ...cup.settings, trophy: look } };
  if (!hub) return cup;
  if (hub === 'ended') return { ...cup, status: 'ended', endedWhy: 'host', championId: null, podium: [], endedAt: cup.now - 10 * 60_000 };
  if (cup.settings.format === 'open' && cup.status === 'running') return openCase(cup, hub);
  if (hub === 'time') return { ...cup, goAt: null, settings: { ...cup.settings, startAt: T0 - MIN }, entrants: cup.entrants.slice(0, 2) };
  if (hub === 'arrange') return { ...cup, settings: { ...cup.settings, draw: 'host' } };
  if (hub === 'next') return { ...cup, nextCode: 'NEWCP' };
  // done fixture → its final live on two chess boards: board 1 won by Aarav, board 2 still on
  if (hub === 'boards' && cup.settings.teams) {
    const final = cup.matches.find((m) => m.label === 'Final');
    if (!final) return cup;
    const [a, b] = final.slots.map((x) => x.side!);
    const ta = cup.teams.find((t) => t.id === a)!;
    const tb = cup.teams.find((t) => t.id === b)!;
    const boards = {
      ...final,
      status: 'live' as const,
      result: null,
      bestOf: 1,
      games: [],
      score: { [a]: 1 },
      game: { game: 'chess' as const },
      tables: [
        { board: 1, players: [ta.members[0], tb.members[0]], room: 'BRD1', status: 'done' as const, places: [[a], [b]], gameId: 'g1', here: [] },
        { board: 2, players: [ta.members[1], tb.members[1]], room: 'BRD2', status: 'live' as const, places: null, gameId: 'g2', here: [ta.members[1], tb.members[1]] },
      ],
    };
    return { ...cup, status: 'running', championId: null, podium: [], endedAt: null, stages: cup.stages.map((st) => ({ ...st, done: false })), matches: cup.matches.map((m) => (m.id === final.id ? boards : m)) };
  }
  if (hub === 'full' && cup.status === 'lobby') {
    const extra = ['zoya', 'arjun', 'diya', 'sana', 'neha'].map((n, i) => ({
      id: `u-${n}`,
      name: n[0].toUpperCase() + n.slice(1),
      avatar: null,
      level: 5 + i,
      joinedAt: cup.now - (5 - i) * 60_000,
      team: null,
      left: false,
      online: i % 2 === 0,
    }));
    return { ...cup, entrants: [...cup.entrants, ...extra].slice(0, cup.settings.maxSides) };
  }
  return cup;
}
