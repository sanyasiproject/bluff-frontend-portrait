// Grundy Split's sample table: the felt, names and buttons of Fibonacci Nim's sample with the game's own piles. A scene holds only the splits; piles, turn and winner follow from them as on the server (GrundyGame)
import '../../styles/learn-grundy.css';
import type { CSSProperties } from 'react';
import { CoinPile, PileSlot, useBox } from '../../games/mindkit/coins';
import { cx } from '../../lib/cards';
import { colorOf, Dock, Felt, seatAfter, Seats, type Table } from './fibnim';

export interface GrundyScene extends Table {
  /** the piles at the start, who goes first, and every split since: who, which pile (0 is the left one), how many coins go to its left part */
  start: number[];
  first: number;
  splits: [seat: number, pile: number, take: number][];
  /** a tapped pile and its cut, with the − + Split buttons */
  pick?: [pile: number, take: number];
  /** over each pile: one ✂ for every split still in it (piles up to 4) */
  counts?: boolean;
  /** not a game but one pile and the ways to split it: the first so many are shown */
  ways?: number;
}

/** as on the server: 3 or more coins, into two unequal parts */
export const splittable = (n: number): boolean => n >= 3;
/** a pile's possible cuts, the equal one too */
const cutsOf = (n: number): [number, number][] => Array.from({ length: Math.floor(n / 2) }, (_, i) => [i + 1, n - i - 1]);
/** how many splits are in a pile of up to 4: 3 has one, 4 has two */
const inside = (n: number): number => (n === 4 ? 2 : n === 3 ? 1 : 0);

const lastOf = (s: GrundyScene) => (s.splits.length ? s.splits[s.splits.length - 1] : null);
export const pilesOf = (s: GrundyScene): number[] =>
  s.splits.reduce((piles, [, i, take]) => piles.flatMap((n, k) => (k === i ? [take, n - take] : [n])), s.start);
export const mover = (s: GrundyScene): number => seatAfter(s, lastOf(s)?.[0] ?? null, s.first, s.splits.length);

/** fresh piles */
export const deal = (start: number[], more: Partial<GrundyScene> = {}): GrundyScene => ({ start, first: 0, splits: [], players: 2, ...more });
/** whoever's turn it is splits a pile (0 is the left one) */
export const split = (s: GrundyScene, ...cuts: [pile: number, take: number][]): GrundyScene =>
  cuts.reduce<GrundyScene>((x, [pile, take]) => ({ ...x, splits: [...x.splits, [mover(x), pile, take]], pick: undefined, clock: undefined }), s);

export const pileAt = (i: number): string => `[data-pile="${i}"] .mk-slot`;

/** one pile, and beside it the ways to split it: ticked, or crossed when the two parts are equal */
function Ways({ n, shown, w }: { n: number; shown: number; w: number }) {
  const cw = w && w < 200 ? 18 : w > 300 ? 29 : 25;
  const all = cutsOf(n);
  return (
    <div className="lxgr-ways">
      <PileSlot n={n} cw={cw * 1.6} cap={25} className={cx(!splittable(n) && 'mk-dead')} />
      <div className="lxgr-list">
        {all.map(([a, b], i) => (
          <div key={`${n}-${i}`} data-way={i} className={cx('lxgr-way', a === b && 'no', i >= shown && 'hide')}>
            <CoinPile n={a} cw={cw} cap={25} />
            <b>{a}</b>
            <i>+</i>
            <CoinPile n={b} cw={cw} cap={25} />
            <b>{b}</b>
            <em>{a === b ? '✕' : '✓'}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

/** the coin width that fits all piles in one row; a pile opened by its cut needs the room of two */
function coinWidth(w: number, h: number, piles: number[], open: boolean): number {
  const k = piles.length;
  // six piles or more stand closer (.many)
  const [pad, gap] = k > 5 ? [4, 0.2] : [8, 0.35];
  const across = ((w || 250) - pad * k - (open ? 56 : 8)) / (k + (open ? 1 : 0) + gap * (k - 1));
  const down = ((h || 180) - 68) / (0.13 * Math.max(...piles) + 0.62);
  return Math.max(14, Math.floor(Math.min(50, across, down)));
}

export function GrundyScenes({ scene: s }: { scene: GrundyScene }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const piles = pilesOf(s);
  const last = lastOf(s);
  const done = !!s.over || !piles.some(splittable);
  const turn = done || s.ways !== undefined ? null : mover(s);
  const won = done && !s.over && last ? (s.teams ? [last[0], (last[0] + 2) % 4].filter((x) => !s.out?.includes(x)) : [last[0]]) : undefined;
  const cw = coinWidth(box.w, box.h, piles, !!s.pick);
  // the cut on the buttons; while they are hidden, the last split's, so the finger stays on them
  const size = s.pick ? piles[s.pick[0]] : last ? piles[last[1]] + piles[last[1] + 1] : 3;
  const cut = s.pick?.[1] ?? last?.[2] ?? 1;
  return (
    <Felt
      me={colorOf(0, s.teams)}
      top={s.ways === undefined ? <Seats t={s} turn={turn} won={won} /> : null}
      foot={<Dock count={cut} sub={`and ${size - cut}`} go={`Split ${cut} + ${size - cut}`} hide={!s.pick} />}
    >
      <div ref={ref} className={cx('lxgr-piles', piles.length > 5 && 'many')} style={{ '--cw': `${cw}px` } as CSSProperties}>
        {s.ways !== undefined ? (
          <Ways n={piles[0]} shown={s.ways} w={box.w} />
        ) : (
          piles.map((n, i) => {
            const part = last && (i === last[1] ? 'a' : i === last[1] + 1 ? 'b' : null);
            const picked = s.pick?.[0] === i;
            const color = last ? colorOf(last[0], s.teams) : 'transparent';
            return (
              <span key={i} data-pile={i}>
                <PileSlot
                  n={n}
                  cw={cw}
                  cap={25}
                  sel={picked}
                  split={picked ? s.pick![1] : undefined}
                  className={cx(!splittable(n) && 'mk-dead', part && !picked && !s.counts && 'mk-was', part && !picked && `mk-part-${part}`)}
                  mark={s.counts ? { text: '✂'.repeat(inside(n)), color: '#ffd54f' } : last && part ? { text: part === 'a' ? `✂ ${last[2] + piles[i + 1]}` : '', color, seq: s.splits.length } : null}
                />
              </span>
            );
          })
        )}
      </div>
    </Felt>
  );
}
