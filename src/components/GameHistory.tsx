// Saved games, a page at a time: filter chips per game, a card per game, Newer / Older pages (own profile and admin user page)
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '../styles/game-history.css';
import { GameArt } from '../art/GameArt';
import { anyPriced } from '../coins/prices';
import { COIN_UI } from '../coins/text';
import { useAppSettings } from '../lib/appSettings';
import { cx, placeLabel } from '../lib/cards';
import { formatCoins, signedCoins } from '../lib/coins';
import { dateTime, timeAgo } from '../lib/dates';
import { errorText } from '../lib/api';
import { reducedMotion } from '../lib/motion';
import { GAME_HISTORY_DAYS, gameInfo, type GameKind, type GamePage, type GameSummary } from '../types';

type Tone = 'win' | 'loss' | 'mid' | 'off';

/** the result pill: text and colour */
function resultOf(g: GameSummary): { text: string; tone: Tone } {
  if (g.kicked) return { text: 'Removed', tone: 'off' };
  if (g.status === 'ended_early') return { text: 'Stopped', tone: 'off' };
  if (g.won) return { text: 'Won', tone: 'win' };
  if (g.lost) return { text: 'Lost', tone: 'loss' };
  if (g.place) return { text: `${placeLabel(g.place)} of ${g.players.length}`, tone: 'mid' };
  return { text: 'Played', tone: 'mid' };
}

const minutes = (sec: number) => (sec < 60 ? `${sec}s` : `${Math.round(sec / 60)} min`);
const medal = (p: GameSummary['players'][number]) => (p.place === 1 ? '🥇' : p.place === 2 ? '🥈' : p.place === 3 ? '🥉' : p.loser ? '🙈' : p.kicked ? '🚫' : '');

/** players by finishing place; unplaced (stopped, removed) last */
const byPlace = (ps: GameSummary['players']) => [...ps].sort((a, b) => (a.place ?? 99) - (b.place ?? 99));

/** one saved game; tap to see who played and my numbers */
function HistoryCard({ g, onReplay }: { g: GameSummary; onReplay?: (g: GameSummary) => void }) {
  const info = gameInfo(g.game);
  const { text, tone } = resultOf(g);
  const cards = g.game === 'bluff' || g.game === 'crazy7';
  const coins = g.stake > 0 && g.status === 'finished' && !g.kicked;
  // saved games don't say what the game cost, so "Free game" shows only while no game costs coins
  const priced = anyPriced(useAppSettings());
  return (
    <li className={cx('gh-card', `tone-${tone}`)} style={{ '--c1': info.colors[0], '--c2': info.colors[1] } as CSSProperties}>
      <details>
        <summary className="gh-top">
          <span className="gh-art" aria-hidden>
            <GameArt kind={info.kind} />
          </span>
          <span className="gh-main">
            <span className="gh-title">
              <b>{info.name}</b>
              <span className={cx('gh-pill', tone)}>{text}</span>
            </span>
            <span className="gh-sub">
              <span title={dateTime(g.endedAt)}>{timeAgo(g.endedAt)}</span>
              <span>{minutes(g.durationSec)}</span>
              <span>{`${g.players.length} players`}</span>
            </span>
          </span>
          {coins && <span className={cx('gh-coins', g.coinChange >= 0 ? 'up' : 'down')}>🪙 {signedCoins(g.coinChange)}</span>}
          {onReplay && g.hasReplay && (
            <button
              className="gh-replay"
              aria-label="Replay this game"
              onClick={(e) => {
                // a tap here opens the replay, not the card
                e.preventDefault();
                onReplay(g);
              }}
            >
              ▶
            </button>
          )}
          <span className="gh-chev" aria-hidden>
            ›
          </span>
        </summary>
        <div className="gh-more">
          <ul className="gh-players">
            {byPlace(g.players).map((p, i) => (
              <li key={i} className={cx(p.place === 1 && 'first', (p.loser || p.kicked) && 'low')}>
                <span className="gh-medal">{medal(p) || (p.place ? placeLabel(p.place) : '–')}</span>
                <span className="gh-name">{p.name}</span>
                {p.bot && <span aria-label="bot">🤖</span>}
                {p.guest && <span className="gh-tag">guest</span>}
              </li>
            ))}
          </ul>
          <p className="gh-meta">
            <span>{dateTime(g.endedAt)}</span>
            {cards && <span>{`🎴 ${g.decks} deck${g.decks > 1 ? 's' : ''}`}</span>}
            <span>{g.stake > 0 ? `🪙 ${formatCoins(g.stake)} stake` : priced ? COIN_UI.noStake : 'Free game'}</span>
            {g.bonus > 0 && <span className="bonus">{`🎯 +${formatCoins(g.bonus)} daily reward`}</span>}
          </p>
          {g.my && g.game === 'bluff' && (
            <div className="gh-stats">
              <span>
                <b>{g.my.bluffs}</b> bluffs
              </span>
              <span>
                <b>{g.my.caught}</b> caught
              </span>
              <span>
                <b>{g.my.goodCalls}</b> good calls
              </span>
              <span>
                <b>{g.my.wrongCalls}</b> wrong calls
              </span>
              <span>
                <b>{g.my.pickedUp}</b> picked up
              </span>
            </div>
          )}
          {g.my && (g.game === 'crazy7' || g.game === 'rang') && (
            <div className="gh-stats">
              <span>
                🂠 <b>{g.my.picks ?? g.my.pickedUp}</b> picked
              </span>
            </div>
          )}
          {g.myAwards.length > 0 && (
            <p className="gh-awards">
              {g.myAwards.map((a) => (
                <span key={a.title}>
                  {a.emoji} {a.title}
                </span>
              ))}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

interface Props {
  /** the first page, already loaded by the screen (null while it loads) */
  initial: GamePage | null;
  /** loads one page, optionally one game only */
  load: (page: number, game: GameKind | null) => Promise<GamePage>;
  empty: string;
  onReplay?: (g: GameSummary) => void;
  /** the first page couldn't be loaded */
  failed?: boolean;
}

/** the game history: a chip per game played, cards, pages */
export function GameHistory({ initial, load, empty, onReplay, failed = false }: Props) {
  const [data, setData] = useState<GamePage | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const top = useRef<HTMLDivElement>(null);
  // the counts per game stay from the unfiltered page
  const [chips, setChips] = useState(initial?.byGame ?? []);
  const seq = useRef(0);

  useEffect(() => {
    setData(initial);
    if (initial) setChips(initial.byGame);
  }, [initial]);

  const show = async (page: number, game: GameKind | null) => {
    const mine = ++seq.current;
    setBusy(true);
    setError('');
    try {
      const next = await load(page, game);
      // a slower older answer never replaces a newer one
      if (mine !== seq.current) return;
      setData(next);
      if (next.byGame.length > 0) setChips(next.byGame);
      top.current?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    } catch (err) {
      if (mine === seq.current) setError(errorText(err));
    } finally {
      if (mine === seq.current) setBusy(false);
    }
  };

  if (data === null) {
    if (!failed && !error) return <p className="muted small">Loading…</p>;
    return (
      <p className="gh-error">
        <span>{error || "Couldn't load your games."}</span>{' '}
        <button className="btn small" disabled={busy} onClick={() => void show(1, null)}>
          Try again
        </button>
      </p>
    );
  }
  const all = chips.reduce((n, c) => n + c.count, 0) || data.total;
  const pages = Math.max(1, Math.ceil(data.total / data.size));

  return (
    <div className={cx('gh', busy && 'busy')} ref={top}>
      {chips.length > 1 && (
        <div className="gh-chips" role="group" aria-label="Show games">
          <button className={cx('gh-chip', data.game === null && 'on')} onClick={() => void show(1, null)} aria-pressed={data.game === null}>
            <span>All</span> <b>{all}</b>
          </button>
          {chips.map((c) => {
            const info = gameInfo(c.game);
            return (
              <button key={c.game} className={cx('gh-chip', data.game === c.game && 'on')} onClick={() => void show(1, c.game)} aria-pressed={data.game === c.game}>
                <span aria-hidden>{info.emoji}</span> <span>{info.name}</span> <b>{c.count}</b>
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p className="gh-error">
          <span>{error}</span>{' '}
          <button className="btn small" onClick={() => void show(data.page, data.game)}>
            Try again
          </button>
        </p>
      )}
      {data.games.length === 0 ? (
        <p className="muted small">{empty}</p>
      ) : (
        <ul className="gh-list">
          {data.games.map((g) => (
            <HistoryCard key={g.id} g={g} onReplay={onReplay} />
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="gh-pager">
          <button className="btn small" disabled={busy || data.page <= 1} onClick={() => void show(data.page - 1, data.game)}>
            ‹ Newer
          </button>
          <span className="gh-page" aria-label={`Page ${data.page} of ${pages}`}>
            {data.page} / {pages}
          </span>
          <button className="btn small" disabled={busy || data.page >= pages} onClick={() => void show(data.page + 1, data.game)}>
            Older ›
          </button>
        </div>
      )}
      <p className="gh-note">{`Games are kept for ${GAME_HISTORY_DAYS} days. Wins and totals stay on the profile.`}</p>
    </div>
  );
}
