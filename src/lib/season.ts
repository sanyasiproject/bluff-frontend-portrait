import { SEASON_NEWS_DAYS, type PublicSeason } from '../types';

const HOUR = 3_600_000;
const DAY = 86_400_000;

/** what the season strip says: the next season coming, a season just started, or nothing */
export type SeasonNews = { kind: 'soon'; next: number; at: number } | { kind: 'new'; season: number; day: number } | null;

export function seasonNews(s: PublicSeason | undefined | null, now = Date.now()): SeasonNews {
  if (!s) return null;
  const next = s.nextAt ? Date.parse(s.nextAt) : NaN;
  if (Number.isFinite(next) && next > now) return { kind: 'soon', next: s.number + 1, at: next };
  const started = s.startedAt ? Date.parse(s.startedAt) : NaN;
  // season 1 started with the app: nothing to call out
  if (s.number > 1 && Number.isFinite(started) && now >= started && now - started < SEASON_NEWS_DAYS * DAY) {
    return { kind: 'new', season: s.number, day: Math.floor((now - started) / DAY) + 1 };
  }
  return null;
}

/** "in 3 days", "in 5 h", "in 20 min", "in a moment" */
export function startsIn(at: number, now = Date.now()): string {
  const ms = at - now;
  if (ms >= 2 * DAY) return `in ${Math.floor(ms / DAY)} days`;
  if (ms >= DAY) return 'in 1 day';
  if (ms >= HOUR) return `in ${Math.floor(ms / HOUR)} h`;
  if (ms >= 60_000) return `in ${Math.floor(ms / 60_000)} min`;
  return 'in a moment';
}

/** the strip's key on this phone, so a closed one stays closed until the news changes */
export const seasonNewsKey = (n: NonNullable<SeasonNews>) => (n.kind === 'soon' ? `soon:${n.next}` : `new:${n.season}`);
