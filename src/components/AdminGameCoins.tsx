// Admin 🪙 Economy, coins by game (byte-identical in both apps): what each game put into accounts, so a game that makes too many coins stands out
import { useState, type ReactNode } from 'react';
import '../styles/admin-game-coins.css';
import { cx } from '../lib/cards';
import { compactCoins } from '../lib/coins';
import { gameInfo, type EconomyGameRow, type EconomyReport } from '../types';

/** games shown before "Show all" */
const SHOW = 8;
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${compactCoins(Math.abs(n))}`;

export function AdminGameCoins({ data, onOpenUser }: { data: EconomyReport; onOpenUser?: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const rows = data.byGame;
  // older servers don't send it
  if (!rows) return null;
  const most = Math.max(1, ...rows.map((r) => Math.abs(r.net)));
  const shown = all ? rows : rows.slice(0, SHOW);
  const person = (id: string, name: string) =>
    onOpenUser ? (
      <button type="button" className="link-btn gc-who" data-no-translate onClick={() => onOpenUser(id)}>
        {name}
      </button>
    ) : (
      <b className="gc-who" data-no-translate>
        {name}
      </b>
    );
  return (
    <section className="panel gc-panel" aria-label="Coins by game">
      <h3 className="gc-h">🎮 Coins by game</h3>
      <p className="muted small gc-sub">Coins each game put into accounts: stakes won, minus stakes lost, plus bets and daily rewards. Stakes won from bots are new coins.</p>
      {data.byGameFrom && data.byGameFrom !== data.from && <p className="muted small gc-sub">Games are kept for 30 days, so this part covers the last 30 days.</p>}
      {rows.length === 0 ? (
        <p className="muted small">No games yet</p>
      ) : (
        <ul className="gc-list">
          {shown.map((r) => (
            <Row key={r.kind} r={r} most={most} person={person} />
          ))}
        </ul>
      )}
      {rows.length > SHOW && (
        <button type="button" className="btn small ghost gc-more" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </section>
  );
}

function Row({ r, most, person }: { r: EconomyGameRow; most: number; person: (id: string, name: string) => ReactNode }) {
  const g = gameInfo(r.kind);
  const stats: [string, string][] = [
    ['Games', String(r.games)],
    ['Staked', String(r.staked)],
    ['Won', compactCoins(r.won)],
    ['Lost', compactCoins(r.lost)],
    ['Rewards', compactCoins(r.rewards)],
  ];
  if (r.bets) stats.push(['Bets', signed(r.bets)]);
  return (
    <li className="gc-row">
      <div className="gc-top">
        <span className="gc-name">
          <span aria-hidden>{g.emoji}</span> {g.name}
        </span>
        <b className={cx('gc-net', r.net > 0 && 'up', r.net < 0 && 'down')} data-no-translate>
          {`🪙 ${signed(r.net)}`}
        </b>
      </div>
      <span className="gc-bar" aria-hidden>
        <i className={cx(r.net < 0 && 'down')} style={{ width: `${Math.round((Math.abs(r.net) / most) * 100)}%` }} />
      </span>
      <dl className="gc-stats">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd data-no-translate>{v}</dd>
          </div>
        ))}
      </dl>
      {(r.top || r.biggest) && (
        <div className="gc-people small">
          {r.top && (
            <span>
              <span>👑 Top gainer</span> {person(r.top.userId, r.top.name)}{' '}
              <b className="gc-up" data-no-translate>{`+${compactCoins(r.top.net)}`}</b>
            </span>
          )}
          {r.biggest && (
            <span>
              <span>💥 Biggest win</span> {person(r.biggest.userId, r.biggest.name)}{' '}
              <b data-no-translate>{`🪙 ${compactCoins(r.biggest.coins)}`}</b>
            </span>
          )}
        </div>
      )}
    </li>
  );
}
