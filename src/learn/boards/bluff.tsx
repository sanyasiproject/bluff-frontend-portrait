// Bluff's sample table, drawn like the real one. The moves (put, pass, clear, call, take) follow the server's rules, bluff-backend/src/game.ts. Crazy 7's table uses the same cards, seats and buttons
import '../../styles/learn-bluff.css';
import type { CSSProperties, ReactNode } from 'react';
import { claimText, cx, isRed, placeLabel, rankPlural } from '../../lib/cards';
import { backsClaim, claimsAllowed, RANKS, SUITS, type Rank, type Suit } from '../../types';

/** seat 0 is you; the others sit from left to right in the order they play */
export const PEOPLE = [
  { name: 'You', color: '#ff5252', face: '🙂' },
  { name: 'Asha', color: '#40c4ff', face: '👩' },
  { name: 'Ravi', color: '#69d27a', face: '👨' },
  { name: 'Meera', color: '#ffca28', face: '👧' },
];

/** "10H" is the ten of hearts */
export const cardOf = (code: string) => ({ rank: code.slice(0, -1) as Rank, suit: code.slice(-1) as Suit });
export const codes = (list: string): string[] => list.split(' ').filter(Boolean);
/** a hand in the game's order: by rank, A to K */
export const sorted = (hand: string[]) => {
  const at = (c: string) => RANKS.indexOf(cardOf(c).rank) * 4 + SUITS.indexOf(cardOf(c).suit);
  return [...hand].sort((a, b) => at(a) - at(b));
};

export interface BluffScene {
  /** everyone's cards, you first; the others' stay face down */
  hands: string[][];
  pile: string[];
  /** the last cards put down, on top of the pile, and what the player said */
  last?: { by: number; cards: string[]; claim: Rank; lock?: boolean };
  /** the rank of this round */
  round?: Rank;
  turn?: number;
  /** bubbles: what a player just said */
  said?: Record<number, string>;
  /** who passed since the last cards */
  passed?: number[];
  /** who shouted Bluff!, and which of the last cards are turned over */
  call?: { by: number; up: number[] };
  /** who is out, in that order */
  places?: number[];
  /** who left the game */
  gone?: number[];
  /** who wears the silly badge (Saza) */
  saza?: number;
  // settings of the room
  teams?: boolean;
  seedhi?: boolean;
  kismat?: Rank;
  // only in this picture
  /** cards you tapped */
  picked?: string[];
  /** cards that just came into your hand */
  fresh?: string[];
  /** buttons under your cards: "pass play"; `off`: just pressed */
  bar?: string;
  off?: boolean;
  /** the 13 ranks to choose from */
  sheet?: boolean;
  /** the last cards, seen through: only their player knows them */
  glass?: boolean;
  /** one of the last cards only you can see */
  peek?: number;
  /** the pile glows to be tapped */
  choose?: boolean;
  /** seconds on your clock; asleep: you are away */
  clock?: number;
  away?: boolean;
  /** whose cards lie open under their name */
  open?: number[];
}

/** what belongs to one picture only */
const FLASH: Partial<BluffScene> = { said: undefined, picked: undefined, fresh: undefined, bar: undefined, off: undefined, sheet: undefined, glass: undefined, peek: undefined, choose: undefined };

export const table = (hands: string[], more: Partial<BluffScene> = {}): BluffScene => ({ hands: hands.map((h) => sorted(codes(h))), pile: [], turn: 0, ...more });

/** the next player who still has cards */
const after = (s: BluffScene, from: number): number => {
  const n = s.hands.length;
  for (let k = 1; k < n; k++) if (s.hands[(from + k) % n].length > 0) return (from + k) % n;
  return from;
};
/** the last cards stand: a player without cards is out now */
const settle = (s: BluffScene): BluffScene => {
  const by = s.last?.by;
  return by === undefined || s.hands[by].length > 0 || s.places?.includes(by) ? s : { ...s, places: [...(s.places ?? []), by] };
};

/** a player puts cards down and says a rank */
export function put(from: BluffScene, by: number, cards: string, claim: Rank, more: Partial<BluffScene> = {}): BluffScene {
  const s = settle(from);
  const list = codes(cards);
  if (s.turn !== by || !list.every((c) => s.hands[by].includes(c))) throw new Error(`seat ${by} cannot put down ${cards}`);
  if (!claimsAllowed(s.round ?? null, !!s.seedhi).includes(claim)) throw new Error(`${claim} cannot be said now`);
  const hands = s.hands.map((h, i) => (i === by ? h.filter((c) => !list.includes(c)) : h));
  const now = { ...s, ...FLASH, hands, pile: [...s.pile, ...list], last: { by, cards: list, claim }, round: claim, passed: [], call: undefined, said: { [by]: claimText(list.length, claim) } };
  return { ...now, turn: after(now, by), ...more };
}

export function pass(s: BluffScene, by: number, more: Partial<BluffScene> = {}): BluffScene {
  if (s.turn !== by || !s.last) throw new Error(`seat ${by} cannot pass`);
  return { ...s, ...FLASH, passed: [...(s.passed ?? []), by], turn: after(s, by), said: { ...s.said, [by]: 'Pass' }, ...more };
}

/** everyone else passed: the pile goes away and the last player starts */
export function clear(from: BluffScene, more: Partial<BluffScene> = {}): BluffScene {
  const s = settle(from);
  const by = s.last!.by;
  if (s.hands.some((h, i) => i !== by && h.length > 0 && !s.passed?.includes(i))) throw new Error('not everyone passed');
  return { ...s, ...FLASH, pile: [], last: undefined, round: undefined, passed: [], turn: s.hands[by].length > 0 ? by : after(s, by), ...more };
}

/** someone shouts Bluff!: these of the last cards are turned over (none yet: still choosing) */
export const call = (s: BluffScene, by: number, up: number[] = [], more: Partial<BluffScene> = {}): BluffScene => ({ ...s, ...FLASH, call: { by, up }, said: { ...(s.last && { [s.last.by]: claimText(s.last.cards.length, s.last.claim) }), [by]: 'Bluff!' }, ...more });

/** the cards turned over show a lie */
const lied = (s: BluffScene) => !!s.last && !!s.call?.up.some((i) => !backsClaim(cardOf(s.last!.cards[i]), s.last!.claim, s.kismat ?? null));

/** after a call the loser takes the whole pile and the winner starts */
export function take(s: BluffScene, more: Partial<BluffScene> = {}): BluffScene {
  const [loser, winner] = lied(s) ? [s.last!.by, s.call!.by] : [s.call!.by, s.last!.by];
  const hands = s.hands.map((h, i) => (i === loser ? sorted([...h, ...s.pile]) : h));
  const now = settle({ ...s, hands });
  return { ...now, ...FLASH, pile: [], last: undefined, call: undefined, round: undefined, passed: [], turn: hands[winner].length > 0 ? winner : after(now, winner), fresh: loser === 0 ? s.pile : undefined, ...more };
}

// ---------- where things are ----------
export const seat = (i: number): string => `[data-seat="${i}"]`;
/** a player's number of cards, and the place for a sign beside it */
export const count = (i: number): string => `[data-count="${i}"]`;
export const plus = (i: number): string => `[data-plus="${i}"]`;
export const card = (code: string): string => `[data-card="${code}"]`;
export const btn = (id: string): string => `[data-btn="${id}"]`;
export const rank = (r: Rank): string => `[data-rank="${r}"]`;
/** one of the last cards, from the left */
export const top = (k: number): string => `[data-top="${k}"]`;
export const PILE = '[data-pile]';
export const CHIP = '[data-chip]';
export const LUCK = '[data-luck]';
/** the newest of the older cards under them */
export const OLD = '.lxbl-under.newest';
/** the silly badge of the last player */
export const SAZA = '[data-saza]';

// ---------- the drawing ----------
/** the suits of components/PlayingCard.tsx; the card's look comes from the app's .card styles */
const SUIT_PATH: Record<Suit, string> = {
  S: 'M12 1.6C9.4 5.6 3 9 3 14a4.6 4.6 0 0 0 7.7 3.4c-.3 1.9-1.1 3.4-2.7 4.9h8c-1.6-1.5-2.4-3-2.7-4.9A4.6 4.6 0 0 0 21 14c0-5-6.4-8.4-9-12.4z',
  H: 'M12 21.8C5.8 16.9 2.4 13.4 2.4 8.9A5 5 0 0 1 12 6.1a5 5 0 0 1 9.6 2.8c0 4.5-3.4 8-9.6 12.9z',
  D: 'M12 1.4 20.2 12 12 22.6 3.8 12z',
  C: 'M12 2.2a4.5 4.5 0 0 0-3.9 6.8 4.5 4.5 0 1 0 2.6 8.2c-.3 2-1.1 3.6-2.7 5.1h8c-1.6-1.5-2.4-3.1-2.7-5.1a4.5 4.5 0 1 0 2.6-8.2A4.5 4.5 0 0 0 12 2.2z',
};

export function SuitPic({ suit }: { suit: Suit }) {
  return (
    <svg className="suit" viewBox="0 0 24 24" aria-hidden>
      <path d={SUIT_PATH[suit]} />
    </svg>
  );
}

/** the crown of a K, the pearls of a Q, the cap of a J */
function Court({ rank }: { rank: Rank }) {
  return (
    <svg className="court-art" viewBox="0 0 32 19" aria-hidden>
      {rank === 'K' && <path d="M4 17.5V7l6 4.5 6-8 6 8 6-4.5v10.5z" />}
      {rank === 'Q' && <path d="M3 17.5c1-5 6-8.5 13-8.5s12 3.5 13 8.5z" />}
      {rank === 'J' && <path d="M19 10c.5-4.5 4-8 10-9-2.2 2.2-3.4 5.3-4.4 9.4z" className="plume" />}
      {rank === 'J' && <path d="M5 17.5c0-5.4 4.6-8.5 11-8.5s11 3.1 11 8.5z" />}
      {(rank === 'K' ? [[16, 2.4], [4, 6], [28, 6]] : rank === 'Q' ? [[6, 12], [10.5, 9], [16, 7.4], [21.5, 9], [26, 12]] : []).map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.6" />
      ))}
    </svg>
  );
}

export function CardPic({ code, down, className, style, children }: { code: string; down?: boolean; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const { rank, suit } = cardOf(code);
  const court = !down && 'JQK'.includes(rank);
  return (
    <span data-card={code} className={cx('card', down ? 'back' : isRed(suit) ? 'red' : 'black', court && 'court', className)} style={style}>
      {!down && (
        <>
          <span className={cx('pip', court && 'face', rank === 'A' && 'ace')}>
            {court && <Court rank={rank} />}
            {court && <b>{rank}</b>}
            <SuitPic suit={suit} />
          </span>
          {['tl', 'br'].map((where) => (
            <span key={where} className={`corner ${where}`}>
              <b className={cx(rank === '10' && 'ten')}>{rank}</b>
              <SuitPic suit={suit} />
            </span>
          ))}
        </>
      )}
      {children}
    </span>
  );
}

/** a player: face, name and how many cards are left */
export function Seat({ i, cards, turn, said, tone, badge, className, children }: { i: number; cards: number; turn?: boolean; said?: string; tone?: string; badge?: string; className?: string; children?: ReactNode }) {
  const p = PEOPLE[i];
  return (
    <span data-seat={i} className={cx('lxbl-seat', turn && 'turn', className)} style={{ '--sc': p.color } as CSSProperties}>
      <i className="lxbl-face">{p.face}</i>
      <span className="lxbl-who">
        <b>{p.name}</b>
        <span className="lxbl-left" data-count={i}>
          <i />
          <em key={cards}>{cards}</em>
          {badge && <span className={cx('lxbl-badge', !/\w/.test(badge) && 'pic')}>{badge}</span>}
        </span>
      </span>
      {said && (
        <span key={said} className={cx('lxbl-said', said === 'Bluff!' ? 'shout' : tone)} data-no-translate={said === 'Bluff!' || undefined}>
          {said}
        </span>
      )}
      <i className="lxbl-plus" data-plus={i} />
      {children}
    </span>
  );
}

/** your cards, side by side or over each other */
export function HandRow({ cards, look }: { cards: string[]; look: (code: string) => string | false | undefined }) {
  const gap = cards.length > 1 ? Math.min(16.5, 76 / (cards.length - 1)) : 0;
  return (
    <div className="lxbl-hand">
      {cards.length === 0 && <p>No cards left</p>}
      <i data-hand style={{ width: `${(cards.length - 1) * gap + 15.2}cqw` }} />
      {cards.map((code, k) => (
        <CardPic key={code} code={code} className={cx(look(code))} style={{ left: `calc(50% + ${(k - (cards.length - 1) / 2) * gap}cqw)`, zIndex: k }} />
      ))}
    </div>
  );
}

/** `as`: written the same in every language, as on the real table */
export function Btn({ id, kind, off, as, children }: { id: string; kind?: string; off?: boolean; as?: boolean; children: ReactNode }) {
  return (
    <span data-btn={id} className={cx('lxbl-btn', kind, off && 'off')} data-no-translate={as || undefined}>
      {children}
    </span>
  );
}

/** where a player's cards come from, in the board's units */
export const FROM: CSSProperties[] = [[0, 32], [-30, -26], [0, -26], [30, -26]].map(([x, y]) => ({ '--fx': `${x}cqw`, '--fy': `${y}cqw` }) as CSSProperties);

function Bar({ s }: { s: BluffScene }) {
  // a button just pressed keeps its words
  const n = s.picked?.length ?? (s.off && s.last?.by === 0 ? s.last.cards.length : 0);
  const now = cardOf(s.picked?.[0] ?? s.last?.cards[0] ?? 'AS').rank;
  return (
    <div className="lxbl-bar">
      {codes(s.bar ?? '').map((id) => {
        if (id === 'bluff') return <Btn key={id} id={id} kind="red" off={s.off} as>Bluff!</Btn>;
        if (id === 'locked') return <Btn key={id} id={id} kind="red off" as>🔒 Bluff!</Btn>;
        // Seedhi: "8↑"
        if (/[↓=↑]$/.test(id)) return <Btn key={id} id={id.slice(0, -1)} kind={cx(id.slice(0, -1) === now && 'gold')} off={s.off}>{id.replace(/(.)$/, ' $1')}</Btn>;
        if (id === 'pass') return <Btn key={id} id={id} off={s.off}>Pass</Btn>;
        if (id === 'peek') return <Btn key={id} id={id} off={s.off}>🔍 Peek</Btn>;
        if (id === 'bet') return <Btn key={id} id={id} kind="gold" off={s.off}>🪙 Bet 100</Btn>;
        if (id === 'shield') return <Btn key={id} id={id} kind={cx(s.last?.lock && 'gold')} off={s.off}>🔒 Shield</Btn>;
        if (id === 'put') return <Btn key={id} id={id} kind="gold" off={s.off || n === 0}>{n ? `Put down ${n}` : 'Tap cards'}</Btn>;
        if (id === 'play') return <Btn key={id} id={id} kind="gold" off={s.off || n === 0}>{n && s.round ? `Play ${claimText(n, s.round)}` : 'Tap cards'}</Btn>;
        return <Btn key={id} id={id} kind="gold" off={s.off}>{id}</Btn>;
      })}
    </div>
  );
}

/** the pile: old cards thrown on each other, the last ones in a row on top */
function Pile({ s }: { s: BluffScene }) {
  const top = s.last?.cards ?? [];
  const under = s.pile.slice(0, s.pile.length - top.length);
  const gap = top.length > 1 ? Math.min(11, 30 / (top.length - 1)) : 0;
  const shown = (k: number) => !!s.call?.up.includes(k) || s.peek === k || !!s.glass;
  return (
    <div className={cx('lxbl-pile', s.choose && 'choose')} data-pile>
      {s.pile.length === 0 && !s.open && <span className="lxbl-empty">Pile</span>}
      {under.slice(-7).map((code, i, list) => (
        <CardPic key={`u${code}`} code={code} down className={cx('lxbl-under', i === list.length - 1 && 'newest')} style={{ transform: `rotate(${((i * 47 + under.length * 13) % 34) - 17}deg) translate(${((i * 13) % 11) - 5}px, ${-i}px)` }} />
      ))}
      {top.map((code, k) => {
        const match = backsClaim(cardOf(code), s.last!.claim, s.kismat ?? null);
        const up = !!s.call?.up.includes(k);
        return (
          <span key={code} data-top={k} className="lxbl-top" style={{ ...FROM[s.last!.by], left: `calc(50% + ${(k - (top.length - 1) / 2) * gap}cqw)`, zIndex: (up || s.peek === k ? 20 : 10) + k }}>
            <CardPic code={code} down={!shown(k)} className={cx(up && (match ? 'match' : 'miss'), !up && s.peek === k && 'peek', !up && s.glass && 'glass', up && 'flip')}>
              {up && <span className="lxbl-mark">{match ? '✓' : '✗'}</span>}
              {!up && s.peek === k && <span className="lxbl-mark eye">👁</span>}
              {shown(k) && cardOf(code).rank === s.kismat && <span className="lxbl-luck">🍀</span>}
            </CardPic>
          </span>
        );
      })}
      {s.last?.lock && <span className="lxbl-lock">🔒</span>}
      {s.pile.length > 0 && (
        <span key={s.pile.length} className="lxbl-sum" data-sum>
          {s.pile.length}
        </span>
      )}
      {!!s.call?.up.length && <span className={cx('lxbl-stamp', lied(s) && 'lie')}>{lied(s) ? 'Caught!' : 'True!'}</span>}
    </div>
  );
}

/** what the next cards must be called */
function Chip({ s }: { s: BluffScene }) {
  return (
    <div className="lxbl-chips">
      {s.round && (
        <span key={s.round} className="lxbl-chip" data-chip>
          <small>{s.seedhi ? 'Next' : 'Round'}</small>
          <b>{s.seedhi ? claimsAllowed(s.round, true).join(' ') : rankPlural(s.round)}</b>
        </span>
      )}
      {s.kismat && (
        <span className="lxbl-chip luck" data-luck>
          <small data-no-translate>Kismat</small>
          <b>🍀 {s.kismat}</b>
        </span>
      )}
    </div>
  );
}

export function BluffScenes({ scene: s }: { scene: BluffScene }) {
  const badge = (i: number) => (s.gone?.includes(i) ? '🚪' : s.places?.includes(i) ? placeLabel(s.places.indexOf(i) + 1) : i === 0 && s.away ? '💤' : undefined);
  const look = (i: number) => cx(s.gone?.includes(i) && 'gone', s.teams && (i % 2 ? 'orange' : 'blue'));
  const mine = s.turn === 0 && s.hands[0].length > 0;
  const honest = s.picked?.length ? cardOf(s.picked[0]).rank : null;
  return (
    <div className="lxbl" role="img" aria-label="Card table">
      <div className="lxbl-table">
        <div className="lxbl-seats">
          {s.hands.slice(1).map((h, k) => (
            <Seat key={k} i={k + 1} cards={h.length} turn={s.turn === k + 1} said={s.said?.[k + 1]} badge={badge(k + 1)} className={look(k + 1)}>
              {s.saza === k + 1 && <span className="lxbl-saza" data-saza>🤡</span>}
              {s.open?.includes(k + 1) && (
                <span className="lxbl-open" data-open>
                  {h.map((code) => (
                    <CardPic key={code} code={code} />
                  ))}
                </span>
              )}
            </Seat>
          ))}
        </div>
        <div className="lxbl-mid">
          <Chip s={s} />
          <Pile s={s} />
          {s.sheet && (
            <div className="lxbl-sheet" data-sheet>
              <small>Say a rank</small>
              {RANKS.map((r) => (
                <span key={r} data-rank={r} className={cx(r === honest && 'honest')}>
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="lxbl-me">
          <Seat i={0} cards={s.hands[0].length} turn={mine} said={s.said?.[0]} badge={badge(0)} className={look(0)} />
          {mine && <span className="lxbl-yours">Your turn</span>}
          {s.clock !== undefined && <span className="lxbl-clock" data-clock>⏱ {s.clock}</span>}
        </div>
        <HandRow cards={s.hands[0]} look={(c) => cx(s.picked?.includes(c) && 'picked', s.fresh?.includes(c) && 'fresh')} />
        <Bar s={s} />
      </div>
    </div>
  );
}
