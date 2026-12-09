// Profile: the named cups won on a shelf, each at its best tier with "×N", and "🏆 3 cups won · 7 played"; on my own profile, 📌 pins for the trophy case
import { useEffect, useState, type CSSProperties } from 'react';
import { errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { CUPS, type CupKind, type CupTrophy } from '../types';
import { EmptyArt } from './bits';
import { cupToast } from './kit';
import { shelfCups, tierChip } from './shelf';
import { Trophy } from './Trophy';
import '../styles/cups.css';
import '../styles/cups-case.css';

/** "🏆 3 cups won · 7 played" */
export function cupsRecordText(won: number, played: number): string {
  return `🏆 ${won} ${won === 1 ? 'cup' : 'cups'} won · ${played} played`;
}

/** "Shown on your profile: 2 of 3" */
export const pinsText = (n: number): string => `Shown on your profile: ${n} of ${CUPS.featuredMax}`;

/** the named cups won (best first); compact for the player sheet; pins and onPins (my own profile only): pick the trophy case */
export function TrophyShelf({ trophies, won, played, kinds, compact, className, pins, onPins }: {
  trophies: CupTrophy[];
  /** stats.cupsWon (default: the trophies shown) */
  won?: number;
  /** stats.cupsPlayed */
  played?: number;
  /** stats.cupKinds: lifetime wins by named cup */
  kinds?: Partial<Record<CupKind, number>>;
  compact?: boolean;
  className?: string;
  /** shelf keys pinned to my profile, in order */
  pins?: string[];
  /** saves a new pick; a failure puts the old one back */
  onPins?: (keys: string[]) => Promise<void>;
}) {
  const wins = won ?? trophies.length;
  const size = compact ? 48 : 72;
  const cups = shelfCups(trophies, kinds);
  // pins show at once; the saved pick catches up
  const [mine, setMine] = useState<string[]>(pins ?? []);
  const pinKey = (pins ?? []).join(',');
  useEffect(() => setMine(pins ?? []), [pinKey]);
  const shown = mine.filter((k) => cups.some((c) => c.key === k));

  const toggle = (key: string) => {
    if (!onPins) return;
    const on = shown.includes(key);
    if (!on && shown.length >= CUPS.featuredMax) {
      cupToast('Up to 3: unpin one first');
      return;
    }
    const before = shown;
    const next = on ? shown.filter((k) => k !== key) : [...shown, key];
    setMine(next);
    onPins(next).catch((err: unknown) => {
      setMine(before);
      cupToast(errorText(err));
    });
  };
  return (
    <section className={cx('cup-shelf', compact && 'compact', className)} aria-label="Trophy shelf">
      <header className="cup-shelf-head">
        <h3 className="section-title">Trophy shelf</h3>
        <span className="cup-shelf-record">{cupsRecordText(wins, Math.max(played ?? 0, wins))}</span>
      </header>
      {onPins && cups.length > 0 && (
        <p className="cup-pins-line">
          <b>{pinsText(shown.length)}</b>
          {shown.length === 0 && <span>Pin up to 3 · until then your best trophy shows</span>}
        </p>
      )}
      {cups.length === 0 ? (
        <EmptyArt art="trophies" title="No cups won yet" line="Win a cup to put its trophy here" />
      ) : (
        <ul className="cup-shelf-row">
          {cups.map((c, i) => (
            <li
              key={c.key}
              className={cx('cup-shelf-item', 'cup-shelf-named', `tier-${c.tier}`, shown.includes(c.key) && 'pinned')}
              style={{ '--i': i } as CSSProperties}
            >
              {shown.includes(c.key) && (
                <span className="cup-pin-mark" aria-hidden>
                  📌
                </span>
              )}
              <span className="cup-shelf-art">
                <Trophy kind={c.kind} tier={c.tier} size={size} />
                <b className="cup-shelf-count">{`×${c.count}`}</b>
              </span>
              <b className="cup-shelf-name">{c.name}</b>
              <span className={cx('cup-tier-chip', `tier-${c.tier}`)}>{tierChip(c.tier)}</span>
              {!compact && (
                <small className="cup-shelf-last">
                  <span>Last:</span> <span data-no-translate>{c.last.name}</span>
                </small>
              )}
              {onPins && (
                <button type="button" className="cup-pin-btn" aria-pressed={shown.includes(c.key)} onClick={() => toggle(c.key)}>
                  {shown.includes(c.key) ? '✓ On profile' : '📌 Show on profile'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
