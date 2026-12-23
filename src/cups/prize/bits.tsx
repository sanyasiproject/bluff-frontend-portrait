// Small prize pieces used all over the cups screens: a coin amount that counts up, the three medal amounts, a chip and the Home banner
import type { ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { formatCoins } from '../../lib/coins';
import { useCountUp } from '../../lib/motion';
import { ENTRY_UI } from '../entry/text';
import { Trophy } from '../Trophy';
import { Coin, CoinPile } from './Coin';
import { TOP_PRIZE } from './money';
import '../../styles/cups-prize.css';

const MEDALS = ['🥇', '🥈', '🥉'];
const PLACES = ['1st', '2nd', '3rd'];
/** from 10,00,000 an amount is too wide for its usual size */
const LONG = 1_000_000;

/** a coin and an amount; count: rolls to a new amount */
export function Coins({ n, size = 16, count = false, plus = false, className }: { n: number; size?: number; count?: boolean; plus?: boolean; className?: string }) {
  const shown = useCountUp(n, 700);
  return (
    <span className={cx('cpz-coins', n >= LONG && 'is-long', className)}>
      <Coin size={size} />
      <b data-no-translate>{`${plus ? '+' : ''}${formatCoins(count ? shown : n)}`}</b>
    </span>
  );
}

/** 1st, 2nd and 3rd side by side; each: teams also see what one partner gets */
export function PrizeMedals({ prizes, teams = false, className }: { prizes: number[]; teams?: boolean; className?: string }) {
  return (
    <ul className={cx('cpz-medals', teams && 'is-teams', className)} aria-label="Prizes">
      {MEDALS.map((m, i) => (
        <li key={m} className={cx(`p${i + 1}`, !prizes[i] && 'off')}>
          <span className="cpz-medal" aria-hidden>
            {m}
          </span>
          <span className="cpz-medal-text">
            <small>{PLACES[i]}</small>
            {prizes[i] ? <Coins n={prizes[i]} size={13} count /> : <b className="cpz-none">–</b>}
            {teams && prizes[i] ? <small className="cpz-each">{`${formatCoins(Math.floor(prizes[i] / 2))} each`}</small> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** under the prizes: how much of them the entries add (nothing for a free cup) */
export function FromEntries({ pot, done, className }: { pot: number; done?: boolean; className?: string }) {
  return pot > 0 ? <small className={cx('cen-from', className)}>{done ? ENTRY_UI.fromEntriesDone(pot) : ENTRY_UI.fromEntries(pot)}</small> : null;
}

/** a small gold pill with a coin */
export function PrizeChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx('cpz-chip', className)}>
      <Coin size={13} />
      {children}
    </span>
  );
}

/** Home, when no cup needs me: what a cup can win; opens Cups (guests: Log in) */
export function PrizeBanner({ guest = false, onOpen, className }: { guest?: boolean; onOpen: () => void; className?: string }) {
  return (
    <button type="button" className={cx('cpz-banner', className)} onClick={onOpen}>
      <span className="cpz-banner-shine" aria-hidden />
      <span className="cpz-banner-art" aria-hidden>
        <CoinPile level={0.75} size={62} />
        <Trophy look="gold" size={34} glow />
      </span>
      <span className="cpz-banner-text">
        <small>Free cup, win up to</small>
        <span className="cpz-banner-sum">
          <Coins n={TOP_PRIZE} size={20} />
        </span>
        <small className="cpz-banner-free">More players, bigger prize</small>
      </span>
      <span className="cpz-banner-go">{guest ? 'Log in' : 'Play'}</span>
    </button>
  );
}
