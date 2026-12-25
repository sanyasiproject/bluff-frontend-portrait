import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import type { CoinReason, EconomyReport } from '../types';
import type { Auth } from '../useAuth';
import { AdminAlerts } from './AdminAlerts';
import { HBars, short, StackDays } from './AdminBars';
import { AdminGameCoins } from './AdminGameCoins';
import { AdminGifts } from './AdminGifts';

/** the owner's notes on each coin source and sink, and what to change */
const NOTES_URL = 'https://github.com/sanyasiproject/bluff-backend/blob/main/docs/economy.md';

const REASONS: Record<CoinReason, { label: string; color: string }> = {
  start: { label: 'Starting coins', color: '#9dff5a' },
  login: { label: 'Daily login', color: '#3ccf91' },
  win: { label: 'Game wins', color: '#ffc531' },
  stake: { label: 'Stakes', color: '#ff8a3d' },
  bet: { label: 'Bets', color: '#ff4fa3' },
  daily_games: { label: 'Daily games', color: '#3ee6ff' },
  missions: { label: 'Missions', color: '#8b5cff' },
  spin: { label: 'Daily spin', color: '#4dc3ff' },
  pass: { label: 'Season pass', color: '#c084fc' },
  shop: { label: 'Shop', color: '#e5484d' },
  gift: { label: 'Gifts', color: '#f9a8d4' },
  admin: { label: 'Admin', color: '#b9b0e0' },
  admin_gift: { label: 'Admin gifts', color: '#f4c95d' },
  cup_prize: { label: 'Cup prizes', color: '#ff9f43' },
  cup_finish: { label: 'Cup finish prizes', color: '#ffcc80' },
  invite: { label: 'Bringing friends', color: '#5ce1a5' },
  game_fee: { label: 'Games', color: '#6f8cff' },
  chat: { label: 'Messages', color: '#e040fb' },
  cup_entry: { label: 'Cup entries', color: '#b08d57' },
  cup_pot: { label: 'Cup entries won', color: '#43a047' },
  rescue: { label: 'Rescue coins', color: '#ff7043' },
  game_give: { label: 'Coins for playing', color: '#aeea00' },
  extras: { label: 'Paid extras', color: '#00bfa5' },
};
const KEYS = Object.keys(REASONS) as CoinReason[];
const parts = (used: Partial<Record<CoinReason, number>>) => KEYS.filter((k) => (used[k] ?? 0) > 0).map((k) => ({ key: k, color: REASONS[k].color }));
const pct = (r: number) => `${Math.round(r * 100)}%`;

/** admin 🪙 Economy: coins in and out by reason per day, what is held, and warnings */
export function AdminEconomy({ auth, onOpenUser }: { auth: Auth; onOpenUser?: (id: string) => void }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<EconomyReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setData(await api<EconomyReport>(`/admin/economy?days=${days}`, { token: auth.token }));
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [auth.token, days]);
  useEffect(() => void load(), [load]);

  const t = data?.totals;
  const totalIn = t ? Object.values(t.in).reduce<number>((a, b) => a + (b ?? 0), 0) : 0;
  const totalOut = t ? Object.values(t.out).reduce<number>((a, b) => a + (b ?? 0), 0) : 0;
  const reasonRows = (side: Partial<Record<CoinReason, number>>) =>
    KEYS.filter((k) => (side[k] ?? 0) > 0)
      .sort((a, b) => (side[b] ?? 0) - (side[a] ?? 0))
      .map((k) => ({ key: k, label: REASONS[k].label, value: side[k] ?? 0, color: REASONS[k].color }));

  return (
    <div className="as-wrap">
      <div className="as-bar-row">
        <div className="mini-seg grow" role="group" aria-label="Days">
          {[7, 30, 90].map((d) => (
            <button key={d} type="button" className={cx(d === days && 'on')} aria-pressed={d === days} onClick={() => setDays(d)}>
              {`${d} days`}
            </button>
          ))}
        </div>
        <button className="btn small ghost" disabled={busy} aria-label="Refresh" onClick={() => void load()}>
          ↻
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {!data && !error && <p className="muted small">Loading…</p>}
      {data && t && (
        <>
          {data.warnings.length > 0 && (
            <section className="ec-warns" aria-label="Warnings">
              {data.warnings.map((w) => (
                <p key={w.id} className={cx('ec-warn', w.level === 'warn' && 'warn')} data-no-translate>
                  <span aria-hidden>{w.level === 'warn' ? '⚠️' : 'ℹ️'}</span> {w.text}
                </p>
              ))}
            </section>
          )}

          <section className="as-cards" aria-label="Coins">
            <div className="as-card hot">
              <b className="as-big" data-no-translate>{`🪙 ${formatCoins(data.held.total)}`}</b>
              <span className="as-label">Total held</span>
              <span className="as-sub muted" data-no-translate>{data.held.accounts === 1 ? '1 account' : `${data.held.accounts.toLocaleString('en-IN')} accounts`}</span>
            </div>
            <Coins label="Coins in" value={totalIn} />
            <Coins label="Coins out" value={totalOut} />
            <Coins label="Net" value={t.net} signed />
            <Coins label="Median balance" value={data.held.median} />
            <div className="as-card">
              <b className="as-big" data-no-translate>{pct(data.held.top1Share)}</b>
              <span className="as-label">Held by the top 1%</span>
              <span className="as-sub muted" data-no-translate>{`from 🪙 ${short(data.held.top1Min)} up`}</span>
            </div>
          </section>

          <section className="panel as-panel">
            <h3>In and out per day</h3>
            <StackDays label="Coins in (up) and out (down) per day by reason, with the net" days={data.daily} inParts={parts(t.in)} outParts={parts(t.out)} />
            <ul className="ec-legend">
              {KEYS.filter((k) => (t.in[k] ?? 0) + (t.out[k] ?? 0) > 0).map((k) => (
                <li key={k}>
                  <i style={{ background: REASONS[k].color }} />
                  {REASONS[k].label}
                </li>
              ))}
              <li>
                <i className="ec-net-key" />
                Net
              </li>
            </ul>
          </section>

          <section className="panel as-panel">
            <h3>Where coins come from</h3>
            {totalIn > 0 ? <HBars label="Coins in by reason" rows={reasonRows(t.in)} /> : <p className="muted small">Nothing yet</p>}
            <h3>Where coins go</h3>
            {totalOut > 0 ? <HBars label="Coins out by reason" rows={reasonRows(t.out)} /> : <p className="muted small">Nothing yet</p>}
          </section>

          <AdminGameCoins data={data} onOpenUser={onOpenUser} />

          <p className="muted small ec-note">
            <span>Amounts are not changed from here.</span>{' '}
            <a className="link-btn" href={NOTES_URL} target="_blank" rel="noopener noreferrer">
              See recommendations
            </a>
          </p>
        </>
      )}

      {/* coin farming alerts, then gift to everyone */}
      <AdminAlerts auth={auth} onOpenUser={onOpenUser} />
      <AdminGifts auth={auth} />
    </div>
  );
}

function Coins({ label, value, signed }: { label: string; value: number; signed?: boolean }) {
  return (
    <div className="as-card">
      <b className={cx('as-big', signed && value < 0 && 'ec-neg')} data-no-translate>
        {`${signed && value > 0 ? '+' : ''}${short(value)}`}
      </b>
      <span className="as-label">{label}</span>
    </div>
  );
}
