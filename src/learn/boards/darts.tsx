// Darts' sample board: the game's own rings and scores, the two aiming lines and darts in the thrower's colour
import '../../styles/learn-darts.css';
import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { APP_VARIANT } from '../../art/appVariant';
import { cx } from '../../lib/cards';
import { DART_NUMBERS, DART_RINGS as R, dartScore, PARTY_COLORS_8, type DartRing } from '../../types';
import { calmMotion } from '../Overlay';

const UP = APP_VARIANT === 'upright';

/** a point on the board: x right, y up, the outer ring ends at 1 */
export interface Spot {
  x: number;
  y: number;
}

export interface DartsScene {
  /** this turn's darts, oldest first (the board is cleared for the next player) */
  darts: (Spot & { seat: number })[];
  /** the last dart flies in now */
  fresh?: boolean;
  /** below 0: the darts turn grey under the stamp */
  bust?: boolean;
  /** the aiming lines: the height, then the side; `run`: the newest line moves for so many ms before it is there */
  aim?: { y: number; x?: number; run?: number };
  /** only these parts are bright; `upTo`: all that take no more than this */
  lit?: { rings?: DartRing[]; numbers?: number[]; upTo?: number };
  /** darts still in the hand (2 or 3 a turn) */
  hand?: number;
  /** the bull-off: the middle drawn bigger, every dart with its distance */
  close?: boolean;
  /** seconds on the clock */
  clock?: number;
  /** the button to throw the last dart again; `used`: just pressed */
  again?: 'offer' | 'used';
  /** a list over the board: a picture, whose row, and what stands behind the name */
  rows?: { icon: string; seat: number; text?: string }[];
}

/** seat 0 is you */
export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

/* ---------- the board's own maths ---------- */

/** the middle of a part of the board; `inner`: the big field between the bull and the inner ring */
export function part(number: number, ring: DartRing = 'single', inner = false): Spot {
  const r = { bull: 0, outerBull: (R.bull + R.outerBull) / 2, single: inner ? 0.36 : (R.trebleOut + R.doubleIn) / 2, treble: (R.trebleIn + R.trebleOut) / 2, double: (R.doubleIn + R.doubleOut) / 2, miss: 1.13 }[ring];
  const a = (DART_NUMBERS.findIndex((n) => n === number) * 18 * Math.PI) / 180;
  return { x: Math.sin(a) * r, y: Math.cos(a) * r };
}
/** what a dart there scores, by the game */
export const points = (s: Spot): number => dartScore(s.x, s.y).score;
/** how far from the middle, as the game says it (170 mm to the outer edge) */
export const mm = (s: Spot): number => Math.round(Math.hypot(s.x, s.y) * 170);

/* ---------- what steps point at ---------- */

/** where the sign of dart i starts */
export const sign = (i: number): string => `[data-sign="${i}"]`;
export const TAP = '[data-tap]';
export const HAND = '[data-hand]';
export const CLOCK = '[data-clock]';
export const AGAIN = '[data-again]';
export const rowOf = (seat: number): string => `[data-row="${seat}"]`;

/* ---------- drawing: 100 units = the outer ring ---------- */

const EDGE = 134;
const NUM = 117;
/** the bull-off's picture is this much bigger */
const NEAR = 2.4;

const at = (r: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${(Math.sin(a) * r * 100).toFixed(2)} ${(-Math.cos(a) * r * 100).toFixed(2)}`;
};
/** a piece of a ring */
const slice = (r1: number, r2: number, a1: number, a2: number) => `M${at(r1, a1)}L${at(r2, a1)}A${r2 * 100} ${r2 * 100} 0 0 1 ${at(r2, a2)}L${at(r1, a2)}A${r1 * 100} ${r1 * 100} 0 0 0 ${at(r1, a1)}Z`;

const RINGS: [DartRing, number, number][] = [
  ['single', R.outerBull, R.trebleIn],
  ['treble', R.trebleIn, R.trebleOut],
  ['single', R.trebleOut, R.doubleIn],
  ['double', R.doubleIn, R.doubleOut],
];
/** a number's slice in one piece */
const WHOLE: typeof RINGS = [['single', R.outerBull, R.doubleOut]];
const DARK = '#17171a';
const LIGHT = '#f2e0b9';
const RED = '#dc2430';
const GREEN = '#12954b';

const Face = memo(function Face({ lit }: { lit?: DartsScene['lit'] }) {
  const max = lit?.upTo;
  const on = (ring: DartRing, n?: number) =>
    !lit || (max ? points(part(n ?? 20, ring)) <= max : (lit.rings?.includes(ring) ?? true) && (n === undefined ? !lit.numbers : (lit.numbers?.includes(n) ?? true)));
  const now = (n: number) => (max ? n <= max : !!lit?.numbers?.includes(n));
  return (
    <>
      <circle r={EDGE} fill="url(#lxdar-chrome)" />
      <circle r={EDGE - 3.5} fill="#121215" />
      <circle r={103.5} fill="#050506" />
      {DART_NUMBERS.map((n, i) =>
        RINGS.map(([ring, r1, r2]) => {
          const big = ring === 'single';
          return <path key={`${n}-${r1}`} className={cx(!on(ring, n) && 'dim')} d={slice(r1, r2, i * 18 - 9, i * 18 + 9)} fill={i % 2 ? (big ? LIGHT : GREEN) : big ? DARK : RED} />;
        }),
      )}
      <circle className={cx(!on('outerBull') && 'dim')} r={R.outerBull * 100} fill={GREEN} />
      <circle className={cx(!on('bull') && 'dim')} r={R.bull * 100} fill={RED} />
      <g fill="none" stroke="#e4e9ec" strokeWidth={0.9}>
        {DART_NUMBERS.map((n, i) => (
          <path key={n} d={`M${at(R.outerBull, i * 18 - 9)}L${at(1.02, i * 18 - 9)}`} />
        ))}
        {[R.bull, R.outerBull, R.trebleIn, R.trebleOut, R.doubleIn, R.doubleOut].map((r) => (
          <circle key={r} r={r * 100} />
        ))}
      </g>
      <circle r={EDGE} fill="url(#lxdar-light)" />
      {DART_NUMBERS.map((n, i) => now(n) && (lit?.rings || max ? RINGS.filter(([ring]) => on(ring, n)) : WHOLE).map(([, r1, r2]) => <path key={`${n}-${r1}`} className="lxdar-lit" d={slice(r1, r2, i * 18 - 9, i * 18 + 9)} />))}
      {DART_NUMBERS.map((n, i) => {
        const [x, y] = at(NUM / 100, i * 18).split(' ');
        const mine = now(n);
        return (
          <text key={n} className={cx(mine && 'lit', (lit?.numbers || max) && !mine && 'dim')} x={x} y={Number(y) + 0.8} fontSize={mine ? 19 : 16.5}>
            {n}
          </text>
        );
      })}
    </>
  );
});

/** the dart leans the way it does in each app: to the lower right in Wide, to the upper right in Upright */
function DartShape({ c }: { c: string }) {
  if (UP)
    return (
      <g transform="scale(1.3) translate(-2 -38)" strokeLinecap="round">
        <path d="M2 38L30 14" stroke="#000" strokeOpacity={0.35} strokeWidth={2.6} transform="translate(2 2)" />
        <path d="M2 38L9 31" stroke="#cfd8dc" strokeWidth={1.6} />
        <path d="M9 31L19 21" stroke="#546e7a" strokeWidth={4} />
        <path d="M10 30L18 22" stroke="#b0bec5" strokeWidth={1.2} strokeDasharray="1.2 1.3" />
        <path d="M19 21L28 12" stroke="#263238" strokeWidth={1.8} />
        <g fill={c} stroke="#000" strokeOpacity={0.4} strokeWidth={0.7} strokeLinejoin="round">
          <path d="M27 13L25 2L36 4Z" />
          <path d="M27 13L38 4L36 15Z" />
        </g>
        <path d="M27 13L36 5" stroke="#fff" strokeOpacity={0.7} strokeWidth={0.6} />
      </g>
    );
  return (
    <g transform="scale(0.92)">
      <path d="M2 3L36 32" stroke="#000" strokeOpacity={0.35} strokeWidth={4} transform="translate(3 5)" />
      <path d="M0 0L7 5.5L5.6 7Z" fill="#d7dde2" />
      <path d="M6 4L22 16L19 19.5L4 7.6Z" fill="#9aa7ad" stroke="#4b585e" strokeWidth={0.6} />
      <path d="M9.6 7.6L8 9.4M13 10.2L11.4 12M16.4 12.8L14.8 14.6" stroke="#455a64" />
      <path d="M21 17.5L33 27" stroke="#eceff1" strokeWidth={2.4} strokeLinecap="round" />
      <g fill={c} stroke="#fff" strokeOpacity={0.75} strokeWidth={0.8} strokeLinejoin="round">
        <path d="M30 24L50 22L54 27L36 31Z" />
        <path d="M30 26L36 46L31 50L28 32Z" />
      </g>
    </g>
  );
}

/** darts lean to the right: down in the upper half and up in the lower one, so they hide no number; in the bull-off away from the middle */
function lean(y: number, close?: boolean): number {
  const down = close ? y < 0 : y >= 0;
  return down === UP ? (UP ? 90 : -90) : 0;
}

/** a dart with its tip on the spot; a fresh one flies in from below */
function Stuck({ x, y, seat, turn, fresh }: { x: number; y: number; seat: number; turn: number; fresh: boolean }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!fresh || !el || calmMotion() || typeof el.animate !== 'function') return;
    const fly = el.animate(
      [
        { transform: 'translate(24px, 170px) scale(2.7)', opacity: 0.2 },
        { transform: 'translate(10px, 26px) scale(1.6)', opacity: 1, offset: 0.55 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 380, easing: 'cubic-bezier(.35,.1,.6,.8)', fill: 'backwards' },
    );
    return () => fly.cancel();
  }, [fresh]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g ref={ref}>
        <g transform={`rotate(${turn})`}>
          <DartShape c={PARTY_COLORS_8[seat]} />
        </g>
      </g>
    </g>
  );
}

/** how far the lines travel either side of the middle, and about how long one way takes */
const REACH = 1.08;
const ONE_WAY_MS = 1250;

/** an aiming line: the moving one is yellow with arrows, a stopped one white */
function Aim({ side, to, run }: { side: 'up' | 'across'; to: number; run?: number }) {
  const ref = useRef<SVGGElement>(null);
  const move = (v: number) => (side === 'up' ? `translate(0px, ${-v * 100}px)` : `translate(${v * 100}px, 0px)`);
  useEffect(() => {
    const el = ref.current;
    if (!run || !el || calmMotion() || typeof el.animate !== 'function') return;
    // to and fro at one speed, so that it arrives when the finger comes
    const first = side === 'up' ? 1 : -1;
    const ways = Math.max(1, Math.round(run / ONE_WAY_MS - 0.5));
    const stops = Array.from({ length: ways + 1 }, (_, i) => first * (i % 2 ? -REACH : REACH)).concat(to);
    const far = stops.map((v, i) => (i ? Math.abs(v - stops[i - 1]) : 0));
    const all = far.reduce((sum, d) => sum + d, 0);
    let gone = 0;
    const go = el.animate(
      stops.map((v, i) => ({ transform: move(v), offset: Math.min(1, (gone += far[i]) / all) })),
      { duration: run, easing: 'linear' },
    );
    return () => go.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side, to, run]);
  return (
    <g ref={ref} style={{ transform: move(to) }}>
      <g className={cx('lxdar-aim', run && 'runs')} transform={side === 'up' ? undefined : 'rotate(90)'}>
        <path d="M-122 0H122" />
        <path d="M-122 0H122" />
        {run && <path d="M-118 0L-133 -10V10ZM118 0L133 -10V10Z" />}
      </g>
    </g>
  );
}

/** a sign starts beside the tip: not over the dart and inside the rings, so not over a number */
function besides({ x, y }: Spot): Spot {
  const right = x < (y < 0 ? 0 : -0.4);
  const p = right ? { x: x + 0.42, y: y + (y < 0 ? -0.1 : 0.1) } : { x: x - 0.42, y };
  const k = Math.min(1, 0.8 / (Math.hypot(p.x, p.y) || 1));
  return { x: p.x * k, y: p.y * k };
}

/** darts close together lean a little apart */
const APART = [0, 16, -16];

export function DartsScenes({ scene: s }: { scene: DartsScene }) {
  const big = s.close ? NEAR : 1;
  const best = s.close && s.darts.length > 1 ? Math.min(...s.darts.map(mm)) : null;
  const tie = best !== null && s.darts.every((d) => mm(d) === best);
  const xy = (p: Spot) => ({ x: p.x * 100 * big, y: -p.y * 100 * big });
  return (
    <div className={cx('lxdar', s.bust && 'bust', s.close && 'close')} role="img" aria-label="Darts">
      <svg viewBox="-140 -140 280 280" aria-hidden>
        <defs>
          <linearGradient id="lxdar-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.35" stopColor="#9aa3a8" />
            <stop offset="0.55" stopColor="#eef2f4" />
            <stop offset="1" stopColor="#5f686d" />
          </linearGradient>
          <radialGradient id="lxdar-light" cx="0.4" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </radialGradient>
        </defs>
        <g transform={s.close ? `scale(${NEAR})` : undefined}>
          <Face lit={s.lit} />
        </g>
        <rect data-tap x={30} y={12} width={24} height={24} fill="transparent" />
        {s.close && <circle className="lxdar-bull" r={R.outerBull * 100 * big + 4} />}
        {s.aim && <Aim key="up" side="up" to={s.aim.y} run={s.aim.x === undefined ? s.aim.run : undefined} />}
        {s.aim?.x !== undefined && <Aim key="across" side="across" to={s.aim.x} run={s.aim.run} />}
        {s.close && s.darts.map((d, i) => <path key={i} className="lxdar-far" d={`M0 0L${xy(d).x} ${xy(d).y}`} stroke={PARTY_COLORS_8[d.seat]} />)}
        <g className="lxdar-darts">
          {s.darts.map((d, i) => (
            <Stuck key={`${d.seat}-${d.x}-${d.y}`} {...xy(d)} seat={d.seat} turn={lean(d.y, s.close) + (s.close ? 0 : APART[i % 3])} fresh={!!s.fresh && i === s.darts.length - 1} />
          ))}
        </g>
        {s.darts.map((d, i) => {
          const p = xy(besides(d));
          return <rect key={i} data-sign={i} x={p.x - 9} y={p.y - 9} width={18} height={18} fill="transparent" />;
        })}
        {!!s.hand && (
          <g data-hand>
            {Array.from({ length: s.hand }, (_, i) => (
              <g key={i} transform={`translate(${i * 12 - 133} 133) scale(0.56) rotate(${UP ? 0 : -90})`}>
                <DartShape c={PARTY_COLORS_8[0]} />
              </g>
            ))}
          </g>
        )}
        {s.close &&
          s.darts.map((d, i) => {
            const p = xy(d);
            const on = mm(d) === best;
            return (
              <g key={i} className={cx('lxdar-mm', on && 'best')} transform={`translate(${p.x - 46} ${p.y + (d.y < 0 ? 35 : -35)})`} style={{ '--c': PARTY_COLORS_8[d.seat] } as CSSProperties}>
                <rect x={-64} y={-13} width={128} height={26} rx={13} />
                <text>
                  {on && !tie && <tspan>👑</tspan>}
                  <tspan className="who" dx={on && !tie ? 5 : 0}>
                    {NAMES[d.seat]}
                  </tspan>
                  <tspan dx={5}>{`${tie ? '= ' : ''}${mm(d)} mm`}</tspan>
                </text>
              </g>
            );
          })}
      </svg>
      {s.bust && <b className={cx('lxdar-stamp', s.darts[s.darts.length - 1].y < 0.05 && 'top')}>BUST</b>}
      {s.clock !== undefined && (
        <span className={cx('lxdar-clock', s.clock < 10 && 'low')} data-clock data-no-translate>
          ⏰ {s.clock}
        </span>
      )}
      {s.rows && (
        <ul className="lxdar-rows">
          {s.rows.map((r) => (
            <li key={r.seat} data-row={r.seat} style={{ '--c': PARTY_COLORS_8[r.seat] } as CSSProperties}>
              <i aria-hidden>{r.icon}</i> <b>{NAMES[r.seat]}</b> {r.text && <span>{r.text}</span>}
            </li>
          ))}
        </ul>
      )}
      {s.again && (
        <span className={cx('lxdar-again', s.again)}>
          <b>Throw that dart again</b> <i aria-hidden>🪙</i>
          <em data-again />
        </span>
      )}
    </div>
  );
}
