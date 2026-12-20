// Raat Bazaar helpers shared by both apps: seat colours, lane counts, routes, what a stall pays on arrival, the log, the lock-in clock
import { useEffect, useMemo, useRef, useState } from 'react';
import { PARTY_COLORS, RAAT_MINUTES, RAAT_SETUP_MINUTES, raatDistances, raatNextHop, raatPay, type LockStep, type RaatBazaarView, type RaatRunner } from '../../types';
import { TEAM_COLORS } from '../mindkit/sides';

/** five seat colours: the party four, then purple */
export const RAAT_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const RAAT_COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const raatColor = (seat: number): string => RAAT_COLORS[Math.max(0, seat) % RAAT_COLORS.length];

/** every seat's colour: 2v2 (v.teams set) its team's, seats 0 & 2 blue and 1 & 3 orange; solo its own */
export const raatSeatColors = (v: Pick<RaatBazaarView, 'seats' | 'teams'>): string[] => v.seats.map((_, s) => (v.teams ? TEAM_COLORS[s % 2] : raatColor(s)));

/** the sides sharing an opening: 2v2 counts teams (partners together keep the whole pay), solo counts seats */
export const raatSides = (v: Pick<RaatBazaarView, 'seats' | 'teams'>, ids: readonly string[]): number => (v.teams ? new Set(ids.map((id) => v.seats.indexOf(id) % 2)).size : ids.length);

/** a seat's plain initial for its runners */
export const initialOf = (name: string): string => (Array.from(name.trim())[0] ?? '?').toUpperCase();

/** lane counts between every two junctions, made once per market */
export function useRaatDist(v: Pick<RaatBazaarView, 'nodes' | 'lanes' | 'market'>): number[][] {
  return useMemo(() => raatDistances(v.nodes.length, v.lanes), [v.market, v.nodes.length, v.lanes.length]);
}

/** the junctions a runner walks through to reach `to` (from excluded), one a minute */
export function routeOf(dist: readonly (readonly number[])[], lanes: readonly (readonly [number, number])[], from: number, to: number): number[] {
  const out: number[] = [];
  let at = from;
  for (let g = 0; g < 40 && at !== to; g++) {
    const next = raatNextHop(dist, lanes, at, to);
    if (next === at) break;
    out.push(next);
    at = next;
  }
  return out;
}

/** the unopened stall on a junction, or -1 */
export const stallAt = (v: Pick<RaatBazaarView, 'stalls'>, node: number): number => v.stalls.findIndex((s) => s.node === node && s.openedBy.length === 0);
/** any stall on a junction (open or not), or -1 */
export const anyStallAt = (v: Pick<RaatBazaarView, 'stalls'>, node: number): number => v.stalls.findIndex((s) => s.node === node);

export interface RaatPlan {
  /** lanes to walk */
  lanes: number;
  /** the minute it would open (null: no stall there) */
  opens: number | null;
  /** what it would pay then if nobody else opens it first (0: too late) */
  pay: number;
  rate: number;
  setup: boolean;
}

/** where a runner's order takes it: lanes to walk, and for a stall the minute it opens and what it pays alone */
export function raatPlanOf(v: RaatBazaarView, dist: readonly (readonly number[])[], r: RaatRunner, node: number): RaatPlan {
  const lanes = Number.isFinite(dist[r.node]?.[node]) ? dist[r.node][node] : 99;
  const si = stallAt(v, node);
  if (si < 0) return { lanes, opens: null, pay: 0, rate: 0, setup: false };
  const s = v.stalls[si];
  const work = s.setup ? RAAT_SETUP_MINUTES - (lanes === 0 ? r.work : 0) : 1;
  const opens = v.minute + lanes + Math.max(1, work);
  return { lanes, opens, pay: opens > RAAT_MINUTES ? 0 : raatPay(s.rate, opens, s.setup), rate: s.rate, setup: s.setup };
}

/** a short line for a planned order */
export function planText(p: RaatPlan, here: boolean): string {
  if (p.opens === null) return here ? 'Waiting here' : `Walking: ${p.lanes} ${p.lanes === 1 ? 'lane' : 'lanes'}`;
  if (p.pay <= 0) return 'Too late: opens after the market closes';
  return `Opens minute ${p.opens} · pays ${p.pay}`;
}

export interface RaatLogItem {
  key: string;
  text: string;
  /** seat colours for the dot(s) */
  seats: number[];
  tone: 'open' | 'split' | 'market' | 'mine';
}

/** the last few openings and new markets, newest first */
export function useRaatLog(v: RaatBazaarView, nameOf: (id: string) => string, keep = 4): RaatLogItem[] {
  const build = (): RaatLogItem[] => {
    const l = v.last;
    if (!l) return [];
    return l.opened.map((o) => {
      const s = v.stalls[o.stall];
      const rate = s?.rate ?? 0;
      const seats = o.seats.map((id) => v.seats.indexOf(id));
      const names = o.seats.map(nameOf);
      const who = names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
      // 2v2: partners opening together keep it all; two teams split it
      const sides = raatSides(v, o.seats);
      const text = sides > 1 ? `${who} split the ${rate} stall: ${o.each} ${v.teams ? 'a team' : 'each'}` : o.seats.length > 1 ? `${who} opened the ${rate} stall together: +${o.each}` : `${who} opened the ${rate} stall: +${o.each}`;
      return { key: `${l.market}-${l.minute}-${o.stall}`, text, seats, tone: sides > 1 ? 'split' : 'open' };
    });
  };
  const [log, setLog] = useState<RaatLogItem[]>(() => build().slice(0, keep));
  const lastKey = v.last ? `${v.last.market}-${v.last.minute}` : '';
  useEffect(() => {
    const items = build();
    if (items.length) setLog((old) => [...items.reverse(), ...old.filter((x) => !items.some((y) => y.key === x.key))].slice(0, keep));
  }, [lastKey]);
  const market = useRef(v.market);
  useEffect(() => {
    if (market.current === v.market) return;
    market.current = v.market;
    setLog((old) => [{ key: `m${v.market}`, text: `Market ${v.market} of ${v.markets} opens`, seats: [], tone: 'market' as const }, ...old].slice(0, keep));
  }, [v.market]);
  return log;
}

/** seconds left in the minute's lock-in on the server's clock, or null when no minute is open */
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

/** my runners (by k) and the runner to steer by default: the first without an order */
export function myRunners(v: RaatBazaarView, seat: number): RaatRunner[] {
  return v.runners.filter((r) => r.seat === seat).sort((a, b) => a.k - b.k);
}
