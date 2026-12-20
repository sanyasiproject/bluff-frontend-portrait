// Mirchi Maidan helpers for both apps: seat colours, what each digger may do, order words, countdowns and 2v2 bits
import { useEffect, useRef, useState } from 'react';
import { gridNear8, mirchiReach, MIRCHI_CLOSED, MIRCHI_PLANT, PARTY_COLORS, type ContestTable, type MirchiDigger, type MirchiOrder, type MirchiView } from '../../types';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';

/** five seat colours (the party four and a violet) */
export const MIRCHI_COLORS = [...PARTY_COLORS, '#c58cff'];
export const seatColor = (seat: number): string => MIRCHI_COLORS[Math.max(0, seat) % MIRCHI_COLORS.length];

/** digger names on the field: 1, 2, 3 */
export const diggerName = (k: number): string => String(k + 1);

export const rowOf = (v: MirchiView, cell: number): number => Math.floor(cell / v.size);
export const isHome = (v: MirchiView, cell: number): boolean => rowOf(v, cell) === v.homeRow;

/** the open 3 x 3 centre */
export function centreOf(v: MirchiView): number[] {
  const mid = Math.floor(v.size / 2);
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) out.push((mid + dr) * v.size + mid + dc);
  return out;
}

/** a chilli may go here: closed, not the home row, the centre or gold */
export const plantable = (v: MirchiView, cell: number): boolean => v.open[cell] === MIRCHI_CLOSED && !isHome(v, cell) && !v.gold[cell] && !centreOf(v).includes(cell);

export const plantCount = (v: MirchiView): number => MIRCHI_PLANT[v.seats.length] ?? 4;

/** my diggers in k order */
export const myDiggers = (v: MirchiView, seat: number): MirchiDigger[] => v.diggers.filter((d) => d.seat === seat).sort((a, b) => a.k - b.k);

/** cells this digger can walk to, dig, or plant into */
export function targetsOf(v: MirchiView, d: MirchiDigger) {
  const near = gridNear8(v.size, d.cell);
  return {
    walk: new Set(mirchiReach(v.size, v.open, d.cell)),
    dig: new Set(near.filter((c) => v.open[c] === MIRCHI_CLOSED)),
    plant: new Set(near.filter((c) => plantable(v, c))),
  };
}

/** a short word for an order, with its icon */
export function orderLabel(o: MirchiOrder | null | undefined): string {
  switch (o?.kind) {
    case 'walk':
      return '🚶 Walk';
    case 'dig':
      return '⛏️ Dig';
    case 'pickup':
      return '🧺 Pick up';
    case 'plant':
      return '🌶️ Plant';
    case 'sniff':
      return '👃 Sniff';
    default:
      return '⏸️ Wait';
  }
}

/** the cell an order points at, if any */
export const orderCell = (o: MirchiOrder | null | undefined): number | null => (o?.kind === 'walk' ? o.to : o?.kind === 'dig' || o?.kind === 'plant' ? o.cell : null);

/** a cell's name: column letter and row from the top, "C4" */
export const cellName = (v: MirchiView, cell: number): string => `${'ABCDEFGHIJ'[cell % v.size]}${rowOf(v, cell) + 1}`;

/** seconds left in the open step, ticking (the server's clock lined up by lock.now) */
export function useLockLeft(v: MirchiView): number | null {
  const { endsAt, now } = v.lock;
  const seen = useRef({ now, at: Date.now() });
  if (seen.current.now !== now) seen.current = { now, at: Date.now() };
  const [, tick] = useState(0);
  useEffect(() => {
    if (endsAt === null) return;
    const t = window.setInterval(() => tick((x) => x + 1), 250);
    return () => window.clearInterval(t);
  }, [endsAt]);
  if (endsAt === null || v.over) return null;
  // server time now: the view's time plus what has passed here since it came
  const serverNow = seen.current.now + (Date.now() - seen.current.at);
  return Math.max(0, Math.ceil((endsAt - serverNow) / 1000));
}

const COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Violet'];
/** a seat colour's name ("You are Violet") */
export const seatColorName = (seat: number): string => COLOR_NAMES[Math.max(0, seat) % COLOR_NAMES.length];

/** 2v2 (v.teams set): each player's team, colour and mark, my partner, the team banner and the end line; solo: nulls */
export function duoOf(v: Pick<ContestTable, 'teams' | 'teamScores' | 'ownScores' | 'over' | 'winnerIds'>, meId: string) {
  const teams = v.teams ?? null;
  const teamOf = (id: string | null | undefined): 0 | 1 | null => (!teams || !id ? null : teams[0].includes(id) ? 0 : teams[1].includes(id) ? 1 : null);
  const myTeam = teamOf(meId);
  const ts = v.teamScores ?? null;
  const won = v.winnerIds;
  const wonTeam = teams && won.length ? (teams.every((t) => t.some((id) => won.includes(id))) ? 'tie' : teamOf(won[0])) : null;
  return {
    on: teams !== null,
    teamOf,
    myTeam,
    partner: myTeam === null ? null : (teams![myTeam].find((x) => x !== meId) ?? null),
    /** a seat's colour: its team's in 2v2, else `solo` */
    paint: (id: string | null | undefined, solo: string): string => {
      const t = teamOf(id);
      return t === null ? solo : TEAM_COLORS[t];
    },
    mark: (id: string): string => {
      const t = teamOf(id);
      return t === null ? '' : TEAM_MARKS[t];
    },
    /** the colour chip's name: "🔵 Blue" */
    chip: (id: string): string | null => {
      const t = teamOf(id);
      return t === null ? null : `${TEAM_MARKS[t]} ${TEAM_COLOR_NAMES[t]}`;
    },
    /** what a player earned themselves (null solo) */
    own: (id: string): number | null => v.ownScores?.[id] ?? null,
    /** "🔵 14 · 🟠 9" */
    banner: teams && ts ? `${TEAM_MARKS[0]} ${ts[0]} · ${TEAM_MARKS[1]} ${ts[1]}` : null,
    /** once over: "🔵 Team blue wins" or "🤝 Tie" */
    endLine: !v.over || wonTeam === null ? null : wonTeam === 'tie' ? '🤝 Tie' : `${TEAM_MARKS[wonTeam]} ${TEAM_NAMES[wonTeam]} wins`,
  };
}

export type Duo = ReturnType<typeof duoOf>;

/** 2v2: my partner's seat index, -1 otherwise */
export const mateSeatOf = (v: MirchiView, seat: number): number => {
  const me = v.seats[seat];
  const mate = me ? v.teams?.find((t) => t.includes(me))?.find((x) => x !== me) : undefined;
  return mate ? v.seats.indexOf(mate) : -1;
};
