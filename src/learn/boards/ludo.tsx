// Ludo's sample board: the real board's squares (types.ts), turned as in the game so your red corner is at the bottom left. Your side of it with the dice, or all of it
import '../../styles/learn-ludo.css';
import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../lib/cards';
import {
  LUDO_BASE,
  LUDO_BASE_CELLS,
  LUDO_COLORS,
  LUDO_HOME,
  LUDO_LANE_CELLS,
  LUDO_LAST_RING,
  LUDO_POINTS,
  LUDO_RING,
  LUDO_RING_CELLS,
  LUDO_SAFE_RING,
  ludoCellOf,
  ludoIsSafe,
  ludoJodaAt,
  ludoPath,
  ludoRingOf,
  ludoStartOf,
  type LudoColor,
} from '../../types';
import { calmMotion } from '../Overlay';
import type { LearnPop } from '../types';

/** "red-0": your first goti */
export type Goti = `${LudoColor}-${number}`;
/** where a player's four gotis are, as the game counts: -1 in the base, 0 the start square, 50 the last shared one, 51 to 55 the lane, 56 home */
type Gotis = Partial<Record<LudoColor, number[]>>;

export interface LudoScene {
  gotis: Gotis;
  /** whose dice it is; its numbers (null: not rolled), which are used up, and the rolls before it in this turn */
  turn?: LudoColor;
  /** 2 vs 2: partners are never cut; `plays`: the player on turn moves their partner's gotis */
  teams?: boolean;
  plays?: LudoColor;
  dice?: (number | null)[];
  used?: number[];
  before?: number[][];
  rolls?: number;
  /** the gotis that may move glow; two dice: by the die in hand, if one is picked */
  choose?: boolean;
  hold?: number;
  /** 1, 2, 3 … on the squares ahead of this goti, by a die */
  way?: [goti: Goti, squares: number];
  /** 1, 2, 3 … stay on the squares the last goti passed */
  trail?: boolean;
  /** the move just made */
  moved?: { goti: Goti; from: number; to: number; roll: number; cut: { goti: Goti; from: number }[] };
  /** the whole board, without the dice */
  full?: boolean;
  /** played by the computer */
  bots?: LudoColor[];
  /** Master: lanes still closed */
  shut?: LudoColor[];
  joda?: boolean;
  /** Timed: points by seat, and the clock */
  points?: number[];
  clock?: string;
}

const N = 15;
export const NAME: Record<LudoColor, string> = { red: 'You', green: 'Asha', yellow: 'Ravi', blue: 'Meera' };
type Pt = [x: number, y: number];

/** a square's middle on the turned board, from its place on the game's board */
const middle = ([x, y]: readonly [number, number]): Pt => [y + 0.5, N - x - 0.5];
const key = ([x, y]: Pt) => `${Math.floor(x)}.${Math.floor(y)}`;
const split = (g: Goti): [LudoColor, number] => {
  const [c, i] = g.split('-');
  return [c as LudoColor, Number(i)];
};
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** selectors: the square a colour is on after so many squares (56: its home), a goti's place in the base, a base, a die, a sign beside a square */
export const sq = (c: LudoColor, progress: number): string => (progress >= LUDO_HOME ? `[data-home="${c}"]` : `[data-sq="${key(middle(ludoCellOf(c, progress)))}"]`);
export const spot = (g: Goti): string => `[data-spot="${g}"]`;
export const base = (c: LudoColor): string => `[data-base="${c}"]`;
export const die = (i = 0): string => `[data-die="${i}"]`;
/** where the finger taps a die: its corner, so the number stays in sight */
export const press = (i = 0): string => `[data-press="${i}"]`;
/** beside a goti in its base */
export const bySpot = (g: Goti): string => `[data-by="${g}"]`;
export const by = (c: LudoColor, progress: number): string => (progress >= LUDO_HOME ? `[data-by="home-${c}"]` : `[data-by="${key(middle(ludoCellOf(c, progress)))}"]`);
/** the squares a colour walks, from one to another */
export const walk = (c: LudoColor, from: number, to: number): string[] => range(from, to).map((p) => sq(c, p));
/** a colour's count for the square another colour has after so many squares */
export const same = (c: LudoColor, other: LudoColor, progress: number): number => (ludoRingOf(other, progress)! - ludoStartOf(c) + LUDO_RING) % LUDO_RING;

const mover = (s: LudoScene) => s.plays ?? s.turn;
const mates = (s: LudoScene, a: LudoColor, b: LudoColor) => s.teams === true && LUDO_COLORS.indexOf(a) % 2 === LUDO_COLORS.indexOf(b) % 2;

/** the gotis of the player on turn that a number can move (the server's rule) */
function movable(s: LudoScene, n: number | null | undefined): number[] {
  const c = mover(s);
  if (!c || !n) return [];
  const last = s.shut?.includes(c) ? LUDO_LAST_RING : LUDO_HOME;
  return (s.gotis[c] ?? []).flatMap((p, i) => (p >= LUDO_HOME ? [] : p <= LUDO_BASE ? (n === 6 ? [i] : []) : p + n > last ? [] : [i]));
}

/** the dice are thrown */
export const roll = (s: LudoScene, ...dice: number[]): LudoScene => ({ ...s, dice, used: [], rolls: (s.rolls ?? 0) + 1, moved: undefined, trail: undefined, way: undefined, choose: undefined });
/** the dice wait for a player; `more`: the same player again, the last throw stays in sight */
export const wait = (s: LudoScene, turn: LudoColor, more?: 'more'): LudoScene => ({
  ...s,
  turn,
  before: more ? [...(s.before ?? []), s.dice as number[]] : undefined,
  dice: (s.dice ?? [null]).map(() => null),
  used: [],
  moved: undefined,
  trail: undefined,
  way: undefined,
  choose: undefined,
});

/** one goti moves by a die: cuts and points as on the server; a move the game refuses throws */
export function play(s: LudoScene, g: Goti, d = 0): LudoScene {
  const [c, i] = split(g);
  const n = s.dice?.[d];
  if (c !== mover(s) || !n || !movable(s, n).includes(i)) throw new Error(`${g} cannot move ${n}`);
  const from = s.gotis[c]![i];
  const to = from <= LUDO_BASE ? 0 : from + n;
  const gotis: Gotis = { ...s.gotis, [c]: s.gotis[c]!.map((p, k) => (k === i ? to : p)) };
  const points = s.points && [...s.points];
  const add = (who: LudoColor, by: number) => {
    if (points) points[LUDO_COLORS.indexOf(who)] = Math.max(0, points[LUDO_COLORS.indexOf(who)] + by);
  };
  add(c, LUDO_POINTS.step * (to - Math.max(0, from)));
  const ring = ludoRingOf(c, to);
  const cut: { goti: Goti; from: number }[] = [];
  if (ring !== null && !ludoIsSafe(ring)) {
    for (const o of LUDO_COLORS) {
      const theirs = gotis[o];
      if (o === c || !theirs || mates(s, o, c) || (s.joda && ludoJodaAt({ color: o, tokens: theirs }, ring))) continue;
      theirs.forEach((p, k) => {
        if (ludoRingOf(o, p) !== ring) return;
        cut.push({ goti: `${o}-${k}`, from: p });
        add(o, -LUDO_POINTS.step * p);
      });
      gotis[o] = theirs.map((p) => (ludoRingOf(o, p) === ring ? LUDO_BASE : p));
    }
  }
  add(c, LUDO_POINTS.kill * cut.length + (to === LUDO_HOME ? LUDO_POINTS.home : 0));
  // Master: the first cut opens the lane
  const shut = cut.length > 0 ? s.shut?.filter((x) => x !== c) : s.shut;
  return { ...s, gotis, points, shut, used: [...(s.used ?? []), d], hold: undefined, choose: undefined, way: undefined, moved: { goti: g, from, to, roll: n, cut } };
}

/** gotis home, by seat */
export const homes = (s: LudoScene): number[] => LUDO_COLORS.filter((c) => s.gotis[c]?.length).map((c) => s.gotis[c]!.filter((p) => p >= LUDO_HOME).length);
/** a player's points change, flying to their name from beside a square */
export const flies = (from: LudoScene, to: LudoScene, c: LudoColor, at: string): LearnPop => {
  const seat = LUDO_COLORS.indexOf(c);
  const d = to.points![seat] - from.points![seat];
  return { at, seat, text: d < 0 ? `−${-d}` : `+${d}` };
};

// ---------- drawing ----------

interface Place {
  goti: Goti;
  color: LudoColor;
  x: number;
  y: number;
  k: number;
  joda: boolean;
}

/** gotis on one square stand side by side, smaller */
const SHARE: Record<number, Pt[]> = {
  1: [[0, 0]],
  2: [[-0.25, 0], [0.25, 0]],
  3: [[-0.24, -0.14], [0.24, -0.14], [0, 0.2]],
  4: [[-0.24, -0.16], [0.24, -0.16], [-0.24, 0.2], [0.24, 0.2]],
};
const SHARE_K = [1, 1, 0.8, 0.66, 0.6];
/** home gotis in their triangle: along its edge, and in from it */
const HOME: Record<number, Pt[]> = {
  1: [[0, 0.5]],
  2: [[-0.42, 0.42], [0.42, 0.42]],
  3: [[-0.5, 0.28], [0.5, 0.28], [0, 0.82]],
  4: [[-0.78, 0.2], [-0.27, 0.36], [0.27, 0.36], [0.78, 0.2]],
};
const HOME_K = [1, 0.9, 0.72, 0.6, 0.56];

function placesOf(s: LudoScene): Place[] {
  const all = LUDO_COLORS.flatMap((color) =>
    (s.gotis[color] ?? []).map((p, i) => {
      const [x, y] = p <= LUDO_BASE ? baseSpot(color, i) : p >= LUDO_HOME ? ([7.5, 7.5] as Pt) : middle(ludoCellOf(color, p));
      const ring = ludoRingOf(color, p);
      return { goti: `${color}-${i}` as Goti, color, x, y, k: 1, joda: s.joda === true && ring !== null && ludoJodaAt({ color, tokens: s.gotis[color]! }, ring), id: p >= LUDO_HOME ? color : p <= LUDO_BASE ? `${color}${i}` : key([x, y]) };
    }),
  );
  return all
    .map(({ id, ...g }) => {
      const here = all.filter((o) => o.id === id);
      const n = Math.min(4, here.length);
      const i = here.findIndex((o) => o.goti === g.goti) % 4;
      if (id === g.color) {
        const [u, v] = HOME[n][i];
        const [dx, dy] = { red: [u, 1.5 - v], green: [v - 1.5, u], yellow: [u, v - 1.5], blue: [1.5 - v, u] }[g.color];
        return { ...g, x: 7.5 + dx, y: 7.5 + dy, k: HOME_K[n] };
      }
      const [dx, dy] = SHARE[n][i];
      return { ...g, x: g.x + dx, y: g.y + dy, k: SHARE_K[n] };
    })
    .sort((a, b) => a.y - b.y);
}

/** the middle of the square after so many squares; home: its triangle */
const stand = (c: LudoColor, p: number): Pt => (p >= LUDO_HOME ? HOME_AT[c] : middle(ludoCellOf(c, p)));
const HOME_AT: Record<LudoColor, Pt> = { red: [7.5, 8.35], green: [6.65, 7.5], yellow: [7.5, 6.65], blue: [8.35, 7.5] };
const baseSpot = (c: LudoColor, i: number): Pt => {
  const [x, y] = LUDO_BASE_CELLS[c][i];
  return [y + 0.5, N - x - 0.5];
};
/** a base's top left corner */
const baseAt = (c: LudoColor): Pt => {
  const spots = range(0, 3).map((i) => baseSpot(c, i));
  return [Math.min(...spots.map((p) => p[0])) - 2, Math.min(...spots.map((p) => p[1])) - 2];
};

function star([x, y]: Pt): string {
  return range(0, 9)
    .map((i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.16 : 0.36;
      return `${(x + r * Math.cos(a)).toFixed(3)},${(y + r * Math.sin(a)).toFixed(3)}`;
    })
    .join(' ');
}

const RING = LUDO_RING_CELLS.map(middle);
const START = new Map(LUDO_COLORS.map((c) => [ludoStartOf(c), c]));
/** each home triangle's outer edge */
const EDGE: Record<LudoColor, string> = { red: '6,9 9,9', green: '6,6 6,9', yellow: '6,6 9,6', blue: '9,6 9,9' };
const Cell = ({ at, className }: { at: Pt; className: string }) => <rect data-sq={key(at)} className={className} x={at[0] - 0.46} y={at[1] - 0.46} width="0.92" height="0.92" rx="0.12" />;
/** a point beside a square, for signs */
const Beside = ({ id, at }: { id: string; at: Pt }) => <rect data-by={id} x={at[0] + 0.72} y={at[1] - 0.86} width="0.04" height="0.04" fill="none" />;

/** the squares, bases and home, like the real board */
function Field({ s }: { s: LudoScene }) {
  return (
    <>
      <rect className="lxld-bg" width={N} height={N} rx="0.35" />
      {LUDO_COLORS.map((c) => {
        const [x, y] = baseAt(c);
        return (
          <g key={c} className={cx(`lxld-${c}`, !s.gotis[c] && 'off')}>
            <rect data-base={c} className="lxld-base" x={x + 0.08} y={y + 0.08} width="5.84" height="5.84" rx="0.45" />
            <rect className="lxld-in" x={x + 0.9} y={y + 0.9} width="4.2" height="4.2" rx="0.5" />
            {range(0, 3).map((i) => {
              const [cxAt, cyAt] = baseSpot(c, i);
              return <circle key={i} data-spot={`${c}-${i}`} className="lxld-spot" cx={cxAt} cy={cyAt} r="0.62" />;
            })}
            <polygon data-home={c} className="lxld-tri" points={`${EDGE[c]} 7.5,7.5`} />
            {s.gotis[c] && (
              <text className="lxld-name" x={x + 3} y={y < 6 ? y + 5.55 : y + 0.5}>
                {s.bots?.includes(c) && '🤖 '}
                {NAME[c]}
              </text>
            )}
          </g>
        );
      })}
      <circle cx="7.5" cy="7.5" r="0.3" fill="#fff" opacity="0.9" />
      {RING.map((at, i) => (
        <Cell key={i} at={at} className={cx('lxld-sq', START.has(i) && `lxld-${START.get(i)}`)} />
      ))}
      {LUDO_COLORS.map((c) => LUDO_LANE_CELLS[c].map((xy) => <Cell key={c + xy} at={middle(xy)} className={cx('lxld-sq lane', `lxld-${c}`)} />))}
      {LUDO_SAFE_RING.map((r) => (
        <polygon key={r} className={cx('lxld-star', START.has(r) && 'on')} points={star(RING[r])} />
      ))}
    </>
  );
}

/** a goti: the real one's shape and colours, its foot in the middle of the square */
export function Pawn() {
  return (
    <g transform="translate(-0.46 -0.9) scale(0.023)">
      <ellipse cx="20" cy="46" rx="15" ry="5" fill="#000" opacity="0.3" />
      <path className="lxld-edge" d="M6 43 C 6 40, 11 33, 14.5 22 A 9 9 0 1 1 25.5 22 C 29 33, 34 40, 34 43 A 14 5.2 0 0 1 6 43 Z" />
      <ellipse className="lxld-dark" cx="20" cy="43" rx="14" ry="5.2" />
      <ellipse className="lxld-mid" cx="20" cy="41.2" rx="13" ry="4.2" />
      <path className="lxld-body" d="M9 41 C 11 31, 15 26, 15.5 21 L 24.5 21 C 25 26, 29 31, 31 41 Z" />
      <ellipse className="lxld-light" cx="20" cy="21.5" rx="7.2" ry="2.4" />
      <circle className="lxld-body" cx="20" cy="12" r="9" />
      <ellipse cx="16.6" cy="8.6" rx="3.2" ry="2.2" fill="#fff" opacity="0.8" transform="rotate(-25 16.6 8.6)" />
      <path d="M14 38 C 14.5 32, 16.5 28, 17.5 24" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** spots on a 3 by 3 grid */
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export function Die({ n, x, y, size, name, className }: { n: number | null; x: number; y: number; size: number; name?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} data-die={name}>
      {name !== undefined && <rect data-press={name} x="0.36" y="0.42" width="0.12" height="0.12" fill="none" />}
      <g className={cx('lxld-die', className)}>
        <rect className="lxld-die-face" x="-0.5" y="-0.5" width="1" height="1" rx="0.2" />
        {n === null ? (
          <text className="lxld-ask" y="0.03">
            ?
          </text>
        ) : (
          PIPS[n].map((p) => <circle key={p} className={n === 1 ? 'one' : undefined} cx={((p % 3) - 1) * 0.27} cy={(Math.floor(p / 3) - 1) * 0.27} r={n === 1 ? 0.15 : 0.1} />)
        )}
      </g>
    </g>
  );
}

/** beside the board: whose turn it is, the dice, and the rolls before */
function Dock({ s }: { s: LudoScene }) {
  const dice = s.dice ?? [];
  if (dice.length === 0) {
    return (
      <text className="lxld-clock big" x="10.75" y="8.2">
        {s.clock}
      </text>
    );
  }
  const two = dice.length === 2;
  const c = s.turn ?? 'red';
  const stuck = (d: number) => dice[d] !== null && !s.used?.includes(d) && s.choose === true && movable(s, dice[d]).length === 0;
  return (
    <g className={`lxld-${c}`}>
      <rect className="lxld-dock" x="9.5" y="5.7" width="2.5" height={two ? 6.5 : 5} rx="0.5" />
      <text className="lxld-who" x="10.75" y="6.4">
        {NAME[c]}
      </text>
      {dice.map((n, d) => {
        const used = s.used?.includes(d) === true && two;
        const y = two ? 8.15 + d * 2.45 : 8.6;
        return (
          <g key={`${s.rolls ?? 0}-${d}`}>
            <Die n={n} x={10.75} y={y} size={two ? 1.75 : 1.9} name={d} className={cx(n !== null && 'thrown', (used || stuck(d)) && 'used', s.hold === d && 'hold')} />
            {(used || stuck(d)) && (
              <text className="lxld-mark" x="11.65" y={y + 0.8}>
                {used ? '✓' : '✕'}
              </text>
            )}
          </g>
        );
      })}
      {s.before?.map((dice, i) => dice.map((n, d) => <Die key={`${i}-${d}`} n={n} x={10.75 + (two ? (d - 0.5) * 0.95 : 0) + (two ? 0 : (i - (s.before!.length - 1) / 2) * 1.05)} y={two ? 4.9 - (s.before!.length - 1 - i) * 1 : 10.15} size={0.8} />))}
      {s.clock && (
        <text className="lxld-clock" x="10.75" y="4.9">
          {s.clock}
        </text>
      )}
    </g>
  );
}

/** ms for one square */
const HOP = 180;

export function LudoScenes({ scene: s }: { scene: LudoScene }) {
  const root = useRef<SVGSVGElement>(null);
  const places = placesOf(s);
  const c = mover(s);
  const can = new Set(s.choose && c ? (s.dice ?? []).flatMap((n, d) => (s.used?.includes(d) || (s.hold !== undefined && s.hold !== d) ? [] : movable(s, n).map((i) => `${c}-${i}`))) : []);

  // the goti hops square by square, then whoever it cut flies back to the base
  useLayoutEffect(() => {
    const m = s.moved;
    if (!m || calmMotion()) return;
    const runs: Animation[] = [];
    const run = (g: Goti, pts: Pt[], ms: number, up: number, delay: number) => {
      const el = root.current?.querySelector(`[data-goti="${g}"]`);
      const end = places.find((p) => p.goti === g);
      if (!el || !end || typeof el.animate !== 'function') return;
      const at = (x: number, y: number) => `translate(${x}px, ${y}px) scale(${end.k})`;
      const all: Pt[] = [...pts.slice(0, -1), [end.x, end.y]];
      const frames = all.flatMap(([x, y], i) => (i === 0 ? [{ transform: at(x, y) }] : [{ transform: at((x + all[i - 1][0]) / 2, (y + all[i - 1][1]) / 2 - up) }, { transform: at(x, y) }]));
      runs.push(el.animate(frames, { duration: ms * (all.length - 1), delay, fill: 'backwards' }));
    };
    const [color, i] = split(m.goti);
    const from = m.from <= LUDO_BASE ? baseSpot(color, i) : middle(ludoCellOf(color, m.from));
    const path = m.from <= LUDO_BASE ? [from, middle(ludoCellOf(color, 0))] : [from, ...ludoPath(color, m.from, m.to).map(middle)];
    run(m.goti, path, m.from <= LUDO_BASE ? 420 : HOP, m.from <= LUDO_BASE ? 0.9 : 0.4, 0);
    m.cut.forEach(({ goti, from: p }, n) => {
      const [o, k] = split(goti);
      run(goti, [middle(ludoCellOf(o, p)), baseSpot(o, k)], 620, 1.6, HOP * (path.length - 1) + 80 + n * 90);
    });
    return () => runs.forEach((a) => a.cancel());
  }, [s]);

  const [wayOf, wayGoti] = split(s.way?.[0] ?? s.moved?.goti ?? 'red-0');
  const wayFrom = s.way ? s.gotis[wayOf]![wayGoti] : (s.moved?.from ?? 0);
  const way = range(1, s.way ? s.way[1] : s.trail && s.moved ? s.moved.roll - 1 : 0);
  return (
    <svg ref={root} className="lxld" viewBox={s.full ? '-0.35 -0.35 15.7 15.7' : '-0.25 2.85 12.4 12.4'} role="img" aria-label="Ludo board">
      <defs>
        {LUDO_COLORS.map((x) => (
          <radialGradient key={x} id={`lxld-g-${x}`} className={`lxld-${x}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="var(--l)" />
            <stop offset="0.55" stopColor="var(--c)" />
            <stop offset="1" stopColor="var(--d)" />
          </radialGradient>
        ))}
        <linearGradient id="lxld-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.03" stopColor="#fff" />
        </linearGradient>
        <mask id="lxld-part">
          <rect x="-0.25" y="2.85" width="9.28" height="12.4" fill="url(#lxld-fade)" />
        </mask>
      </defs>
      <g mask={s.full ? undefined : 'url(#lxld-part)'}>
        <rect className="lxld-frame" x="-0.3" y="-0.3" width="15.6" height="15.6" rx="0.6" />
        <Field s={s} />
        {s.shut?.map((x) => (
          <g key={x}>
            {LUDO_LANE_CELLS[x].map((xy) => {
              const [a, b] = middle(xy);
              return <rect key={String(xy)} className="lxld-shut" x={a - 0.46} y={b - 0.46} width="0.92" height="0.92" rx="0.12" />;
            })}
            <text data-lock={x} className="lxld-lock" x={middle(LUDO_LANE_CELLS[x][2])[0]} y={middle(LUDO_LANE_CELLS[x][2])[1]}>
              🔒
            </text>
          </g>
        ))}
        {places.map((p) => (
          <g key={p.goti} data-goti={p.goti} className={cx('lxld-goti', `lxld-${p.color}`, can.has(p.goti) && 'can')} transform={`translate(${p.x} ${p.y}) scale(${p.k})`}>
            {p.joda && <ellipse className="lxld-joda" cx="0" cy="0.08" rx="0.62" ry="0.34" />}
            {can.has(p.goti) && <circle className="lxld-can" r="0.52" />}
            <g fill={`url(#lxld-g-${p.color})`}>
              <Pawn />
            </g>
          </g>
        ))}
        {way.map((n) => {
          const [x, y] = stand(wayOf, wayFrom + n);
          // a goti stands there: the number sits at its foot, so both are seen
          const busy = places.some((p) => p.goti !== `${wayOf}-${wayGoti}` && Math.abs(p.x - x) < 0.5 && Math.abs(p.y - y) < 0.5);
          return (
            <g key={n} className={cx('lxld-way', !s.trail && n === way.length && 'last')} transform={busy ? `translate(${x + 0.27} ${y + 0.33}) scale(0.78)` : `translate(${x} ${y})`}>
              <circle r="0.38" />
              <text y="0.02">{n}</text>
            </g>
          );
        })}
        {[...RING, ...LUDO_COLORS.flatMap((x) => LUDO_LANE_CELLS[x].map(middle))].map((at) => (
          <Beside key={key(at)} id={key(at)} at={at} />
        ))}
        {LUDO_COLORS.map((x) => (
          <Beside key={x} id={`home-${x}`} at={HOME_AT[x]} />
        ))}
        {LUDO_COLORS.flatMap((x) => range(0, 3).map((i) => <Beside key={x + i} id={`${x}-${i}`} at={[baseSpot(x, i)[0] + 0.3, baseSpot(x, i)[1] + 0.7]} />))}
      </g>
      {!s.full && (s.dice || s.clock) && <Dock s={s} />}
    </svg>
  );
}
