// A profile's trophy case: up to 3 pinned named cups (or the best one), each at its best tier; tap one for "Legend · Knockout Cup · won ×4"
import { useEffect, useState, type CSSProperties } from 'react';
import { cx } from '../lib/cards';
import type { CupKind, CupTrophy, FeaturedCup } from '../types';
import { caseCups, caseTipText, tierChip, type ShelfCup } from './shelf';
import { Trophy } from './Trophy';
import '../styles/cups-case.css';

/** the featured trophies; mini: a small row beside a name (art only); nothing when no cup was won */
export function TrophyCase({ featured, trophies, kinds, mini, className }: {
  /** pinned cups in order (PublicProfile/PublicUser.featuredCups); none: the best trophy shows */
  featured?: FeaturedCup[];
  trophies?: CupTrophy[];
  /** stats.cupKinds: lifetime wins by named cup, for "won ×N" */
  kinds?: Partial<Record<CupKind, number>>;
  mini?: boolean;
  className?: string;
}) {
  const cups = caseCups(featured, trophies, kinds);
  const [tip, setTip] = useState<string | null>(null);

  // the tip closes by itself, or on a tap anywhere else
  useEffect(() => {
    if (!tip) return;
    const t = window.setTimeout(() => setTip(null), 2600);
    const off = () => setTip(null);
    document.addEventListener('pointerdown', off);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('pointerdown', off);
    };
  }, [tip]);

  if (cups.length === 0) return null;
  const item = (c: ShelfCup, i: number) => (
    <li key={c.key} className={cx('cup-case-item', `tier-${c.tier}`)} style={{ '--i': i } as CSSProperties}>
      <button
        type="button"
        className="cup-case-btn"
        aria-label={caseTipText(c)}
        aria-expanded={tip === c.key}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => setTip((k) => (k === c.key ? null : c.key))}
      >
        <span className="cup-case-art">
          <Trophy kind={c.kind} tier={c.tier} size={mini ? 30 : 46} glow={c.tier === 'gold' || c.tier === 'legend'} shine={c.tier === 'legend'} />
        </span>
        {!mini && <b className="cup-case-name">{c.name}</b>}
        {!mini && <span className={cx('cup-tier-chip', `tier-${c.tier}`)}>{tierChip(c.tier)}</span>}
      </button>
      {tip === c.key && (
        <span role="tooltip" className="cup-case-tip">
          {caseTipText(c)}
        </span>
      )}
    </li>
  );
  if (mini) {
    return (
      <ul className={cx('cup-case-row', 'cup-case', 'mini', className)} aria-label="Trophy case">
        {cups.map(item)}
      </ul>
    );
  }
  return (
    <section className={cx('cup-case', className)} aria-label="Trophy case">
      <p className="cup-case-title">Trophy case</p>
      <ul className="cup-case-row">{cups.map(item)}</ul>
    </section>
  );
}
