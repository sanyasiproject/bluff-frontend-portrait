// Profile: the named cups won on a shelf, each at its best tier with "×N", and "🏆 3 cups won · 7 played"
import type { CSSProperties } from 'react';
import { cx } from '../lib/cards';
import type { CupKind, CupTrophy } from '../types';
import { EmptyArt } from './bits';
import { shelfCups, tierChip } from './shelf';
import { Trophy } from './Trophy';
import '../styles/cups.css';

/** "🏆 3 cups won · 7 played" */
export function cupsRecordText(won: number, played: number): string {
  return `🏆 ${won} ${won === 1 ? 'cup' : 'cups'} won · ${played} played`;
}

/** the named cups won (best first); compact for the player sheet */
export function TrophyShelf({ trophies, won, played, kinds, compact, className }: {
  trophies: CupTrophy[];
  /** stats.cupsWon (default: the trophies shown) */
  won?: number;
  /** stats.cupsPlayed */
  played?: number;
  /** stats.cupKinds: lifetime wins by named cup */
  kinds?: Partial<Record<CupKind, number>>;
  compact?: boolean;
  className?: string;
}) {
  const wins = won ?? trophies.length;
  const size = compact ? 48 : 72;
  const cups = shelfCups(trophies, kinds);
  return (
    <section className={cx('cup-shelf', compact && 'compact', className)} aria-label="Trophy shelf">
      <header className="cup-shelf-head">
        <h3 className="section-title">Trophy shelf</h3>
        <span className="cup-shelf-record">{cupsRecordText(wins, Math.max(played ?? 0, wins))}</span>
      </header>
      {cups.length === 0 ? (
        <EmptyArt art="trophies" title="No cups won yet" line="Win a cup to put its trophy here" />
      ) : (
        <ul className="cup-shelf-row">
          {cups.map((c, i) => (
            <li key={c.key} className={cx('cup-shelf-item', 'cup-shelf-named', `tier-${c.tier}`)} style={{ '--i': i } as CSSProperties}>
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
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
