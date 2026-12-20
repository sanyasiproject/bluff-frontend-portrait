// Hawa Ka Rukh helpers shared by both apps: seat colours, landing ghosts, village previews, the reveal log and the lock-in clock
import { useEffect, useMemo, useRef, useState } from 'react';
import { contestTeamIndex, HAWA_REACH, hawaHolders, hawaStep, PARTY_COLORS, type HawaBalloon, type HawaView, type LockStep } from '../../types';
import { TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';

/** five seat colours: the party four, then purple */
export const HAWA_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const HAWA_COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const hawaColor = (seat: number): string => HAWA_COLORS[Math.max(0, seat) % HAWA_COLORS.length];

/** 2v2 (v.teams): each seat index's team, the hawaHolders team argument the server uses; null solo */
export const hawaTeam = (v: HawaView): number[] | null => contestTeamIndex(!!v.teams, v.seats.length);
/** 2v2: a seat's team (0: seats 0 & 2), else null */
export const hawaTeamOf = (v: HawaView, seat: number): 0 | 1 | null => (v.teams && seat >= 0 ? (seat % 2 === 0 ? 0 : 1) : null);
/** a seat's colour on the strip: its team's in 2v2, else its own */
export function hawaSeatColor(v: HawaView, seat: number): string {
  const t = hawaTeamOf(v, seat);
  return t === null ? hawaColor(seat) : TEAM_COLORS[t];
}
/** 2v2 once over: "🔵 Team blue wins" or "🤝 Tie" (both teams among the winners); null solo or with no winner */
export function hawaTeamResult(v: HawaView): string | null {
  if (!v.teams || v.winnerIds.length === 0) return null;
  const won = [0, 1].filter((t) => v.teams![t].some((id) => v.winnerIds.includes(id)));
  return won.length > 1 ? '🤝 Tie' : `${TEAM_MARKS[won[0]]} ${TEAM_NAMES[won[0]]} wins`;
}

/** the three choices, top to bottom as the buttons show them */
export const HAWA_CHOICES = [1, 0, -1] as const;
export const CHOICE_NAME: Record<number, string> = { 1: 'Up', 0: 'Hold', [-1]: 'Down' };
export const CHOICE_ARROW: Record<number, string> = { 1: '↑', 0: '=', [-1]: '↓' };
export const LAYER_NAME = ['Low', 'Mid', 'High'];
export const LAYER_LETTER = ['L', 'M', 'H'];

/** where one choice lands a balloon: an out balloon relaunches at home on the middle layer whatever it picks */
export interface HawaGhost {
  k: number;
  d: number;
  row: number;
  col: number;
  layer: number;
  lost: boolean;
  relaunch: boolean;
}

export function ghostOf(v: HawaView, b: HawaBalloon, d: number): HawaGhost {
  if (b.out) return { k: b.k, d, row: b.homeRow, col: b.homeCol, layer: 1, lost: false, relaunch: true };
  const s = hawaStep(b, d, v.wind, v.round, v.cols);
  return { k: b.k, d, row: s.row, col: s.col, layer: s.layer, lost: s.lost, relaunch: false };
}

/** every balloon after a reveal where my seat flies `mine` and every rival holds (their out balloons relaunch) */
export function movedBalloons(v: HawaView, seat: number, mine: readonly number[]): HawaBalloon[] {
  return v.balloons.map((b) => {
    if (b.out) return { ...b, row: b.homeRow, col: b.homeCol, layer: 1, out: false };
    const d = b.seat === seat ? (mine[b.k] ?? 0) : 0;
    const s = hawaStep(b, d, v.wind, v.round, v.cols);
    return { ...b, row: Math.max(0, Math.min(v.rows - 1, s.row)), col: s.col, layer: s.layer, out: s.lost };
  });
}

/** what my seat would score next reveal with these choices if every rival held (hawaHolders on the moved balloons); 2v2: what my team would, partners never jamming */
export function previewGain(v: HawaView, seat: number, mine: readonly number[]): number {
  const team = hawaTeam(v);
  const held = hawaHolders(v.villages, movedBalloons(v, seat, mine), v.cols, team);
  const ours = (h: number) => (team ? h >= 0 && team[h] === team[seat] : h === seat);
  return held.reduce((sum, h, i) => sum + (ours(h) ? v.villages[i].value : 0), 0);
}

/** village points within reach of a cell (king distance, wrapping east-west) */
export function reachValue(v: HawaView, row: number, col: number): number {
  let sum = 0;
  for (const x of v.villages) {
    const vr = Math.floor(x.cell / v.cols);
    const vc = x.cell % v.cols;
    const dx = Math.min(Math.abs(vc - col), v.cols - Math.abs(vc - col));
    if (dx <= HAWA_REACH && Math.abs(vr - row) <= HAWA_REACH) sum += x.value;
  }
  return sum;
}

/** my balloons in k order */
export const myBalloons = (v: HawaView, seat: number): HawaBalloon[] => v.balloons.filter((b) => b.seat === seat).sort((a, b) => a.k - b.k);

/** balloons each seat flies (3 in a duel, else 2) */
export const perSeat = (v: HawaView): number => Math.max(1, ...v.balloons.map((b) => b.k + 1));

export interface HawaLogRound {
  round: number;
  /** "Round 3: You +4 · Asha +2" */
  head: string;
  /** jams and balloons blown off, one line each */
  lines: { text: string; seat: number }[];
}

/** the last few reveals, newest first */
export function useHawaLog(v: HawaView, nameOf: (seat: number) => string, keep = 3): HawaLogRound[] {
  const build = (): HawaLogRound | null => {
    const l = v.last;
    if (!l) return null;
    const parts = v.seats.filter((id) => l.gained[id] !== undefined).map((id) => `${nameOf(v.seats.indexOf(id))} +${l.gained[id]}`);
    const lines: HawaLogRound['lines'] = [];
    const jams = v.holders.filter((h) => h === -2).length;
    if (jams > 0) lines.push({ text: `${jams} ${jams === 1 ? 'village' : 'villages'} jammed`, seat: -1 });
    for (const x of l.lost) {
      const who = nameOf(x.seat);
      lines.push({ text: `${who === 'You' ? 'Your' : `${who}'s`} balloon ${x.k + 1} blew off the edge`, seat: x.seat });
    }
    return { round: l.round, head: `Round ${l.round}: ${parts.join(' · ')}`, lines };
  };
  const [log, setLog] = useState<HawaLogRound[]>(() => {
    const first = build();
    return first ? [first] : [];
  });
  const round = v.last?.round ?? 0;
  const seen = useRef(round);
  useEffect(() => {
    if (round === seen.current) return;
    seen.current = round;
    const r = build();
    if (r) setLog((old) => [r, ...old.filter((x) => x.round !== r.round)].slice(0, keep));
  }, [round]);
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

/** my choices: what I just tapped until the server echoes it, else the seat's draft (a partner's sets show too) */
export function useHawaDraft(v: HawaView, per: number): [number[], (k: number, d: number) => void] {
  const server = v.myLock ?? v.myDraft ?? new Array<number>(per).fill(0);
  const key = server.join(',');
  const [local, setLocal] = useState<number[] | null>(null);
  useEffect(() => setLocal(null), [key, v.round]);
  const draft = local ?? server;
  const set = (k: number, d: number) => {
    const next = [...draft];
    next[k] = d;
    setLocal(next);
  };
  return [draft, set];
}

/** a seat's plain initial for its balloon */
export const initialOf = (name: string): string => (Array.from(name.trim())[0] ?? '?').toUpperCase();
