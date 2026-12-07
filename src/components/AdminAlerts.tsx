// Admin 🪙 Economy: 🚨 likely coin farming over the last days, read only; names open the admin user page
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { api, errorText } from '../lib/api';
import { formatCoins } from '../lib/coins';
import type { CoinAlert, CoinAlertPerson, CoinAlertsReport } from '../types';
import type { Auth } from '../useAuth';
import '../styles/admin-gifts.css';

const c = (v: number) => formatCoins(Math.round(v));
const pct = (r: number) => `${Math.round(r * 100)}%`;

export function AdminAlerts({ auth, onOpenUser }: { auth: Auth; onOpenUser?: (id: string) => void }) {
  const [data, setData] = useState<CoinAlertsReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setData(await api<CoinAlertsReport>('/admin/alerts', { token: auth.token }));
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [auth.token]);
  useEffect(() => void load(), [load]);

  const who = (p: CoinAlertPerson) => <Person key={p.id} p={p} onOpen={onOpenUser} />;

  return (
    <section className="panel as-panel ag-box">
      <div className="as-bar-row">
        <h3 className="grow">🚨 Coin farming alerts</h3>
        <button className="btn small ghost" disabled={busy} aria-label="Refresh" onClick={() => void load()}>
          ↻
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {!data ? (
        !error && <p className="muted small">Loading…</p>
      ) : (
        <>
          <p className="muted small">
            <span>{`Last ${data.rules.days} days`}</span>
            {' · '}
            <span>{`Checked ${c(data.scanned.games)} games, ${c(data.scanned.gifts)} friend gifts, ${c(data.scanned.players)} players`}</span>
          </p>
          {data.alerts.length === 0 ? (
            <p className="ag-none">✅ No signs of coin farming</p>
          ) : (
            <ul className="ag-alerts">
              {data.alerts.map((a, i) => (
                <li key={`${a.kind}-${i}`} className="ag-alert">
                  <AlertBody a={a} who={who} />
                </li>
              ))}
            </ul>
          )}
          <ul className="ag-rules muted small">
            <li>{`Pair farming: ${data.rules.pairGames}+ staked games together, ${pct(data.rules.pairOneWay)}+ one way, 🪙 ${c(data.rules.pairNet)}+ net`}</li>
            <li>{`Gift funnelling: 🪙 ${c(data.rules.funnelCoins)}+ from ${data.rules.funnelGivers}+ friends, ${pct(data.rules.funnelOneWay)}+ one way`}</li>
            {data.rules.stakesGivers !== undefined && (
              <li>{`Stake funnelling: ${data.rules.stakesGivers}+ accounts up to ${data.rules.stakesYoungDays ?? 7} days old, ${pct(data.rules.stakesOneWay ?? 0)}+ of their staked losses to one account`}</li>
            )}
            <li>{`Unusual gains: 🪙 ${c(data.rules.gainMin)}+ net and ${data.rules.gainTimes}× the typical player`}</li>
          </ul>
          <p className="muted small ag-note">Nothing is done automatically. Tap a name to open the player.</p>
        </>
      )}
    </section>
  );
}

function AlertBody({ a, who }: { a: CoinAlert; who: (p: CoinAlertPerson) => ReactNode }) {
  if (a.kind === 'pair') {
    return (
      <>
        <b>👥 Pair farming</b>
        <span className="ag-names">
          {who(a.from)} <span aria-hidden>→</span> {who(a.to)}
        </span>
        <span className="muted small">
          <span>{`${a.games} staked games together`}</span>
          {' · '}
          <span>{`🪙 ${c(a.net)} moved`}</span>
          {' · '}
          <span>{`${pct(a.oneWay)} one way`}</span>
        </span>
      </>
    );
  }
  if (a.kind === 'funnel' && a.via === 'stakes') {
    // young accounts losing staked games to one account
    return (
      <>
        <b>🎲 Stake funnelling</b>
        <span className="muted small">via staked games</span>
        <span className="ag-names">
          {who(a.to)} <span className="muted small">from</span> {a.from.map(who)}
        </span>
        <span className="muted small">
          <span>{`Won 🪙 ${c(a.received)} from ${a.givers} new accounts`}</span>
          {' · '}
          <span>{`${pct(a.oneWay)} one way`}</span>
        </span>
      </>
    );
  }
  if (a.kind === 'funnel') {
    return (
      <>
        <b>🎁 Gift funnelling</b>
        <span className="ag-names">
          {who(a.to)} <span className="muted small">from</span> {a.from.map(who)}
        </span>
        <span className="muted small">
          <span>{`Got 🪙 ${c(a.received)} from ${a.givers} friends`}</span>
          {' · '}
          <span>{`Gave 🪙 ${c(a.given)}`}</span>
          {' · '}
          <span>{`${pct(a.oneWay)} one way`}</span>
        </span>
      </>
    );
  }
  return (
    <>
      <b>📈 Unusual gains</b>
      <span className="ag-names">{who(a.who)}</span>
      <span className="muted small">
        <span>{`Net +🪙 ${c(a.net)} in ${a.games} games`}</span>
        {' · '}
        <span>{`Typical player ±🪙 ${c(a.typical)}`}</span>
      </span>
    </>
  );
}

function Person({ p, onOpen }: { p: CoinAlertPerson; onOpen?: (id: string) => void }) {
  return (
    <button className="link-btn ag-person" disabled={!onOpen} onClick={() => onOpen?.(p.id)}>
      <span data-no-translate>{p.name}</span>
      {p.username && <span className="muted small" data-no-translate>{` @${p.username}`}</span>}
    </button>
  );
}
