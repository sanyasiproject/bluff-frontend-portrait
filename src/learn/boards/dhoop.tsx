// Dhoop Chhaon's sample park: 5 by 5 squares, drawn by the game's own board. A phase in the server's order: sales, growing, planting, then sunshine
import '../../styles/learn-dhoop.css';
import type { CSSProperties } from 'react';
import { DhoopBoard, badgeText, type BoardBadge } from '../../games/dhoop/Board';
import { ACT_ICON, dayOf, phaseName, seatColor } from '../../games/dhoop/logic';
import { cx } from '../../lib/cards';
import {
  contestTeamIndex, contestTeamSums, dhoopApply, dhoopCentre, dhoopCost, dhoopIncome, dhoopShaded, dhoopStarts,
  DHOOP_ACTIONS, DHOOP_CENTRE_BONUS, DHOOP_PHASES, DHOOP_PHASE_NAMES, DHOOP_SHADOW, DHOOP_SIZE, DHOOP_START_SUN, DHOOP_SUN_PER_POINT, DHOOP_TARIFF,
  type DhoopAction,
} from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmk';

/** a number that changed on a square: sunshine paid or earned, points of a sale */
interface Change {
  cell: number;
  seat: number;
  n: number;
}

export interface DhoopScene {
  size: number;
  owner: number[];
  height: number[];
  /** 0 is the first morning, 1 noon, 2 evening, 3 the next morning */
  phase: number;
  tariff: number;
  sun: number[];
  scores: number[];
  /** seats that left the game */
  out?: number[];
  /** 2 vs 2: you and Ravi, Asha and Meera */
  teams?: boolean;
  /** what the last picture changed */
  paid?: Change[];
  sold?: Change[];
  earned?: Change[];
  bumped?: number[];
  /** actions chosen, not played yet: "y grow C3" */
  plan?: string[];
  locked?: boolean;
  /** seconds left on the clock in the bar */
  clock?: number;
  /** light up the squares where I can plant */
  reach?: boolean;
  /** pieces whose shadow gets an arrow */
  arrows?: string[];
  /** over the park: the 3 phases, or the day; then the clock, the tariff, my sunshine, the button */
  bar?: ('phases' | 'day' | 'clock' | 'tariff' | 'sun' | 'lock')[];
}

const at = (name: string, size: number) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;
export const nameOf = (i: number, size: number) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;
/** selectors: a square, its corner for a sign, a part of the bar over the park */
export const sq = (name: string): string => `.lxdhp-top > [data-at="${name}"]`;
export const spot = (name: string): string => `${sq(name)} > i`;
export const bar = (part: string): string => `[data-bar="${part}"]`;

const teamOf = (s: DhoopScene) => contestTeamIndex(!!s.teams, s.sun.length);

/** a park in words: "." is empty, y2 is your piece of height 2, a Asha, r Ravi, m Meera, k Kabir */
export function park(land: string, sun: number[], more: Partial<DhoopScene> = {}): DhoopScene {
  const cells = land.trim().split(/\s+/);
  const size = Math.sqrt(cells.length);
  if (!Number.isInteger(size)) throw new Error(`the park is not square: ${cells.length}`);
  return {
    size,
    owner: cells.map((c) => (c === '.' ? -1 : LETTERS.indexOf(c[0]))),
    height: cells.map((c) => (c === '.' ? 0 : Number(c[1]))),
    phase: 0,
    tariff: DHOOP_TARIFF,
    sun,
    scores: sun.map(() => 0),
    ...more,
  };
}

/** the real start of a game */
export function start(players: number): DhoopScene {
  const size = DHOOP_SIZE[players];
  const owner = new Array<number>(size * size).fill(-1);
  const height = owner.map(() => 0);
  dhoopStarts(players).forEach((s, seat) => {
    owner[s.array] = seat;
    height[s.array] = 2;
    owner[s.pole] = seat;
  });
  const sun = owner.slice(0, players).map(() => DHOOP_START_SUN);
  return { size, owner, height, phase: 0, tariff: DHOOP_TARIFF, sun, scores: sun.map(() => 0) };
}

/** "y grow C3" → the seat and its action */
function parse(size: number, told: string): { seat: number; a: DhoopAction } {
  const [who, kind, cell] = told.split(' ');
  return { seat: LETTERS.indexOf(who), a: { kind: kind as DhoopAction['kind'], cell: at(cell, size) } };
}

/** each seat's actions with their price: the second one on the park after the first, as the server does it */
function priced(s: DhoopScene, told: string[]): { seat: number; a: DhoopAction; cost: number }[] {
  const boards = s.sun.map(() => ({ owner: s.owner, height: s.height, spent: 0, cells: [] as number[] }));
  return told.map((t) => {
    const { seat, a } = parse(s.size, t);
    const b = boards[seat];
    const cost = dhoopCost(b.owner, b.height, s.size, seat, a);
    if (cost === null || b.cells.includes(a.cell) || b.cells.length >= DHOOP_ACTIONS || b.spent + cost > s.sun[seat]) throw new Error(`not allowed: ${t}`);
    boards[seat] = { ...dhoopApply(b.owner, b.height, seat, a), spent: b.spent + cost, cells: [...b.cells, a.cell] };
    return { seat, a, cost };
  });
}

const plain = (s: DhoopScene): DhoopScene => ({ ...s, paid: undefined, sold: undefined, earned: undefined, bumped: undefined });

/** everyone's actions at once: sales at one tariff, growing, planting (two on one square: nobody, and no price) */
export function act(from: DhoopScene, ...told: string[]): DhoopScene {
  const s = { ...plain(from), owner: from.owner.slice(), height: from.height.slice(), sun: from.sun.slice(), scores: from.scores.slice() };
  const list = priced(from, told);
  const paid: Change[] = [];
  const sold: Change[] = [];
  for (const { seat, a, cost } of list) {
    if (a.kind === 'plant' && list.some((x) => x.seat !== seat && x.a.kind === 'plant' && x.a.cell === a.cell)) continue;
    s.sun[seat] -= cost;
    if (cost > 0) paid.push({ cell: a.cell, seat, n: cost });
    if (a.kind === 'sell') {
      const n = from.tariff + (dhoopCentre(s.size, a.cell) ? DHOOP_CENTRE_BONUS : 0);
      s.scores[seat] += n;
      s.tariff = Math.max(0, s.tariff - 1);
      s.owner[a.cell] = -1;
      s.height[a.cell] = 0;
      sold.push({ cell: a.cell, seat, n });
    } else if (a.kind === 'grow') s.height[a.cell]++;
    else s.owner[a.cell] = seat;
  }
  return { ...s, paid, sold, bumped: list.map(({ a }) => a.cell) };
}

/** then the sun shines: every piece that is not dark earns its height */
export function shine(from: DhoopScene): DhoopScene {
  const s = plain(from);
  const gone = (seat: number) => !!s.out?.includes(seat);
  const dark = dhoopShaded(s.owner, s.height, s.size, s.phase, teamOf(s));
  const income = dhoopIncome(s.owner, s.height, s.size, s.phase, s.sun.length, teamOf(s));
  const earned = s.owner.flatMap((seat, cell) => (seat >= 0 && !gone(seat) && s.height[cell] > 0 && !dark[cell] ? [{ cell, seat, n: s.height[cell] }] : []));
  return { ...s, sun: s.sun.map((n, seat) => n + (gone(seat) ? 0 : income[seat])), earned };
}

/** the sun moves on to the next phase */
export const later = (from: DhoopScene): DhoopScene => ({ ...plain(from), phase: from.phase + 1 });

/** a whole phase, and the sun has moved on */
export const play = (from: DhoopScene, ...told: string[]): DhoopScene => later(shine(act(from, ...told)));

/** after the last phase: points for the sunshine that is left */
export const bonus = (s: DhoopScene): number[] => s.sun.map((n, seat) => (s.out?.includes(seat) ? 0 : Math.floor(n / DHOOP_SUN_PER_POINT)));

/** the numbers beside the names: points (2 vs 2: of each team) */
export const points = (s: DhoopScene): number[] => (s.teams ? contestTeamSums(s.scores) : s.scores);

/** signs that fly to the names: sunshine earned, sunshine paid, points of a sale */
const sign = (s: DhoopScene, list: Change[] | undefined, text: (n: number) => string, tone?: 'bad'): LearnPop[] =>
  (list ?? []).map((x) => ({ at: spot(nameOf(x.cell, s.size)), text: text(x.n), seat: s.teams ? x.seat % 2 : x.seat, tone }));
export const earnedSigns = (s: DhoopScene): LearnPop[] => sign(s, s.earned, (n) => `+${n}`);
export const paidSigns = (s: DhoopScene): LearnPop[] => sign(s, s.paid, (n) => `−${n}`, 'bad');
export const soldSigns = (s: DhoopScene): LearnPop[] => sign(s, s.sold, (n) => `+${n}`);

/** a shadow: a dashed line round the squares it falls on, with an arrow at its end (the numbers stay free) */
function Shadow({ s, name }: { s: DhoopScene; name: string }) {
  const i = at(name, s.size);
  const [dr, dc] = DHOOP_SHADOW[s.phase % 3];
  const r = Math.floor(i / s.size);
  const c = i % s.size;
  const n = Math.min(s.height[i], dr < 0 ? r : dc < 0 ? c : s.size - 1 - c);
  if (n < 1) return null;
  const x = c + 0.5;
  const y = r + 0.5;
  const left = dc < 0 ? c - n : dc > 0 ? c + 1 : c;
  const top = dr < 0 ? r - n : r;
  // the arrow sits on the far edge of the last square
  const end = { x: x + dc * (n + 0.52), y: y + dr * (n + 0.52) };
  const side = 0.14;
  return (
    <g fill="none" stroke="#ffd54f" strokeLinecap="round" strokeLinejoin="round">
      <rect className="lxdhp-ray" x={left + 0.03} y={top + 0.03} width={dc ? n - 0.06 : 0.94} height={dr ? n - 0.06 : 0.94} rx={0.16} strokeWidth={0.06} strokeDasharray="0.1 0.13" />
      <path d={`M${end.x - dc * side + dr * side} ${end.y - dr * side + dc * side}L${end.x} ${end.y}L${end.x - dc * side - dr * side} ${end.y - dr * side - dc * side}`} stroke="#1a1207" strokeWidth={0.2} />
      <path d={`M${end.x - dc * side + dr * side} ${end.y - dr * side + dc * side}L${end.x} ${end.y}L${end.x - dc * side - dr * side} ${end.y - dr * side - dc * side}`} strokeWidth={0.09} />
    </g>
  );
}

const none = () => undefined;

export function DhoopScenes({ scene: s }: { scene: DhoopScene }) {
  const colorOf = (seat: number) => seatColor(s.teams ? seat % 2 : seat);
  const real = { owner: s.owner, height: s.height };
  const plans = priced(s, s.plan ?? []);
  // two on one square: both only as signs
  const twice = (x: { a: DhoopAction }) => plans.filter((o) => o.a.cell === x.a.cell).length > 1;
  const mine = plans.filter((x) => x.seat === 0 && !twice(x));
  const shown = mine.reduce((b, x) => dhoopApply(b.owner, b.height, 0, x.a), real);
  const badges = new Map<number, BoardBadge>(mine.map((x, k) => [x.a.cell, { text: badgeText(k, x.a.kind, s.locked), locked: s.locked }]));
  const reach = (i: number) => dhoopCost(shown.owner, shown.height, s.size, 0, { kind: 'plant', cell: i }) !== null;
  const parts = s.bar ?? [];
  const left = s.sun[0] - mine.reduce((sum, x) => sum + x.cost, 0);
  return (
    <div className={cx('lxdhp', parts.length > 0 && 'has-bar')}>
      {parts.length > 0 && (
        <div className={cx('lxdhp-bar', `p${parts.length}`)}>
          {parts.includes('phases') && DHOOP_PHASE_NAMES.map((name, k) => (
            <span key={name} data-bar={name} className={cx('lxdhp-phase', s.phase % 3 === k && 'on')}>{name}</span>
          ))}
          {parts.includes('day') && <span data-bar="day" className="lxdhp-phase on">{`Day ${dayOf(Math.min(s.phase, DHOOP_PHASES - 1))} · ${phaseName(Math.min(s.phase, DHOOP_PHASES - 1))}`}</span>}
          {parts.includes('clock') && <span data-bar="clock" className={cx('lxdhp-clock', !s.clock && 'low')}>{`⏱ ${s.clock ?? 0}s`}</span>}
          {parts.includes('tariff') && <span data-bar="tariff" className="lxdhp-tariff">{`Tariff ${s.tariff}`}</span>}
          {parts.includes('sun') && <span data-bar="sun" className="lxdhp-sun">{`☀️ ${left}`}</span>}
          {parts.includes('lock') && <span data-bar="lock" className={cx('lxdhp-lock', s.locked && 'done')}>{s.locked ? '✓ Locked' : plans.some((x) => x.seat === 0) ? 'Lock in' : 'Lock in a wait'}</span>}
        </div>
      )}
      <div className="lxdhp-park">
        <DhoopBoard
          size={s.size}
          shown={shown}
          real={real}
          phase={s.phase}
          names={(seat) => NAMES[seat]}
          mySeat={0}
          badges={badges}
          bumped={new Set(s.bumped)}
          can={reach}
          onTap={s.reach ? none : undefined}
          label="Example park"
          team={teamOf(s)}
          colorOf={colorOf}
        />
        <svg className="lxdhp-ways" viewBox={`0 0 ${s.size} ${s.size}`} aria-hidden>
          {s.arrows?.map((name) => <Shadow key={name} s={s} name={name} />)}
        </svg>
        <div className="lxdhp-top" style={{ '--n': s.size } as CSSProperties} aria-hidden>
          {s.owner.map((_, i) => (
            <span key={i} data-at={nameOf(i, s.size)}>
              <i />
              {plans.filter((x) => (x.seat > 0 || twice(x)) && x.a.cell === i).map((x) => (
                <span key={x.seat} className={cx('lxdhp-other', x.seat === 0 && 'mine')} style={{ '--pc': colorOf(x.seat) } as CSSProperties}>{ACT_ICON[x.a.kind]}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
