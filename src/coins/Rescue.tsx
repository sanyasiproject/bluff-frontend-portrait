// Rescue coins: the card that drops in when they are paid, and their line in the profile's wallet. The same file in both apps.
import { useEffect } from 'react';
import { Coin } from '../cups/prize/Coin';
import { cx } from '../lib/cards';
import type { RescuePaid } from '../types';
import { COIN_UI } from './text';
import '../styles/coin-prices.css';

const SHOWN_MS = 7_000;

/** a lifebuoy with a coin in the middle */
function Lifebuoy() {
  return (
    <span className="cn-buoy" aria-hidden>
      <svg viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeWidth="16" />
        <circle cx="32" cy="32" r="22" fill="none" stroke="#ff4d5e" strokeWidth="16" strokeDasharray="17.28 17.28" strokeDashoffset="8.64" />
        <circle cx="32" cy="32" r="30" fill="none" stroke="#7a0f1c" strokeOpacity="0.35" strokeWidth="2" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="#7a0f1c" strokeOpacity="0.35" strokeWidth="2" />
      </svg>
      <Coin size={24} />
    </span>
  );
}

/** drops in over any screen for a few seconds; a tap closes it */
export function RescueCard({ paid, onDone }: { paid: RescuePaid; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SHOWN_MS);
    return () => clearTimeout(t);
    // a second payment starts the time again
  }, [paid]);
  return (
    <button type="button" className="cn-rescue" onClick={onDone}>
      <Lifebuoy />
      <span className="cn-rescue-text" role="status">
        <b>{COIN_UI.rescue}</b>
        <strong>{COIN_UI.rescueGot(paid.coins)}</strong>
        <small>{COIN_UI.rescueWhy}</small>
        <small>{COIN_UI.rescueLeft(paid.left)}</small>
      </span>
    </button>
  );
}

/** the wallet's line about them; nothing from older servers */
export function RescueRow({ left }: { left: number | undefined }) {
  if (left === undefined) return null;
  return (
    <span className={cx('reward', left === 0 && 'done')}>
      {COIN_UI.rescueRow}
      <small>{COIN_UI.rescueRowNote(left)}</small>
    </span>
  );
}
