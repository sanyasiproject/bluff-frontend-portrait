// Bingo's sample board: the paper cards with pink spots and yellow lines, the called balls, the card being filled, and the players round the table. Full lines come from the game's own rule (bingoDoneLines)
import '../../styles/learn-bingo.css';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { BINGO_GOAL, BINGO_LINES, BINGO_MAX, BINGO_SIZE, BINGO_WORD, bingoDoneLines } from '../../types';
import type { LearnPop } from '../types';

export const SEATS = [
  { name: 'You', color: '#ff5252' },
  { name: 'Asha', color: '#40c4ff' },
  { name: 'Ravi', color: '#69f0ae' },
  { name: 'Meera', color: '#ffd740' },
  { name: 'Kabir', color: '#c58cff' },
];

/** the cards of you, Asha and Ravi, the same in every case */
export const CARDS: readonly (readonly number[])[] = [
  [3, 12, 22, 1, 9, 14, 5, 17, 25, 11, 2, 20, 8, 16, 7, 23, 10, 4, 19, 13, 24, 6, 15, 21, 18],
  [17, 4, 9, 22, 1, 6, 25, 13, 2, 20, 11, 8, 24, 15, 3, 19, 10, 21, 5, 14, 12, 23, 7, 16, 18],
  [8, 21, 13, 5, 16, 1, 18, 24, 11, 4, 22, 9, 15, 20, 6, 10, 2, 19, 7, 25, 14, 17, 3, 23, 12],
];

export interface BingoScene {
  /** whose cards lie on the table: one big card or two side by side; none: the players sit round the table */
  cards?: number[];
  /** the numbers called so far, oldest first, and who called the last one */
  called?: readonly number[];
  by?: number;
  /** whose turn it is: a gold ring */
  turn?: number;
  /** these cards lie face down: only the letters are seen */
  hidden?: number[];
  /** thin lines through the card (indexes into BINGO_LINES), only to point at them */
  rays?: number[];
  /** a card being filled (0 empty); the ball shows the next number */
  fill?: readonly number[];
  ready?: boolean;
  /** seconds left on the clock */
  clock?: number;
  /** the table: who sits there, in turn order, with their full lines */
  seats?: number[];
  lines?: number[];
  out?: number[];
  /** a sign beside a player: a medal, a trophy */
  marks?: Record<number, string>;
  /** the winner's card: a gold ring and a trophy (alone on the table: whoever has 5 lines) */
  win?: number;
  /** the arrow from this player to the next one glows */
  arrow?: number;
}

const card = (seat: number) => `[data-card="${seat}"]`;
/** the selectors of a number on a card, of a square being filled, of a card's letters and of a player at the table */
export const num = (n: number, seat = 0): string => `${card(seat)} [data-n="${n}"]`;
export const square = (i: number): string => `${card(0)} [data-i="${i}"]`;
export const letters = (seat = 0): string => `${card(seat)} .lxbg-word`;
export const player = (seat: number): string => `[data-seat="${seat}"]`;
/** the squares of one line of your card */
export const line = (i: number): string[] => BINGO_LINES[i].map(square);

/** full lines of these players with the numbers called so far */
export const linesOf = (s: BingoScene, seats: number[]): number[] => s.lines ?? seats.map((k) => bingoDoneLines(CARDS[k], s.called ?? []).length);

/** "+1" beside each card that got a new full line; it flies to the player */
export function signs(from: BingoScene, to: BingoScene): LearnPop[] {
  const a = linesOf(from, [0, 1]);
  return linesOf(to, [0, 1]).flatMap((n, k) => (n > a[k] && to.cards?.includes(k) ? [{ at: `[data-sign="${k}"]`, text: `+${n - a[k]}`, seat: k }] : []));
}

const HUES = ['#e2246f', '#f07a12', '#0a9e86', '#7446e8', '#1f7fdc'];

function Ball({ n, small, tag }: { n: number | string; small?: boolean; tag?: string }) {
  return (
    <span className={cx('lxbg-ball', small && 'small')} data-ball={tag} style={{ '--h': typeof n === 'number' ? HUES[(n - 1) % HUES.length] : '#2e9e5b' } as CSSProperties}>
      <b>{n}</b>
    </span>
  );
}

const Letters = ({ lit, className }: { lit: number; className: string }) => (
  <span className={className} data-no-translate>
    {BINGO_WORD.split('').map((ch, i) => (
      <b key={`${i}-${i < lit}`} className={cx(i < lit && 'on')}>
        {ch}
      </b>
    ))}
  </span>
);

/** a line from its first square to its last, a little past their middles */
function ends(i: number, past: number) {
  const cells = BINGO_LINES[i];
  const at = (c: number) => [(c % BINGO_SIZE) + 0.5, Math.floor(c / BINGO_SIZE) + 0.5];
  const [x1, y1] = at(cells[0]);
  const [x2, y2] = at(cells[BINGO_SIZE - 1]);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const dx = ((x2 - x1) / d) * past;
  const dy = ((y2 - y1) / d) * past;
  return { x1: x1 - dx, y1: y1 - dy, x2: x2 + dx, y2: y2 + dy };
}

/** one paper card */
function Card({ seat, s, cells, head = true }: { seat: number; s: BingoScene; cells: readonly number[]; head?: boolean }) {
  const called = s.called ?? [];
  const hit = new Set(called);
  const done = bingoDoneLines(cells, called);
  const down = s.hidden?.includes(seat);
  const won = s.win === undefined ? done.length >= BINGO_GOAL && !s.cards?.[1] : s.win === seat;
  const rays = seat === 0 ? s.rays : undefined;
  return (
    <div className={cx('lxbg-card', s.turn === seat && 'turn', won && 'won', down && 'down')} data-card={seat}>
      <div className="lxbg-paper">
        {head && <Letters lit={done.length} className="lxbg-word" />}
        <div className="lxbg-grid">
          <svg className="lxbg-rays" viewBox="0 0 5 5" aria-hidden>
            {rays?.map((i) => <line key={i} {...ends(i, 0.36)} className={i < 5 ? 'row' : i < 10 ? 'col' : 'dia'} />)}
          </svg>
          {cells.map((n, i) => (
            <span key={i} data-i={i} data-n={down ? undefined : n || undefined} className={cx('lxbg-cell', !n && 'empty', rays && 'thin', hit.has(n) && 'hit')}>
              {!down && hit.has(n) && <i key={n === called[called.length - 1] ? called.length : 's'} className={cx('lxbg-spot', n === called[called.length - 1] && 'fresh')} />}
              {!down && n > 0 && <b>{n}</b>}
              <u />
            </span>
          ))}
          {!down && (
            <svg className="lxbg-lines" viewBox="0 0 5 5" aria-hidden>
              {done.map((i) => (
                <line key={i} {...ends(i, 0.3)} />
              ))}
            </svg>
          )}
          {down && <em aria-hidden>🔒</em>}
        </div>
      </div>
    </div>
  );
}

const Name = ({ seat, className }: { seat: number; className?: string }) => (
  <span className={cx('lxbg-name', className)} style={{ '--c': SEATS[seat].color } as CSSProperties}>
    {SEATS[seat].name}
  </span>
);

const Clock = ({ left }: { left: number }) => (
  <span className={cx('lxbg-clock', left <= 5 && 'low')} data-clock>
    <b>{left}</b>
  </span>
);

/** where the players sit (you at the bottom, then clockwise) and the arrows from each one to the next, in % of the table */
const TABLE: Record<number, { at: [number, number][]; way: string[]; ball: [number, number] }> = {
  2: { at: [[50, 84], [50, 16]], way: ['M27 82C4 72 4 28 25 18', 'M73 18C96 28 96 72 75 82'], ball: [50, 50] },
  3: { at: [[50, 84], [23, 17], [77, 17]], way: ['M27 84C8 80 6 54 14 35', 'M35 33C44 41 56 41 64 34', 'M88 33C94 54 92 80 74 84'], ball: [50, 55] },
  5: { at: [[50, 87], [19, 59], [24, 15], [76, 15], [81, 59]], way: ['M31 89C22 90 18 84 18 75', 'M15 46C13 39 14 34 18 30', 'M43 15L56 15', 'M82 29C86 34 87 39 85 45', 'M82 73C82 84 78 90 70 89'], ball: [50, 48] },
};

/** the players round the table, each with the letters everybody can see */
function Table({ s, seats }: { s: BingoScene; seats: number[] }) {
  const t = TABLE[seats.length];
  const lit = linesOf(s, seats);
  const last = s.called?.[s.called.length - 1];
  return (
    <div className={cx('lxbg-table', `n${seats.length}`)}>
      <svg className="lxbg-ways" viewBox="0 0 100 100" aria-hidden>
        <defs>
          {['dim', 'lit'].map((k) => (
            <marker key={k} id={`lxbg-${k}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">
              <path className={k} d="M0 0L10 5L0 10Z" />
            </marker>
          ))}
        </defs>
        {t.way.map((d, i) => {
          const on = s.arrow === seats[i];
          return <path key={d} className={cx('way', on && 'on')} d={d} markerEnd={`url(#lxbg-${on ? 'lit' : 'dim'})`} />;
        })}
      </svg>
      {last !== undefined && (
        <span className="lxbg-mid" style={{ left: `${t.ball[0]}%`, top: `${t.ball[1]}%` }}>
          <Ball key={s.called!.length} n={last} />
        </span>
      )}
      {seats.map((k, i) => (
        <span key={k} data-seat={k} className={cx('lxbg-seat', s.turn === k && 'turn', s.out?.includes(k) && 'out')} style={{ left: `${t.at[i][0]}%`, top: `${t.at[i][1]}%` }}>
          <Name seat={k} />
          <Letters lit={lit[i]} className="lxbg-mini" />
          {s.marks?.[k] && <i className="lxbg-mark">{s.marks[k]}</i>}
        </span>
      ))}
    </div>
  );
}

export function BingoScenes({ scene: s }: { scene: BingoScene }) {
  const called = s.called ?? [];
  const last = called[called.length - 1];
  let body: ReactNode;
  if (s.seats) body = <Table s={s} seats={s.seats} />;
  else if (s.fill) {
    const next = Array.from({ length: BINGO_MAX }, (_, i) => i + 1).find((n) => !s.fill!.includes(n));
    body = (
      <div className="lxbg-fill">
        <Card seat={0} s={s} cells={s.fill} head={false} />
        <div className="lxbg-side">
          <small>{next ? 'Next number' : 'Full'}</small>
          <Ball key={next ?? 0} n={next ?? '✓'} tag="next" />
          {s.clock !== undefined && <Clock left={s.clock} />}
        </div>
        <div className={cx('lxbg-keys', s.ready && 'done')}>
          <span data-key="auto">🎲 Auto-fill</span>
          <span data-key="ready">✓ Ready</span>
        </div>
      </div>
    );
  } else {
    const cards = s.cards ?? [0];
    const caller = s.by !== undefined && last !== undefined && <Name seat={s.by} className="by" />;
    body =
      cards.length > 1 ? (
        <div className="lxbg-two">
          <div className="lxbg-top">
            {caller}
            {last !== undefined && <Ball key={called.length} n={last} tag="last" />}
          </div>
          {cards.map((k) => (
            <div key={k} className="lxbg-half">
              <Name seat={k} />
              {s.win === k && <em aria-hidden>🏆</em>}
              <i data-sign={k} />
              <Card seat={k} s={s} cells={CARDS[k]} />
            </div>
          ))}
        </div>
      ) : (
        <div className="lxbg-one">
          <Card seat={cards[0]} s={s} cells={CARDS[cards[0]]} />
          <div className="lxbg-side">
            <i data-sign={cards[0]} />
            {caller}
            {last !== undefined && <Ball key={called.length} n={last} tag="last" />}
            {last !== undefined && called.slice(-4, -1).reverse().map((n) => <Ball key={`s${n}`} n={n} small />)}
            {s.clock !== undefined && <Clock left={s.clock} />}
          </div>
        </div>
      );
  }
  return (
    <div className="lxbg" role="img" aria-label="Bingo cards">
      {body}
    </div>
  );
}
