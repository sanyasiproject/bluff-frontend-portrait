// Bandar Aaya! helpers shared by both apps: seat colours, the move preview, the next monkey, the reveal log, the lock-in clock and 2v2 bits
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BANDAR_BANANA_RADIUS, BANDAR_BANANA_ROUNDS, BANDAR_GROW_EVERY, BANDAR_MOVES, PARTY_COLORS, bandarKidStep, bandarPreview, gridKing,
  type BandarView, type ContestTable, type LockStep,
} from '../../types';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';

/** five seat colours: the party four, then purple */
export const BANDAR_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const BANDAR_COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const bandarColor = (seat: number): string => BANDAR_COLORS[Math.max(0, seat) % BANDAR_COLORS.length];

/** the nine moves as arrows and words, in BANDAR_MOVES order */
export const MOVE_ARROWS = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];
export const MOVE_NAMES = ['up-left', 'up', 'up-right', 'left', 'stay', 'right', 'down-left', 'down', 'down-right'];

/** a seat's plain initial for its kid */
export const initialOf = (name: string): string => (Array.from(name.trim())[0] ?? '?').toUpperCase();

/** the cells my kid can reach this round: cell -> move index */
export function moveTargets(v: BandarView, seat: number): Map<number, number> {
  const out = new Map<number, number>();
  const kid = v.kids[seat];
  if (!kid || kid.cell < 0) return out;
  BANDAR_MOVES.forEach((_, k) => {
    const to = bandarKidStep(v.size, v.trees, kid.cell, k);
    if (to >= 0) out.set(to, k);
  });
  return out;
}

export interface BandarPlan {
  dest: number;
  /** each monkey's cell after the round if the others stay put */
  next: number[];
  /** monkeys my banana would pin */
  pinned: Set<number>;
  caught: boolean;
  mango: boolean;
  /** monkeys whose nearest kid would be me */
  chasers: number;
  /** 2v2: a monkey would land on my partner (they stay put) */
  mateCaught: boolean;
}

/** what a move does if everyone else stays where they stand (the server's steps 1–6 with bandarPreview); mate: my partner's seat in 2v2 */
export function bandarPlan(v: BandarView, seat: number, move: number, banana: boolean, mate = -1): BandarPlan | null {
  const kid = v.kids[seat];
  if (!kid || kid.cell < 0) return null;
  const dest = bandarKidStep(v.size, v.trees, kid.cell, move);
  if (dest < 0) return null;
  const pinned = new Set<number>();
  const monkeys = v.monkeys.map((m, j) => {
    if (!banana || gridKing(v.size, m.cell, kid.cell) > BANDAR_BANANA_RADIUS) return m;
    pinned.add(j);
    return { ...m, pinned: Math.max(m.pinned, BANDAR_BANANA_ROUNDS) };
  });
  const kids = v.kids.map((k, i) => ({ cell: i === seat ? dest : k.cell, mangoes: k.mangoes }));
  const stepped = bandarPreview(v.size, v.trees, monkeys, kids);
  // a kid walking onto a monkey is caught there: that monkey climbs home instead of stepping
  let next = stepped.map((c, j) => (kids.some((k) => k.cell >= 0 && k.cell === v.monkeys[j].cell) ? v.monkeys[j].home : c));
  // monkeys sharing a square squabble: all but the lowest index climb home
  next = next.map((c, j) => (next.findIndex((x) => x === c) < j ? v.monkeys[j].home : c));
  const onMonkey = v.monkeys.some((m) => m.cell === dest);
  const caught = onMonkey || next.includes(dest);
  const others = kids.filter((k, i) => i !== seat && k.cell === dest).length;
  const mango = !caught && others === 0 && v.mangoes.includes(dest);
  const chasers = v.monkeys.filter((m, j) => m.pinned === 0 && !pinned.has(j) && gridKing(v.size, next[j], dest) < gridKing(v.size, m.cell, dest)).length;
  const mc = mate >= 0 ? (v.kids[mate]?.cell ?? -1) : -1;
  const mateCaught = mc >= 0 && (next.includes(mc) || v.monkeys.some((m) => m.cell === mc));
  return { dest, next, pinned, caught, mango, chasers, mateCaught };
}

/** the short line for a planned move */
export function planHint(p: BandarPlan | null): string {
  if (!p) return '';
  if (p.caught) return 'A monkey would catch you there';
  if (p.mateCaught) return 'A monkey would catch your partner';
  if (p.mango) return 'Grab the mango 🥭';
  if (p.chasers > 0) return 'Safe this round, but monkeys come closer';
  return 'Safe if the others stay put';
}

/** the round after which the next monkey joins, or null when no more join */
export function nextMonkeyAfter(v: BandarView): number | null {
  if (v.monkeys.length >= 2 * v.seats.length) return null;
  const r = Math.ceil(v.round / BANDAR_GROW_EVERY) * BANDAR_GROW_EVERY;
  return r < v.rounds ? r : null;
}

export interface BandarLogItem {
  seat: number;
  text: string;
}
export interface BandarLogRound {
  round: number;
  items: BandarLogItem[];
  /** squabbles and a new monkey, no seat */
  notes: string[];
}

/** one reveal in words */
export function logRound(v: BandarView, nameOf: (seat: number) => string): BandarLogRound | null {
  const l = v.last;
  if (!l) return null;
  const items: BandarLogItem[] = [];
  v.seats.forEach((id, s) => {
    if (l.bananas.includes(id)) items.push({ seat: s, text: `${nameOf(s)} threw the banana` });
    if (id in l.caught) items.push({ seat: s, text: l.caught[id] > 0 ? `${nameOf(s)} got caught, lost ${l.caught[id]}` : `${nameOf(s)} got caught` });
    else if (l.picked[id]) items.push({ seat: s, text: `${nameOf(s)} picked a mango` });
  });
  const notes: string[] = [];
  if (l.squabbles > 0) notes.push(l.squabbles === 1 ? 'Two monkeys squabbled' : `Monkeys squabbled ${l.squabbles} times`);
  if (l.newMonkey) notes.push('One more monkey joins');
  if (items.length === 0 && notes.length === 0) notes.push('All safe');
  return { round: l.round, items, notes };
}

/** the last few reveals, newest first (the view carries only the last) */
export function useBandarLog(v: BandarView, nameOf: (seat: number) => string): BandarLogRound[] {
  const [log, setLog] = useState<BandarLogRound[]>(() => {
    const r = logRound(v, nameOf);
    return r ? [r] : [];
  });
  const round = v.last?.round ?? 0;
  useEffect(() => {
    const r = logRound(v, nameOf);
    if (!r) return setLog([]);
    setLog((cur) => (cur[0]?.round === r.round ? [r, ...cur.slice(1)] : [r, ...cur.filter((x) => x.round < r.round)].slice(0, 4)));
  }, [round]);
  return log;
}

/** seconds left in the lock-in, on the server's clock (null while none is open) */
export function useLockLeft(lock: LockStep): number | null {
  const skew = useMemo(() => Date.now() - lock.now, [lock.now]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (lock.endsAt === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [lock.endsAt]);
  if (lock.endsAt === null) return null;
  return Math.max(0, Math.ceil((lock.endsAt - (now - skew)) / 1000));
}

/** where each kid stood before the latest reveal (for the catch and mango pops) */
export function usePrevKids(v: BandarView): number[] {
  const prev = useRef<number[]>(v.kids.map((k) => k.cell));
  const cur = useRef<number[]>(v.kids.map((k) => k.cell));
  const round = v.last?.round ?? 0;
  const seen = useRef(round);
  if (seen.current !== round) {
    seen.current = round;
    prev.current = cur.current;
  }
  cur.current = v.kids.map((k) => k.cell);
  return prev.current;
}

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
