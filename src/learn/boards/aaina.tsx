// Aaina Mahal's sample board: a small mirror palace (3 × 3, 5 × 5 or the real 7 × 7) in the game's own look. Every push and every light comes from the game's functions
import '../../styles/learn-aaina.css';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { lineCells, pushDir, veinOf } from '../../games/aaina/geom';
import { cx } from '../../lib/cards';
import { AAINA_SIZE, aainaOpposite, aainaPush, aainaTrace, PARTY_COLORS, type AainaSide, type AainaSlot, type AainaTile } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

/** places at the edge are a side and a line from 0: "T3" = top, 4th column */
export interface AainaScene {
  /** the floor as it is now, row by row: 0 plain, 1 '/', 2 '\' */
  tiles: number[];
  /** the lamps by seat */
  lamps: string[];
  murals: Record<string, number>;
  /** the tile in hand; the tray and the arrows show only with it */
  spare?: AainaTile;
  turn?: number;
  /** the arrow being tried, or the one just pushed, and the tile that drops out at the far end */
  at?: string;
  out?: AainaTile;
  trying?: boolean;
  /** who pushed last */
  by?: number;
  /** the closed arrow */
  shut?: string;
  /** seats that left */
  gone?: number[];
  /** "Round 8 of 8" in the tray */
  round?: string;
  /** arrows without a tray (the real floor) */
  arrows?: boolean;
  /** counts the pushes, so each one slides once */
  n?: number;
}

const U = 10;
const slotOf = (s: string): AainaSlot => ({ side: s[0] as AainaSide, index: Number(s[1]) });
const nameOf = (s: AainaSlot) => s.side + s.index;
const sizeOf = (tiles: readonly number[]) => Math.sqrt(tiles.length);

/** a floor from text: '.' plain, '/' and '\' mirrors */
export const floor = (text: string): number[] => [...text.replace(/\s/g, '')].map((c) => (c === '/' ? 1 : c === '\\' ? 2 : 0));

// the small floor lies in a corner of the real one, `off` tiles in, so the game's own functions work on it
const inReal = (tiles: readonly number[], off: number) => {
  const n = sizeOf(tiles);
  const real = Array<number>(AAINA_SIZE ** 2).fill(0);
  tiles.forEach((t, i) => (real[(Math.floor(i / n) + off) * AAINA_SIZE + (i % n) + off] = t));
  return real;
};

/** a lamp's light: the corners it turns at (in tiles) and where it ends */
export function light(tiles: readonly number[], lamp: string): { turns: [number, number][]; end: string } {
  const b = aainaTrace(inReal(tiles, 0), slotOf(lamp));
  return { turns: b.points.slice(1, -1), end: nameOf(b.exit) };
}

/** a push: the line moves 1 tile, the last tile drops out */
function shift(tiles: readonly number[], at: string, tile: AainaTile): { tiles: number[]; out: AainaTile } {
  const n = sizeOf(tiles);
  const s = slotOf(at);
  // against the side the push comes from
  const off = s.side === 'R' || s.side === 'B' ? AAINA_SIZE - n : 0;
  const line = s.index + off;
  const real = aainaPush(inReal(tiles, off), { side: s.side, index: line }, tile);
  const past = off ? off - 1 : n;
  const out = n === AAINA_SIZE ? real.out : (real.tiles[s.side === 'L' || s.side === 'R' ? line * AAINA_SIZE + past : past * AAINA_SIZE + line] as AainaTile);
  return { tiles: tiles.map((_, i) => real.tiles[(Math.floor(i / n) + off) * AAINA_SIZE + (i % n) + off]), out };
}

const nextSeat = (s: AainaScene, from: number) => {
  let k = from;
  do k = (k + 1) % s.lamps.length;
  while (s.gone?.includes(k));
  return k;
};

/** the spare turned the other way */
export const flip = (s: AainaScene): AainaScene => ({ ...s, spare: s.spare === 1 ? 2 : s.spare === 2 ? 1 : 0 });
/** an arrow tried: nothing is played yet */
export const attempt = (s: AainaScene, at: string): AainaScene => ({ ...s, ...shift(s.tiles, at, s.spare ?? 0), at, trying: true, by: s.turn, n: (s.n ?? 0) + 0.5 });
/** a push played: the tile that dropped out is the next player's spare */
export function play(s: AainaScene, at: string): AainaScene {
  const { tiles, out } = shift(s.tiles, at, s.spare ?? 0);
  return { ...s, tiles, out, spare: out, at, trying: false, by: s.turn, shut: nameOf(aainaOpposite(slotOf(at))), turn: nextSeat(s, s.turn ?? 0), n: (s.n ?? 0) + 1 };
}
/** the same floor a moment later: no line marked any more */
export const calm = (s: AainaScene, more?: Partial<AainaScene>): AainaScene => ({ ...s, at: undefined, out: undefined, trying: false, by: undefined, ...more });

/** what each player's light gives on this floor */
export const gains = (s: AainaScene): number[] => s.lamps.map((l, seat) => (s.gone?.includes(seat) ? 0 : (s.murals[light(s.tiles, l).end] ?? 0)));
export const add = (a: readonly number[], b: readonly number[]): number[] => a.map((x, i) => x + b[i]);
/** "+2" flies from each lit mural to its player */
export const signs = (s: AainaScene): LearnPop[] => gains(s).flatMap((v, seat) => (v ? [{ at: edge(light(s.tiles, s.lamps[seat]).end), text: `+${v}`, seat }] : []));

/** selectors: a mural or empty place, an arrow, a lamp, a tile "row column", a button */
export const edge = (s: string) => `[data-s="${s}"]`;
export const arrow = (s: string) => `[data-a="${s}"]`;
export const lamp = (seat: number) => `[data-l="${seat}"]`;
export const tile = (rc: string) => `[data-c="${rc}"]`;
export const button = (k: 'flip' | 'push' | 'spare') => `[data-k="${k}"]`;

/** a place's middle, `out` units outside the floor */
function spot(s: AainaSlot, n: number, out: number): [number, number] {
  const a = (s.index + 0.5) * U;
  return s.side === 'T' ? [a, -out] : s.side === 'B' ? [a, n * U + out] : s.side === 'L' ? [-out, a] : [n * U + out, a];
}

const VEINS = ['M1 3.2C3 2.6 4.2 4.4 6 3.8S8.6 2.2 9.3 2.9', 'M.8 7.6C2.6 6.4 3.6 7.8 5.4 6.6S7.8 5 9.2 5.6', 'M2.2.8C2.8 2.8 1.6 4.2 2.6 6.2S4.4 8.4 3.8 9.3', 'M6.4.9C6 2.4 7.4 3.4 7 5.1M1.2 9.1C2.4 8.2 3.4 8.6 4.6 7.8'];

/** the silver mirror on '/' or '\' */
function Mirror({ t }: { t: number }) {
  if (!t) return null;
  const [y1, y2] = t === 1 ? [8.1, 1.9] : [1.9, 8.1];
  return (
    <g strokeLinecap="round">
      <line x1="2.3" y1={y1 + 0.6} x2="8.5" y2={y2 + 0.6} stroke="#06030f" strokeOpacity=".55" strokeWidth="2.4" />
      <line x1="1.9" y1={y1} x2="8.1" y2={y2} stroke="#9fabc9" strokeWidth="2.1" />
      <line x1="1.9" y1={y1} x2="8.1" y2={y2} stroke="#fff" strokeWidth=".9" />
      <circle cx="1.9" cy={y1} r=".95" fill="#e6b84a" />
      <circle cx="8.1" cy={y2} r=".95" fill="#e6b84a" />
    </g>
  );
}

/** a marble tile */
const Marble = ({ id, vein, odd }: { id: string; vein: number; odd?: boolean }) => (
  <>
    <rect x=".35" y=".35" width="9.3" height="9.3" rx=".9" fill={`url(#${id}${odd ? 'b' : 'a'})`} />
    <path d={VEINS[vein % 4]} fill="none" stroke="#c4b5ff" strokeOpacity=".16" strokeWidth=".32" />
  </>
);

/** a tile outside the floor, in its gold frame */
const Loose = ({ id, t }: { id: string; t: number }) => (
  <>
    <Marble id={id} vein={1} />
    <Mirror t={t} />
    <rect x="-.2" y="-.2" width="10.4" height="10.4" rx="1.2" fill="none" stroke="#e6b84a" strokeWidth=".8" />
  </>
);

const Defs = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#3b2d7a" />
      <stop offset=".55" stopColor="#221952" />
      <stop offset="1" stopColor="#2d2163" />
    </linearGradient>
    <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2d2264" />
      <stop offset=".5" stopColor="#191240" />
      <stop offset="1" stopColor="#251b56" />
    </linearGradient>
  </defs>
);

/** a light as a line: from the lamp over its turns to where it ends */
function pathOf(tiles: readonly number[], from: string): string {
  const n = sizeOf(tiles);
  const { turns, end } = light(tiles, from);
  const [a, b] = [spot(slotOf(from), n, 5), spot(slotOf(end), n, 5)];
  return `M${a.join(' ')}${turns.map(([x, y]) => `L${x * U} ${y * U}`).join('')}L${b.join(' ')}`;
}

function Lamp({ color, dim }: { color: string; dim?: boolean }) {
  return (
    <g className={cx('lxan-lamp', dim && 'dim')}>
      <circle r="5.6" fill={color} opacity=".28" />
      <path d="M-3.9.4Q0 5.2 3.9.4Q2.6-.4 0-.4T-3.9.4Z" fill="#e6b84a" stroke="#5a3c0c" strokeWidth=".3" />
      <path className="lxan-flame" d="M0-5C1.8-2.9 1.7-1.2 0-.4C-1.7-1.2-1.8-2.9 0-5Z" fill={color} stroke="#fff" strokeWidth=".4" />
    </g>
  );
}

const Mural = ({ value, lit }: { value: number; lit?: string }) => (
  <g>
    {lit && <circle className="lxan-halo" r="7.2" fill={lit} />}
    <path d="M-4.3-2.6Q-4.3-4.7-2.2-4.7H2.2Q4.3-4.7 4.3-2.6V4.3H-4.3Z" fill={lit ?? '#1b1238'} stroke="#e6b84a" strokeWidth="1" />
    <text y="2.2" textAnchor="middle" fontSize="6.2" fontWeight="900" fill={lit ? '#14092c' : '#f6d77a'}>
      {value}
    </text>
  </g>
);

/** the floor with its lights, murals and arrows */
function Floor({ s, id }: { s: AainaScene; id: string }) {
  const n = sizeOf(s.tiles);
  const span = n * U;
  const arrows = s.spare !== undefined || !!s.arrows;
  const pad = arrows ? 19.5 : 12;
  const at = s.at ? slotOf(s.at) : null;
  const [dx, dy] = at ? pushDir(at.side) : [0, 0];
  // the pushed line, from the end the tile went in at
  const line = new Set(at ? (n === AAINA_SIZE ? lineCells(at) : Array.from({ length: n }, (_, i) => (dx ? at.index * n + i : i * n + at.index))) : []);
  const far = at ? aainaOpposite(at) : null;
  const slide = { '--sx': `${-dx * U}px`, '--sy': `${-dy * U}px` } as CSSProperties;
  const mark = at && { x: dx ? 0 : at.index * U, y: dx ? at.index * U : 0, width: dx ? span : U, height: dx ? U : span };
  const lights = s.lamps.map((l, seat) => ({ seat, color: PARTY_COLORS[seat], dim: !!s.gone?.includes(seat), d: pathOf(s.tiles, l), end: light(s.tiles, l).end }));
  // two lamps on one way: the lights run side by side
  const beside = (seat: number, end: string) => {
    const other = s.lamps.indexOf(end);
    return other < 0 ? undefined : `translate(${seat < other ? '-.9 -.9' : '.9 .9'})`;
  };
  // the tiles lie under the light, the mirrors on top of it
  const each = (draw: (t: number, i: number, r: number, c: number) => ReactNode, kind: string) =>
    s.tiles.map((t, i) => {
      const [r, c] = [Math.floor(i / n), i % n];
      const moved = line.has(i);
      return (
        <g key={`${kind}${i}${moved ? `.${s.n}` : ''}`} transform={`translate(${c * U} ${r * U})`} data-c={kind === 'tile' ? `${r}${c}` : undefined}>
          <g className={cx(moved && 'lxan-slide')} style={moved ? slide : undefined}>
            {draw(t, i, r, c)}
          </g>
        </g>
      );
    });
  return (
    <svg className={cx('lxan-floor', s.spare !== undefined && 'tray')} viewBox={`${-pad} ${-pad} ${span + 2 * pad} ${span + 2 * pad}`} aria-hidden>
      <Defs id={id} />
      <rect x="-10.6" y="-10.6" width={span + 21.2} height={span + 21.2} rx="4" fill="#150d30" stroke="#b9891c" strokeWidth=".7" />
      <rect x="-1.5" y="-1.5" width={span + 3} height={span + 3} rx="1.8" fill="#0c0720" stroke="#d9a93e" strokeWidth="1.5" />
      {each((_, i, r, c) => <Marble id={id} vein={veinOf(i, 4)} odd={(r + c) % 2 === 1} />, 'tile')}
      {mark && <rect {...mark} className={cx('lxan-line', s.trying && 'trying')} rx="1.2" style={{ '--pc': PARTY_COLORS[s.by ?? 0] } as CSSProperties} />}
      {lights.map((l) => (
        <g key={`${l.seat}${l.d}`} className={cx('lxan-ray', l.dim && 'dim')} stroke={l.color} transform={beside(l.seat, l.end)}>
          <path d={l.d} pathLength={1} strokeOpacity=".24" strokeWidth="3.8" />
          <path d={l.d} pathLength={1} strokeOpacity=".95" strokeWidth="1.6" />
          <path d={l.d} pathLength={1} stroke="#fff" strokeOpacity=".85" strokeWidth=".5" />
        </g>
      ))}
      {each((t) => <Mirror t={t} />, 'mirror')}
      {(['T', 'R', 'B', 'L'] as const).flatMap((side) =>
        Array.from({ length: n }, (_, index) => {
          const name = side + index;
          const seat = s.lamps.indexOf(name);
          const value = s.murals[name];
          return (
            <g key={name} transform={`translate(${spot({ side, index }, n, 5).join(' ')})`} data-s={name} data-l={seat < 0 ? undefined : seat}>
              <rect x="-5" y="-5" width="10" height="10" fill="none" />
              {seat >= 0 && <Lamp color={PARTY_COLORS[seat]} dim={s.gone?.includes(seat)} />}
              {value && <Mural value={value} lit={lights.find((l) => !l.dim && l.end === name)?.color} />}
            </g>
          );
        }),
      )}
      {arrows &&
        (['T', 'R', 'B', 'L'] as const).flatMap((side) =>
          Array.from({ length: (n - 1) / 2 }, (_, k) => {
            const index = 2 * k + 1;
            const name = side + index;
            const [ax, ay] = pushDir(side);
            const shut = s.shut === name && !s.trying;
            // while an arrow is tried, the tile that would drop out lies at the far end
            if (s.trying && far && nameOf(far) === name) return null;
            return (
              <g
                key={name}
                className={cx('lxan-arrow', shut ? 'shut' : s.at === name ? 'picked' : ((s.turn === 0 && !s.round) || s.arrows) && 'can')}
                style={{ '--pc': s.trying ? '#f6c453' : PARTY_COLORS[s.by ?? 0] } as CSSProperties}
                transform={`translate(${spot({ side, index }, n, 14).join(' ')})`}
                data-a={name}
              >
                <circle r="5" />
                <path transform={`rotate(${(Math.atan2(ay, ax) * 180) / Math.PI})`} d="M-1.6-2.7L1.5 0L-1.6 2.7" />
                {shut && <path className="slash" d="M-3.4 3.4L3.4-3.4" />}
              </g>
            );
          }),
        )}
      {far && s.out !== undefined && (
        <g key={`out${s.n}`} transform={`translate(${spot(far, n, 14).map((v) => v - 5).join(' ')})`} data-k="out">
          <g className={cx('lxan-out', s.trying && 'trying')} style={slide}>
            <Loose id={id} t={s.out} />
          </g>
        </g>
      )}
    </svg>
  );
}

/** what a tried push would give, as in the game's tray: me first, then the others who get points */
const words = (s: AainaScene) =>
  gains(s).flatMap((v, seat) => (seat === 0 ? [{ seat, text: v ? `+${v} for you` : 'Nothing for you' }] : v ? [{ seat, text: `+${v} for ${NAMES[seat]}` }] : []));

/** the tile in hand under the floor, with Flip and Push on your turn (and just after your push, switched off) */
function Tray({ s, id }: { s: AainaScene; id: string }) {
  const seat = s.turn ?? 0;
  const spare = s.spare ?? 0;
  return (
    <div className="lxan-tray" style={{ '--pc': PARTY_COLORS[seat] } as CSSProperties}>
      <svg key={`${spare}.${s.trying ? 0 : s.n}`} className="lxan-spare" viewBox="-.7 -.7 11.4 11.4" data-k="spare" aria-hidden>
        <Loose id={id} t={spare} />
      </svg>
      <span className="lxan-text">
        {s.trying ? (
          words(s).map((w) => (
            <b key={w.seat} style={{ color: w.text[0] === '+' ? PARTY_COLORS[w.seat] : '#cfc6e6' }}>
              {w.text}
            </b>
          ))
        ) : (
          <>
            <b>Spare tile</b>
            <small>{s.round ?? (seat ? `${NAMES[seat]}’s turn` : 'Your turn')}</small>
          </>
        )}
      </span>
      {(seat === 0 || s.by === 0) && !s.round && (
        <>
          <span className={cx('lxan-key', !spare && 'no', (!spare || seat !== 0) && 'off')} data-k="flip">
            <i>🔄</i>
            <span>{spare ? 'Flip' : 'No flip'}</span>
          </span>
          <span className={cx('lxan-key push', !s.trying && 'off')} data-k="push">
            Push
          </span>
        </>
      )}
    </div>
  );
}

export function AainaScenes({ scene }: { scene: AainaScene }) {
  const id = `lxan${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <div className="lxan">
      <Floor s={scene} id={id} />
      {scene.spare !== undefined && <Tray s={scene} id={id} />}
    </div>
  );
}
