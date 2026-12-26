// Admin 📨 Queries: what players wrote to the admins (password requests, reports, anything), one row per player;
// a row opens the thread (AdminQueryThread), where any admin answers
import { useState } from 'react';
import { api, errorText } from '../lib/api';
import type { QueriesInbox } from '../lib/adminQueries';
import { cx } from '../lib/cards';
import { timeAgo } from '../lib/dates';
import type { AdminQueriesResponse, AdminQuery, AdminQueryMessage, ContactKind } from '../types';
import type { Auth } from '../useAuth';
import { AdminQueryThread } from './AdminQueryThread';
import { Avatar } from './Avatar';
import '../styles/admin-queries.css';

/** what a thread is about; a plain reply counts as a message */
const KIND_TAG: Record<ContactKind, string> = { password: '🔑 Password', report: '🚩 Report', other: '💬 Message' };

/** adds rows by player, the first list's copy winning, newest first */
const merge = (fresh: AdminQuery[], older: AdminQuery[]) => {
  const byId = new Map(older.map((q) => [q.user.id, q]));
  for (const q of fresh) byId.set(q.user.id, q);
  return [...byId.values()].sort((a, b) => b.last.at.localeCompare(a.last.at));
};

interface Props {
  auth: Auth;
  /** the newest page, read by the panel (it also feeds the tab's count) */
  inbox: QueriesInbox;
  /** opens the admin user page, where the reset code is made */
  onOpenUser: (userId: string) => void;
  /** the admin user page is open over the thread */
  userOpen: boolean;
}

export function AdminQueries({ auth, inbox, onOpenUser, userOpen }: Props) {
  /** rows from "Load more" */
  const [older, setOlder] = useState<AdminQuery[]>([]);
  /** whether more rows wait after the last "Load more" (null: none loaded yet) */
  const [olderMore, setOlderMore] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  /** the player whose thread is open */
  const [open, setOpen] = useState<AdminQuery | null>(null);
  /** my answers sent from here: their rows stop waiting at once, before the list is read again */
  const [answered, setAnswered] = useState<Record<string, AdminQueryMessage>>({});

  if (inbox.old) return <p className="muted center-text aq-old">Needs a newer server</p>;
  const first = inbox.first;
  const rows = merge(first?.queries ?? [], older).map((q) => {
    const mine = answered[q.user.id];
    // the player wrote again after my answer: the server's row stands
    return mine && mine.at >= q.last.at ? { ...q, last: mine, waiting: false } : q;
  });
  const more = olderMore ?? first?.more ?? false;

  const loadMore = async () => {
    const last = rows[rows.length - 1];
    if (!last || busy) return;
    setBusy(true);
    try {
      const res = await api<AdminQueriesResponse>(`/admin/queries?before=${encodeURIComponent(last.last.at)}`, { token: auth.token });
      setOlder((prev) => merge(res.queries, prev));
      setOlderMore(res.more);
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const shown = error || inbox.error;
  return (
    <div className="aq-wrap">
      <p className="muted small aq-intro">Messages from players. Any admin can answer. The player sees the answer from Support.</p>
      {shown && <p className="form-error">{shown}</p>}
      {!first && !shown && <p className="muted center-text">Loading…</p>}
      {first && rows.length === 0 && <p className="muted center-text aq-empty">No messages from players yet</p>}
      <ul className="admin-list aq-list">
        {rows.map((q) => (
          <li key={q.user.id}>
            <button type="button" className={cx('panel admin-user-row aq-row', q.waiting && 'waiting')} onClick={() => setOpen(q)}>
              <Avatar name={q.user.displayName} avatar={q.user.avatar} size="sm" />
              <span className="grow aq-main">
                <span className="aq-top">
                  <b className="aq-name" data-no-translate>
                    {q.user.displayName}
                  </b>
                  {q.waiting && <span className="aq-wait">Waiting</span>}
                </span>
                <span className="aq-sub">
                  <span className="aq-kind">{KIND_TAG[q.kind ?? 'other']}</span>
                  <span className="muted small aq-handle" data-no-translate>
                    @{q.user.username}
                  </span>
                </span>
                <span className="aq-last">
                  {/* an admin's answer says whose it is */}
                  {q.last.from === 'admin' && <span className="aq-who" data-no-translate>{`${q.last.adminName ?? 'Admin'}: `}</span>}
                  {/* a person's words stay as written; the game's own notice follows the app's language */}
                  <span data-no-translate={q.last.from === 'game' ? undefined : true}>{q.last.text}</span>
                </span>
                <span className="muted small aq-when">{timeAgo(q.last.at)}</span>
              </span>
              <span className="chevron" aria-hidden>
                ›
              </span>
            </button>
          </li>
        ))}
      </ul>
      {more && rows.length > 0 && (
        <button type="button" className="btn small ghost block aq-more" disabled={busy} onClick={() => void loadMore()}>
          {busy ? 'Loading…' : 'Load more'}
        </button>
      )}
      {open && (
        <AdminQueryThread
          auth={auth}
          seed={open.user}
          userOpen={userOpen}
          onOpenUser={onOpenUser}
          onReplied={(m) => {
            setAnswered((prev) => ({ ...prev, [open.user.id]: m }));
            inbox.reload();
          }}
          onBack={() => setOpen(null)}
        />
      )}
    </div>
  );
}
