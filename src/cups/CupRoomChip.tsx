// In a cup match room: "🏆 Diwali Cup · Semi-final 1" with the series score, shown in the table's ⋯ menu
import { cx } from '../lib/cards';
import type { CupMatchLink } from '../types';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';

/** 1, ½, 1½ */
export const pointsText = (n: number): string => {
  const whole = Math.floor(n);
  const half = n - whole >= 0.5;
  return half ? `${whole > 0 ? whole : ''}½` : String(whole);
};

/** the series so far ("1–0"), or null when it's a single game with nothing played */
export function seriesText(link: Pick<CupMatchLink, 'score' | 'bestOf' | 'board'>): string | null {
  if (link.score.length < 2) return null;
  const played = link.score.some((s) => s.wins > 0);
  if (link.bestOf <= 1 && !played) return null;
  return link.score.map((s) => pointsText(s.wins)).join('–');
}

/** the match's name in a room: cup, round, board and the series score */
export function CupRoomChip({ link, className }: { link: CupMatchLink; className?: string }) {
  const series = seriesText(link);
  const detail = [link.label, link.board > 0 ? (link.board === 3 ? 'Decider' : `Board ${link.board}`) : null, link.bestOf > 1 ? `Best of ${link.bestOf}` : null].filter(Boolean).join(' · ');
  return (
    <div className={cx('cup-room-chip', className)}>
      <Trophy {...linkArt(link)} size={34} glow />
      <span className="cup-room-chip-text">
        <b data-no-translate>{link.name}</b>
        <small>{detail}</small>
      </span>
      {series && (
        <span className="cup-room-chip-score" title={link.score.map((s) => `${s.name} ${pointsText(s.wins)}`).join(' · ')}>
          {series}
        </span>
      )}
    </div>
  );
}
