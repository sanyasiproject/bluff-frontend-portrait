// Profile: every cup won as its trophy on a shelf, with "🏆 3 cups won · 7 played"
import type { CSSProperties } from 'react';
import { cx } from '../lib/cards';
import type { CupFormat, CupTrophy } from '../types';
import { EmptyArt } from './bits';
import { CUP_FORMAT_INFO } from './engine/labels';
import { Trophy } from './Trophy';
import '../styles/cups.css';

/** "⚔️ Knockout", "📊 Points table" (the engine's names for the formats) */
const formatChip = (f: CupFormat): string => (CUP_FORMAT_INFO[f] ? `${CUP_FORMAT_INFO[f].emoji} ${CUP_FORMAT_INFO[f].name}` : f);

/** "9 Dec 2026" */
const dayText = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** "🏆 3 cups won · 7 played" */
export function cupsRecordText(won: number, played: number): string {
  return `🏆 ${won} ${won === 1 ? 'cup' : 'cups'} won · ${played} played`;
}

/** the trophies of the cups won (newest first); compact for the player sheet */
export function TrophyShelf({ trophies, won, played, compact, className }: {
  trophies: CupTrophy[];
  /** stats.cupsWon (default: the trophies shown) */
  won?: number;
  /** stats.cupsPlayed */
  played?: number;
  compact?: boolean;
  className?: string;
}) {
  const wins = won ?? trophies.length;
  const size = compact ? 44 : 64;
  return (
    <section className={cx('cup-shelf', compact && 'compact', className)} aria-label="Trophy shelf">
      <header className="cup-shelf-head">
        <h3 className="section-title">Trophy shelf</h3>
        <span className="cup-shelf-record">{cupsRecordText(wins, Math.max(played ?? 0, wins))}</span>
      </header>
      {trophies.length === 0 ? (
        <EmptyArt art="trophies" title="No cups won yet" line="Win a cup to put its trophy here" />
      ) : (
        <ul className="cup-shelf-row">
          {trophies.map((t, i) => (
            <li key={`${t.cupId}-${i}`} className="cup-shelf-item" style={{ '--i': i } as CSSProperties}>
              <Trophy look={t.trophy} size={size} glow={i === 0} />
              <b className="cup-shelf-name" data-no-translate>
                {t.name}
              </b>
              <small className="cup-shelf-meta">
                <span>{formatChip(t.format)}</span>
                <span>{`${t.sides} ${t.teams ? 'teams' : 'players'}`}</span>
              </small>
              {t.partner && (
                <small className="cup-shelf-partner">
                  🤝 <span data-no-translate>{t.partner}</span>
                </small>
              )}
              <small className="cup-shelf-date" data-no-translate>
                {dayText(t.at)}
              </small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
