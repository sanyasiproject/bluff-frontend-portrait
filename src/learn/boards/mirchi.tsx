// Mirchi Maidan's sample field: 5 by 5 squares, drawn by the game's own field. A round is played in the server's order: spare chillies, digs, walks, baskets
import '../../styles/learn-mirchi.css';
import type { CSSProperties } from 'react';
import { ChilliIcon, DiggerToken, Field } from '../../games/mirchi/Field';
import { diggerName, orderLabel, plantable, seatColor, targetsOf } from '../../games/mirchi/logic';
import { cx } from '../../lib/cards';
import {
  contestTeamSums, gridNear8, mirchiField, mirchiReach, MIRCHI_BURN_PAY, MIRCHI_BURNT, MIRCHI_CARRY, MIRCHI_CLOSED, MIRCHI_DIGGERS, MIRCHI_GOLD_YIELD, MIRCHI_ROUNDS, MIRCHI_SPARES,
  type MirchiDigger, type MirchiOrder, type MirchiView,
} from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmk';
const N = 5;
/** no chilli under a square; -1 is a wild one, 0.. the seat that hid it */
const NONE = -2;

export interface MirchiScene {
  size: number;
  /** 0 while everyone hides chillies */
  round: number;
  hidden: number[];
  open: number[];
  gold: boolean[];
  burnt: { cell: number; planter: number }[];
  dropped: { cell: number; baskets: number }[];
  diggers: MirchiDigger[];
  /** by digger: holds a spare chilli */
  holding: boolean[];
  scores: number[];
  /** seats that left the game */
  out?: number[];
  sniffed: { cell: number; chilli: boolean }[];
  /** 2 vs 2: you and Ravi, Asha and Meera */
  teams?: boolean;
  /** what the last round gave, where */
  news?: { cell: number; seat: number; points: number }[];
  /** ways of the diggers in the last round */
  ways?: { seat: number; from: number; to: number; burnt?: boolean }[];
  /** my picked digger (its number) and which of its squares light up */
  sel?: number;
  hot?: 'walk' | 'dig' | 'plant' | 'all';
  /** orders given, not played yet: "a1 dig B2" */
  plan?: string[];
  /** hiding: the squares I picked, and dark where no chilli may go */
  picks?: string[];
  hiding?: boolean;
  /** chillies seen through the green: these squares, or all that are not yours */
  see?: string[] | 'rivals';
  /** the buttons under the field; note: words before them ("5 of 5 planted"); off: the last button can't be pressed yet */
  bar?: { orders?: MirchiOrder['kind'][]; buttons?: string[]; on?: string; locked?: boolean; note?: string; off?: boolean };
}

const at = (name: string, size = N) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;
export const nameOf = (i: number, size = N) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;
/** baskets lying on a square */
export const pile = (name: string, baskets: number) => [{ cell: at(name), baskets }];
/** selectors: a square, a place in it (tl, tr: its upper corners, low: its lower edge, bag: a digger's baskets), a button under the field */
export const sq = (name: string): string => `.lxmir-top > [data-at="${name}"]`;
export const spot = (name: string, place = 'tl'): string => `${sq(name)} > [data-spot="${place}"]`;
export const btn = (label: string): string => `[data-btn="${label}"]`;

/** a digger's name: "y1" is your digger 1, "a2" Asha's digger 2 */
const seatOf = (who: string) => LETTERS.indexOf(who[0]);
const find = (s: MirchiScene, who: string) => s.diggers.findIndex((d) => d.seat === seatOf(who) && d.k === Number(who[1]) - 1);

const around = (s: MirchiScene, cell: number) => gridNear8(s.size, cell).filter((j) => s.hidden[j] !== NONE || s.open[j] === MIRCHI_BURNT).length;

/** opens a safe square with its number; a 0 opens the closed squares round it too, never gold */
function openCell(s: MirchiScene, cell: number) {
  const stack = [cell];
  while (stack.length) {
    const i = stack.pop()!;
    if (s.open[i] !== MIRCHI_CLOSED || s.hidden[i] !== NONE) continue;
    s.open[i] = around(s, i);
    if (s.open[i] === 0) stack.push(...gridNear8(s.size, i).filter((j) => s.open[j] === MIRCHI_CLOSED && !s.gold[j] && s.hidden[j] === NONE));
  }
}

/** where each digger starts on the small field's bottom row */
const HOMES: Record<string, string> = { y1: 'A5', y2: 'D5', a1: 'B5', a2: 'E5', r1: 'C5', r2: 'C5', m1: 'E5', m2: 'E5' };

/**
 * a field as it lies: "." open, "#" closed, "G" gold, "g" dug gold, "y a r m w" a chilli under a closed square (w wild), capitals a burnt one;
 * then the diggers, "B3" or "B3 2" with 2 baskets. Numbers are counted, and a 0 opens the squares round it
 */
export function field(land: string, diggers: Record<string, string>, scores: number[], more: Partial<MirchiScene> = {}): MirchiScene {
  const cells = land.trim().split(/\s+/);
  const planter = (c: string) => LETTERS.indexOf(c.toLowerCase()); // w: -1
  const live = (c: string) => 'yarmkw'.includes(c);
  const dead = (c: string) => 'YARMKW'.includes(c);
  const s: MirchiScene = {
    size: N,
    round: 1,
    hidden: cells.map((c) => (live(c) ? planter(c) : NONE)),
    open: cells.map((c) => (dead(c) ? MIRCHI_BURNT : MIRCHI_CLOSED)),
    gold: cells.map((c) => c === 'G' || c === 'g'),
    burnt: cells.flatMap((c, cell) => (dead(c) ? [{ cell, planter: planter(c) }] : [])),
    dropped: [],
    diggers: Object.entries(diggers).map(([who, spotOf]) => {
      const [cell, carry = '0', home = HOMES[who]] = spotOf.split(' ');
      return { seat: seatOf(who), k: Number(who[1]) - 1, cell: at(cell), carry: Number(carry), home: at(home) };
    }),
    holding: Object.keys(diggers).map(() => false),
    scores,
    sniffed: [],
    ...more,
  };
  cells.forEach((c, i) => (c === '.' || c === 'g') && openCell(s, i));
  return s;
}

const parse = (s: MirchiScene, told: string): { i: number; o: MirchiOrder } => {
  const [who, kind, name = 'A1'] = told.split(' ');
  const cell = at(name, s.size);
  const o = (kind === 'walk' ? { kind, to: cell } : kind === 'dig' || kind === 'plant' ? { kind, cell } : { kind }) as MirchiOrder;
  return { i: find(s, who), o };
};

/** may this digger do it now? the server's own checks */
function allowed(s: MirchiScene, i: number, o: MirchiOrder): boolean {
  const d = s.diggers[i];
  const closed = (c: number) => gridNear8(s.size, d.cell).includes(c) && s.open[c] === MIRCHI_CLOSED;
  if (!d || s.out?.includes(d.seat)) return false;
  if (o.kind === 'walk') return mirchiReach(s.size, s.open, d.cell).includes(o.to);
  if (o.kind === 'dig') return closed(o.cell);
  if (o.kind === 'plant') return s.holding[i] && closed(o.cell) && !s.gold[o.cell];
  return o.kind !== 'pickup' || (Math.floor(d.cell / s.size) === s.size - 1 && !s.holding[i]);
}

/** one round, everybody at once: "y1 dig A3", "y1 walk B4", "y1 pickup", "y1 plant A3", "y1 sniff". An order the server would refuse throws */
export function round(from: MirchiScene, ...told: string[]): MirchiScene {
  const s: MirchiScene = {
    size: from.size, round: from.round + 1, teams: from.teams, out: from.out, gold: from.gold,
    hidden: [...from.hidden], open: [...from.open], burnt: [...from.burnt], dropped: from.dropped.map((p) => ({ ...p })),
    diggers: from.diggers.map((d) => ({ ...d })), holding: [...from.holding], scores: [...from.scores], sniffed: [...from.sniffed], news: [], ways: [],
  };
  const orders = told.map((t) => ({ ...parse(s, t), t })).sort((a, b) => a.i - b.i);
  for (const { i, o, t } of orders) if (!allowed(s, i, o)) throw new Error(`not allowed: ${t}`);
  const digs = [...new Set(orders.flatMap(({ o }) => (o.kind === 'dig' ? [o.cell] : [])))].sort((a, b) => a - b);
  // 1. spare chillies and the sniff
  for (const { i, o } of orders) {
    if (o.kind === 'pickup') s.holding[i] = true;
    if (o.kind === 'plant' && s.hidden[o.cell] === NONE && !digs.includes(o.cell)) {
      s.hidden[o.cell] = s.diggers[i].seat;
      s.holding[i] = false;
    }
  }
  for (const { i, o } of orders) if (o.kind === 'sniff') s.sniffed = gridNear8(s.size, s.diggers[i].cell).filter((c) => s.open[c] === MIRCHI_CLOSED).map((cell) => ({ cell, chilli: s.hidden[cell] !== NONE }));
  // 2. digs: everyone on the same square counts
  const hurt = new Set<number>();
  for (const cell of digs) {
    const on = orders.filter(({ o }) => o.kind === 'dig' && o.cell === cell).map(({ i }) => i);
    const planter = s.hidden[cell];
    if (planter === NONE) {
      for (const i of on) s.diggers[i].carry = Math.min(MIRCHI_CARRY, s.diggers[i].carry + (s.gold[cell] ? MIRCHI_GOLD_YIELD : 1));
      openCell(s, cell);
      continue;
    }
    for (const i of on) {
      const d = s.diggers[i];
      const pile = s.dropped.find((p) => p.cell === d.cell);
      if (pile) pile.baskets += d.carry;
      else if (d.carry) s.dropped.push({ cell: d.cell, baskets: d.carry });
      s.ways!.push({ seat: d.seat, from: d.cell, to: d.home, burnt: true });
      Object.assign(d, { carry: 0, cell: d.home });
      hurt.add(i);
      const rival = s.teams ? planter >= 0 && planter % 2 !== d.seat % 2 : planter >= 0 && planter !== d.seat;
      if (!rival || s.out?.includes(planter)) continue;
      s.scores[planter] += MIRCHI_BURN_PAY;
      s.news!.push({ cell, seat: planter, points: MIRCHI_BURN_PAY });
    }
    s.hidden[cell] = NONE;
    s.open[cell] = MIRCHI_BURNT;
    s.burnt.push({ cell, planter });
  }
  // 3. walks
  for (const { i, o } of orders) {
    if (o.kind !== 'walk') continue;
    s.ways!.push({ seat: s.diggers[i].seat, from: s.diggers[i].cell, to: o.to });
    s.diggers[i].cell = o.to;
  }
  // 4. baskets on the ground, then home
  for (const [i, d] of s.diggers.entries()) {
    const pile = s.dropped.find((p) => p.cell === d.cell);
    if (hurt.has(i) || !pile || s.out?.includes(d.seat)) continue;
    const take = Math.min(pile.baskets, MIRCHI_CARRY - d.carry);
    d.carry += take;
    pile.baskets -= take;
  }
  s.dropped = s.dropped.filter((p) => p.baskets > 0);
  for (const d of s.diggers) {
    if (Math.floor(d.cell / s.size) !== s.size - 1 || !d.carry || s.out?.includes(d.seat)) continue;
    s.scores[d.seat] += d.carry;
    s.news!.push({ cell: d.cell, seat: d.seat, points: d.carry });
    d.carry = 0;
  }
  return s;
}

/** everyone's points; 2 vs 2: each team's */
export const points = (s: MirchiScene): number[] => (s.teams ? contestTeamSums(s.scores) : s.scores);

/** "+3" where the last round gave points, flying to the player's (or the team's) points; a second one on the same square stands beside the first */
export const signs = (s: MirchiScene): LearnPop[] =>
  (s.news ?? []).map((n, i, all) => ({ at: spot(nameOf(n.cell, s.size), all.findIndex((x) => x.cell === n.cell) < i ? 'tr' : 'tl'), text: `+${n.points}`, seat: s.teams ? n.seat % 2 : n.seat }));

/** a real field when the digging starts: the bottom row and the middle are open, the diggers stand on their start squares */
export function realField(players: number, chillies: Record<string, string>, gold: string, hiding = false): MirchiScene {
  const { size, homeRow, centre, starts } = mirchiField(players);
  const s: MirchiScene = {
    size,
    round: hiding ? 0 : 1,
    hidden: new Array(size * size).fill(NONE),
    open: new Array(size * size).fill(MIRCHI_CLOSED),
    gold: new Array(size * size).fill(false),
    burnt: [],
    dropped: [],
    diggers: starts.flatMap((cells, seat) => cells.map((cell, k) => ({ seat, k, cell, carry: 0, home: cell }))),
    holding: new Array(players * MIRCHI_DIGGERS[players]).fill(false),
    scores: new Array(players).fill(0),
    sniffed: [],
  };
  for (const g of gold.split(' ')) s.gold[at(g, size)] = true;
  for (const [who, cells] of Object.entries(chillies)) for (const c of cells.split(' ')) s.hidden[at(c, size)] = LETTERS.indexOf(who); // w: -1
  if (!hiding) for (const c of [...Array.from({ length: size }, (_, k) => homeRow * size + k), ...centre]) openCell(s, c);
  return s;
}

/** everyone hides chillies: the squares you picked so far, and dark where no chilli may go */
export const hiding = (s: MirchiScene, picks: string[]): MirchiScene => ({ ...s, round: 0, hiding: true, picks });

/** the scene as the game's own view of it, from your seat */
function viewOf(s: MirchiScene): MirchiView {
  const ids = NAMES.slice(0, Math.max(s.scores.length, ...s.diggers.map((d) => d.seat + 1), 2));
  return {
    seats: ids, scores: {}, out: [], moves: 0, over: false, winnerIds: [], places: {}, size: s.size, homeRow: s.size - 1,
    teams: s.teams ? [[ids[0], ids[2]], [ids[1], ids[3]]] : null,
    phase: s.round ? 'play' : 'plant', open: s.open, gold: s.gold, burnt: s.burnt, dropped: s.dropped, diggers: s.diggers, sniffLeft: [],
    round: s.round, rounds: MIRCHI_ROUNDS, lock: { locked: [], endsAt: null, now: 0 },
    myChillies: s.round ? s.hidden.flatMap((h, i) => (h === 0 ? [i] : [])) : [],
    partnerChillies: s.teams ? s.hidden.flatMap((h, i) => (h === 2 ? [i] : [])) : null,
    myHolding: s.diggers.flatMap((d, i) => (d.seat === 0 ? [s.holding[i]] : [])), mySpares: MIRCHI_SPARES,
    mySniffed: s.sniffed.filter((x) => s.open[x.cell] === MIRCHI_CLOSED), myDraft: null, myLock: null, last: null,
  };
}

const PLACES = ['tl', 'tr', 'low', 'bag'];

/** the way of a digger, a dotted line under the diggers */
function Way({ s, seat, from, to, burnt, color }: { s: MirchiScene; seat: number; from: number; to: number; burnt?: boolean; color: string }) {
  const p = (i: number) => ({ x: (i % s.size) + 0.5, y: Math.floor(i / s.size) + 0.5 });
  const b = p(to);
  const m = p(from);
  const far = Math.hypot(b.x - m.x, b.y - m.y);
  // from the edge of the square, so its number stays readable
  const a = { x: m.x + ((b.x - m.x) / far) * 0.36, y: m.y + ((b.y - m.y) / far) * 0.36 };
  // two squares straight on: round the number of the square between
  const bend = far > 1.5 && Number.isInteger((m.x + b.x) / 2 - 0.5) && Number.isInteger((m.y + b.y) / 2 - 0.5) ? 0.74 : 0;
  // a walk round a corner goes through the open square between, never over a green one
  const by = burnt || bend || far < 2 ? undefined : gridNear8(s.size, from).find((c) => s.open[c] >= 0 && gridNear8(s.size, to).includes(c));
  const mid = by === undefined ? { x: (a.x + b.x) / 2 + ((b.y - m.y) / far) * bend, y: (a.y + b.y) / 2 - ((b.x - m.x) / far) * bend } : { x: (m.x + b.x) * 0.14 + p(by).x * 0.72, y: (m.y + b.y) * 0.14 + p(by).y * 0.72 };
  const d = `M${a.x} ${a.y}Q${mid.x} ${mid.y} ${b.x} ${b.y}`;
  return (
    <g data-way={seat} fill="none" strokeLinecap="round">
      <path d={d} stroke="#1a0f05" strokeWidth={0.16} opacity={0.7} />
      <path className="lxmir-way" d={d} stroke={burnt ? '#ff9e40' : color} strokeWidth={0.1} strokeDasharray="0.01 0.2" />
      <circle cx={a.x} cy={a.y} r={0.1} fill={burnt ? '#ff9e40' : color} stroke="#1a0f05" strokeWidth={0.05} />
    </g>
  );
}

export function MirchiScenes({ scene: s }: { scene: MirchiScene }) {
  const v = viewOf(s);
  const colorOf = (seat: number) => seatColor(s.teams ? seat % 2 : seat);
  const mine = s.sel ? s.diggers.find((d) => d.seat === 0 && d.k === s.sel! - 1) : undefined;
  const all = mine && s.hot ? targetsOf(v, mine) : null;
  const none = new Set<number>();
  const hot = all && { walk: s.hot === 'walk' || s.hot === 'all' ? all.walk : none, dig: s.hot === 'dig' || s.hot === 'all' ? all.dig : none, plant: all.plant };
  const picks = new Set((s.picks ?? []).map((c) => at(c, s.size)));
  const fresh = new Set(s.ways?.some((w) => w.burnt) ? s.burnt.slice(-1).map((b) => b.cell) : []);
  const plans = (s.plan ?? []).map((t) => ({ who: t.split(' ')[0], ...parse(s, t) }));
  const seen = (i: number) => s.hidden[i] !== NONE && (s.see === 'rivals' ? s.hidden[i] !== 0 : !!s.see?.includes(nameOf(i, s.size)));
  return (
    <div className={cx('lxmir', s.bar && 'has-bar')}>
      <div className="lxmir-field">
        <Field
          v={v}
          colorOf={colorOf}
          mySeat={0}
          picks={picks}
          sel={s.sel ? s.sel - 1 : null}
          hot={hot}
          plantMode={s.hot === 'plant'}
          fresh={fresh}
          allowed={s.hiding ? new Set(v.open.flatMap((_, i) => (plantable(v, i) ? [i] : []))) : null}
          label="Example field"
        />
        <svg className="lxmir-ways" viewBox={`0 0 ${s.size} ${s.size}`} aria-hidden>
          {s.ways?.filter((w) => w.from !== w.to).map((w) => <Way key={`${w.seat}-${w.from}`} s={s} {...w} color={colorOf(w.seat)} />)}
        </svg>
        <div className="lxmir-top" style={{ '--n': s.size } as CSSProperties} aria-hidden>
          {s.open.map((_, i) => (
            <span key={i} data-at={nameOf(i, s.size)}>
              {PLACES.map((x) => <i key={x} data-spot={x} />)}
              {seen(i) && <span className="lxmir-see"><ChilliIcon color="#ff5a4d" /></span>}
              {plans.filter(({ o }) => (o.kind === 'walk' ? o.to : 'cell' in o ? o.cell : -1) === i).map(({ who, o }, n) => (
                <span key={who} className={cx('mz-mark', n > 0 && 'lxmir-second')} style={{ '--pc': colorOf(seatOf(who)) } as CSSProperties}>
                  {o.kind === 'dig' ? '⛏️' : o.kind === 'plant' ? '🌶️' : '👣'}
                  <b>{who[1]}</b>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      {s.bar && (
        <div className="lxmir-bar">
          {s.bar.note && (
            <span className="lxmir-note">
              {s.hiding && <ChilliIcon size={18} color="#40c4ff" />}
              <b>{s.bar.note}</b>
            </span>
          )}
          {s.bar.orders?.map((kind, k) => (
            <span key={k} data-btn={diggerName(k)} className={cx('mz-tab', s.sel === k + 1 && 'on')} style={{ '--pc': colorOf(0) } as CSSProperties}>
              <DiggerToken color={colorOf(0)} k={k} carry={s.diggers.find((d) => d.seat === 0 && d.k === k)?.carry ?? 0} size={22} />
              <span>{orderLabel({ kind } as MirchiOrder)}</span>
            </span>
          ))}
          {s.bar.buttons?.map((label) => (
            <span key={label} data-btn={label} className={cx('mz-btn', s.bar!.on === label && 'on')}>
              {label}
            </span>
          ))}
          <span data-btn={s.hiding ? 'Plant' : 'Lock in'} className={cx('mz-btn mz-lock', s.bar.locked && 'done', s.bar.off && 'off')}>
            {s.hiding ? (s.bar.locked ? 'Planted ✓' : 'Plant') : s.bar.locked ? 'Locked in ✓' : 'Lock in'}
          </span>
        </div>
      )}
    </div>
  );
}

