// Rang's sample table: your hand below, the others round the table, the deck and the pile in the middle. A scene is a table and the moves played on it; replay() plays them by the server's rules (src/rang/game.ts)
import '../../styles/learn-rang.css';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { RANG_MISSED_PENALTY, rangHandPoints, type RangCard, type RangColor, type RangValue } from '../../types';
import type { LearnPop } from '../types';

/** the players; red, blue, green and yellow are the cards' own colours */
export const SEATS = [
  { name: 'You', color: '#ffe08a' },
  { name: 'Asha', color: '#ff8fc7' },
  { name: 'Ravi', color: '#5fe0dc' },
  { name: 'Meera', color: '#c0a2ff' },
  { name: 'Kabir', color: '#ffa866' },
  { name: 'Tara', color: '#cfd8e6' },
  { name: 'Dev', color: '#cfd8e6' },
  { name: 'Zoya', color: '#cfd8e6' },
];
const TEAM = ['#4f9bff', '#ff9a3d'];

/** "r5" is a red 5, "bs" a blue Skip, "gr" a green Reverse, "yp" a yellow +2, "W" a Wild, "F" a Wild +4 */
const COLOR: Record<string, RangColor> = { r: 'red', b: 'blue', g: 'green', y: 'yellow' };
const VALUE: Record<string, RangValue> = { s: 'skip', r: 'reverse', p: 'draw2' };
export const cardOf = (c: string): RangCard =>
  c === 'W' || c === 'F' ? { id: c, color: null, value: c === 'W' ? 'wild' : 'wild4' } : { id: c, color: COLOR[c[0]], value: VALUE[c[1]] ?? (c[1] as RangValue) };
/** what these cards cost at the end */
export const cost = (cards: string | string[]): number => rangHandPoints((typeof cards === 'string' ? cards.split(' ') : cards).filter(Boolean).map(cardOf));

interface RangRules {
  /** cards a player may pick in a turn */
  picks: number;
  stack: boolean;
  challenge: boolean;
  swap: boolean;
  doubles: boolean;
  force: boolean;
  teams: boolean;
}

export interface RangTable {
  /** the pile, its top card last; everyone's cards, you first; the next cards of the deck */
  pile: string[];
  hands: string[][];
  deck: string[];
  turn: number;
  dir: 1 | -1;
  /** the colour to match */
  color: string;
  rules: RangRules;
  /** said "last card" */
  called: number[];
}

/** the table after its moves */
interface RangPos extends RangTable {
  /** cards the player on turn must pick: +2 and +4 */
  wait: number;
  picks: number;
  /** cards the player on turn picked in this turn */
  picked: string[];
  missed: number[];
  /** down to one card and has not said it; -1 nobody */
  risk: number;
  /** the +4 on top that may be challenged */
  duel: { by: number; guilty: boolean } | null;
  gone: number[];
  over: boolean;
  /** who won */
  won: number[];
  idle: number;
  /** the last move, for the way the cards fly */
  fx: { by: number; put: number; got: number; skipped: number; swap?: number; round?: boolean } | null;
}

const USUAL: RangRules = { picks: 1, stack: true, challenge: true, swap: false, doubles: false, force: false, teams: false };
const list = (cards: string) => cards.split(' ').filter(Boolean);

/** a table: "r5" on top, then everyone's cards, you first; the deck only where its cards matter */
export function table(pile: string, hands: string[], more: Partial<Omit<RangTable, 'rules' | 'deck'>> & { rules?: Partial<RangRules>; deck?: string } = {}): RangTable {
  const cards = list(pile);
  return { turn: 0, dir: 1, called: [], color: cards[cards.length - 1][0], ...more, pile: cards, hands: hands.map(list), deck: list(more.deck ?? 'y9 b3 r8 g1 y6 b2'), rules: { ...USUAL, ...more.rules } };
}

const topOf = (p: RangPos) => p.pile[p.pile.length - 1];
const active = (p: RangPos) => p.hands.flatMap((h, i) => (h.length ? [i] : []));
/** the next player who still holds cards, the way play goes */
const nextOf = (p: RangPos, from: number) => {
  const n = p.hands.length;
  for (let k = 1; k < n; k++) {
    const i = (((from + k * p.dir) % n) + n) % n;
    if (p.hands[i].length) return i;
  }
  return -1;
};

/** the card may go on the pile now */
export function fits(p: RangPos, code: string): boolean {
  const card = cardOf(code);
  const top = cardOf(topOf(p));
  if (p.wait > 0) return p.rules.stack && (card.value === 'wild4' || (card.value === 'draw2' && top.value !== 'wild4'));
  return !card.color || card.color === COLOR[p.color] || (!!top.color && card.value === top.value);
}
const fitting = (p: RangPos) => p.hands[p.turn].filter((c) => fits(p, c));
const canDraw = (p: RangPos) => p.deck.length > 0 || p.pile.length > 1;
const mayDoubt = (p: RangPos) => p.rules.challenge && p.wait === 4 && !!p.duel && p.duel.by !== p.turn && !p.missed.includes(p.turn);
/** the game makes the next move by itself: nothing fits, or a penalty nobody can answer */
export function autoDue(p: RangPos): boolean {
  if (p.over) return false;
  if (p.missed.includes(p.turn)) return true;
  if (p.wait > 0) return !p.rules.stack && !mayDoubt(p);
  return fitting(p).length === 0 && (p.picks === 0 || p.picks >= p.rules.picks || !canDraw(p));
}

/** takes cards from the deck; when it is empty, the pile under the top card becomes the new deck */
function draw(p: RangPos, seat: number, n: number): number {
  let got = 0;
  for (; got < n; got++) {
    if (!p.deck.length) {
      p.deck = p.pile.slice(0, -1).reverse();
      p.pile = p.pile.slice(-1);
    }
    const card = p.deck.shift();
    if (!card) break;
    p.hands[seat].push(card);
    if (seat === p.turn) p.picked.push(card);
  }
  if (p.hands[seat].length > 1) {
    p.called = p.called.filter((s) => s !== seat);
    if (p.risk === seat) p.risk = -1;
  }
  p.fx = { by: seat, put: 0, got, skipped: -1 };
  return got;
}

function begin(p: RangPos, seat: number): void {
  p.turn = seat;
  p.picks = 0;
  p.picked = [];
}

/** somebody else moved: a player who has not said "last card" is caught */
function late(p: RangPos): void {
  if (p.risk >= 0 && p.risk !== p.turn) {
    p.missed.push(p.risk);
    p.risk = -1;
  }
}

function end(p: RangPos, won: number[]): void {
  p.over = true;
  p.won = p.rules.teams ? [0, 1, 2, 3].filter((s) => won.some((w) => w % 2 === s % 2)) : won;
  p.wait = 0;
}

/** puts cards down, the last one on top; `named`: the colour of a black card, `other`: who a 7 swaps with */
function put(p: RangPos, cards: string[], named?: string, other?: number): void {
  const seat = p.turn;
  const { value } = cardOf(cards[cards.length - 1]);
  const old = p.color;
  const fx: NonNullable<RangPos['fx']> = { by: seat, put: cards.length, got: 0, skipped: -1 };
  p.hands[seat] = p.hands[seat].filter((c) => !cards.includes(c));
  p.pile.push(...cards);
  p.color = named ?? cards[cards.length - 1][0];
  p.duel = value === 'wild4' && p.wait === 0 ? { by: seat, guilty: p.hands[seat].some((c) => c.length === 2 && c[0] === old) } : null;
  p.wait += value === 'draw2' ? 2 : value === 'wild4' ? 4 : 0;
  p.idle = 0;
  p.fx = fx;
  if (!p.hands[seat].length) return end(p, [seat]);
  const two = active(p).length === 2;
  if (value === 'reverse') p.dir = p.dir === 1 ? -1 : 1;
  let to = nextOf(p, seat);
  // with two players a Reverse works like a Skip
  if (value === 'skip' || (value === 'reverse' && two)) {
    fx.skipped = to;
    to = nextOf(p, to);
  }
  if (other !== undefined) {
    [p.hands[seat], p.hands[other]] = [p.hands[other], p.hands[seat]];
    p.called = p.called.filter((s) => s !== seat && s !== other);
    fx.swap = other;
  } else if (p.rules.swap && value === '0') {
    const old = p.hands;
    p.hands = old.map(() => []);
    old.forEach((h, i) => h.length && (p.hands[nextOf({ ...p, hands: old }, i)] = h));
    p.called = [];
    fx.round = true;
  } else if (p.hands[seat].length > 1) p.called = p.called.filter((s) => s !== seat);
  else if (!p.called.includes(seat)) p.risk = seat;
  begin(p, to);
}

/** Force play: the card just picked goes down at once if it fits */
function force(p: RangPos): boolean {
  const card = p.picked[p.picked.length - 1];
  if (!p.rules.force || !card || !fits(p, card)) return false;
  const rest = p.hands[p.turn].filter((c) => c !== card);
  const many = (c: string) => rest.filter((x) => x.length === 2 && x[0] === c).length;
  const best = ['r', 'b', 'g', 'y'].reduce((a, b) => (many(b) > many(a) ? b : a));
  const others = active(p).filter((s) => s !== p.turn);
  const fewest = others.reduce((a, b) => (p.hands[b].length < p.hands[a].length ? b : a));
  const fx = p.fx;
  put(p, [card], card.length === 1 ? (many(best) ? best : p.color) : undefined, p.rules.swap && card[1] === '7' && rest.length ? fewest : undefined);
  if (p.fx && fx) p.fx.got = fx.got;
  return true;
}

/** one move of the player on turn: "r5", "W>b" (names blue), "r7@2" (swaps with seat 2), "b4+r4" (doubles), pick, pass, last ("last:1" for another player), doubt, auto (the game's own step), leave:2, kick:2 (the host removes them), time */
function move(p: RangPos, m: string): void {
  const [what, who] = m.split(':');
  const seat = p.turn;
  if (what === 'last') {
    const by = Number(who ?? seat);
    p.called.push(by);
    if (p.risk === by) p.risk = -1;
  } else if (what === 'time') {
    const all = active(p).map((s) => [s, cost(p.hands[s])] as const);
    const sum = (s: number) => all.reduce((n, [x, v]) => n + ((p.rules.teams ? x % 2 === s % 2 : x === s) ? v : 0), 0);
    const best = Math.min(...all.map(([s]) => sum(s)));
    end(p, all.flatMap(([s]) => (sum(s) === best ? [s] : [])));
  } else if (what === 'leave' || what === 'kick') {
    const by = Number(who);
    p.hands[by] = [];
    p.gone.push(by);
    if (p.risk === by) p.risk = -1;
    if (p.duel?.by === by) p.duel = null;
    // a removed player leaves no fair winner behind
    if (p.rules.teams) return end(p, what === 'kick' ? [] : [by === 3 ? 0 : by + 1]);
    if (active(p).length === 1) return end(p, what === 'kick' ? [] : active(p));
    if (seat === by) {
      p.wait = 0;
      begin(p, nextOf(p, by));
    }
  } else if (what === 'auto' || what === 'pick' || what === 'pass') {
    if (what !== 'auto') late(p);
    const lost = p.missed.includes(seat);
    if (lost || p.wait > 0) {
      const n = p.wait + (lost ? RANG_MISSED_PENALTY : 0);
      p.missed = p.missed.filter((s) => s !== seat);
      p.wait = 0;
      p.duel = null;
      draw(p, seat, n);
      return begin(p, nextOf(p, seat));
    }
    if (what === 'pick' || (what === 'auto' && p.picks === 0)) {
      p.picks++;
      if (draw(p, seat, 1) && force(p)) return;
      return;
    }
    p.idle = p.picked.length ? 0 : p.idle + 1;
    const all = active(p);
    // nobody can play and nothing is left to pick: the fewest cards win, then the fewest points
    if (p.idle >= all.length) return end(p, [all.reduce((a, b) => (p.hands[b].length - p.hands[a].length || cost(p.hands[b]) - cost(p.hands[a])) < 0 ? b : a)]);
    p.fx = null;
    begin(p, nextOf(p, seat));
  } else if (what === 'doubt' && p.duel) {
    const { by, guilty } = p.duel;
    late(p);
    p.duel = null;
    p.wait = 0;
    if (guilty) p.hands[by].push(p.pile.pop()!);
    draw(p, guilty ? by : seat, guilty ? 4 : 6);
    if (!guilty) begin(p, nextOf(p, seat));
  } else {
    const [cards, to] = m.split(/[>@]/);
    late(p);
    put(p, cards.split('+'), m.includes('>') ? to : undefined, m.includes('@') ? Number(to) : undefined);
  }
}

export interface RangScene {
  t: RangTable;
  /** the moves played on it, in order (see move) */
  moves: string[];
  /** a sheet over the table: the colour of a black card, who a 7 swaps with, the doubles */
  ask?: 'color' | 'swap' | 'doubles';
  /** other players' cards turned over: some of them, or all with "*" */
  show?: Record<number, string>;
  /** everyone's place at the end */
  places?: boolean;
  /** arrows that show the way play goes, bright */
  way?: boolean;
  /** how many cards the deck has, written on it; true: the deck and the pile of this table */
  counts?: true | number;
  clock?: string;
  /** the lobby's settings instead of the table: name, choices, the usual one */
  lobby?: [icon: string, name: string, choices: string[], usual: number][];
}

/** a scene: the table after these moves */
export const after = (t: RangTable, ...moves: string[]): RangScene => ({ t, moves });

export function replay(s: RangScene): RangPos {
  const { t } = s;
  const p: RangPos = { ...t, pile: [...t.pile], hands: t.hands.map((h) => [...h]), deck: [...t.deck], called: [...t.called], wait: 0, picks: 0, picked: [], missed: [], risk: -1, duel: null, gone: [], over: false, won: [], idle: 0, fx: null };
  for (const m of s.moves) move(p, m);
  return p;
}

/** selectors: a card of yours, a player, their number of cards, a place for a sign beside them, a button, a colour, a player in the swap sheet, a line of the settings */
export const mine = (code: string): string => `[data-card="${code}"]`;
export const who = (n: number): string => `[data-seat="${n}"]`;
export const left = (n: number): string => `[data-left="${n}"]`;
const beside = (n: number): string => `[data-beside="${n}"]`;
export const btn = (name: string): string => `[data-btn="${name}"]`;
export const paint = (c: string): string => `[data-paint="${c}"]`;
export const swapTo = (n: number): string => `[data-swap="${n}"]`;
export const rule = (n: number): string => `[data-rule="${n}"]`;
export const HAND = '[data-hand]';
export const TOP = '[data-top]';
export const DECK = '[data-deck]';

/** a sign that stays beside a player: "+2", 🚫 */
export const sign = (n: number, text: string, tone: LearnPop['tone'] = 'bad'): LearnPop => ({ at: beside(n), text, tone });
/** what every card of yours costs, over the card, flying to your points */
export const costs = (cards: string): LearnPop[] => list(cards).map((c) => ({ at: `[data-cost="${c}"]`, text: `+${cost(c)}`, seat: 0, tone: 'bad' }));

const HEX: Record<string, string> = { r: '#e2342f', b: '#1f74e0', g: '#21a150', y: '#f6b80c' };
const NAME: Record<string, string> = { r: 'Red', b: 'Blue', g: 'Green', y: 'Yellow' };
const TEXT: Partial<Record<RangValue, string>> = { draw2: '+2', wild4: '+4', wild: 'W' };

/** Skip and Reverse, drawn as on the real cards */
function Sign({ skip }: { skip: boolean }) {
  const shape = (stroke: string, strokeWidth: number) => (
    <g fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {skip ? (
        <>
          <circle cx="24" cy="24" r="16" />
          <path d="M12.7 35.3 35.3 12.7" />
        </>
      ) : (
        <path d="M10 20a12 12 0 0 1 22-6M38 28a12 12 0 0 1-22 6M33 6v9h-9M15 42v-9h9" />
      )}
    </g>
  );
  return (
    <svg viewBox="0 0 48 48">
      {shape('rgba(20,10,0,.72)', 9)}
      {shape('#fff', 5)}
    </svg>
  );
}

/** a Rang card, in the real cards' own styles (styles/rang.css) */
function Card({ code, ring, swap }: { code: string; ring?: string; swap?: boolean }) {
  const c = cardOf(code);
  const icon = c.value === 'skip' || c.value === 'reverse' ? <Sign skip={c.value === 'skip'} /> : null;
  const text = TEXT[c.value] ?? c.value;
  return (
    <div className={cx('card rang-card', c.color ? `rg-${c.color}` : 'rg-wild', text.length === 2 && 'rg-wide')}>
      <span className="rg-face">
        {c.value === 'wild' && <span className="rg-disc" />}
        {c.value === 'wild4' && (
          <span className="rg-fan">
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
        {icon ? <span className="rg-icon">{icon}</span> : c.value !== 'wild' && <b className={cx('rg-big', (text === '6' || text === '9') && 'under')}>{text}</b>}
        {swap && (text === '7' || text === '0') && (
          <span className={cx('rg-swap', text === '0' ? 'rotate' : 'switch')}>
            <svg viewBox="0 0 24 24">
              <path d={text === '0' ? 'M19 12a7 7 0 1 1-2.05-4.95M18.5 3.5v4.2h-4.2' : 'M4 8h14M14.5 4.5 18 8l-3.5 3.5M20 16H6M9.5 12.5 6 16l3.5 3.5'} />
            </svg>
          </span>
        )}
        <span className="rg-corner tl">{icon ?? text}</span>
        <span className="rg-corner br">{icon ?? text}</span>
      </span>
      {ring && <span className="rg-chosen" style={{ '--chosen': HEX[ring] } as CSSProperties} />}
    </div>
  );
}

/** the middle of the others' faces, for so many others: round the table the way play goes. In hundredths of the board */
const PLACES: Record<number, [number, number][]> = {
  1: [[48.5, 8]],
  2: [[14, 14], [84, 14]],
  3: [[11, 32], [48.5, 8], [89, 32]],
  4: [[11, 36], [27, 8], [71, 8], [89, 36]],
  7: [[9, 38], [9, 9], [29, 8], [48.5, 8], [68, 8], [91, 9], [91, 38]],
};
const ME: [number, number] = [50, 78];
const DECK_AT: [number, number] = [37, 42];
const PILE_AT: [number, number] = [60, 42];
const ORDER = ['1st', '2nd', '3rd', '4th', '5th'];

const at = ([x, y]: [number, number]): CSSProperties => ({ left: `${x}cqw`, top: `${y}cqw` });
/** the way a card flies: from there to here */
const fly = (from: [number, number], to: [number, number]) => ({ '--dx': `${from[0] - to[0]}cqw`, '--dy': `${from[1] - to[1]}cqw` }) as CSSProperties;
const backs = (n: number, from: [number, number], to: [number, number], key: string): ReactNode =>
  Array.from({ length: Math.min(n, 8) }, (_, i) => <i key={`${key}-${i}`} className="lxrg-fly lxrg-back" style={{ ...at(to), ...fly(from, to), animationDelay: `${i * 0.11}s` }} />);

/** a sheet over the table, as in the game; `gone`: it is closed, and only its places are kept for the finger */
function Sheet({ ask, p, gone }: { ask: RangScene['ask']; p: RangPos; gone: boolean }) {
  const hand = p.hands[0];
  const box = cx('lxrg-sheet', gone && 'lxrg-gone');
  const paints = (codes: string[], on?: string) => (
    <div className="lxrg-paints">
      {codes.map((c) => (
        <span key={c} data-paint={c} className={cx(`rg-${COLOR[c]}`, on === c && 'on')}>
          <b>{NAME[c]}</b>
          {!on && <small>{`${hand.filter((x) => x.length === 2 && x[0] === c).length} in hand`}</small>}
        </span>
      ))}
    </div>
  );
  if (ask === 'color')
    return (
      <div className={box}>
        <h5>Pick a colour</h5>
        {paints(['r', 'b', 'g', 'y'])}
      </div>
    );
  if (ask === 'swap')
    return (
      <div className={box}>
        <h5>Swap hands with…</h5>
        {p.hands.slice(1).map((h, i) => (
          <span key={i} data-swap={i + 1} className="lxrg-who">
            <i data-tap style={{ background: SEATS[i + 1].color }}>
              {SEATS[i + 1].name[0]}
            </i>
            <b>{SEATS[i + 1].name}</b>
            <small>{h.length === 1 ? '1 card' : `${h.length} cards`}</small>
          </span>
        ))}
      </div>
    );
  // the card you tapped goes on top, so it is the last one
  const [first, ...rest] = hand.filter((c) => c[1] === topOf(p)[1] && c.length === 2);
  const same = [...rest, first];
  return (
    <div className={box}>
      <div className="lxrg-same">
        {same.map((c, i) => (
          <span key={c}>
            <Card code={c} />
            <em>{i + 1}</em>
          </span>
        ))}
      </div>
      <h5>Colour next</h5>
      {paints([first, ...rest].map((c) => c[0]), first[0])}
      <span data-btn="double" className="lxrg-btn go">
        <i data-tap />
        {`Put down ${same.length} together`}
      </span>
    </div>
  );
}

/** your buttons, as in the game */
function Buttons({ p }: { p: RangPos }) {
  const n = p.hands[0].length;
  const live = p.turn === 0 && !p.over && !autoDue(p);
  const call = !p.over && !p.called.includes(0) && !p.missed.includes(0) && (n === 1 || (n === 2 && p.turn === 0));
  return (
    <>
      <span className="lxrg-grow" />
      {call && (
        <span data-btn="last" className={cx('lxrg-btn call', p.risk === 0 && 'urgent')}>
          📢 Last card
        </span>
      )}
      {live && mayDoubt(p) && (
        <span data-btn="doubt" className="lxrg-btn doubt">
          ⚖️ Challenge
        </span>
      )}
      {live && p.wait > 0 && <span data-btn="pick" className="lxrg-btn hit">{`Pick ${p.wait}`}</span>}
      {live && p.wait === 0 && p.picks > 0 && (
        <span data-btn="pass" className="lxrg-btn">
          Pass
        </span>
      )}
    </>
  );
}

/** the lobby's settings */
function Lobby({ rows }: { rows: NonNullable<RangScene['lobby']> }) {
  return (
    <div className="lxrg lxrg-lobby">
      {rows.map(([icon, name, choices, usual], i) => (
        <div key={name} data-rule={i}>
          <span>
            <i>{icon}</i> <b>{name}</b>
          </span>
          <span className="lxrg-choices">
            {choices.map((c, k) => (
              <em key={c} className={cx(k === usual && 'on')}>
                {c}
              </em>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/** another player: face, name, and how many cards they hold (or the cards themselves) */
function Other({ s, p, i, place, rank, last }: { s: RangScene; p: RangPos; i: number; place: [number, number]; rank?: string; last: boolean }) {
  const hand = p.hands[i];
  const shown = s.show?.[i] === '*' ? hand : list(s.show?.[i] ?? '');
  const gap = Math.min(2.6, 9 / Math.max(1, hand.length - 1));
  const wide = shown.length > 2 ? 21 / shown.length : 8.6;
  // the player at the top shows cards beside the face, not over the pile; at the sides many cards lean inwards
  const mid = place[1] < 12 && Math.abs(place[0] - 50) < 25;
  const lean = shown.length > 2 && !mid && Math.abs(place[0] - 50) > 37 ? (place[0] < 50 ? 2.4 : -2.4) : 0;
  const { name, color } = SEATS[i];
  return (
    <div className={cx('lxrg-seat', mid && 'mid', p.turn === i && !p.over && 'turn', p.gone.includes(i) && 'gone', p.hands.length > 6 && 'many')} style={{ ...at(place), '--sc': p.rules.teams ? TEAM[i % 2] : color } as CSSProperties}>
      <div data-seat={i} className="lxrg-face">
        <i>{name[0]}</i>
        <b>{name}</b>
        {p.won.includes(i) && <u>👑</u>}
      </div>
      {rank && <em className={cx('lxrg-rank', last && 'last')}>{rank}</em>}
      {shown.length > 0 && (
        <div className="lxrg-shown" style={{ translate: `${lean}cqw` }}>
          {shown.map((c, k) => (
            <span key={c + k} style={{ width: k < shown.length - 1 ? `${wide}cqw` : undefined }}>
              <Card code={c} swap={p.rules.swap} />
            </span>
          ))}
        </div>
      )}
      {hand.length > 0 && s.show?.[i] !== '*' && (
        <div data-left={i} className="lxrg-left">
          <span style={{ width: `${5 + gap * (hand.length - 1)}cqw` }}>
            {hand.map((_, k) => (
              <i key={k} className="lxrg-back" style={{ left: `${k * gap}cqw` }} />
            ))}
          </span>
          <b>{hand.length}</b>
          {p.missed.includes(i) ? <u>🙊</u> : p.called.includes(i) && hand.length === 1 && <u>📢</u>}
        </div>
      )}
      <i data-beside={i} className="lxrg-beside" style={{ left: place[0] > 60 ? '-6cqw' : 'calc(100% + 2cqw)' }} />
    </div>
  );
}

export function RangScenes({ scene: s }: { scene: RangScene }) {
  if (s.lobby) return <Lobby rows={s.lobby} />;
  const p = replay(s);
  const places = [ME, ...(PLACES[p.hands.length - 1] ?? PLACES[7])];
  const my = p.hands[0];
  const top = topOf(p);
  const mineNow = p.turn === 0 && !p.over;
  const live = mineNow && !autoDue(p);
  const key = s.moves.join(' ');
  const { fx } = p;
  // what you tapped is not on this board any more. Its place is kept: an empty gap in your hand, the closed sheet, the button. So the finger can leave from there
  const last = s.moves[s.moves.length - 1] ?? '';
  const before = last && !s.ask ? replay({ ...s, moves: s.moves.slice(0, -1) }) : null;
  const was = before?.turn === 0 ? before : null;
  const sheet = s.ask ?? (!was ? undefined : last.includes('>') ? 'color' : last.includes('@') ? 'swap' : last.includes('+') ? 'doubles' : undefined);
  const pressed = !!was && (['last', 'pass', 'doubt'].includes(last) || (last === 'pick' && was.wait > 0));
  const moved = fx?.swap !== undefined || !!fx?.round;
  const slots = was && fx?.put && !moved ? was.hands[0] : my;
  const gap = Math.min(17.8, 79 / Math.max(1, slots.length - 1));
  const first = 50 - (gap * (slots.length - 1) + 17) / 2;
  const from = was && fx?.put ? was.hands[0].indexOf(top) : -1;
  const fresh = fx?.by === 0 && !fx.put ? my.length - fx.got : slots.length;
  const ranks = p.hands.map((h, i) => (p.won.includes(i) ? 1 : 1 + p.hands.filter((o, k) => p.won.includes(k) || (k !== i && cost(o) < cost(h))).length));
  const rankOf = (i: number) => (s.places ? ORDER[ranks[i] - 1] : undefined);
  const isLast = (i: number) => ranks[i] === Math.max(...ranks) && !p.won.includes(i);
  return (
    <div className={cx('lxrg', p.rules.teams && 'teams')} role="img" aria-label="Rang table">
      <div className="lxrg-felt" />
      <svg className={cx('lxrg-way', p.dir === -1 && 'back', s.way && 'bright')} viewBox="0 0 100 100" aria-hidden>
        <path d="M22.4 37.6A27 17 0 0 1 74.6 37.6M74.6 46.4A27 17 0 0 1 22.4 46.4" />
        <path d="M70.5 36.1 74.9 38.4 76.4 33.6M26.5 47.9 22.1 45.6 20.6 50.4" />
      </svg>
      {places.map((place, i) => i > 0 && i < p.hands.length && <Other key={i} s={s} p={p} i={i} place={place} rank={rankOf(i)} last={isLast(i)} />)}
      <div className="lxrg-deck" style={at(DECK_AT)}>
        <i data-deck className="lxrg-box" />
        {s.counts && !p.deck.length ? <span className="lxrg-empty">Empty</span> : [0, 1, 2].map((k) => <i key={k} className="lxrg-back" style={{ translate: `${k * -0.7}cqw ${k * -0.9}cqw` }} />)}
        {s.counts && p.deck.length > 0 && <b className="lxrg-n">{s.counts === true ? p.deck.length : s.counts}</b>}
        {!p.over && p.wait > 0 ? <em className="hit">{`Pick ${p.wait}`}</em> : live && p.picks < p.rules.picks && canDraw(p) && <em>Pick</em>}
      </div>
      <div className="lxrg-pile" style={{ ...at(PILE_AT), '--now': HEX[p.color] } as CSSProperties}>
        {p.pile.slice(-3, -1).map((c, k, all) => (
          <span key={`${c}-${k}`} className="lxrg-under" style={{ rotate: `${(all.length - k) % 2 ? -11 : 9}deg` }}>
            <Card code={c} />
          </span>
        ))}
        <i data-top className="lxrg-box" />
        <div key={`${top}-${p.pile.length}-${key}`} className={cx('lxrg-top', fx?.put && 'land')} style={fx?.put ? fly(from >= 0 && !moved ? [first + gap * from + 8.5, 75] : places[fx.by], PILE_AT) : undefined}>
          <Card code={top} ring={top.length === 1 ? p.color : undefined} swap={p.rules.swap} />
        </div>
        {!p.over && <em className={cx('lxrg-color', `rg-${COLOR[p.color]}`)}>{NAME[p.color]}</em>}
        {s.counts === true && <b className="lxrg-n">{p.pile.length}</b>}
      </div>
      {fx && fx.by > 0 && backs(fx.got, DECK_AT, places[fx.by], `got ${key}`)}
      {fx?.swap !== undefined && [backs(3, places[fx.by], places[fx.swap], `a ${key}`), backs(3, places[fx.swap], places[fx.by], `b ${key}`)]}
      {fx?.round && p.hands.map((h, i) => backs(h.length, places[(i - p.dir + places.length) % places.length], places[i], `r${i} ${key}`))}
      {my.length > 0 && <i data-hand className="lxrg-hand" style={{ left: `${first - 1}cqw`, width: `${gap * (slots.length - 1) + 19}cqw` }} />}
      {slots.map((c, i) =>
        my.includes(c) ? (
          <div
            key={c + (i >= fresh ? key : '')}
            data-card={c}
            className={cx('lxrg-mine', live && fits(p, c) && 'ok', mineNow && !fits(p, c) && 'dim')}
            style={{ left: `${first + gap * i}cqw` }}
          >
            <div className={cx(i >= fresh && 'fresh')} style={i >= fresh ? { ...fly(DECK_AT, [first + gap * i + 8.5, 76]), animationDelay: `${(i - fresh) * 0.1}s` } : undefined}>
              <Card code={c} swap={p.rules.swap} />
            </div>
            <i data-cost={c} className="lxrg-cost" />
          </div>
        ) : (
          <i key={`gap ${c}`} data-card={c} className={cx('lxrg-gap', p.over && 'unseen')} style={{ left: `${first + gap * i}cqw` }} />
        ),
      )}
      {from >= 0 && moved && !sheet && <i data-card={top} className="lxrg-gap unseen low" style={{ left: `${first + gap * from}cqw` }} />}
      {my.length === 0 && p.won.includes(0) && <p className="lxrg-win">🏆 You win!</p>}
      <i data-beside={0} className="lxrg-beside" style={{ left: '91.5cqw', top: '56.5cqw' }} />
      {sheet && <Sheet ask={sheet} p={s.ask ? p : was!} gone={!s.ask} />}
      {pressed && (
        <div className="lxrg-bar lxrg-gone">
          <Buttons p={was!} />
        </div>
      )}
      <div className="lxrg-bar">
        <span data-tag className={cx('lxrg-tag', mineNow && 'mine')}>
          {p.over ? (p.won.includes(0) && my.length > 0 ? '🏆 You win!' : 'Game over') : p.turn === 0 ? 'Your turn' : `${SEATS[p.turn].name}’s turn`}
        </span>
        {s.clock && <span data-clock className="lxrg-tag clock">{`⏱ ${s.clock}`}</span>}
        {rankOf(0) && <em className={cx('lxrg-rank', isLast(0) && 'last')}>{rankOf(0)}</em>}
        {p.called.includes(0) && my.length < 3 && !p.over && <span className="lxrg-tag said">📢 Said it</span>}
        {p.missed.includes(0) && <span className="lxrg-tag late">🙊 Missed</span>}
        <Buttons p={p} />
      </div>
    </div>
  );
}
