// Carrom's samples: the game's board, small, with bigger coins. Every shot runs on the game's own physics and the server's own rules for a shot
import '../../styles/learn-carrom.css';
import { memo, useContext, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { CARROM, CARROM_SIDES, CarromSim, POCKETS, launchOf, startCoins, strikerFits, strikerSpot, type CarromCoin, type CarromSide } from '../../carrom';
import { PULL_DEAD, PULL_FULL, SOFT_TOP, ShotOverlay, type Pt, type ShotAim, type ShotControls } from '../../games/carrom/shotKit';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { boardPoints, resolveShot, type CarromOutcome, type QueenState } from '../../offline/engine/games/carrom/rules';
import type { CarromMode } from '../../types';
import { Pace } from '../player';

/** x 0..1 along the player's line, the direction (to the right, into the board) and the power 0..1. Plain numbers: every phone gets the same shot */
export type Shot = [x: number, right: number, ahead: number, power: number];

/** one piece's way in a shot: ms, x, y */
type Way = { id: string; at: [number, number, number][]; pocket: number | null };

interface Played {
  seat: number;
  shot: Shot;
  ways: Way[];
  /** the shot's time, and how much slower or faster it is shown */
  ms: number;
  pace: number;
  out: CarromOutcome;
  pocketed: string[];
  /** the game shot because the time was up */
  auto: boolean;
}

export interface CarromScene {
  mode: CarromMode;
  /** 2 to 4 players: seat 0 (you) is at the bottom, the others go round */
  players: number;
  /** the coins on the board, after the rules put any back */
  coins: CarromCoin[];
  /** what each seat has pocketed */
  potted: string[][];
  queen: QueenState;
  /** who shoots next */
  turn?: number;
  /** the striker waits on the line of the seat that shoots */
  wait?: number;
  /** your aim: the dots, and Shoot can be tapped */
  aim?: Shot;
  /** the finger pulls back from this point (the aim grows with it) */
  pull?: [number, number];
  /** the pull went back to its ring: nothing is shot */
  cancel?: boolean;
  /** the real buttons under the board that this step is about: `on` is lit */
  dock?: { keys: string[]; on?: string };
  /** the shot that led here */
  play?: Played;
  /** the coins in their real size */
  real?: boolean;
  /** what each coin is worth stands under it (Points) */
  worth?: Record<'w' | 'b' | 'q', number>;
  /** you have the black coins */
  black?: boolean;
  /** seats that have left the game */
  gone?: number[];
  chip?: string;
  /** Lift to shoot is on: there is no Shoot button */
  quick?: boolean;
}

/** selectors: a coin on the board, a pocket (0 top left, then clockwise), a player's name, a pocketed coin beside a name, the Shoot button */
export const coin = (id: string): string => `[data-c="${id}"]`;
export const pocket = (n: number): string => `[data-p="${n}"]`;
export const name = (seat: number): string => `[data-n="${seat}"]`;
export const pot = (seat: number, id: string): string => `[data-n="${seat}"] ~ .lxcar-pot [data-m="${id}"]`;
export const SHOOT = '.lxcar-shoot em';
/** the words on the real buttons, and a button's selector */
export const SOFT = '🐢 Soft';
export const FULL = '💥 Full';
export const LIFT = 'Lift to shoot';
export const button = (text: string): string => `[data-key="${text}"]`;
/** a side's line, by seat (0 is yours) */
export const line = (seat: number): string => `[data-l="${seat}"]`;

const IDS = (c: 'W' | 'B') => Array.from({ length: 9 }, (_, i) => `${c}${i + 1}`);
type Spots = [number, number][];

/** a board with these coins; the others are pocketed (each colour by its own seat, the queen by `queen`) */
export function table(w: Spots, b: Spots, q: [number, number] | null, more: Partial<CarromScene> = {}): CarromScene {
  const put = (list: Spots, c: 'w' | 'b'): CarromCoin[] => list.map(([x, y], i) => ({ id: `${c.toUpperCase()}${i + 1}`, c, x, y }));
  const coins: CarromCoin[] = [...put(w, 'w'), ...put(b, 'b'), ...(q ? [{ id: 'Q', c: 'q' as const, x: q[0], y: q[1] }] : [])];
  const off = (c: 'W' | 'B') => IDS(c).filter((id) => !coins.some((k) => k.id === id));
  const queen = more.queen ?? { state: 'board', by: null };
  const potted = [off('W'), off('B')].map((ids, seat) => [...ids, ...(queen.by === String(seat) ? ['Q'] : [])]);
  return { mode: 'classic', players: 2, coins, potted, queen, turn: 0, wait: 0.5, ...more };
}

/** the start of a board */
export const opening = (more: Partial<CarromScene> = {}): CarromScene => ({ mode: 'classic', players: 2, coins: startCoins(), potted: [[], [], [], []], queen: { state: 'board', by: null }, turn: 0, wait: 0.5, real: true, ...more });

/** you aim: the dots show the way */
export const aim = (s: CarromScene, shot: Shot, more: Partial<CarromScene> = {}): CarromScene => ({ ...s, play: undefined, turn: 0, wait: shot[0], aim: shot, ...more });

/** the same board at rest: the striker waits on the line of the one who shoots */
export const rest = (s: CarromScene, more: Partial<CarromScene> = {}): CarromScene => ({ ...s, play: undefined, aim: undefined, wait: 0.5, ...more });

/** the pieces are drawn bigger than they are, so that a small board is easy to read */
const BIG = 1.6;

/** a coin that came back gets a spot beside the others: the bigger coins need more room than the real ones */
function apart(coins: CarromCoin[], back: string[]): CarromCoin[] {
  const min = 2 * CARROM.coinR * BIG;
  const out = coins.filter((c) => !back.includes(c.id));
  for (const c of coins.filter((k) => back.includes(k.id))) {
    const free = (x: number, y: number) => out.every((k) => Math.hypot(k.x - x, k.y - y) >= min);
    let at: [number, number] = [c.x, c.y];
    for (let i = 0; i < 160 && !free(...at); i++) at = [0.5 + Math.cos((i * Math.PI) / 6) * 0.01 * (1 + Math.floor(i / 12)), 0.5 + Math.sin((i * Math.PI) / 6) * 0.01 * (1 + Math.floor(i / 12))];
    out.push({ ...c, x: at[0], y: at[1] });
  }
  return out;
}

/** where the first pocket falls on the clock (ms), so that the "+1" leaves with the coin */
const POCKET_MS = 620;
const LONGEST = 2600;

/** a seat shoots: the real physics, then the server's rules (coins put back, queen, foul, who is next) */
export function shoot(s: CarromScene, seat: number, shot: Shot, auto = false): CarromScene {
  const side = CARROM_SIDES[s.players as 2 | 3 | 4][seat];
  if (!strikerFits(s.coins, side, shot[0])) throw new Error('the striker sits on a coin');
  const sim = new CarromSim(s.coins, launchOf(side, ...shot));
  const ways: Way[] = sim.ids.map((id) => ({ id, at: [], pocket: null }));
  const note = () => sim.pieces().forEach((p, i) => ways[i].at.push([sim.ms, p.x, p.y]));
  note();
  while (!sim.done) {
    sim.advance(sim.ms + 10);
    note();
  }
  const res = sim.result();
  const falls = res.events.filter((e) => e.kind === 'pocket');
  for (const e of falls) {
    const w = ways.find((k) => k.id === e.id)!;
    w.pocket = e.pocket!;
    w.at = [...w.at.filter(([t]) => t < e.t), [e.t, ...(POCKETS[e.pocket!] as [number, number])]];
  }
  const classic = s.mode === 'classic';
  const color = classic ? (seat % 2 === (s.black ? 1 : 0) ? 'w' : 'b') : null;
  const out = resolveShot(s.mode, String(seat), color, s.coins, s.queen, res);
  const potted = s.potted.map((list) => list.filter((id) => !out.returned.includes(id)));
  potted[seat] = [...potted[seat], ...out.kept];
  const other = (seat + 1) % s.players;
  potted[other] = [...potted[other], ...out.given];
  for (const list of potted) list.sort((a, c) => Number(a === 'Q') - Number(c === 'Q'));
  const first = falls[0]?.t ?? Math.min(res.ms, 1100);
  const pace = Math.min(Math.max(0.6, Math.min(2, POCKET_MS / first)), LONGEST / res.ms);
  return {
    ...s,
    aim: undefined,
    pull: undefined,
    coins: s.real ? out.coins : apart(out.coins, out.returned),
    queen: out.queen,
    potted,
    turn: out.cleared ? undefined : out.again ? seat : other,
    wait: undefined,
    play: { seat, shot, ways: ways.filter((w) => w.pocket !== null || w.at.some(([, x, y]) => Math.abs(x - w.at[0][1]) + Math.abs(y - w.at[0][2]) > 0.004)), ms: res.ms, pace, out, pocketed: res.pocketed, auto },
  };
}

/** the winner's points for a finished board, as the server counts them */
export const pointsFor = (s: CarromScene, winner: 'w' | 'b', queenIsTheirs: boolean): number => boardPoints(s.coins, winner, queenIsTheirs);

/** how many coins each seat has pocketed (the queen is not one of them) */
export const pocketedBy = (s: CarromScene): number[] => s.potted.slice(0, s.players).map((ids) => ids.filter((id) => id !== 'Q').length);

/* ---------- the picture: 100 units a side, a wooden frame round it ---------- */
const K = 100;
const FRAME = 8;
const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
const kindOf = (id: string): string => (id === 'S' ? 's' : id === 'Q' ? 'q' : id[0].toLowerCase());
const pct = (v: number) => `${((v * K + FRAME) / (K + 2 * FRAME)) * 100}%`;
const spot = (x: number, y: number): string => `translate(${(x * K).toFixed(2)}px, ${(y * K).toFixed(2)}px)`;

/** one side's line with its red ends and the arrow to the corner */
function Line({ turn }: { turn: number }) {
  const { baseAt, baseFrom, baseTo, baseLines, baseCircleR: r } = CARROM;
  const [l, m] = [baseFrom - r, baseTo + r];
  return (
    <g transform={`rotate(${turn} 0.5 0.5)`} stroke="#2b1a0e" strokeWidth="0.004" fill="none">
      <path d={`M${l} ${1 - baseLines[0]}H${m}M${l} ${1 - baseLines[1]}H${m}M0.765 0.765L0.9 0.9M0.755 0.8A0.032 0.032 0 1 1 0.8 0.755`} />
      <circle cx={l} cy={1 - baseAt} r={r} fill="#b71c1c" />
      <circle cx={m} cy={1 - baseAt} r={r} fill="#b71c1c" />
    </g>
  );
}

const Art = memo(function Art() {
  const [f, r] = [FRAME / K, CARROM.pocketR * 1.36];
  return (
    <g transform={`scale(${K})`}>
      <defs>
        <linearGradient id="lxcar-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a3818" />
          <stop offset="0.5" stopColor="#43200d" />
          <stop offset="1" stopColor="#241107" />
        </linearGradient>
        <radialGradient id="lxcar-birch" cx="0.45" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#fbeccc" />
          <stop offset="0.65" stopColor="#efd6a6" />
          <stop offset="1" stopColor="#d9b780" />
        </radialGradient>
        <radialGradient id="lxcar-hole" cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.65" stopColor="#0d0805" />
          <stop offset="1" stopColor="#4a2e18" />
        </radialGradient>
        {[['w', '#fffdf5', '#f0dfbd', '#bf9e6b'], ['b', '#6b5a4c', '#2a211b', '#0b0806'], ['q', '#ffa0a0', '#d8202b', '#7c0b12'], ['s', '#ffffff', '#e3ebf6', '#93a6c0']].map(([k, a, b, c]) => (
          <radialGradient key={k} id={`lxcar-${k}`} cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor={a} />
            <stop offset="0.5" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </radialGradient>
        ))}
      </defs>
      <rect x={-f} y={-f} width={1 + 2 * f} height={1 + 2 * f} rx="0.035" fill="url(#lxcar-frame)" />
      <rect x={-f + 0.006} y={-f + 0.006} width={1 + 2 * f - 0.012} height={1 + 2 * f - 0.012} rx="0.03" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="0.005" />
      <rect x="-0.012" y="-0.012" width="1.024" height="1.024" fill="#120803" />
      <rect width="1" height="1" fill="url(#lxcar-birch)" />
      {[0.08, 0.2, 0.33, 0.46, 0.6, 0.72, 0.88].map((g, i) => (
        <path key={g} d={`M0 ${g}C0.3 ${g - 0.012 + (i % 3) * 0.006} 0.6 ${g + 0.014} 1 ${g - 0.004}`} stroke="#a77b45" strokeOpacity="0.14" strokeWidth="0.006" fill="none" />
      ))}
      {[0, 90, 180, 270].map((a) => (
        <Line key={a} turn={a} />
      ))}
      <circle cx="0.5" cy="0.5" r={CARROM.ringR} fill="none" stroke="#2b1a0e" strokeWidth="0.004" />
      <circle cx="0.5" cy="0.5" r={CARROM.ringR - 0.012} fill="none" stroke="#b71c1c" strokeOpacity="0.85" strokeWidth="0.005" />
      <path d="M0.5 0.41L0.518 0.482L0.59 0.5L0.518 0.518L0.5 0.59L0.482 0.518L0.41 0.5L0.482 0.482Z" fill="#b71c1c" fillOpacity="0.2" stroke="#b71c1c" strokeOpacity="0.55" strokeWidth="0.003" />
      {POCKETS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r * 1.12} fill="#1a0d05" />
          <circle cx={x} cy={y} r={r} fill="url(#lxcar-hole)" />
          <circle cx={x} cy={y} r={r * 1.1} fill="none" stroke="#e0c08a" strokeOpacity="0.4" strokeWidth="0.004" />
        </g>
      ))}
    </g>
  );
});

const EDGE: Record<string, string> = { w: '#8d6a35', b: '#000', q: '#5c060c', s: '#4d6488' };
const RING: Record<string, string> = { w: '#b8935c', b: '#6f5b4b', q: '#ff8a80', s: '#7e95b6' };

/** a coin or the striker round the origin */
function Disc({ kind, big = BIG }: { kind: string; big?: number }) {
  const r = (kind === 's' ? CARROM.strikerR : CARROM.coinR) * K * big;
  return (
    <>
      <circle cx={r * 0.1} cy={r * 0.18} r={r} fill="#000" opacity="0.35" />
      <circle r={r} fill={`url(#lxcar-${kind})`} stroke={EDGE[kind]} strokeWidth={r * 0.09} />
      <circle r={r * 0.7} fill="none" stroke={RING[kind]} strokeWidth={r * 0.1} opacity="0.85" />
      <circle r={r * 0.4} fill="none" stroke={RING[kind]} strokeWidth={r * 0.08} opacity="0.6" />
      <ellipse cx={-r * 0.32} cy={-r * 0.42} rx={r * 0.42} ry={r * 0.22} fill="#fff" opacity={kind === 'b' ? 0.35 : 0.6} transform={`rotate(-30 ${-r * 0.32} ${-r * 0.42})`} />
    </>
  );
}

/** a shot as the real aim drawing wants it (dots, power ring), pulled `k` of the way */
function aimOf([x, right, ahead, power]: Shot, scene: CarromScene, k: number): ShotAim {
  const len = Math.hypot(right, ahead);
  const from = scene.pull ? { x: scene.pull[0], y: scene.pull[1] } : null;
  return { phase: from ? 'pull' : 'set', x, dir: { x: right / len, y: -ahead / len }, t: (scene.dock?.on === SOFT ? power / SOFT_TOP : Math.pow(power, 1 / 2.2)) * k, cancel: !!from && k < 0.04, from };
}

/** the finger on the board while it pulls back */
function pulled(scene: CarromScene, k: number): Pt {
  const a = aimOf(scene.aim!, scene, k);
  const len = a.cancel ? 0 : PULL_DEAD + a.t * (PULL_FULL - PULL_DEAD);
  return { x: scene.pull![0] - a.dir!.x * len, y: scene.pull![1] - a.dir!.y * len };
}

/** the pull as a small film: 0 at the ring, 1 at its end (standing still: its last picture) */
function usePull(scene: CarromScene): number {
  const end = scene.cancel ? 0 : 1;
  const [k, setK] = useState(end);
  const pace = useContext(Pace);
  useLayoutEffect(() => {
    setK(end);
    if (!scene.pull || reducedMotion()) return;
    let frame = 0;
    const began = performance.now();
    const go = (now: number) => {
      const t = Math.min(1, Math.max(0, ((now - began) * pace - 450) / 1300));
      const soft = t * t * (3 - 2 * t);
      setK(scene.cancel ? 1 - soft : soft);
      if (t < 1) frame = requestAnimationFrame(go);
    };
    setK(1 - end);
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [scene, end, pace]);
  return k;
}

const LEAD = 180;
/** every few points of a way, as a line */
const lineOf = (w: Way): string => w.at.filter((_, i) => i % 3 === 0 || i === w.at.length - 1).map(([, x, y], i) => `${i ? 'L' : 'M'}${(x * K).toFixed(1)} ${(y * K).toFixed(1)}`).join('');

/** a player's name on the frame, with the colour of their coins and what they have pocketed */
function Seat({ scene, seat, side }: { scene: CarromScene; seat: number; side: CarromSide }) {
  const classic = scene.mode === 'classic';
  const white = seat % 2 === (scene.black ? 1 : 0);
  const { play } = scene;
  /** when this coin falls: it shows up beside the name then */
  const fell = (id: string): CSSProperties | undefined => {
    const way = play?.ways.find((w) => w.id === id && w.pocket !== null);
    return way ? ({ '--fell': `${Math.round(LEAD + way.at[way.at.length - 1][0] * play!.pace)}ms` } as CSSProperties) : undefined;
  };
  return (
    <div className={cx('lxcar-seat', `s-${side}`, scene.turn === seat && 'k-turn', scene.gone?.includes(seat) && 'k-gone')}>
      <b data-n={seat}>
        {classic && <i className={cx('lxcar-mini', white ? 'k-w' : 'k-b')} />}
        <span>{NAMES[seat]}</span>
      </b>
      {side % 2 === 0 && (
        <span className="lxcar-pot">
          {(scene.potted[seat] ?? []).map((id) => (
            <i key={id} data-m={id} className={cx('lxcar-mini', `k-${kindOf(id)}`, fell(id) && 'k-new')} style={fell(id)} />
          ))}
        </span>
      )}
    </div>
  );
}

export function CarromScenes({ scene }: { scene: CarromScene }) {
  const box = useRef<HTMLDivElement>(null);
  const k = usePull(scene);
  const { play, players } = scene;
  const sides = CARROM_SIDES[players as 2 | 3 | 4];
  // the pieces roll their way; standing still they are already there
  useLayoutEffect(() => {
    if (!play || !box.current || reducedMotion()) return;
    const films = play.ways.flatMap((w) => {
      const el = box.current!.querySelector<SVGGElement>(`[data-w="${w.id}"]`);
      if (!el || typeof el.animate !== 'function') return [];
      const frames: Keyframe[] = w.at.map(([t, x, y]) => ({ offset: t / play.ms, transform: spot(x, y), opacity: 1 }));
      const [t, x, y] = w.at[w.at.length - 1];
      if (w.pocket !== null) frames.push({ offset: Math.min(1, (t + 160) / play.ms), transform: `${spot(x, y)} scale(0.8)`, opacity: 0.55 });
      if (frames[frames.length - 1].offset !== 1) frames.push({ ...frames[frames.length - 1], offset: 1 });
      return [el.animate(frames, { duration: play.ms * play.pace, delay: LEAD, fill: 'backwards' })];
    });
    return () => films.forEach((f) => f.cancel());
  }, [play]);

  const big = scene.real ? 1 : BIG;
  const rolled = new Set(play?.ways.map((w) => w.id));
  const back = new Set(play?.out.returned);
  const stands = scene.coins.filter((c) => back.has(c.id) || !rolled.has(c.id));
  const waits = scene.wait === undefined || scene.turn === undefined ? null : strikerSpot(sides[scene.turn], scene.wait);
  const mine = scene.turn === 0 && !!scene.aim && !scene.cancel;
  const shot = !!play && play.seat === 0 && !play.auto;
  const hand = scene.pull ? pulled(scene, k) : null;
  const after = play ? LEAD + play.ms * play.pace : 0;
  return (
    <div ref={box} className="lxcar" style={{ '--after': `${Math.round(after)}ms` } as CSSProperties}>
      <svg viewBox={`${-FRAME} ${-FRAME} ${K + 2 * FRAME} ${K + 2 * FRAME}`} aria-hidden>
        <Art />
        {play && (
          <g key={`${play.seat}-${play.shot.join()}`} className="lxcar-ways">
            {/* the break moves everything: only the striker's way then */}
            {play.ways.filter((w) => play.ways.length < 8 || w.id === 'S').map((w) => (
              <g key={w.id} className={`k-${kindOf(w.id)}`}>
                <path d={lineOf(w)} />
                <circle cx={w.at[0][1] * K} cy={w.at[0][2] * K} r={(w.id === 'S' ? CARROM.strikerR : CARROM.coinR) * K * big} />
              </g>
            ))}
          </g>
        )}
        {play?.ways.map((w) => {
          const [, x, y] = w.at[w.at.length - 1];
          const inside = w.pocket !== null;
          return (
            <g key={w.id} data-w={w.id} data-c={inside ? undefined : w.id} style={{ transform: inside ? `${spot(x, y)} scale(0.8)` : spot(x, y), opacity: inside ? 0.55 : 1 }}>
              <Disc kind={kindOf(w.id)} big={big} />
            </g>
          );
        })}
        {stands.map((c) => (
          <g key={c.id} transform={`translate(${c.x * K} ${c.y * K})`}>
            <g data-c={c.id} className={back.has(c.id) ? 'lxcar-back' : undefined}>
              <Disc kind={c.c} big={big} />
            </g>
          </g>
        ))}
        {waits && (
          <g data-c="S" transform={`translate(${waits[0] * K} ${waits[1] * K})`}>
            <Disc kind="s" big={big} />
          </g>
        )}
        {hand && <path className="lxcar-pull" d={`M${scene.pull![0] * K} ${scene.pull![1] * K}L${hand.x * K} ${hand.y * K}`} />}
        {hand && <circle className="lxcar-ring" cx={scene.pull![0] * K} cy={scene.pull![1] * K} r={PULL_DEAD * K} />}
        {scene.turn === 0 && waits && <ShotOverlay c={{ aim: scene.aim ? aimOf(scene.aim, scene, k) : { phase: 'idle', x: scene.wait ?? 0.5, dir: null, t: 0, cancel: false, from: null }, power: (scene.aim?.[3] ?? 0) * k, blocked: false } as unknown as ShotControls} k={K} />}
      </svg>
      {POCKETS.map(([x, y], i) => (
        <i key={i} data-p={i} className="lxcar-at" style={{ left: pct(x), top: pct(y) }} />
      ))}
      {sides.map((side, seat) => {
        const [x, y] = strikerSpot(side, seat === 0 ? (scene.wait ?? 0.5) : 0.5);
        return <i key={seat} data-l={seat} className="lxcar-at k-dot" style={{ left: pct(x), top: pct(y) }} />;
      })}
      {scene.worth &&
        scene.coins.map((c) => (
          <span key={c.id} className="lxcar-worth" style={{ left: pct(c.x), top: pct(c.y + 0.075) }}>
            {scene.worth![c.c]}
          </span>
        ))}
      {sides.map((side, seat) => (
        <Seat key={seat} scene={scene} seat={seat} side={side} />
      ))}
      {(mine || shot) && !scene.quick && (
        <span className={cx('lxcar-shoot', shot && scene.turn !== 0 && 'k-done')}>
          <span>🎯 Shoot</span>
          <em />
        </span>
      )}
      {scene.chip && <span className="lxcar-chip">{scene.chip}</span>}
      {scene.dock && (
        <span className="lxcar-dock">
          {scene.dock.keys.map((key) => (
            <span key={key} data-key={key} className={cx(key.length === 1 && 'k-sign', key === LIFT && 'k-tick', key === scene.dock!.on && 'k-on')}>
              {key}
            </span>
          ))}
        </span>
      )}
      {hand && (
        <span className={cx('lxcar-hand', scene.cancel && 'k-off')} style={{ left: pct(hand.x), top: pct(hand.y) }} aria-hidden>
          👆
        </span>
      )}
    </div>
  );
}
