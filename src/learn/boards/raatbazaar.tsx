// Raat Bazaar's sample market: a small one, drawn by the game's own board. Every walk, opening and point follows the server's minute with the game's own functions (raatNextHop, raatPay)
import '../../styles/learn-raatbazaar.css';
import { useContext, useEffect, useLayoutEffect, useMemo, useState, type CSSProperties } from 'react';
import { initialOf, planText, raatPlanOf, raatSeatColors, routeOf } from '../../games/raatbazaar/logic';
import { MarketBoard } from '../../games/raatbazaar/MarketBoard';
import { cx } from '../../lib/cards';
import { contestTeamIndex, contestTeamSums, RAAT_MINUTES, RAAT_RUNNERS, RAAT_SETUP_MINUTES, raatDistances, raatNextHop, raatPay, type RaatBazaarView, type RaatNode, type RaatRunner, type RaatStall } from '../../types';
import { calmMotion } from '../Overlay';
import { Pace } from '../player';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

/** the sample's places: x, y and a stall's number. Y and A are the gates; "7" is on your side, "7a" on Asha's; low and top are crossings without a stall */
const PLACES: [name: string, x: number, y: number, rate?: number][] = [
  ['Y', 0.13, 0.83],
  ['3', 0.21, 0.5, 3],
  ['7', 0.15, 0.16, 7],
  ['6', 0.5, 0.5, 6],
  ['low', 0.5, 0.84],
  ['7a', 0.85, 0.83, 7],
  ['3a', 0.79, 0.5, 3],
  ['top', 0.5, 0.15],
  ['A', 0.87, 0.16],
];
const LANES = lanesOf('0-1 1-2 1-3 1-4 4-5 3-6 6-8 5-6 6-7 2-7');
const NODES: RaatNode[] = PLACES.map(([, x, y]) => ({ x, y }));
const DIST = raatDistances(NODES.length, LANES);
/** gates by seat: with more than two players the crossings are gates too */
const GATES = ['Y', 'A', 'low', 'top'].map(at);

function lanesOf(text: string): [number, number][] {
  return text.split(' ').map((l) => l.split('-').map(Number) as [number, number]);
}
/** a place's number on the map */
function at(name: string): number {
  const i = PLACES.findIndex((p) => p[0] === name);
  if (i < 0) throw new Error(`no place ${name}`);
  return i;
}

export interface RaatScene {
  /** minutes played */
  minute: number;
  stalls: RaatStall[];
  runners: RaatRunner[];
  /** by seat, by runner: the place it is sent to, or null */
  orders: (number | null)[][];
  /** what each seat earned */
  money: number[];
  teams?: boolean;
  /** the minutes before this picture: they play first */
  film?: RaatScene[];
  /** coloured ways with their lanes counted */
  ways?: [seat: number, ...way: string[]][];
  /** my two runners under the market, as in the game; `steer` is the one I send now */
  panel?: boolean;
  steer?: number;
  /** seconds left in this minute, and the Done button */
  secs?: number;
  done?: boolean;
  /** a real market for this many players */
  real?: number;
  /** the case it belongs to: a new case starts with the runners in place */
  key?: string;
}

const stall = (node: number, rate: number, setup = false): RaatStall => ({ node, rate, setup, openedBy: [], minute: null, paid: 0 });

/** a market before its first minute; `setup`: these stalls are ×2 */
export function market(players = 2, setup: string[] = []): RaatScene {
  return {
    minute: 0,
    stalls: PLACES.flatMap(([name, , , rate], i) => (rate ? [stall(i, rate, setup.includes(name))] : [])),
    runners: Array.from({ length: players * RAAT_RUNNERS }, (_, i) => ({ seat: Math.floor(i / RAAT_RUNNERS), k: i % RAAT_RUNNERS, node: GATES[Math.floor(i / RAAT_RUNNERS)], work: 0 })),
    orders: Array.from({ length: players }, () => [null, null]),
    money: Array.from({ length: players }, () => 0),
  };
}

const bare = (s: RaatScene): RaatScene => ({ ...s, film: undefined, ways: undefined, steer: undefined, secs: undefined, done: undefined });

/** the runners stand somewhere else ('' has none there) */
export const stand = (s: RaatScene, places: string[]): RaatScene => ({ ...bare(s), runners: s.runners.flatMap((r, i) => (places[i] ? [{ ...r, node: at(places[i]) }] : [])) });

/** a seat's orders for its two runners: a place, '' none, nothing said: as before */
export const send = (s: RaatScene, seat: number, ...to: (string | undefined)[]): RaatScene => ({
  ...bare(s),
  orders: s.orders.map((o, i) => (i === seat ? o.map((old, k) => (to[k] === undefined ? old : to[k] ? at(to[k]!) : null)) : o)),
});

/** a stall was opened before: by whom and in which minute */
export function opened(s: RaatScene, name: string, minute: number, ...by: number[]): RaatScene {
  const node = at(name);
  const stalls = s.stalls.map((x) => (x.node === node ? { ...x, openedBy: by, minute, paid: Math.floor(raatPay(x.rate, minute, x.setup) / by.length) } : x));
  const paid = stalls.find((x) => x.node === node)!.paid;
  return { ...bare(s), stalls, money: s.money.map((m, seat) => m + (by.includes(seat) ? paid : 0)) };
}

/** one minute, everybody at once, as the server plays it: walk a lane, or work, or open */
function minute(s: RaatScene): RaatScene {
  const t = s.minute + 1;
  const stalls = s.stalls.map((x) => ({ ...x }));
  const openers = new Map<RaatStall, Set<number>>();
  const runners = s.runners.map((r) => {
    const to = s.orders[r.seat][r.k];
    if (to === null) return r;
    if (r.node !== to) return { ...r, node: raatNextHop(DIST, LANES, r.node, to), work: 0 };
    const x = stalls.find((y) => y.node === to && !y.openedBy.length);
    if (!x) return r;
    const work = x.setup ? r.work + 1 : 0;
    if (!x.setup || work >= RAAT_SETUP_MINUTES) openers.set(x, (openers.get(x) ?? new Set()).add(r.seat));
    return { ...r, work };
  });
  const money = [...s.money];
  const team = contestTeamIndex(s.teams, s.money.length);
  for (const [x, seats] of openers) {
    x.openedBy = [...seats].sort((a, b) => a - b);
    // partners together get it once, two teams share it
    const paid = team ? x.openedBy.filter((seat, i) => x.openedBy.findIndex((o) => team[o] === team[seat]) === i) : x.openedBy;
    x.minute = t;
    x.paid = Math.floor(raatPay(x.rate, t, x.setup) / paid.length);
    for (const seat of paid) money[seat] += x.paid;
  }
  // an order to an open stall is gone, and so is the work there
  const shut = new Set(stalls.filter((x) => x.openedBy.length).map((x) => x.node));
  return { ...bare(s), minute: t, stalls, money, runners: runners.map((r) => (shut.has(r.node) ? { ...r, work: 0 } : r)), orders: s.orders.map((o) => o.map((to) => (to !== null && shut.has(to) ? null : to))) };
}

/** this many minutes; more than one play one after the other */
export function pass(s: RaatScene, minutes = 1): RaatScene {
  const film: RaatScene[] = [];
  let now = s;
  for (let i = 0; i < minutes; i++) {
    now = minute(now);
    film.push(now);
  }
  return { ...now, film: film.length > 1 ? film.slice(0, -1) : undefined };
}

/** everyone's points; 2 vs 2: each team's */
export const points = (s: RaatScene): number[] => (s.teams ? contestTeamSums(s.money) : s.money);

/** selectors: a place, one of the runners, a sign's place beside a stall ('<' '>' for two signs, 'a' 'b' 'c' for three, '^' higher up), my runner's line under the market, the clock */
export const place = (name: string): string => `.rb-board > :nth-child(${at(name) + 2}) > :first-child`;
export const runner = (s: RaatScene, seat: number, k: number): string => `.rb-board > :nth-child(${NODES.length + 2 + s.runners.findIndex((r) => r.seat === seat && r.k === k)}) .rb-runner`;
export const sign = (name: string, side = ''): string => `[data-sign="${name}|${side}"]`;
export const chip = (k: number): string => `[data-chip="${k}"]`;
export const chipTap = (k: number): string => `${chip(k)} > i`;
export const CLOCK = '[data-clock]';
export const DONE = '[data-done]';

/** "+119" beside every stall that opened since `from`, flying to who opened it */
export function signs(from: RaatScene, to: RaatScene): LearnPop[] {
  const team = contestTeamIndex(to.teams, to.money.length);
  return to.stalls.flatMap((x, i) => {
    if (!x.openedBy.length || from.stalls[i].openedBy.length) return [];
    const sides = team ? [...new Set(x.openedBy.map((seat) => team[seat]))] : x.openedBy;
    return sides.map((seat, j) => ({ at: sign(PLACES[x.node][0], ['', '<>', 'abc'][sides.length - 1][j] ?? ''), text: `+${x.paid}`, seat }));
  });
}

/** what a stall pays when it opens in this minute */
export const pay = (name: string, inMinute: number, setup = false): number => raatPay(PLACES[at(name)][3]!, inMinute, setup);

const MINUTE_MS = 750;
const still = () => typeof window === 'undefined' || calmMotion();

/** the picture's minutes, one after the other, then the picture itself */
function useFilm(scene: RaatScene): RaatScene {
  const frames = useMemo(() => [...(scene.film ?? []), scene], [scene]);
  const last = frames.length - 1;
  const [n, setN] = useState(() => (still() ? last : 0));
  const pace = useContext(Pace);
  useLayoutEffect(() => setN(still() ? last : 0), [frames, last]);
  useEffect(() => {
    if (n >= last) return;
    const t = window.setTimeout(() => setN(n + 1), MINUTE_MS / pace);
    return () => window.clearTimeout(t);
  }, [n, last, pace]);
  return frames[Math.min(n, last)];
}

const pct = (v: number) => `${v * 100}%`;
const paint = (color: string) => ({ '--pc': color }) as CSSProperties;

/** the minutes: played ones dark, the ones still left gold */
function Clock({ minute: m, secs, done }: { minute: number; secs?: number; done?: boolean }) {
  return (
    <div className="lxrb-clock" data-clock>
      <b>{`Minute ${m}`}</b>
      <span className="lxrb-ticks" aria-hidden>
        {Array.from({ length: RAAT_MINUTES }, (_, i) => (
          <i key={i} className={i < m ? 'lxrb-gone' : undefined} />
        ))}
      </span>
      {secs === undefined ? <b className="lxrb-left">{`${RAAT_MINUTES - m} left`}</b> : <b className="lxrb-secs">{`${secs}s`}</b>}
      {done !== undefined && (
        <b className={cx('lxrb-done', done && 'lxrb-on')} data-done>
          {done ? '✓ Locked' : 'Done'}
        </b>
      )}
    </div>
  );
}

/** my two runners and what the game says about their orders */
function Panel({ s, color }: { s: RaatScene; color: string }) {
  return (
    <div className="lxrb-panel">
      {s.runners.filter((r) => r.seat === 0).map((r) => {
        const to = s.orders[0][r.k];
        const plan = to === null ? 'No order' : planText(raatPlanOf(s as unknown as RaatBazaarView, DIST, r, to), to === r.node);
        return (
          <span key={r.k} className={cx('lxrb-chip', s.steer === r.k && 'lxrb-on')} data-chip={r.k}>
            <i style={paint(color)}>
              Y<sub>{r.k + 1}</sub>
            </i>
            <span>
              {plan.split(' · ').map((line) => (
                <b key={line}>{line}</b>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export function RaatbazaarScenes({ scene }: { scene: RaatScene }) {
  const f = useFilm(scene);
  if (scene.real) return <RealMarket players={scene.real} />;
  const s: RaatScene = { ...scene, minute: f.minute, stalls: f.stalls, runners: f.runners, orders: f.orders, money: f.money };
  const players = s.money.length;
  const colors = raatSeatColors({ seats: NAMES.slice(0, players), teams: s.teams ? [[], []] : null });
  const orders = s.orders[0];
  const routes = s.runners.flatMap((r) => (r.seat === 0 && orders[r.k] !== null ? [{ k: r.k, path: [r.node, ...routeOf(DIST, LANES, r.node, orders[r.k]!)] }] : []));
  const ways = (s.ways ?? []).map(([seat, ...way]) => ({ seat, pts: way.map((n) => NODES[at(n)]) }));
  return (
    <div className={cx('rb-frame lxrb', s.panel && 'lxrb-tall')}>
      <Clock minute={s.minute} secs={s.secs} done={s.done} />
      {s.teams && (
        <div className="lxrb-teams">
          {contestTeamSums(s.money).map((sum, t) => (
            <span key={t} style={paint(colors[t])}>
              <i>{`${NAMES[t]} + ${NAMES[t + 2]}`}</i> <b>{sum}</b>
            </span>
          ))}
        </div>
      )}
      <div className="lxrb-field">
        <svg className="lxrb-ways" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {ways.map((w, i) => (
            <polyline key={i} points={w.pts.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')} style={{ stroke: colors[w.seat] }} />
          ))}
        </svg>
        <MarketBoard key={s.key} nodes={NODES} lanes={LANES} stalls={s.stalls} gates={GATES.slice(0, players)} runners={s.runners} marks={NAMES.map(initialOf)} colors={colors} names={NAMES} me={0} orders={orders} routes={routes} steer={s.steer ?? null} label="Example market" />
        <div className="lxrb-signs" aria-hidden>
          {ways.flatMap((w, n) => w.pts.slice(1).map((p, i) => (
            <b key={`${n}-${i}`} style={{ left: pct((p.x + w.pts[i].x) / 2), top: pct((p.y + w.pts[i].y) / 2), ...paint(colors[w.seat]) }}>
              {i + 1}
            </b>
          )))}
          {PLACES.filter((p) => p[3]).flatMap(([name, x, y]) => ['', '<', '>', 'a', 'b', 'c', '^'].map((side) => <i key={`${name}|${side}`} data-sign={`${name}|${side}`} data-side={(side || 'up') + (y < 0.3 ? ' top' : '')} style={{ left: pct(x), top: pct(y) }} />))}
        </div>
      </div>
      {s.panel && <Panel s={s} color={colors[0]} />}
    </div>
  );
}

/** real markets as the server lays them out (raatMap): places in hundredths, lanes, stalls with their numbers, gates */
const REAL: Record<number, [nodes: string, lanes: string, stalls: string, gates: string]> = {
  2: ['50,95 60,72 83,72 74,56 38,72 24,56 12,56 50,5 40,28 17,28 26,44 62,28 76,44 88,44 50,50 42,59', '3-12 5-10 5-6 12-13 2-3 9-10 1-4 8-11 1-2 8-9 4-5 11-12 1-3 8-10 1-14 8-14 3-14 10-14 0-4 7-11 14-15', '1:5 2:5 3:7 4:6 5:4 8:5 9:5 10:7 11:6 12:4', '0 7'],
  3: ['50,95 55,79 20,72 33,87 61,64 38,71 11,28 22,39 46,13 27,17 33,52 38,29 89,28 73,31 84,65 90,46 56,34 74,50 50,50', '3-5 9-11 15-17 2-5 8-11 14-17 4-17 5-10 11-16 0-1 6-7 12-13 4-18 10-18 16-18 1-4 7-10 13-16 1-5 7-11 13-17 2-3 8-9 14-15 2-10 8-16 4-14', '1:6 2:6 4:7 5:2 7:6 8:6 10:7 11:2 13:6 14:6 16:7 17:2', '0 6 12'],
  4: ['50,95 41,82 58,72 24,81 5,50 18,41 28,58 19,24 50,5 59,18 42,28 76,19 95,50 82,59 72,42 81,76 50,50 45,61 55,39 39,45', '0-1 4-5 8-9 12-13 1-3 5-7 9-11 13-15 1-2 5-6 9-10 13-14 2-15 3-6 7-10 11-14 2-16 6-16 10-16 14-16 16-17 16-18 16-19', '1:3 2:6 3:8 5:3 6:6 7:8 9:3 10:6 11:8 13:3 14:6 15:8 16:4 17:5', '0 4 8 12'],
  5: ['50,95 41,83 60,83 7,64 16,51 22,70 24,14 38,18 23,29 77,14 77,29 61,17 93,64 78,69 85,51 50,50 55,64 54,36 65,50 38,59 37,43 44,36 62,41', '0-2 3-5 6-8 9-11 12-14 1-2 4-5 7-8 10-11 13-14 1-5 4-8 7-11 10-14 2-13 1-15 4-15 7-15 10-15 13-15 15-16 15-17 15-18 15-19 15-20 15-21 15-22', '1:8 2:3 4:8 5:3 7:8 8:3 10:8 11:3 13:8 14:3 16:5 17:4 18:7 20:3', '0 3 6 9 12'],
};
/** how many stalls a real market has with this many players */
export const stallsOf = (players: number): number => REAL[players][2].split(' ').length;

function RealMarket({ players }: { players: number }) {
  const [nodes, lanes, stalls, gates] = REAL[players];
  const homes = gates.split(' ').map(Number);
  return (
    <div className="rb-frame lxrb lxrb-real">
      <Clock minute={0} />
      <div className="lxrb-field">
        <MarketBoard
          nodes={nodes.split(' ').map((n) => ({ x: Number(n.split(',')[0]) / 100, y: Number(n.split(',')[1]) / 100 }))}
          lanes={lanesOf(lanes)}
          stalls={stalls.split(' ').map((x) => stall(Number(x.split(':')[0]), Number(x.split(':')[1])))}
          gates={homes}
          runners={homes.flatMap((node, seat) => [0, 1].map((k) => ({ seat, k, node, work: 0 })))}
          marks={NAMES.map(initialOf)}
          names={NAMES}
          me={0}
          label="Example market"
          small
        />
      </div>
    </div>
  );
}
