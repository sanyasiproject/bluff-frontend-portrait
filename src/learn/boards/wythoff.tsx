// Wythoff's sample table: Nim's sample table with two piles and the game's Both button between them
import '../../styles/learn-wythoff.css';
import { cx } from '../../lib/cards';
import { CoinTable, type NimScene } from './nim';

/** a pick or a take from piles [0, 1] is one from both */
export type WythoffScene = NimScene;

/** the piles by their number, and both of them */
export const A = 0;
export const B = 1;
export const AB = [A, B];
/** the Both button, and the place on it the finger taps */
export const BOTH = '.mk-both';
export const TIP_BOTH = '[data-tip="both"]';

export function WythoffScenes({ scene: s }: { scene: WythoffScene }) {
  const pick = s.pick;
  const both = pick?.from.length === 2;
  const was = s.takes?.[s.takes.length - 1]?.from.length === 2;
  return (
    <CoinTable
      key={s.key}
      s={s}
      names={['Pile A', 'Pile B']}
      midWide={66}
      mid={
        <span className="lxwyt-mid">
          <button type="button" tabIndex={-1} className={cx('mk-both', both && 'on', !both && was && 'was')} disabled={s.piles.some((n) => n === 0)}>
            <i aria-hidden>⇆</i>
            <span>Both</span>
          </button>
          <i className="lxwyt-tip" data-tip="both" />
        </span>
      }
      limit={pick ? Math.min(...pick.from.map((i) => s.piles[i])) : 0}
      hint="Tap pile A, pile B or Both"
      go={pick && both ? `Take ${pick.count} + ${pick.count}` : undefined}
    />
  );
}
