// Admin 🏆 Cups: every cup in the lobby or running; Open shows its page like any player's (every match, 👀 Watch, bracket, tables), no host needed
import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { timeAgo } from '../lib/dates';
import { openCup } from '../cups/nav';
import { gameInfo, type AdminCupRow, type AdminCupsResponse } from '../types';
import type { Auth } from '../useAuth';
import '../styles/admin-cups.css';

const REFRESH_MS = 15_000;
const FORMAT = { knockout: 'Knockout', league: 'Points table', groups: 'Groups', open: 'Open cup' } as const;

function CupRow({ c, onOpen }: { c: AdminCupRow; onOpen: () => void }) {
  return (
    <li className={cx('acx-card', `is-${c.status}`)}>
      <div className="acx-top">
        <b className="acx-name" data-no-translate>
          🏆 {c.name}
        </b>
        <span className={cx('acx-status', c.status)}>{c.status === 'running' ? (c.liveMatches > 0 ? `🔴 ${c.liveMatches} live` : 'Running') : 'Lobby'}</span>
      </div>
      <p className="acx-line">
        <span data-no-translate>{c.code}</span> · {FORMAT[c.format]}
        {c.teams ? ' · teams of 2' : ''} · {`${c.sides}/${c.maxSides} ${c.teams ? 'teams' : 'players'}`}
      </p>
      <p className="acx-line muted">
        {`Host ${c.hostName}`}
        {c.status === 'running' && ` · ${c.doneMatches}/${c.totalMatches} matches done`} · {c.games.map((g) => gameInfo(g).emoji).join(' ')}
        {` · ${timeAgo(new Date(c.updatedAt).toISOString())}`}
      </p>
      <button type="button" className="btn primary small acx-open" onClick={onOpen}>
        👀 Open cup ›
      </button>
    </li>
  );
}

/** the list, refreshed every 15 s while shown; opening a cup closes the admin panel (onLeave) */
export function AdminCups({ auth, onLeave }: { auth: Auth; onLeave: () => void }) {
  const [data, setData] = useState<AdminCupsResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setData(await api<AdminCupsResponse>('/admin/cups', { token: auth.token }));
      setErr(null);
    } catch (e) {
      setErr(errorText(e));
    }
  }, [auth.token]);
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), REFRESH_MS);
    return () => window.clearInterval(t);
  }, [load]);
  const open = (code: string) => {
    openCup(code);
    onLeave();
  };
  return (
    <section className="acx">
      <div className="acx-head">
        <p className="muted small">Every cup in the lobby or running. Open one to see every match, the bracket or table and the players, and 👀 Watch any match. No host approval needed.</p>
        <button type="button" className="btn small ghost" onClick={() => void load()}>
          ↻ Refresh
        </button>
      </div>
      {err && <p className="muted small">{err}</p>}
      {!data && !err && <p className="muted small">Loading…</p>}
      {data && data.cups.length === 0 && <p className="muted small">No cups right now.</p>}
      {data && data.cups.length > 0 && (
        <ul className="acx-list">
          {data.cups.map((c) => (
            <CupRow key={c.id} c={c} onOpen={() => open(c.code)} />
          ))}
        </ul>
      )}
    </section>
  );
}
