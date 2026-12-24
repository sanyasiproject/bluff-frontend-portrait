// Crazy 7's sample table, drawn like the real one, with the cards, seats and buttons of boards/bluff.tsx. The moves follow the server's rules, bluff-backend/src/crazy7/game.ts
import '../../styles/learn-crazy7.css';
import { cx, placeLabel } from '../../lib/cards';
import { RANKS, SUITS, type Suit } from '../../types';
import { Btn, CardPic, cardOf, codes, FROM, HandRow, Seat, SuitPic } from './bluff';

export interface Crazy7Scene {
  /** everyone's cards, you first; the others' stay face down */
  hands: string[][];
  /** face down, picked from the end */
  deck: string[];
  /** face up, the last one is the top card */
  pile: string[];
  turn?: number;
  /** 1: from left to right, −1: an A turned it round */
  dir: 1 | -1;
  /** cards the player on turn must pick because of 7s */
  penalty: number;
  /** the suit named with a J */
  wish?: Suit;
  /** who said Last card!, who forgot it (still in time), who was caught */
  called: number[];
  risk?: number;
  missed: number[];
  places?: number[];
  /** everyone's place at the end, when two share one */
  ends?: number[];
  gone?: number[];
  // settings of the room
  power?: boolean;
  forced?: boolean;
  // only in this picture
  said?: Record<number, string>;
  /** who put the top card down just now */
  by?: number;
  fresh?: string[];
  /** buttons under your cards: "last pass" (Pick 2 comes by itself when a 7 hits you); `off`: just pressed */
  bar?: string;
  off?: boolean;
  /** the 4 suits to choose from */
  sheet?: boolean;
  clock?: number;
  away?: boolean;
  /** whose cards lie open under their name; the table is cleared then */
  open?: number[];
  /** a number beside everyone: who plays 1st, 2nd, 3rd from now on */
  order?: boolean;
  /** the number of cards on the pile, as on the real table */
  heap?: boolean;
}

const FLASH: Partial<Crazy7Scene> = { said: undefined, by: undefined, fresh: undefined, bar: undefined, off: undefined, sheet: undefined, order: undefined };

/** a hand in the game's order: by suit, then A to K */
const bySuit = (hand: string[]) => {
  const at = (c: string) => 'SHCD'.indexOf(cardOf(c).suit) * 13 + RANKS.indexOf(cardOf(c).rank);
  return [...hand].sort((a, b) => at(a) - at(b));
};

/** `deck`: the cards that come next, first to be picked first; the rest only counts */
export const table = (hands: string[], top: string, deck = '', more: Partial<Crazy7Scene> = {}): Crazy7Scene => {
  const known = [...hands.flatMap(codes), ...codes(top), ...codes(deck)];
  const rest = SUITS.flatMap((s) => RANKS.map((r) => `${r}${s}`)).filter((c) => !known.includes(c));
  return { hands: hands.map((h) => bySuit(codes(h))), pile: codes(top), deck: [...rest, ...codes(deck).reverse()], turn: 0, dir: 1, penalty: 0, called: [], missed: [], ...more };
};

/** the next player who still has cards, in the direction of play */
const after = (s: Crazy7Scene, from: number): number => {
  const n = s.hands.length;
  for (let k = 1; k < n; k++) {
    const i = (from + s.dir * k + n * k) % n;
    if (s.hands[i].length > 0) return i;
  }
  return from;
};

export function fits(s: Crazy7Scene, code: string): boolean {
  const { rank, suit } = cardOf(code);
  const top = cardOf(s.pile[s.pile.length - 1]);
  if (s.penalty > 0) return !s.forced && (rank === '7' || (!!s.power && rank === '2'));
  if (s.power && rank === 'J') return true;
  if (s.power && s.wish) return suit === s.wish;
  return suit === top.suit || rank === top.rank;
}

/** someone else moved: whoever forgot to say Last card! is caught */
const close = (s: Crazy7Scene, by: number): Crazy7Scene => (s.risk === undefined || s.risk === by ? s : { ...s, risk: undefined, missed: [...s.missed, s.risk] });

export function play(from: Crazy7Scene, by: number, code: string, suit?: Suit, more: Partial<Crazy7Scene> = {}): Crazy7Scene {
  if (from.turn !== by || !from.hands[by].includes(code) || !fits(from, code)) throw new Error(`seat ${by} cannot play ${code}`);
  const { rank } = cardOf(code);
  if (from.power && rank === 'J' && !suit) throw new Error('a J needs a suit');
  const s = { ...close(from, by), ...FLASH, by };
  s.hands = s.hands.map((h, i) => (i === by ? h.filter((c) => c !== code) : h));
  s.pile = [...s.pile, code];
  if (rank === '7' || (s.power && rank === '2')) s.penalty += 2;
  s.wish = s.power && rank === 'J' ? suit : undefined;
  const left = s.hands[by].length;
  if (left === 0) return { ...s, places: [by], turn: undefined, penalty: 0, risk: undefined, ...more };
  let last = by;
  if (s.power && rank === '8') last = after(s, by);
  if (s.power && rank === 'A') {
    s.dir = s.dir === 1 ? -1 : 1;
    if (s.hands.filter((h) => h.length > 0).length === 2) last = after(s, by);
  }
  if (left === 1 && !s.called.includes(by)) s.risk = by;
  if (left > 1) s.called = s.called.filter((i) => i !== by);
  return { ...s, turn: after(s, last), ...more };
}

/** n cards from the deck; when it is empty the pile under the top card becomes the new deck (shuffled in the real game) */
function draw(s: Crazy7Scene, by: number, n: number): Crazy7Scene {
  const deck = [...s.deck];
  let pile = s.pile;
  const got: string[] = [];
  while (got.length < n) {
    if (deck.length === 0 && pile.length > 1) {
      deck.push(...pile.slice(0, -1));
      pile = pile.slice(-1);
    }
    const c = deck.pop();
    if (!c) break;
    got.push(c);
  }
  const hands = s.hands.map((h, i) => (i === by ? bySuit([...h, ...got]) : h));
  const many = hands[by].length > 1;
  return { ...s, ...FLASH, hands, deck, pile, fresh: by === 0 ? got : undefined, called: many ? s.called.filter((i) => i !== by) : s.called, risk: many && s.risk === by ? undefined : s.risk };
}

/** picks 1 card, or everything the 7s ask for and misses the turn. `auto`: the game does it when nothing fits, which counts as nobody's move */
export function pick(from: Crazy7Scene, by: number, more: Partial<Crazy7Scene> = {}, auto = false): Crazy7Scene {
  if (from.turn !== by) throw new Error(`seat ${by} cannot pick`);
  const s = auto ? from : close(from, by);
  // caught without "Last card!": 1 more, and the turn is gone
  const late = s.missed.includes(by);
  const n = s.penalty + (late ? 1 : 0);
  const now = draw({ ...s, penalty: 0, missed: s.missed.filter((i) => i !== by) }, by, n || 1);
  return { ...now, turn: n ? after(now, by) : by, ...more };
}

export function pass(s: Crazy7Scene, by: number, more: Partial<Crazy7Scene> = {}, auto = false): Crazy7Scene {
  if (s.turn !== by) throw new Error(`seat ${by} cannot pass`);
  return { ...(auto ? s : close(s, by)), ...FLASH, turn: after(s, by), said: { [by]: 'Pass' }, ...more };
}

/** "Last card!": with 1 card, or with 2 in your own turn */
export function say(s: Crazy7Scene, by: number, more: Partial<Crazy7Scene> = {}): Crazy7Scene {
  const n = s.hands[by].length;
  if (s.missed.includes(by) || !(n === 1 || (n === 2 && s.turn === by))) throw new Error(`seat ${by} cannot say it now`);
  return { ...s, ...FLASH, called: [...s.called, by], risk: s.risk === by ? undefined : s.risk, ...more };
}

/** a player walks out: the cards go under the deck, a 7 aimed at them is gone */
export function leave(from: Crazy7Scene, by: number, more: Partial<Crazy7Scene> = {}): Crazy7Scene {
  const s: Crazy7Scene = { ...from, ...FLASH, deck: [...from.hands[by], ...from.deck], hands: from.hands.map((h, i) => (i === by ? [] : h)), called: from.called.filter((i) => i !== by), missed: from.missed.filter((i) => i !== by), risk: from.risk === by ? undefined : from.risk, gone: [...(from.gone ?? []), by] };
  const left = s.hands.flatMap((h, i) => (h.length > 0 ? [i] : []));
  if (left.length === 1) return { ...s, places: left, turn: undefined, penalty: 0, risk: undefined, ...more };
  return from.turn === by ? { ...s, penalty: 0, turn: after(s, by), ...more } : { ...s, ...more };
}

// ---------- where things are ----------
export const DECK = '[data-deck]';
/** where cards leave the deck, beside its number */
export const OUT = '[data-out]';
export const TOP = '[data-topcard]';
export const MATCH = '[data-match]';
export const DIR = '[data-dir]';
export const suitKey = (s: Suit): string => `[data-suit="${s}"]`;

// ---------- the drawing ----------
/** how the cards under the top one lie: turned by, moved right and down */
const ASKEW = [[-16, -2.4, 0.4], [15, 2.4, -0.6], [-8, 1.6, 1.2], [21, -1.8, -0.8], [-20, 2, 0.6], [10, -2.4, 0.8]];

/** the middle: deck, top card, and what fits on it */
function Middle({ s }: { s: Crazy7Scene }) {
  const top = s.pile[s.pile.length - 1];
  const { rank, suit } = cardOf(top);
  const under = s.pile.slice(0, -1).slice(-3);
  if (s.open) return <div className="lxbl-mid" />;
  return (
    <div className="lxbl-mid">
      <div className={cx('lxc7-deck', s.penalty > 0 && 'hot')} data-deck>
        {s.deck.length === 0 && <span className="lxbl-empty">Empty</span>}
        {s.deck.slice(-3).map((c, i) => (
          <CardPic key={i} code={c} down style={{ transform: `translate(${i * -0.7}cqw, ${i * -0.7}cqw)` }} />
        ))}
        <span key={s.deck.length} className="lxbl-sum">
          {s.deck.length}
        </span>
        <i data-out />
      </div>
      <div className="lxc7-pile">
        {under.map((c, i) => {
          const [turn, x, y] = ASKEW[(s.pile.length - 1 - under.length + i) % ASKEW.length];
          return <CardPic key={c} code={c} style={{ transform: `translate(${x}cqw, ${y}cqw) rotate(${turn}deg)` }} />;
        })}
        <span key={top} data-topcard className={cx('lxc7-top', s.by !== undefined && 'new')} style={s.by === undefined ? undefined : FROM[s.by]}>
          <CardPic code={top} />
        </span>
        {s.heap && (
          <span key={s.pile.length} className="lxbl-sum">
            {s.pile.length}
          </span>
        )}
      </div>
      {s.turn !== undefined && (
        <div className="lxc7-side">
          {s.penalty > 0 ? (
            <span key={s.penalty} className="lxbl-chip hot" data-match>
              <b>{`Pick ${s.penalty}`}</b>
              {!s.forced && <small>{s.power ? 'or a 7 or 2' : 'or play a 7'}</small>}
            </span>
          ) : (
            <span key={top} className="lxbl-chip" data-match>
              <small>Match:</small>
              <b className={cx('lxc7-fit', (s.wish ?? suit) === 'H' || (s.wish ?? suit) === 'D' ? 'red' : 'black')}>
                <SuitPic suit={s.wish ?? suit} />
                <em>or</em>
                <span>{s.wish ? 'J' : rank}</span>
              </b>
            </span>
          )}
          {s.power && (
            <span key={s.dir} className="lxc7-dir" data-dir>
              {s.dir === 1 ? '↻' : '↺'}
            </span>
          )}
        </div>
      )}
      {s.sheet && (
        <div className="lxbl-sheet lxc7-suits">
          <small>Choose a suit</small>
          {SUITS.map((x) => (
            <span key={x} data-suit={x} className={x === 'H' || x === 'D' ? 'red' : 'black'}>
              <SuitPic suit={x} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** what a player says, or how it stands with the last card */
function speech(s: Crazy7Scene, i: number): { said?: string; tone?: string } {
  if (s.said?.[i]) return { said: s.said[i], tone: s.said[i] === 'Last card!' ? 'gold' : undefined };
  if (s.order && s.turn !== undefined) {
    let k = 1;
    for (let at = s.turn; at !== i; at = after(s, at)) k++;
    return { said: `${k}`, tone: 'order' };
  }
  if (s.missed.includes(i)) return { said: '🙊 Missed', tone: 'late' };
  if (s.hands[i].length === 1 && s.called.includes(i)) return { said: '📢 Last card', tone: 'gold' };
  if (s.risk === i) return { said: '1 card!', tone: 'shout' };
  return {};
}

export function Crazy7Scenes({ scene: s }: { scene: Crazy7Scene }) {
  const badge = (i: number) => (s.gone?.includes(i) ? '🚪' : s.ends ? placeLabel(s.ends[i]) : s.places?.includes(i) ? placeLabel(s.places.indexOf(i) + 1) : i === 0 && s.away ? '💤' : undefined);
  const mine = s.turn === 0 && s.hands[0].length > 0;
  const bar = s.bar ?? (mine && s.penalty > 0 && !s.forced ? 'pick' : '');
  return (
    <div className="lxbl" role="img" aria-label="Card table">
      <div className="lxbl-table lxc7">
        <div className="lxbl-seats">
          {s.hands.slice(1).map((h, k) => (
            <Seat key={k} i={k + 1} cards={h.length} turn={s.turn === k + 1} {...speech(s, k + 1)} badge={badge(k + 1)} className={cx(s.gone?.includes(k + 1) && 'gone')}>
              {s.open?.includes(k + 1) && (
                <span className="lxbl-open" data-open>
                  {h.map((c) => (
                    <CardPic key={c} code={c} />
                  ))}
                </span>
              )}
            </Seat>
          ))}
        </div>
        <Middle s={s} />
        <div className="lxbl-me">
          <Seat i={0} cards={s.hands[0].length} turn={mine} {...speech(s, 0)} badge={badge(0)} />
          {mine && <span className="lxbl-yours">Your turn</span>}
          {s.clock !== undefined && <span className="lxbl-clock" data-clock>⏱ {s.clock}</span>}
        </div>
        <HandRow cards={s.hands[0]} look={(c) => cx(mine && !s.missed.includes(0) && !s.off && (fits(s, c) ? 'fits' : 'dim'), s.fresh?.includes(c) && 'fresh')} />
        <div className="lxbl-bar">
          {codes(bar).map((id) => (
            <Btn key={id} id={id} kind={cx(id === 'last' && 'gold', id === 'pick' && 'red')} off={s.off}>{id === 'last' ? '📢 Last card' : id === 'pick' ? `Pick ${s.penalty}` : 'Pass'}</Btn>
          ))}
        </div>
      </div>
    </div>
  );
}
