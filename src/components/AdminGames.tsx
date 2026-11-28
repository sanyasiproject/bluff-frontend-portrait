import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../lib/api';
import { useAppSettings } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { ANALYTICS_DAYS, gameInfo, type AnalyticsDays, type GameAnalytics, type GameAnalyticsRow, type GameKind } from '../types';
import type { Auth } from '../useAuth';
import { HBars, HourBars, Spark } from './AdminBars';
import { saveSwitches } from './AdminSwitches';
import { ConfirmBox } from './ConfirmBox';

const num = (n: number) => n.toLocaleString('en-IN');
const pct = (r: number) => `${Math.round(r * 100)}%`;

type SortKey = 'started' | 'finishRate' | 'avgMinutes' | 'rematchRate' | 'uniquePlayers' | 'botShare';
const COLS: { key: SortKey; label: string; show: (r: GameAnalyticsRow) => string }[] = [
  { key: 'started', label: 'Starts', show: (r) => num(r.started) },
  { key: 'finishRate', label: 'Finish', show: (r) => pct(r.finishRate) },
  { key: 'avgMinutes', label: 'Avg min', show: (r) => r.avgMinutes.toFixed(1) },
  { key: 'rematchRate', label: 'Rematch', show: (r) => pct(r.rematchRate) },
  { key: 'uniquePlayers', label: 'Players', show: (r) => num(r.uniquePlayers) },
  { key: 'botShare', label: 'Bots', show: (r) => pct(r.botShare) },
];

/** admin 🎮 Games: which games are played and finished, over 7, 30 or 90 days; low-play games can be hidden in one tap */
export function AdminGames({ auth }: { auth: Auth }) {
  const [days, setDays] = useState<AnalyticsDays>(30);
  const [data, setData] = useState<GameAnalytics | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'started', desc: true });
  const [hideAsk, setHideAsk] = useState<{ kind: GameKind; hide: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const settings = useAppSettings();

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setData(await api<GameAnalytics>(`/admin/analytics?days=${days}`, { token: auth.token }));
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [auth.token, days]);
  useEffect(() => void load(), [load]);

  const hidden = (kind: GameKind) => settings?.games[kind]?.hidden === true;

  const setHidden = async (kind: GameKind, hide: boolean) => {
    setHideAsk(null);
    setBusy(true);
    try {
      await saveSwitches(auth.token, { games: { [kind]: { hidden: hide } } });
      await load();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const rows = data ? [...data.games].sort((a, b) => (sort.desc ? b[sort.key] - a[sort.key] : a[sort.key] - b[sort.key])) : [];

  return (
    <div className="as-wrap">
      <div className="as-bar-row">
        <div className="mini-seg grow" role="group" aria-label="Days">
          {ANALYTICS_DAYS.map((d) => (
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
      {data && (
        <>
          <section className="as-cards" aria-label="Totals">
            <Total label="Games started" value={data.totals.started} hot />
            <Total label="Finished" value={data.totals.finished} />
            <Total label="Rooms created" value={data.totals.created} />
            <Total label="Players (about)" value={data.totals.uniquePlayers} />
          </section>

          <section className={cx('panel as-panel', data.lowPlay.length > 0 && 'ag-low')}>
            <h3>📉 Low play</h3>
            <p className="muted small" data-no-translate>
              {`Under ${pct(data.lowPlayRule.maxShare)} of all games and under ${data.lowPlayRule.maxGames} starts in ${data.lowPlayRule.days} days. Hidden games stay playable by code or invite.`}
            </p>
            {data.lowPlay.length === 0 ? (
              <p className="muted small">Every game is being played</p>
            ) : (
              <ul className="ag-low-list">
                {data.lowPlay.map((l) => {
                  const g = gameInfo(l.kind);
                  const isHidden = hidden(l.kind) || l.hidden;
                  return (
                    <li key={l.kind}>
                      <span aria-hidden>{g.emoji}</span>
                      <span className="grow">
                        <b>{g.name}</b>
                        <span className="muted small" data-no-translate>{` ${num(l.started)} starts · ${pct(l.share)}`}</span>
                      </span>
                      <button type="button" className={cx('btn small', isHidden ? 'ghost' : 'danger')} disabled={busy} onClick={() => setHideAsk({ kind: l.kind, hide: !isHidden })}>
                        {isHidden ? 'Show' : 'Hide'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel as-panel">
            <h3>Starts by game</h3>
            <HBars
              label="Games started per game"
              rows={data.games.map((r) => ({ key: r.kind, label: gameInfo(r.kind).name, value: r.started, color: gameInfo(r.kind).colors[0], dim: hidden(r.kind) }))}
            />
          </section>

          <section className="panel as-panel">
            <h3>Every game</h3>
            <div className="ag-scroll">
              <table className="as-table ag-table">
                <thead>
                  <tr>
                    <th scope="col">Game</th>
                    {COLS.map((c) => (
                      <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.desc ? 'descending' : 'ascending') : 'none'}>
                        <button type="button" className={cx('ag-sort', sort.key === c.key && 'on')} onClick={() => setSort({ key: c.key, desc: sort.key === c.key ? !sort.desc : true })}>
                          {c.label}
                          {sort.key === c.key ? (sort.desc ? ' ↓' : ' ↑') : ''}
                        </button>
                      </th>
                    ))}
                    <th scope="col">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const g = gameInfo(r.kind);
                    return (
                      <tr key={r.kind} className={cx(hidden(r.kind) && 'ag-hidden')}>
                        <th scope="row">
                          <span aria-hidden>{g.emoji}</span> <span>{g.name}</span>
                          {hidden(r.kind) && <span className="sw-chip warn">Hidden</span>}
                        </th>
                        {COLS.map((c) => (
                          <td key={c.key} data-no-translate>
                            {c.show(r)}
                          </td>
                        ))}
                        <td>
                          <Spark values={r.trend} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel as-panel">
            <h3>Busiest hours (IST)</h3>
            <HourBars hours={data.hours} />
          </section>
        </>
      )}
      {hideAsk && (
        <ConfirmBox
          title={hideAsk.hide ? `Hide ${gameInfo(hideAsk.kind).name}?` : `Show ${gameInfo(hideAsk.kind).name} again?`}
          body={hideAsk.hide ? 'It leaves Home and the game picker for everyone. Friends can still play it from a room code or invite.' : 'It comes back on Home and in the game picker.'}
          action={hideAsk.hide ? 'Hide' : 'Show'}
          danger={hideAsk.hide}
          onConfirm={() => void setHidden(hideAsk.kind, hideAsk.hide)}
          onCancel={() => setHideAsk(null)}
        />
      )}
    </div>
  );
}

function Total({ label, value, hot }: { label: string; value: number; hot?: boolean }) {
  return (
    <div className={hot ? 'as-card hot' : 'as-card'}>
      <b className="as-big">{num(value)}</b>
      <span className="as-label">{label}</span>
    </div>
  );
}
