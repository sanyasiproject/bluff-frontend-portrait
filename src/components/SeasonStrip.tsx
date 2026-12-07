// The season strip: "Season 3 starts in 2 days" while a season is booked, "Season 3 has started!" for its first days (Home and every lobby)
import { useEffect, useState } from 'react';
import '../styles/season-strip.css';
import { cx } from '../lib/cards';
import { seasonNews, seasonNewsKey, startsIn } from '../lib/season';
import type { PublicSeason } from '../types';

const CLOSED_KEY = 'bluff.seasonStripClosed';

const closedKey = (): string | null => {
  try {
    return localStorage.getItem(CLOSED_KEY);
  } catch {
    return null;
  }
};

/** the time now, again every minute while a countdown shows */
function useMinute(on: boolean): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

/** compact: one line for lobbies, no close button */
export function SeasonStrip({ season, compact = false }: { season: PublicSeason | undefined | null; compact?: boolean }) {
  const [closed, setClosed] = useState(closedKey);
  const now = useMinute(!!season?.nextAt);
  const news = seasonNews(season, now);
  if (!news) return null;
  const key = seasonNewsKey(news);
  if (!compact && closed === key) return null;
  const close = () => {
    try {
      localStorage.setItem(CLOSED_KEY, key);
    } catch {
      // private mode: closed until the page reloads
    }
    setClosed(key);
  };
  const soon = news.kind === 'soon';
  // the one-line pill keeps the countdown, which matters most, in view
  const title = compact
    ? soon
      ? `Season ${news.next} ${startsIn(news.at, now)}`
      : `Season ${news.season} is live!`
    : soon
      ? `Season ${news.next} starts ${startsIn(news.at, now)}`
      : `Season ${news.season} has started!`;
  const sub = soon ? `Last days of Season ${news.next - 1}. Climb now!` : `Day ${news.day} · a new climb starts now`;
  return (
    <section className={cx('season-strip', soon ? 'soon' : 'new', compact && 'compact')} role="status">
      <span className="season-strip-icon" aria-hidden>
        {soon ? '⏳' : '🎉'}
      </span>
      <span className="season-strip-text">
        <b>{title}</b>
        {!compact && <span>{sub}</span>}
      </span>
      {!compact && (
        <button type="button" className="season-strip-x" aria-label="Close" onClick={close}>
          ✕
        </button>
      )}
    </section>
  );
}
