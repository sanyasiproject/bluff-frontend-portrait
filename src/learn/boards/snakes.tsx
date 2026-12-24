// Saanp Seedhi's sample board: the real board's squares, snakes and ladders (types.ts). A corner of it with the dice below, or all 100 squares
import '../../styles/learn-snakes.css';
import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../lib/cards';
import { LADDERS, SNAKES, SNAKES_BITE_BACK, SNAKES_COLORS, SNAKES_GOAL, snakesCellOf, type SnakesColor, type SnakesView } from '../../types';
import { calmMotion } from '../Overlay';
import { Die, Pawn } from './ludo';

type Rules = SnakesView['rules'];
interface Moved {
  seat: number;
  roll: number;
  from: number;
  /** where the dice count ended, and where a snake or ladder brought the goti */
  landed: number;
  to: number;
  bounced: boolean;
  bitten: { seat: number; from: number; to: number }[];
}

export interface SnakesScene {
  /** everyone's square by seat: 0 waits beside square 1, null left the game */
  at: (number | null)[];
  /** the part of the board: squares 1 to 50, 51 to 100, or all */
  part?: 'top' | 'all';
  turn?: number;
  /** null: not rolled yet */
  dice?: number | null;
  /** the rolls before in this turn */
  before?: number[];
  rolls?: number;
  /** settings that are not the usual ones */
  rules?: Partial<Rules>;
  /** the move just made; `slid`: only its last part, along the snake or ladder */
  moved?: Moved;
  slid?: boolean;
  /** 1, 2, 3 … on these squares: still to go, or just passed */
  way?: number[];
  clock?: string;
}

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
/** the seats' colours on the real board */
export const HEX: Record<SnakesColor, string> = { red: '#e53935', blue: '#1e88e5', green: '#43a047', yellow: '#f4c20d', purple: '#9c5ce6', orange: '#fb8c00', pink: '#ec5f9a', white: '#e6e6e6' };
type Pt = [x: number, y: number];

/** selectors: a square (0: where you wait), a sign beside it, the dice, beside them for the finger */
export const sq = (n: number): string => `[data-sq="${n}"]`;
export const by = (n: number): string => `[data-by="${n}"]`;
export const die = (): string => '[data-die="0"]';
export const press = (): string => '[data-press="s"]';
/** all squares from one to another */
export const walk = (from: number, to: number): string[] => range(from, to).map(sq);

const range = (from: number, to: number) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => (from <= to ? from + i : from - i));
const swap = <T,>(list: T[], i: number, v: T) => list.map((x, k) => (k === i ? v : x));

/** the dice wait for a player; `more`: the same player again, the last roll stays in sight */
export const wait = (s: SnakesScene, turn: number, more?: 'more'): SnakesScene => ({ ...s, turn, dice: null, before: more ? [...(s.before ?? []), s.dice!] : undefined, moved: undefined, slid: undefined, way: undefined });

/** a roll and all it does, by the server's rules */
export function roll(s: SnakesScene, n: number): SnakesScene {
  const rules: Rules = { exact: true, six: true, bonus: true, bite: true, ...s.rules };
  const seat = s.turn!;
  const from = s.at[seat]!;
  const thrown: SnakesScene = { ...s, dice: n, rolls: (s.rolls ?? 0) + 1, moved: undefined, slid: undefined, way: undefined };
  const third = n === 6 && s.before?.length === 2 && s.before.every((b) => b === 6);
  if ((rules.bonus && third) || (from === 0 && rules.six && n !== 6)) return thrown;
  const target = from === 0 && rules.six ? 1 : from + n;
  const bounced = target > SNAKES_GOAL && rules.exact;
  const landed = bounced ? 2 * SNAKES_GOAL - target : Math.min(target, SNAKES_GOAL);
  const to = SNAKES[landed] ?? LADDERS[landed] ?? landed;
  const back = Math.max(1, to - SNAKES_BITE_BACK);
  const bitten = rules.bite && to !== SNAKES_GOAL ? s.at.flatMap((p, i) => (i !== seat && p === to ? [{ seat: i, from: to, to: back }] : [])) : [];
  const at = s.at.map((p, i) => (i === seat ? to : bitten.some((b) => b.seat === i) ? back : p));
  return { ...thrown, at, moved: { seat, roll: n, from, landed, to, bounced, bitten } };
}
/** the same roll in two pictures: the goti stands on the snake or ladder (or beside the one it bites), then goes on */
export function land(s: SnakesScene, n: number): SnakesScene {
  const r = roll(s, n);
  const m = r.moved!;
  return { ...r, at: swap(s.at, m.seat, m.landed), moved: { ...m, to: m.landed, bitten: [] } };
}
export const slide = (s: SnakesScene, n: number): SnakesScene => ({ ...roll(s, n), slid: true });

// ---------- the board's shapes, as in the game (1 = one square) ----------

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const long = (v: Pt) => Math.hypot(v[0], v[1]) || 1;
const corner = (n: number): Pt => snakesCellOf(n) ?? [0, 0];
const centre = (n: number): Pt => [corner(n)[0] + 0.5, corner(n)[1] + 0.5];

/** points along a snake from its head to its tail: a gentle wave that settles on both ends */
function snakePoints(head: number, tail: number, n = 48): Pt[] {
  const h = centre(head);
  const d = sub(centre(tail), h);
  const L = long(d);
  const waves = Math.max(1, Math.round(L / 2.4));
  const amp = Math.min(0.42, 0.18 + L * 0.03) * (head % 2 ? 1 : -1);
  return range(0, n).map((i) => {
    const s = i / n;
    const off = amp * Math.sin(s * waves * Math.PI * 2) * Math.sin(Math.PI * s) ** 0.6;
    return [h[0] + d[0] * s - (d[1] / L) * off, h[1] + d[1] * s + (d[0] / L) * off];
  });
}
/** the body: thick behind the head, thin at the tail */
function snakeBody(pts: Pt[]): { outline: string; spots: { p: Pt; r: number }[] } {
  const n = pts.length - 1;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const spots: { p: Pt; r: number }[] = [];
  pts.forEach((p, i) => {
    const t = sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]);
    const w = 0.19 * (1 - (0.75 * i) / n) + 0.03;
    const nm: Pt = [(-t[1] / long(t)) * w, (t[0] / long(t)) * w];
    left.push([p[0] + nm[0], p[1] + nm[1]]);
    right.push([p[0] - nm[0], p[1] - nm[1]]);
    if (i > 2 && i < n - 2 && i % 4 === 0) spots.push({ p, r: w * 0.5 });
  });
  return { outline: `M${[...left, ...right.reverse()].map(xy).join('L')}Z`, spots };
}
const xy = (p: Pt) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`;

/** each snake's colours: body, pattern, belly */
const SKINS = [
  ['#3fae4f', '#c8f169', '#e9ffb8'],
  ['#ff8a3d', '#ffd166', '#ffe9b0'],
  ['#8e5bd8', '#f78fd0', '#f3d9ff'],
  ['#1fa7a0', '#9ff0e0', '#d9fff6'],
  ['#e0475b', '#ffc0c8', '#ffe4e8'],
];
function Snake({ head, tail, i }: { head: number; tail: number; i: number }) {
  const pts = snakePoints(head, tail);
  const { outline, spots } = snakeBody(pts);
  const [body, pattern, belly] = SKINS[i % SKINS.length];
  const v = sub(pts[0], pts[2]);
  return (
    <g data-snake={head}>
      <path d={outline} className="lxsn-shade" transform="translate(0.06 0.09)" />
      <path d={outline} fill={body} className="lxsn-body" />
      <path d={`M${pts.map(xy).join('L')}`} className="lxsn-belly" stroke={belly} />
      {spots.map((s) => (
        <circle key={xy(s.p)} cx={s.p[0]} cy={s.p[1]} r={s.r} fill={pattern} />
      ))}
      <g transform={`translate(${xy(pts[0])}) rotate(${((Math.atan2(v[1], v[0]) * 180) / Math.PI).toFixed(1)}) scale(1.15)`}>
        <path d="M0.2 0L0.36 -0.05M0.2 0L0.36 0.05" className="lxsn-tongue" />
        <ellipse cx="0.02" rx="0.26" ry="0.2" fill={body} className="lxsn-body" />
        <ellipse cx="-0.03" rx="0.12" ry="0.09" fill={pattern} opacity="0.7" />
        {[-1, 1].map((k) => (
          <g key={k}>
            <circle cx="0.07" cy={0.085 * k} r="0.065" fill="#fff" />
            <circle cx="0.09" cy={0.085 * k} r="0.034" fill="#1b1b1b" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Ladder({ foot, top }: { foot: number; top: number }) {
  const f = centre(foot);
  const t = centre(top);
  const d = sub(t, f);
  const L = long(d);
  const u: Pt = [d[0] / L, d[1] / L];
  const a: Pt = [f[0] - u[0] * 0.18, f[1] - u[1] * 0.18];
  const b: Pt = [t[0] + u[0] * 0.18, t[1] + u[1] * 0.18];
  const side = (p: Pt, k: number): Pt => [p[0] - u[1] * 0.2 * k, p[1] + u[0] * 0.2 * k];
  const count = Math.max(2, Math.floor((L + 0.36) / 0.42));
  const rails = [1, -1].map((k) => `M${xy(side(a, k))}L${xy(side(b, k))}`).join('');
  const rungs = range(1, count)
    .map((i): Pt => [a[0] + ((b[0] - a[0]) * i) / (count + 1), a[1] + ((b[1] - a[1]) * i) / (count + 1)])
    .map((p) => `M${xy(side(p, 1))}L${xy(side(p, -1))}`)
    .join('');
  return (
    <g data-ladder={foot} className="lxsn-ladder">
      <path d={rungs} className="rung-edge" />
      <path d={rungs} className="rung" />
      <path d={rails} className="rail-edge" />
      <path d={rails} className="rail" />
    </g>
  );
}

/** a pair of bright colours per row, as on the real board */
const TONES = [
  ['#ffd43b', '#ffa94d'],
  ['#69db7c', '#38d9a9'],
  ['#4dabf7', '#74c0fc'],
  ['#f783ac', '#ff8787'],
  ['#b197fc', '#da77f2'],
];
/** what is in sight: its left top corner, columns and rows */
const VIEW = { low: { y: 5, cols: 7, rows: 5 }, top: { y: 0, cols: 7, rows: 5 }, all: { y: 0, cols: 10, rows: 10 } } as const;

function Field({ part }: { part: keyof typeof VIEW }) {
  const v = VIEW[part];
  const seen = (n: number) => corner(n)[0] < v.cols && corner(n)[1] >= v.y && corner(n)[1] < v.y + v.rows;
  const near = range(1, SNAKES_GOAL).filter((n) => corner(n)[0] <= v.cols && corner(n)[1] >= v.y - 1 && corner(n)[1] <= v.y + v.rows);
  return (
    <>
      {near.map((n) => {
        const [c, r] = corner(n);
        return (
          <g key={n}>
            <rect x={c} y={r} width="1" height="1" fill={n === SNAKES_GOAL ? '#ffc531' : TONES[Math.floor((n - 1) / 10) % 5][(c + r) % 2]} />
            <rect data-sq={n} x={c + 0.03} y={r + 0.03} width="0.94" height="0.94" rx="0.1" fill="url(#lxsn-tile)" />
          </g>
        );
      })}
      <text className="lxsn-goal" x={corner(SNAKES_GOAL)[0] + 0.3} y={corner(SNAKES_GOAL)[1] + 0.86}>
        🏁
      </text>
      {Object.entries(LADDERS).map(([foot, top]) => seen(Number(foot)) && <Ladder key={foot} foot={Number(foot)} top={top} />)}
      {Object.entries(SNAKES).map(([head, tail], i) => seen(Number(head)) && <Snake key={head} head={Number(head)} tail={tail} i={i} />)}
      {/* over the snakes and ladders, so every number can be read */}
      {near.map((n) => (
        <text key={n} className="lxsn-num" x={corner(n)[0] + 0.07} y={corner(n)[1] + 0.33}>
          {n}
        </text>
      ))}
    </>
  );
}

/** gotis on one square, by how many: feet and size */
const SHARE: Record<number, [x: number, y: number][]> = {
  1: [[0.71, 0.86]],
  2: [[0.34, 0.86], [0.74, 0.86]],
  3: [[0.24, 0.88], [0.52, 0.88], [0.8, 0.88]],
  4: [[0.3, 0.62], [0.72, 0.62], [0.3, 0.92], [0.72, 0.92]],
};
const SHARE_K = [0.78, 0.78, 0.62, 0.52, 0.46];
/** small enough to stand under the three digits of 100 */
const GOAL_K = 0.6;
/** where gotis wait beside square 1 */
const HALL: Pt = [0.55, 11.55];

interface Place {
  seat: number;
  x: number;
  y: number;
  k: number;
}
function placesOf(s: SnakesScene): Place[] {
  const waiting = s.at.flatMap((p, i) => (p === 0 ? [i] : []));
  return s.at
    .flatMap((p, seat): Place[] => {
      if (p === null) return [];
      if (p === 0) return [{ seat, x: HALL[0] + waiting.indexOf(seat) * 0.72, y: HALL[1], k: 0.95 }];
      const here = s.at.flatMap((q, i) => (q === p ? [i] : []));
      const n = Math.min(4, here.length);
      const [dx, dy] = SHARE[n][here.indexOf(seat) % 4];
      return [{ seat, x: corner(p)[0] + dx, y: corner(p)[1] + dy, k: p === SNAKES_GOAL ? Math.min(GOAL_K, SHARE_K[n]) : SHARE_K[n] }];
    })
    .sort((a, b) => a.y - b.y);
}
const foot = (n: number): Pt => [corner(n)[0] + SHARE[1][0][0], corner(n)[1] + SHARE[1][0][1]];

/** below the board: whose turn it is, the dice, the rolls before; on the left the clock */
function Dock({ s, y }: { s: SnakesScene; y: number }) {
  return (
    <g>
      {s.clock && (
        <text className="lxsn-clock" x="1.4" y={y + 0.8}>
          {s.clock}
        </text>
      )}
      {s.turn !== undefined && s.dice !== undefined && (
        <g className={`lxsn-${SNAKES_COLORS[s.turn]}`}>
          <rect className="lxsn-dock" x="2.85" y={y} width="4.05" height="1.6" rx="0.4" />
          <text className="lxsn-who" x="3.68" y={y + 0.82}>
            {NAMES[s.turn]}
          </text>
          <rect data-press="s" x="5.94" y={y + 1.02} width="0.1" height="0.1" fill="none" />
          <Die key={s.rolls ?? 0} n={s.dice} x={5.05} y={y + 0.8} size={1.2} name={0} className={cx(s.dice !== null && 'thrown')} />
          {s.before?.map((n, i) => <Die key={i} n={n} x={6.53 - (s.before!.length - 1 - i) * 0.55} y={y + 0.37} size={0.48} />)}
        </g>
      )}
    </g>
  );
}

/** ms for one square, for a snake or ladder, and for a bite */
const HOP = 190;
const SLIDE = 900;

export function SnakesScenes({ scene: s }: { scene: SnakesScene }) {
  const root = useRef<SVGSVGElement>(null);
  const part = s.part ?? 'low';
  const places = placesOf(s);

  // the goti hops square by square, goes along the snake or ladder, then whoever it bit hops back
  useLayoutEffect(() => {
    const m = s.moved;
    if (!m || calmMotion()) return;
    const runs: Animation[] = [];
    const run = (seat: number, pts: Pt[], total: number, up: number, delay: number) => {
      const el = root.current?.querySelector(`[data-goti="${seat}"]`);
      const end = places.find((p) => p.seat === seat);
      if (!el || !end || pts.length < 2 || typeof el.animate !== 'function') return;
      const to = (x: number, y: number) => `translate(${x}px, ${y}px) scale(${end.k})`;
      const all: Pt[] = [...pts.slice(0, -1), [end.x, end.y]];
      const frames = all.flatMap(([x, y], i) => (i === 0 ? [{ transform: to(x, y) }] : [...(up ? [{ transform: to((x + all[i - 1][0]) / 2, (y + all[i - 1][1]) / 2 - up) }] : []), { transform: to(x, y) }]));
      runs.push(el.animate(frames, { duration: total, delay, fill: 'backwards' }));
    };
    const goal = m.bounced ? SNAKES_GOAL : m.landed;
    const squares = m.from === 0 && m.landed === 1 ? [1] : [...range(m.from + 1, goal), ...(m.bounced ? range(SNAKES_GOAL - 1, m.landed) : [])];
    const start: Pt = m.from === 0 ? HALL : foot(m.from);
    const steps = s.slid ? [] : squares.map(foot);
    const slid: Pt[] = m.to === m.landed ? [] : SNAKES[m.landed] ? snakePoints(m.landed, m.to, 24).slice(1).map(([x, y]) => [x + 0.16, y + 0.3]) : [foot(m.to)];
    const walkMs = steps.length * HOP;
    // one goti, one animation: hops first, the rest behind it
    if (steps.length > 0 && slid.length === 0) run(m.seat, [start, ...steps], walkMs, 0.35, 0);
    else if (slid.length > 0) run(m.seat, [s.slid ? foot(m.landed) : start, ...steps, ...slid], walkMs + SLIDE, 0, 0);
    m.bitten.forEach((b, i) => run(b.seat, range(b.from, b.to).map(foot), 700, 0.3, walkMs + (slid.length ? SLIDE : 0) + 120 + i * 100));
    return () => runs.forEach((a) => a.cancel());
  }, [s]);

  const v = VIEW[part];
  const all = part === 'all';
  const dockAt = part === 'top' ? 5.6 : 10.3;
  return (
    <svg ref={root} className={cx('lxsn', all && 'all')} viewBox={all ? '-0.1 -0.1 10.2 10.2' : part === 'top' ? '-0.1 -0.1 7.4 7.4' : '-0.1 4.65 7.4 7.4'} role="img" aria-label="Saanp Seedhi board">
      <defs>
        <linearGradient id="lxsn-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="lxsn-side" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.955" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <linearGradient id="lxsn-up" x1="0" x2="0" y1="0" y2="1">
          <stop offset={part === 'top' ? 0.94 : 0} stopColor={part === 'top' ? '#fff' : '#000'} />
          <stop offset={part === 'top' ? 1 : 0.06} stopColor={part === 'top' ? '#000' : '#fff'} />
        </linearGradient>
        <mask id="lxsn-right">
          <rect x="-0.1" y={v.y - 0.4} width="7.4" height="5.8" fill="url(#lxsn-side)" />
        </mask>
        <mask id="lxsn-part">
          <rect x="-0.1" y={part === 'top' ? -0.1 : 4.65} width="7.4" height="5.45" fill="url(#lxsn-up)" />
        </mask>
        {SNAKES_COLORS.map((c) => (
          <radialGradient key={c} id={`lxsn-g-${c}`} className={`lxsn-${c}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="var(--l)" />
            <stop offset="0.55" stopColor="var(--c)" />
            <stop offset="1" stopColor="var(--d)" />
          </radialGradient>
        ))}
      </defs>
      <g mask={all ? undefined : 'url(#lxsn-right)'}>
        <g mask={all ? undefined : 'url(#lxsn-part)'}>
          <rect className="lxsn-frame" x="-0.1" y="-0.1" width="10.2" height="10.2" rx="0.15" />
          <Field part={part} />
        </g>
      </g>
      {!all && <Dock s={s} y={dockAt} />}
      {part === 'low' && s.at.includes(0) && <rect data-sq="0" className="lxsn-hall" x="0.05" y="10.3" width="2.6" height="1.6" rx="0.4" />}
      {places.map((p) => (
        <g key={p.seat} data-goti={p.seat} className={`lxsn-${SNAKES_COLORS[p.seat]}`} transform={`translate(${p.x} ${p.y}) scale(${p.k})`} fill={`url(#lxsn-g-${SNAKES_COLORS[p.seat]})`}>
          <Pawn />
        </g>
      ))}
      {s.way?.map((n, i) => (
        <g key={`${n}-${i}`} className={cx('lxsn-way', !s.moved && i === s.way!.length - 1 && 'last')}>
          <circle cx={corner(n)[0] + 0.66} cy={corner(n)[1] + 0.64} r="0.29" />
          <text x={corner(n)[0] + 0.66} y={corner(n)[1] + 0.66}>
            {i + 1}
          </text>
        </g>
      ))}
      {range(1, SNAKES_GOAL).map((n) => (
        <rect key={n} data-by={n} x={corner(n)[0] + 1.3} y={corner(n)[1] + 0.64} width="0.04" height="0.04" fill="none" />
      ))}
    </svg>
  );
}
