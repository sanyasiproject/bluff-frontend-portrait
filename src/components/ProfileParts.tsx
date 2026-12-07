import type { CSSProperties } from 'react';
import { cx } from '../lib/cards';
import { compactCoins, formatCoins } from '../lib/coins';
import { earnedFromGames, nextGameReward, percent } from '../lib/progress';
import { DAILY_GAME_REWARDS, MIN_REWARD_GAME_LABEL, type GameSummary, type LifetimeStats } from '../types';

/** last results as small chips, newest on the left */
export function FormStrip({ games }: { games: GameSummary[] }) {
  return (
    <div className="form-strip" aria-label="Recent results, newest first">
      {games.map((g) => {
        const stopped = g.status === 'ended_early' || g.kicked;
        const label = stopped ? '–' : g.won ? 'W' : g.lost ? 'L' : g.place ? String(g.place) : '·';
        return (
          <span key={g.id} className={cx('form-dot', stopped ? 'stopped' : g.won ? 'win' : g.lost ? 'loss' : 'mid')}>
            {label}
          </span>
        );
      })}
    </div>
  );
}

/** a labelled bar from 0 to 100% */
export function Meter({ emoji, label, value, detail }: { emoji: string; label: string; value: number | null; detail: string }) {
  return (
    <div className="meter">
      <div className="meter-head">
        <span>
          {emoji} {label}
        </span>
        <b>{value === null ? '–' : `${value}%`}</b>
      </div>
      <div className="meter-bar">
        <i style={{ width: `${value ?? 0}%` }} />
      </div>
      <p className="muted small">{detail}</p>
    </div>
  );
}

export function StatGrid({ stats }: { stats: LifetimeStats }) {
  const s = stats;
  const winRate = percent(s.wins, s.gamesPlayed);
  const items: [string, string | number][] = [
    ['Games', s.gamesPlayed],
    ['Wins', s.wins],
    ['Losses', s.losses],
    ['Win rate', winRate === null ? '–' : `${winRate}%`],
    ['Bluffs', s.bluffs],
    ['Caught lying', s.bluffsCaught],
    ['Good calls', s.goodCalls],
    ['Picked up', s.cardsPickedUp],
  ];
  return (
    <div className="stat-grid">
      {items.map(([label, value], i) => (
        <div key={label} className="stat" style={{ '--i': i } as CSSProperties}>
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/** the daily games ladder: games counted today and the coins each step pays */
export function DailyLadder({ gamesToday }: { gamesToday: number }) {
  const next = nextGameReward(gamesToday);
  return (
    <div className="ladder">
      <div className="ladder-head">
        <span>🎯 Daily games</span>
        <b>
          {gamesToday} today · +{formatCoins(earnedFromGames(gamesToday))}
        </b>
      </div>
      <p className="ladder-next">
        {next ? (
          <>
            Play <b>{next.left}</b> more game{next.left > 1 ? 's' : ''} to get <b className="gold-text">+{formatCoins(next.coins)}</b>
          </>
        ) : (
          'All daily game rewards collected 🎉 Come back tomorrow'
        )}
      </p>
      <div className="ladder-steps">
        {DAILY_GAME_REWARDS.map((r) => (
          <span key={r.games} className={cx('step', gamesToday >= r.games && 'done', next?.games === r.games && 'next')}>
            <b>{gamesToday >= r.games ? '✓' : r.games}</b>
            <small>+{compactCoins(r.coins)}</small>
          </span>
        ))}
      </div>
      <p className="muted small">
        {`Games of ${MIN_REWARD_GAME_LABEL} or more count, win or lose · starts again at midnight`}
      </p>
    </div>
  );
}
