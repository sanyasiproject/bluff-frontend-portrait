// Hadd helpers shared by both apps: seat colours, the pick preview, the log lines and the lock-in clock
import { useEffect, useMemo, useRef, useState } from 'react';
import { contestTeamIndex, contestTeamSums, haddResolve, haddScores, PARTY_COLORS, type HaddResult, type HaddView, type LockStep } from '../../types';
import { TEAM_COLORS } from '../mindkit/sides';

/** five seat colours: the party four, then purple */
export const HADD_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const HADD_COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const haddColor = (seat: number): string => HADD_COLORS[Math.max(0, seat) % HADD_COLORS.length];
/** a seat's colour on this table: 2v2 paints both partners in their team's colour */
export const haddPaint = (v: Pick<HaddView, 'teams'>, seat: number): string => (v.teams ? TEAM_COLORS[Math.max(0, seat) % 2] : haddColor(seat));
/** 2v2: each seat index's team (the server's team argument); null solo */
export const haddTeam = (v: Pick<HaddView, 'teams' | 'seats'>): number[] | null => (v.teams ? contestTeamIndex(true, v.seats.length) : null);

/** what my pick does if nobody else picks the same cell (haddResolve with only my pick), and my score change (2v2: my team's) */
export function haddPreview(v: HaddView, seat: number, cell: number): { result: HaddResult; gain: number } {
  const picks = v.seats.map((_, s) => (s === seat ? cell : -1));
  const team = haddTeam(v);
  const r = haddResolve(v.owner, v.level, v.pos, picks, team);
  const n = v.seats.length;
  const mine = (score: number[]) => (team ? contestTeamSums(score)[team[seat]] : (score[seat] ?? 0));
  const before = mine(haddScores(v.owner, v.level, v.value, n).score);
  const after = mine(haddScores(r.owner, r.level, v.value, n).score);
  return { result: r.results[seat] ?? 'none', gain: after - before };
}

/** the short hint for a picked cell; nameOf gives a seat's plain name */
export function haddHint(v: HaddView, seat: number, cell: number, nameOf: (seat: number) => string): string {
  const { result } = haddPreview(v, seat, cell);
  const val = v.value[cell];
  const lv = v.level[cell];
  const o = v.owner[cell];
  if (result === 'claim') return `Claim this ${val} at level 1`;
  if (result === 'fortify') return `Fortify to level ${lv + 1}`;
  if (result === 'move') return 'Level 3 already: just move here';
  if (result === 'capture') return `Capture ${nameOf(o)}'s ${val}`;
  if (result === 'chip') return `Chip ${nameOf(o)}'s cell to level ${lv - 1}`;
  if (result === 'blocked') return `Blocked: ${nameOf(v.pos.indexOf(cell) >= 0 ? v.pos.indexOf(cell) : o)}'s piece stands there`;
  return 'Pick a glowing cell';
}

/** one player's line of a reveal: who did what to which cell ("Asha took your 4") */
export function haddLine(result: HaddResult, who: string, victim: string | null, val: number): string {
  const of = victim === null ? "a rival's" : victim === 'You' ? 'your' : `${victim}'s`;
  if (result === 'claim') return `${who} claimed a ${val}`;
  if (result === 'fortify') return `${who} fortified a ${val}`;
  if (result === 'move') return `${who} moved`;
  if (result === 'chip') return `${who} chipped ${of} ${val}`;
  if (result === 'capture') return `${who} took ${of} ${val}`;
  if (result === 'bounce') return `${who} bounced`;
  if (result === 'blocked') return `${who} was blocked`;
  return '';
}

export interface HaddLogItem {
  seat: number;
  text: string;
  result: HaddResult;
}
export interface HaddLogTurn {
  turn: number;
  items: HaddLogItem[];
}

/** the last few reveals, newest first; victims come from the board before the reveal */
export function useHaddLog(v: HaddView, nameOf: (seat: number) => string, keep = 3): HaddLogTurn[] {
  const prev = useRef<number[]>(v.owner);
  const build = (owners: number[]): HaddLogTurn | null => {
    const l = v.last;
    if (!l) return null;
    const items: HaddLogItem[] = [];
    v.seats.forEach((id, s) => {
      const r = l.results[id];
      const cell = l.picks[id];
      if (!r || r === 'none' || cell === undefined || cell < 0) return;
      const was = owners[cell];
      const victim = (r === 'chip' || r === 'capture') && was >= 0 && was !== s ? nameOf(was) : null;
      items.push({ seat: s, result: r, text: haddLine(r, nameOf(s), victim, v.value[cell]) });
    });
    return { turn: l.turn, items };
  };
  const [log, setLog] = useState<HaddLogTurn[]>(() => {
    const first = build(v.owner);
    return first ? [first] : [];
  });
  const turn = v.last?.turn ?? 0;
  useEffect(() => {
    const t = build(prev.current);
    if (t) setLog((old) => [t, ...old.filter((x) => x.turn !== t.turn)].slice(0, keep));
  }, [turn]);
  useEffect(() => {
    prev.current = v.owner;
  });
  return log;
}

/** seconds left in the lock-in step on the server's clock, or null when no step is open */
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

/** a seat's plain initial for its piece */
export const initialOf = (name: string): string => (Array.from(name.trim())[0] ?? '?').toUpperCase();
