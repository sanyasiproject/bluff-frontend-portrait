// Sadak Sprint's sample road: every drive goes through the game's own steps (sprintStep), so each speed, tank, hit and place is the real one. The road runs like in the app it is in: to the right in Wide, up in Upright
import '../../styles/learn-sprint.css';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { APP_VARIANT } from '../../art/appVariant';
import { cx } from '../../lib/cards';
import { isSprintPower, PARTY_COLORS, SPRINT_CRUISE, SPRINT_GAS, SPRINT_HIT, SPRINT_HZ, SPRINT_JUMP_STEPS, SPRINT_LENGTHS, sprintStartCar, sprintStartLane, sprintStep, type SprintCar, type SprintHeld, type SprintItem, type SprintItemKind, type SprintPower } from '../../types';
import { calmMotion } from '../Overlay';

const UP = APP_VARIANT === 'upright';
export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
/** the samples drive halfway through a normal race (cm) */
export const HALF = SPRINT_LENGTHS.normal / 2;

/** a player's controls during a drive; left out: the lane stays, no pedal */
export interface Controls {
  lane?: number;
  gas?: boolean;
  nitro?: boolean;
  /** Power pressed at once */
  use?: boolean;
}
/** one moment of a drive: how far, sideways, turned (degrees), in the air (0 to 1) */
type Moment = [d: number, x: number, turn: number, air: number];

export interface SprintScene {
  /** everyone's car as the game works it out, by seat */
  cars: SprintCar[];
  items: SprintItem[];
  /** how the cars came here from the picture before, step by step */
  way?: Moment[][];
  /** what my car drove into on that way: the item and when (step) */
  met?: { item: SprintItem; at: number; saved?: boolean }[];
  /** cans taken and cones knocked away, up to now */
  gone?: SprintItem[];
  /** cars turning on oil now, by seat */
  oily?: boolean[];
  /** my pedals now */
  on?: Controls;
  /** the half of the road that was tapped: 0 or 2 */
  half?: number;
  /** a Super powers race: Nitro and Power beside Gas */
  powers?: boolean;
  /** the countdown: 3, 2, 1, and 0 for GO! */
  count?: number;
  /** seconds till the race ends for all */
  ends?: number;
  /** seats that walked out, first gone first */
  left?: number[];
  /** the places with times and distances */
  list?: boolean;
  /** seats played by the computer */
  bots?: number[];
  /** the three lengths of a race instead of the road */
  lengths?: boolean;
}

export const kmh = (speed: number): number => Math.round((speed * SPRINT_HZ * 3.6) / 100);
/** everyone's speed in km/h */
export const speeds = (s: SprintScene): number[] => s.cars.map((c) => kmh(c.speed));
/** how far a is ahead of b, in metres */
export const metres = (s: SprintScene, a = 1, b = 0): number => Math.round((s.cars[a].d - s.cars[b].d) / 100);
export const thing = (kind: SprintItemKind, ahead: number, lane: number, from = HALF): SprintItem => ({ at: from + ahead, lane, kind });

/** a car on the road: how far from halfway (cm), its lane, driving by itself or at full Gas */
export function carAt(ahead: number, lane: number, gas = false, more: Partial<SprintCar> = {}): SprintCar {
  return { ...sprintStartCar(lane, 'normal'), d: HALF + ahead, speed: gas ? SPRINT_GAS : SPRINT_CRUISE, ...more };
}
/** a road with these cars; each car knows which items are still ahead */
export function road(cars: SprintCar[], items: SprintItem[] = [], more: Partial<SprintScene> = {}): SprintScene {
  const all = [...items].sort((a, b) => a.at - b.at);
  return { items: all, cars: cars.map((c) => ({ ...c, next: all.filter((i) => i.at <= c.d).length })), ...more };
}
/** the start of a race with this many players */
export const grid = (players: number, more: Partial<SprintScene> = {}): SprintScene =>
  road(Array.from({ length: players }, (_, i) => sprintStartCar(sprintStartLane(i, players), 'normal')), [], more);

/** a car on oil turns once round, one that hit something shakes */
const spun = (spin: number) => (spin > 0 ? 360 - 330 * (spin / SPRINT_HIT.oil.spin) : 0);
const airOf = (c: SprintCar) => (c.jump > 0 ? Math.max(0.35, Math.sin(Math.PI * (1 - c.jump / SPRINT_JUMP_STEPS))) : 0);

/** drive on for this many steps (20 a second), or until my car meets something */
export function drive(s: SprintScene, steps: number | 'meet', ctl: Controls[] = []): SprintScene {
  const cars = s.cars.map((c) => ({ ...c }));
  const oily = cars.map((_, i) => !!s.oily?.[i]);
  const knock = cars.map(() => -9);
  const way: Moment[][] = cars.map((c) => [[c.d, c.x, 0, airOf(c)]]);
  const met: NonNullable<SprintScene['met']> = [];
  for (let k = 0; k < (steps === 'meet' ? 80 : steps) && !(steps === 'meet' && met.length); k++) {
    cars.forEach((c, seat) => {
      const was = { ...c };
      const u = ctl[seat] ?? {};
      if (!s.left?.includes(seat)) sprintStep(s.items, SPRINT_LENGTHS.normal, c, u.lane ?? c.lane, !!u.nitro, !!u.gas, !!u.use && k === 0);
      const lane = Math.floor((c.x + 50) / 100);
      // in the air (Jump) a car meets nothing
      for (const it of was.jump > 0 || c.jump > 0 ? [] : s.items.slice(was.next, c.next).filter((i) => i.lane === lane)) {
        const hit = c.hits > was.hits;
        if (hit) [oily[seat], knock[seat]] = [it.kind === 'oil', k];
        if (seat === 0) met.push({ item: it, at: k + 1, saved: !hit && !isSprintPower(it.kind) });
      }
      if (c.spin === 0) oily[seat] = false;
      const since = k - knock[seat];
      way[seat].push([c.d, c.x, oily[seat] ? spun(c.spin) : since < 7 ? Math.sin(since * 1.7 + 0.6) * 13 * (1 - since / 7) : 0, airOf(c)]);
    });
  }
  const me = ctl[0] ?? {};
  const half = me.lane === undefined || me.lane === s.cars[0].lane ? undefined : me.lane > s.cars[0].lane ? 2 : 0;
  const gone = [...(s.gone ?? []), ...met.map((m) => m.item).filter((i) => i.kind === 'cone' || isSprintPower(i.kind))];
  return { ...s, cars, oily, way, met, gone, on: me, half, count: undefined };
}
/** the same moment, standing still, with something more to show */
export const still = (s: SprintScene, more: Partial<SprintScene> = {}): SprintScene => ({ ...s, way: undefined, met: undefined, half: undefined, ...more });

/** places as the server gives them: home first by step, then by distance; the same step or distance shares; who walked out comes last, a later one higher */
export function places(s: SprintScene): number[] {
  const gone = s.left ?? [];
  const ahead = (a: SprintCar, b: SprintCar) => (a.finish !== null ? b.finish === null || a.finish < b.finish : b.finish === null && a.d > b.d);
  const inRace = s.cars.filter((_, i) => !gone.includes(i));
  return s.cars.map((c, i) => (gone.includes(i) ? s.cars.length - gone.indexOf(i) : 1 + inRace.filter((o) => ahead(o, c)).length));
}

/** the numbers on the cars while they race: no ties, the seat decides as in the app */
export const live = (s: SprintScene): number[] => places(s).map((p, i, all) => (s.cars[i].finish === null ? p + all.slice(0, i).filter((q) => q === p).length : p));

/* ---------- what steps point at ---------- */
export const car = (seat: number): string => `[data-car="${seat}"]`;
export const item = (i: number): string => `[data-thing="${i}"]`;
/** where a finger taps to go to that side: 0 or 2 */
export const side = (lane: 0 | 2): string => `[data-side="${lane}"]`;
/** beside my car, clear of its number: where signs show */
export const BESIDE = '[data-beside]';
export const free = (i: number): string => `[data-free="${i}"]`;
export const GAS = '[data-gas]';
export const NITRO = '[data-nitro]';
export const POWER = '[data-power]';
/** the finger lands beside a pedal's word, so it stays readable */
export const press = (pedal: string): string => `${pedal} [data-tap]`;
export const PATH = '[data-path]';
export const ENDS = '[data-ends]';
export const row = (i: number): string => `[data-row="${i}"]`;

/* ---------- the drawing: along the road (0 at the back) and across it, turned as a whole in Upright ---------- */
/** the picture along the road and across it, one lane, my car's front */
const LONG = 242;
const WIDE = UP ? 326 : 272;
const LANE = 76;
const FRONT = 88;
/** picture units for 1 cm of road, and the size of a car */
const K = 0.03;
const CAR = { l: 64, w: 34 };
const acrossOf = (x: number) => WIDE / 2 + (x / 100 - 1) * LANE;
/** words and little pictures stand upright in both apps */
const Upright = ({ children }: { children: ReactNode }) => <g transform={UP ? 'rotate(90)' : undefined}>{children}</g>;

const POWERS: Record<SprintPower, { icon: string; color: string; name: string }> = {
  nitro: { icon: '⛽', color: '#1565c0', name: 'Nitro' },
  shield: { icon: '🛡️', color: '#00796b', name: 'Shield' },
  jump: { icon: '🦘', color: '#7b1fa2', name: 'Jump' },
  turbo: { icon: '🚀', color: '#d84315', name: 'Turbo' },
};

/** a cone, oil, a pothole or a can, from above */
function Thing({ kind }: { kind: SprintItemKind }) {
  if (kind === 'cone')
    return (
      <g transform="translate(13 0)">
        <rect x={-11} y={-9} width={26} height={26} rx={4} fill="#000" opacity={0.3} />
        <rect x={-13} y={-13} width={26} height={26} rx={5} fill="#c43d00" />
        <circle r={10.6} fill="#ff6d00" />
        <circle r={6.8} fill="none" stroke="#fff" strokeWidth={3.1} />
        <circle cx={-1} cy={-1} r={2.8} fill="#ffab40" />
      </g>
    );
  if (kind === 'oil')
    return (
      <g transform={UP ? 'translate(19 0) rotate(90)' : 'translate(32 0)'}>
        <g fill="#08080c">
          <ellipse rx={32} ry={18} />
          <ellipse cx={-18} cy={6} rx={17} ry={13} />
          <ellipse cx={19} cy={-5} rx={15} ry={12} />
          <ellipse cx={7} cy={13} rx={13} ry={9} />
        </g>
        <path d="M-21-2Q-8-15 15-9" fill="none" stroke="#8c5aff" strokeWidth={3.4} strokeLinecap="round" />
        <path d="M-15 2Q-3-8 14-3" fill="none" stroke="#00e6c8" strokeWidth={2.6} strokeLinecap="round" />
      </g>
    );
  if (kind === 'pit')
    return (
      <g transform={UP ? 'translate(17 0) rotate(90)' : 'translate(25 0)'} strokeLinecap="round">
        <path d="M23-4L33-10M-24 5L-34 12M1-17L4-24" stroke="#bdaa96" strokeWidth={2} />
        <path d="M-25 0Q-23-18 0-16Q25-18 24 2Q20 18-3 17Q-26 15-25 0Z" fill="#4a3b2e" stroke="#bdaa96" strokeWidth={2} />
        <path d="M-18 1Q-16-11 1-10Q18-11 17 2Q14 12-2 12Q-19 10-18 1Z" fill="#0c0805" />
      </g>
    );
  return (
    <g transform="translate(17 0)">
      <circle r={25} fill={POWERS[kind].color} opacity={0.4} />
      <circle r={17.5} fill="#fff" />
      <circle r={14.8} fill={POWERS[kind].color} />
      <Upright>
        <text y={0.5} fontSize={17} textAnchor="middle" dominantBaseline="central">
          {POWERS[kind].icon}
        </text>
      </Upright>
    </g>
  );
}

/** a car from above, its nose to the front; the others are see-through ghosts */
function CarBody({ color, ghost }: { color: string; ghost: boolean }) {
  const { l, w } = CAR;
  return (
    <g opacity={ghost ? 0.62 : 1}>
      {!ghost && <rect x={-l / 2 + 3} y={-w / 2 + 5} width={l} height={w} rx={13} fill="#000" opacity={0.32} />}
      {[-l / 2 + 8, l / 2 - 21].flatMap((x) => [-w / 2 - 2.5, w / 2 - 4.5].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={13} height={7} rx={3} fill="#14141a" />))}
      <rect x={-l / 2} y={-w / 2} width={l} height={w} rx={13} fill={color} stroke={ghost ? '#fff' : '#00000080'} strokeWidth={ghost ? 1.8 : 1.2} strokeDasharray={ghost ? '5 3' : undefined} />
      <path d={`M${-l / 2 + 7} ${-w / 2 + 3}H${l / 2 - 9}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.35} />
      <path d="M4-13Q21 0 4 13L-1 11.5V-11.5Z" fill="#1a2333" />
      <rect x={-30} y={-10} width={6} height={20} rx={3} fill="#1a2333" />
      {[-13.5, 6.5].map((y) => (
        <g key={y}>
          <rect x={l / 2 - 4.5} y={y} width={4} height={7} rx={2} fill="#fff7c2" />
          <rect x={-l / 2 + 1} y={y} width={2.6} height={7} fill="#ff3d3d" />
        </g>
      ))}
    </g>
  );
}

/** plays an element's way to where it stands in the finished picture, once for each picture */
function useWay(scene: SprintScene, frames: () => Keyframe[] | null) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = ref.current;
    const list = scene.way && !calmMotion() ? frames() : null;
    if (!el || !list || typeof el.animate !== 'function') return;
    const run = el.animate(list, { duration: Math.min(2300, Math.max(600, (list.length - 1) * 62)), easing: 'linear' });
    return () => run.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
  return ref;
}
const move = (along: number, across = 0, turn = 0, size = 1) => `translate(${along.toFixed(1)}px, ${across.toFixed(1)}px) rotate(${turn.toFixed(0)}deg) scale(${size.toFixed(2)})`;
const last = <T,>(list: T[]): T => list[list.length - 1];

/** black and white squares across the road */
function Checks({ rows }: { rows: number }) {
  const q = (LANE * 3) / 12;
  return (
    <g>
      {Array.from({ length: rows * 12 }, (_, i) => (
        <rect key={i} x={Math.floor(i / 12) * q} y={WIDE / 2 - LANE * 1.5 + (i % 12) * q} width={q + 0.4} height={q + 0.4} fill={(i + Math.floor(i / 12)) % 2 ? '#111' : '#fafafa'} />
      ))}
    </g>
  );
}

/** a road item: a can I took is gone, a cone I hit flew aside */
function RoadItem({ s, it, x }: { s: SprintScene; it: SprintItem; x: number }) {
  const hit = s.met?.find((m) => m.item === it);
  const away = !hit && s.gone?.includes(it);
  const steps = (s.way?.[0].length ?? 1) - 1;
  const can = isSprintPower(it.kind);
  const flown = hit && it.kind === 'cone' ? { along: 40, across: it.lane === 0 ? 50 : -50, turn: 40 } : null;
  const ref = useWay(s, () =>
    hit && (can || flown) ? Array.from({ length: steps + 1 }, (_, k) => (k < hit.at ? { transform: move(0), opacity: 1 } : can ? { opacity: 0 } : { transform: move(flown!.along * Math.min(1, (k - hit.at) / 5), flown!.across * Math.min(1, (k - hit.at) / 5), flown!.turn), opacity: 0.8 })) : null,
  );
  return (
    <g transform={`translate(${x} ${acrossOf(it.lane * 100)})`}>
      <g ref={ref} opacity={(hit && can) || away ? 0 : flown ? 0.8 : 1} transform={flown ? `translate(${flown.along} ${flown.across}) rotate(${flown.turn})` : undefined}>
        <Thing kind={it.kind} />
      </g>
    </g>
  );
}

/** grass, kerbs, tarmac, lines and all that lies on it; it runs towards my car */
function Road({ s }: { s: SprintScene }) {
  const me = s.cars[0].d;
  const from = s.way?.[0][0][0] ?? me;
  const at = (d: number) => FRONT + (d - me) * K;
  /** every pattern starts at a whole piece, so it stays in place on the road */
  const line = (piece: number, y: number) => {
    const start = Math.floor((from - (FRONT + 40) / K) / (piece * 2)) * piece * 2;
    return { d: `M${at(start)} ${y}H${LONG + 6}`, strokeDasharray: `${piece * K} ${piece * K}` };
  };
  const ref = useWay(s, () => s.way![0].map(([d]) => ({ transform: move((me - d) * K) })));
  const top = WIDE / 2 - LANE * 1.5;
  const low = WIDE / 2 + LANE * 1.5;
  const tree = Math.floor(from / 1300) - 3;
  return (
    <g ref={ref}>
      <path {...line(1400, WIDE / 2)} stroke={UP ? '#45964a' : '#57b45b'} strokeWidth={WIDE} />
      {UP &&
        Array.from({ length: Math.ceil((me - from) / 1300) + 9 }, (_, k) => tree + k).map((k) => (
          <g key={k} transform={`translate(${at(k * 1300 + ((k * 37) % 7) * 90)} ${k % 2 ? 17 + ((k * 5) % 3) * 4 : WIDE - 17 - ((k * 5) % 3) * 4})`}>
            <circle cx={-3} cy={4} r={11} fill="#000" opacity={0.2} />
            <circle r={11} fill="#2e6b2f" />
            <circle cx={2.5} cy={-2.5} r={7} fill="#4caf50" />
          </g>
        ))}
      {[top - 3.5, low + 3.5].map((y) => (
        <g key={y} strokeWidth={8}>
          <path d={line(500, y).d} stroke="#f5f5f5" />
          <path {...line(500, y)} stroke="#e53935" />
        </g>
      ))}
      <rect x={at(from) - FRONT - 60} y={top} width={LONG + 70 + (me - from) * K} height={LANE * 3} fill={UP ? '#3a4048' : '#34373f'} />
      <path d={`M${at(from) - FRONT - 60} ${top + 4}H${LONG + 6}M${at(from) - FRONT - 60} ${low - 4}H${LONG + 6}`} stroke="#fff" strokeOpacity={0.85} strokeWidth={2} />
      {[1, 2].map((l) => (
        <path key={l} {...line(750, top + LANE * l)} stroke="#fff" strokeOpacity={0.75} strokeWidth={3} />
      ))}
      <g transform={`translate(${at(0)} 0)`}>
        <Checks rows={1} />
      </g>
      <g transform={`translate(${at(SPRINT_LENGTHS.normal)} 0)`} data-line>
        <Checks rows={2} />
      </g>
      {s.items.map((it) => (
        <RoadItem key={`${it.at}-${it.lane}`} s={s} it={it} x={at(it.at)} />
      ))}
    </g>
  );
}

/** what rings and fingers are measured on: unseen and standing still, so a moving road does not shift them */
function Anchors({ s }: { s: SprintScene }) {
  const x = (d: number) => FRONT + (d - s.cars[0].d) * K;
  const blocks = s.items.filter((i) => !isSprintPower(i.kind));
  const rows = [...new Set(blocks.map((i) => i.at))];
  return (
    <g fill="transparent">
      {s.items.map((it, i) => (
        <g key={i} data-thing={i} opacity={0} transform={`translate(${x(it.at)} ${acrossOf(it.lane * 100)})`}>
          <Thing kind={it.kind} />
        </g>
      ))}
      {rows.map((d, i) =>
        [0, 1, 2]
          .filter((l) => !blocks.some((it) => it.at === d && it.lane === l))
          .map((l) => <rect key={`${d}-${l}`} data-free={i} x={x(d) - 10} y={acrossOf(l * 100) - 24} width={Math.max(20, Math.min(50, LONG - 4 - x(d)))} height={48} />),
      )}
      {([0, 2] as const).map((l) => (
        <rect key={l} data-side={l} x={LONG * 0.7} y={acrossOf(l * 100) - 18} width={36} height={36} />
      ))}
      <rect data-beside x={FRONT - 4} y={acrossOf(s.cars[0].x) + (s.cars[0].x > 150 ? -1 : 1) * LANE * 0.88 - 12} width={24} height={24} />
    </g>
  );
}

/** a car on my line close by is drawn a little to one side, as in the game */
function nudges(s: SprintScene): number[] {
  const put: { a: number; y: number }[] = [];
  return s.cars.map((c, i) => {
    const a = c.d * K;
    const y = acrossOf(c.x);
    const gap = CAR.w * 0.9;
    const dir = c.x > 150 ? -1 : 1;
    const off = i === 0 ? 0 : ([0, dir, -dir, 2 * dir].map((k) => k * gap).find((o) => put.every((p) => Math.abs(p.a - a) > CAR.l * 0.95 || Math.abs(p.y - y - o) > gap * 0.95)) ?? 0);
    put.push({ a, y: y + off });
    return off;
  });
}

function Racer({ s, seat, off, place }: { s: SprintScene; seat: number; off: number; place: number }) {
  const c = s.cars[seat];
  const me = s.cars[0];
  const gone = s.left?.includes(seat);
  const way = s.way?.[seat];
  const mine = s.way?.[0];
  const air = airOf(c);
  const turn = way ? last(way)[2] : s.oily?.[seat] ? spun(c.spin) : 0;
  const size = 1 + 0.24 * air;
  const ref = useWay(s, () => way!.map(([d, x, t, up], k) => ({ transform: move((d - mine![k][0] - (c.d - me.d)) * K, ((x - c.x) / 100) * LANE, t, 1 + 0.24 * up) })));
  const fast = seat === 0 && (c.turbo > 0 || (!!s.on?.nitro && c.fuel > 0)) && c.spin === 0;
  return (
    <g transform={`translate(${FRONT - CAR.l / 2 + (c.d - me.d) * K} ${acrossOf(c.x) + off})`} opacity={gone ? 0.45 : 1}>
      <rect data-car={seat} x={-CAR.l / 2 - 3} y={-CAR.w / 2 - 4} width={CAR.l + 6} height={CAR.w + 8} fill="transparent" />
      {air > 0 && <ellipse cx={3} cy={14} rx={30} ry={15} fill="#000" opacity={0.42} />}
      <g ref={ref} transform={`rotate(${turn.toFixed(0)}) scale(${size.toFixed(2)})`}>
        {seat === 0 && <ellipse rx={42} ry={32} fill={PARTY_COLORS[0]} opacity={0.3} />}
        {fast && (
          <g className="lxspr-flame">
            <path d="M-31-10Q-56-8-70 0Q-56 8-31 10Z" fill="#ff5a1e" />
            <path d="M-31-7Q-48-5-57 0Q-48 5-31 7Z" fill="#ffc83c" />
            <path d="M-31-4Q-40-3-45 0Q-40 3-31 4Z" fill="#c8ecff" />
          </g>
        )}
        <CarBody color={PARTY_COLORS[seat]} ghost={seat > 0} />
        {c.shield > 0 && <ellipse rx={44} ry={33} fill="#64ffda" fillOpacity={0.2} stroke="#a7ffeb" strokeWidth={3.5} />}
        <g transform={`rotate(${(-turn).toFixed(0)}) translate(-3 0)`}>
          <circle r={seat === 0 ? 14 : 13} fill={gone ? '#cfd3da' : seat === 0 ? '#ffc531' : '#fff'} stroke="#0a061e" strokeOpacity={0.55} strokeWidth={1.5} />
          <circle r={11} fill={gone ? '#cfd3da' : PARTY_COLORS[seat]} />
          <Upright>
            <text y={0.8} fontSize={16} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#14102a">
              {gone ? '🚪' : place}
            </text>
          </Upright>
        </g>
      </g>
    </g>
  );
}

/** a star where my car just hit something */
const Bang = () => <polygon points="0,-24 6,-9 21,-15 12,-1 25,8 9,9 7,24 -3,12 -17,19 -11,4 -25,-2 -10,-7 -13,-20 -3,-11" fill="#ffd740" stroke="#ff6d00" strokeWidth={2.5} strokeLinejoin="round" />;

/** how far along the race a car is, 0 to 1 */
const share = (c: SprintCar) => Math.min(1, c.d / SPRINT_LENGTHS.normal);
/** a finish step as seconds */
const secs = (step: number) => (step / SPRINT_HZ).toFixed(2);

export function SprintScenes({ scene: s }: { scene: SprintScene }) {
  const order = live(s);
  const final = places(s);
  const off = nudges(s);
  const me = s.cars[0];
  const on = s.on ?? {};
  const held: SprintHeld | null = me.power;
  const running: SprintHeld | null = me.shield > 0 ? 'shield' : me.jump > 0 ? 'jump' : me.turbo > 0 ? 'turbo' : null;
  const shown = held ?? running;
  const crash = s.met?.length && last(s.met).at === (s.way?.[0].length ?? 0) - 1 && !isSprintPower(last(s.met).item.kind) && !last(s.met).saved;
  const rows = s.cars.map((c, seat) => ({ c, seat, place: final[seat], out: s.left?.includes(seat) })).sort((a, b) => a.place - b.place);
  return (
    <div className={cx('lxspr', UP && 'up')} role="img" aria-label="Sadak Sprint">
      <div className="lxspr-path" data-path data-no-translate>
        <i className="lxspr-mine" style={{ width: `${share(me) * 100}%` }} />
        {s.cars.map((c, seat) => ({ c, seat })).reverse().map(({ c, seat }) => (
          <b key={seat} data-dot={seat} className={cx(seat === 0 && 'me')} style={{ left: `${share(c) * 100}%`, '--c': PARTY_COLORS[seat] } as CSSProperties}>
            {order[seat]}
          </b>
        ))}
        <span>🏁</span>
      </div>
      <div className="lxspr-road">
        <svg viewBox={UP ? `0 0 ${WIDE} ${LONG}` : `0 0 ${LONG} ${WIDE}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g transform={UP ? `translate(0 ${LONG}) rotate(-90)` : undefined}>
            <rect width={LONG} height={WIDE} fill={UP ? '#3b873b' : '#4caf50'} />
            <Road s={s} />
            {s.half !== undefined && <rect y={s.half ? WIDE / 2 : 0} width={LONG} height={WIDE / 2} fill="#fff" opacity={0.16} />}
            <Anchors s={s} />
            {s.cars.map((_, seat) => seat).reverse().map((seat) => (
              <Racer key={seat} s={s} seat={seat} off={off[seat]} place={order[seat]} />
            ))}
            {crash && (
              <g transform={`translate(${FRONT + 6} ${acrossOf(me.x)})`}>
                <Bang />
              </g>
            )}
          </g>
        </svg>
        <p className={cx('lxspr-kmh', me.speed > SPRINT_GAS ? 'boost' : me.speed > SPRINT_CRUISE && 'gas')} data-kmh>
          <b data-no-translate>{kmh(me.speed)}</b> <small>km/h</small>
        </p>
        {s.count !== undefined && (
          <div className={cx('lxspr-count', s.count === 0 && 'go')}>
            <span aria-hidden>
              {[3, 2, 1].map((n) => (
                <i key={n} className={cx(s.count! <= n && 'lit')} />
              ))}
            </span>
            <b>{s.count === 0 ? 'GO!' : s.count}</b>
          </div>
        )}
        {s.ends !== undefined && <p className="lxspr-ends" data-ends>{`Race ends in ${s.ends}`}</p>}
        {s.list && (
          <ol className="lxspr-list">
            {rows.map(({ c, seat, place, out }) => (
              <li key={seat} data-row={seat} style={{ '--c': PARTY_COLORS[seat] } as CSSProperties}>
                <i data-no-translate>{place}</i>
                <b>
                  {s.bots?.includes(seat) && '🤖 '}
                  {NAMES[seat]}
                </b>
                <small>{out ? 'left the race' : c.finish !== null ? `🏁 ${secs(c.finish)} s` : `${Math.floor(c.d / 100)} m`}</small>
              </li>
            ))}
          </ol>
        )}
        {s.lengths && (
          <ul className="lxspr-long">
            {Object.entries(SPRINT_LENGTHS).map(([id, cm]) => (
              <li key={id} data-length={id}>
                <b>{{ short: 'Short', normal: 'Normal', long: 'Long' }[id]}</b> <small>{`${cm / 100} m`}</small>
                <span style={{ width: `${(cm / SPRINT_LENGTHS.long) * 100}%` }}>🏁</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="lxspr-side">
        {s.powers && (
          <span className={cx('lxspr-power', held && 'ready', running && 'on')} style={shown ? ({ '--pw': POWERS[shown].color } as CSSProperties) : undefined} data-power>
            {!UP && <b>Power</b>}
            <i data-tap={UP ? undefined : ''} aria-hidden>
              {shown ? POWERS[shown].icon : '⚡'}
            </i>
            {UP && <b>{shown ? POWERS[shown].name : 'No power'}</b>}
            {UP && <em data-tap />}
          </span>
        )}
        {s.powers && (
          <span className={cx('lxspr-nitro', on.nitro && 'on')} data-nitro>
            <b>{UP ? '💨 Nitro' : 'Nitro'}</b>
            {UP ? <em data-tap /> : <i data-tap>💨</i>}
            <u aria-hidden>
              <s style={{ width: `${me.fuel}%` }} />
            </u>
          </span>
        )}
        <span className={cx('lxspr-gas', on.gas && 'on')} data-gas>
          <b>{UP ? '⏩ Gas' : 'Gas'}</b>
          {UP ? <em data-tap /> : <i data-tap>⏩</i>}
        </span>
      </div>
    </div>
  );
}
