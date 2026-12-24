// Word Grid Hunt's sample board: the wooden letters, the finger's line, your words under it, everyone's words at the end of a round and the table of 3 rounds. Which letters touch and what a word gives come from the game's own rules
import '../../styles/learn-wordhunt.css';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { wordHuntPoints, wordHuntTouches } from '../../types';

export const SEATS = [
  { name: 'You', color: '#ff5252' },
  { name: 'Asha', color: '#40c4ff' },
  { name: 'Ravi', color: '#69f0ae' },
];

export interface WordhuntScene {
  /** the letters row by row, "*" is the Qu block; none: only words or a table */
  grid?: string;
  /** the word the finger makes (its letters are found on the grid), or the blocks themselves */
  word?: string;
  path?: number[];
  /** gold while the finger slides, then green (counts), grey (you have it already) or red */
  as?: 'drag' | 'ok' | 'again' | 'bad';
  /** beside the word: why it does not count */
  why?: string;
  /** the finger went on to this block and came back: it is out of the word again */
  back?: number;
  /** these blocks are marked: green dots where the finger may go, red crosses where not */
  yes?: number[];
  no?: number[];
  /** your words so far in this round */
  mine?: string[];
  /** how many words the others have: you see only the number */
  others?: Record<number, number>;
  /** the clock */
  clock?: string;
  /** 3, 2, 1: the letters are still covered */
  covered?: number;
  /** the end of a round: everyone's words; bonus false: not counted yet, else words only one has count double */
  words?: string[][];
  bonus?: boolean;
  /** under the lists: words nobody found */
  missed?: string[];
  /** under the letters: the points by length, the row of the word lit */
  scale?: boolean;
  /** under the letters: 2 to 8 players */
  people?: boolean;
  /** points of each round per player, and who left or won */
  rounds?: number[][];
  marks?: Record<number, string>;
}

/** the blocks of a grid: 'qu' is one block */
export const blocks = (grid: string): string[] => [...grid.replace(/\s/g, '')].map((c) => (c === '*' ? 'qu' : c));
const sizeOf = (grid: string) => Math.sqrt(blocks(grid).length);

/** where a word lies on the grid; a word that is not there throws */
export function pathOf(grid: string, word: string): number[] {
  const b = blocks(grid);
  const n = sizeOf(grid);
  const go = (path: number[], left: string): number[] | null => {
    if (!left) return path;
    for (let i = 0; i < b.length; i++) {
      if (path.includes(i) || !left.startsWith(b[i]) || (path.length && !wordHuntTouches(n, path[path.length - 1], i))) continue;
      const found = go([...path, i], left.slice(b[i].length));
      if (found) return found;
    }
    return null;
  };
  const path = go([], word.toLowerCase());
  if (!path) throw new Error(`${word} is not on the grid ${grid}`);
  return path;
}

/** all blocks that touch this one */
export const near = (grid: string, i: number): number[] => blocks(grid).flatMap((_, k) => (wordHuntTouches(sizeOf(grid), i, k) ? [k] : []));

/** a block, the place beside the word, one of your words, a word in a player's list, a player's sum of the round */
export const block = (i: number): string => `[data-b="${i}"]`;
export const plus = '[data-plus]';
export const found = (word: string): string => `[data-mine="${word}"]`;
export const listed = (word: string, seat = 0): string => `[data-seat="${seat}"] [data-word="${word}"]`;
export const sumOf = (seat: number): string => `[data-seat="${seat}"] [data-sum]`;

export const worth = (word: string): number => wordHuntPoints(word.length);
/** a list with its points: a word nobody else has counts double at the end of the round */
export function count(words: string[][], bonus = true) {
  return words.map((list, k) =>
    list.map((word) => {
      const only = bonus && !words.some((other, o) => o !== k && other.includes(word));
      return { word, only, points: worth(word) * (only ? 2 : 1) };
    }),
  );
}
export const sums = (words: string[][], bonus = true): number[] => count(words, bonus).map((l) => l.reduce((a, w) => a + w.points, 0));

/** the points by length as in the rules; a word of 8 or more is the last one */
const SCALE = [3, 5, 6, 7, 8];
function Scale({ word }: { word?: string }) {
  const at = SCALE.filter((n) => (word?.length ?? 0) >= n).length - 1;
  return (
    <div className="lxwh-scale">
      <p>
        <span>Letters</span>
        <span>Points</span>
      </p>
      {SCALE.map((n, i) => (
        <p key={n} className={cx(i === at && 'on')}>
          <span>{n === 3 ? '3, 4' : n === 8 ? '8+' : n}</span>
          <b>{wordHuntPoints(n)}</b>
        </p>
      ))}
    </div>
  );
}

const CROWD = ['#ff5252', '#40c4ff', '#69f0ae', '#ffd740', '#c58cff', '#ff9f6b', '#5ee0d0', '#f48fb1'];

const Name = ({ seat }: { seat: number }) => (
  <span className="lxwh-name" style={{ '--c': SEATS[seat].color } as CSSProperties}>
    {SEATS[seat].name}
  </span>
);

/** from one letter to the next */
const SLIDE_MS = 520;

/** the finger slides along these blocks once */
function Finger({ route }: { route: number[][] }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const a = el.current?.animate?.(
      route.map(([x, y]) => ({ left: `${x}%`, top: `${y}%` })),
      { duration: (route.length - 1) * SLIDE_MS, fill: 'forwards' },
    );
    return () => a?.cancel();
  }, []);
  return (
    <i ref={el} className="lxwh-finger" style={{ left: `${route[0][0]}%`, top: `${route[0][1]}%` }} aria-hidden>
      👆
    </i>
  );
}

function Grid({ s, grid }: { s: WordhuntScene; grid: string }) {
  const b = blocks(grid);
  const n = sizeOf(grid);
  const path = s.path ?? (s.word ? pathOf(grid, s.word) : []);
  const as = s.as ?? 'drag';
  const xy = (i: number) => [((i % n) + 0.5) * (100 / n), (Math.floor(i / n) + 0.5) * (100 / n)];
  const d = path.map((i, k) => `${k ? 'L' : 'M'}${xy(i).join(' ')}`).join('');
  const route = s.back === undefined ? path : [...path, s.back, path[path.length - 1]];
  return (
    <div className={cx('lxwh-tray', `n${n}`)} style={{ '--slide': `${SLIDE_MS}ms`, '--len': path.length - 1 } as CSSProperties}>
      <div className="lxwh-grid" style={{ '--n': n } as CSSProperties}>
        {b.map((t, i) => {
          const k = path.indexOf(i);
          return (
            <span key={i} data-b={i} className={cx('lxwh-block', s.covered !== undefined && 'covered', k >= 0 && `on ${as}`, i === s.back && 'back')} style={{ '--k': i === s.back ? path.length : k } as CSSProperties}>
              {s.covered === undefined && (
                <b translate="no" data-no-translate className={cx(t.length > 1 && 'two')}>
                  {t[0].toUpperCase() + t.slice(1)}
                </b>
              )}
              {k >= 0 && path.length > 1 && <i className="nr">{k + 1}</i>}
              {s.yes?.includes(i) && <i className="yes" />}
              {(s.no?.includes(i) || i === s.back) && <i className="no">✕</i>}
            </span>
          );
        })}
        {path.length > 1 && (
          <svg key={`${d}${as}`} className={cx('lxwh-line', as)} viewBox="0 0 100 100" aria-hidden>
            <path d={d} pathLength={1} />
          </svg>
        )}
        {path.length > 1 && as === 'drag' && <Finger key={`f${route.join()}`} route={route.map(xy)} />}
        {s.covered !== undefined && <em>{s.covered}</em>}
      </div>
    </div>
  );
}

/** everyone's words at the end of a round, a column each */
function Lists({ s, words }: { s: WordhuntScene; words: string[][] }) {
  const lists = count(words, s.bonus);
  return (
    <div className={cx('lxwh-lists', `n${words.length}`, s.missed && 'low')}>
      {lists.map((list, k) => (
        <section key={k} data-seat={k} style={{ '--c': SEATS[k].color } as CSSProperties}>
          <h5>
            <Name seat={k} />
            {s.marks?.[k] ? <span>{s.marks[k]}</span> : s.bonus !== false && <b data-sum>+{list.reduce((a, w) => a + w.points, 0)}</b>}
          </h5>
          {list.map((w) => (
            <p key={w.word} data-word={w.word} className={cx(w.only && 'only')}>
              <span translate="no" data-no-translate>
                {w.word}
              </span>
              {w.only && <i>★</i>}
              <small>+{w.points}</small>
            </p>
          ))}
        </section>
      ))}
      {s.missed && (
        <footer data-missed>
          <span>Missed:</span>
          {s.missed.map((w) => (
            <b key={w} translate="no" data-no-translate>
              {w}
            </b>
          ))}
        </footer>
      )}
    </div>
  );
}

/** left, or removed by the host: the points are gone */
const isOut = (s: WordhuntScene, k: number) => ['🚪', '🚫'].includes(s.marks?.[k] ?? '');

/** the points of the 3 rounds and their sum */
function Rounds({ s, rounds }: { s: WordhuntScene; rounds: number[][] }) {
  return (
    <div className="lxwh-rounds">
      <p>
        <span>Round</span>
        {[1, 2, 3].map((r) => (
          <i key={r}>{r}</i>
        ))}
        <b>=</b>
      </p>
      {rounds.map((list, k) => (
        <p key={k} data-seat={k} style={{ '--c': SEATS[k].color } as CSSProperties} className={cx('row', isOut(s, k) && 'out')}>
          <span>
            <Name seat={k} />
            {s.marks?.[k] && <em>{s.marks[k]}</em>}
          </span>
          {[0, 1, 2].map((r) => (
            <i key={r} data-r={r + 1}>
              {list[r] ?? ''}
            </i>
          ))}
          <b data-sum>{isOut(s, k) ? '0' : list.reduce((a, x) => a + x, 0)}</b>
        </p>
      ))}
    </div>
  );
}

export function WordhuntScenes({ scene: s }: { scene: WordhuntScene }) {
  let body: ReactNode;
  if (s.rounds) body = <Rounds s={s} rounds={s.rounds} />;
  else if (s.words) body = <Lists s={s} words={s.words} />;
  else if (s.grid) {
    const word = s.word?.toUpperCase() ?? (s.path ?? []).map((i) => blocks(s.grid!)[i]).join('').toUpperCase();
    body = (
      <>
        <div className="lxwh-top">
          <span className="lxwh-others" data-others>
            {Object.entries(s.others ?? {}).map(([k, n]) => (
              <span key={k}>
                <Name seat={Number(k)} />
                <i>📝</i>
                {n}
              </span>
            ))}
          </span>
          {word ? (
            <span className={cx('lxwh-word', s.as ?? 'drag')}>
              <b translate="no" data-no-translate>
                {word}
              </b>
              {s.why && <small>{s.why}</small>}
              <u data-plus />
            </span>
          ) : (
            <span />
          )}
          {s.clock && (
            <span className={cx('lxwh-clock', /^0:0/.test(s.clock) && 'low')} data-clock>
              {s.clock}
            </span>
          )}
        </div>
        <Grid s={s} grid={s.grid} />
        {s.scale && <Scale word={s.word} />}
        {s.people && (
          <div className="lxwh-people" data-people>
            {CROWD.map((c, i) => (
              <i key={c} style={{ '--c': c } as CSSProperties} className={cx(i > 1 && 'more')} />
            ))}
          </div>
        )}
        <div className="lxwh-mine">
          {s.mine?.map((w) => (
            <span key={w} data-mine={w}>
              <b translate="no" data-no-translate>
                {w}
              </b>
              <small>+{worth(w)}</small>
            </span>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className={cx('lxwh', s.grid && !s.words && !s.rounds && 'play')} role="img" aria-label="Letter blocks">
      {body}
    </div>
  );
}
