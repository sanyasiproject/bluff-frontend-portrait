// Dev previews only (?cupsPreview=…): look at the cup page as someone else or in states the fixtures don't have.
// &as=priya (that entrant) or &as=guest (not in the cup); &hub=missing|ended|arrange|next|full|first|boards;
// &open=menu|how|leave|end|friends|start|tools|match: a sheet or confirm open at once; &tab=: the first tab; &trophy=: its look. A no-op in builds.
import type { CupView } from '../../types';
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

/** the cup in a state the fixtures don't have */
export function devCup(cup: CupView | null): CupView | null {
  if (!cup || !q?.has('cupsPreview')) return cup;
  const look = q.get('trophy');
  if (look === 'gold' || look === 'silver' || look === 'diamond' || look === 'kalash') cup = { ...cup, settings: { ...cup.settings, trophy: look } };
  if (!hub) return cup;
  if (hub === 'ended') return { ...cup, status: 'ended', endedWhy: 'host', championId: null, podium: [], endedAt: cup.now - 10 * 60_000 };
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
