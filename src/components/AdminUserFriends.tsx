// Admin user page 👥 Friends: the account's friends and requests (remove any), friend requests off for the account, and pairs who may never be friends
import { useEffect, useState } from 'react';
import '../styles/admin-friends.css';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { dateTime } from '../lib/dates';
import type { AdminFriend, AdminFriendsResponse, AdminUser } from '../types';
import { Avatar } from './Avatar';
import { Backdrop } from './Overlays';

/** friends shown before "Show all" */
const FIRST = 8;

interface Confirm {
  title: string;
  body: string;
  action: string;
  run: () => Promise<unknown>;
}

interface Props {
  token: string | null;
  userId: string;
  /** the account's display name, for the confirm lines */
  name: string;
  /** after a change, with the new friend count: the page refreshes its history and count */
  onChanged: (friends: number) => void;
}

function Person({ p, note, children }: { p: AdminFriend; note?: string; children?: React.ReactNode }) {
  return (
    <li className="auf-row">
      <Avatar name={p.displayName} avatar={p.avatar} size="sm" />
      <span className="auf-who">
        <b data-no-translate>{p.displayName}</b>
        <span className="muted small">
          <span data-no-translate>@{p.username}</span>
          {note && <span>{` · ${note}`}</span>}
        </span>
      </span>
      {children}
    </li>
  );
}

export function AdminUserFriends({ token, userId, name, onChanged }: Props) {
  const [data, setData] = useState<AdminFriendsResponse | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<AdminUser[] | null>(null);
  const base = `/admin/users/${userId}`;

  const load = async () => setData(await api<AdminFriendsResponse>(`${base}/friends`, { token }));

  useEffect(() => {
    setData(null);
    load().catch((err) => setError(errorText(err)));
  }, [userId]);

  /** runs a change, then shows the new lists */
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      const next = res && typeof res === 'object' && 'friends' in res ? (res as AdminFriendsResponse) : await api<AdminFriendsResponse>(`${base}/friends`, { token });
      setData(next);
      onChanged(next.friends.length);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = (p: AdminFriend, what: 'friend' | 'request') =>
    setConfirm({
      title: what === 'friend' ? `Remove ${p.displayName} from ${name}'s friends?` : `Cancel the request between ${name} and ${p.displayName}?`,
      body: 'Their private chat is deleted too. They can add each other again unless you block them.',
      action: what === 'friend' ? 'Remove friend' : 'Cancel request',
      run: () => api(`${base}/friends/${p.id}/remove`, { method: 'POST', token }),
    });

  const setBan = (on: boolean) => {
    const go = () => api<AdminFriendsResponse>(`${base}/friend-ban`, { body: { on }, token });
    if (!on) return void run(go);
    setConfirm({
      title: `Turn off friend requests for ${name}?`,
      body: "They can't send or accept any friend request. Friends they have now stay; requests waiting now are dropped.",
      action: 'Turn off',
      run: go,
    });
  };

  const block = (other: { id: string; displayName: string }, on: boolean) => {
    const go = () => api<AdminFriendsResponse>(`${base}/friend-blocks`, { body: { otherId: other.id, block: on }, token });
    if (!on) return void run(go);
    setConfirm({
      title: `Never let ${name} and ${other.displayName} be friends?`,
      body: 'If they are friends now, that ends and their chat is deleted. Neither can send the other a request until you allow it.',
      action: 'Block',
      run: async () => {
        const res = await go();
        setFound(null);
        setQuery('');
        return res;
      },
    });
  };

  const search = async () => {
    const q = query.trim();
    if (!q) return;
    try {
      setError('');
      const res = await api<{ users: AdminUser[] }>(`/admin/users?search=${encodeURIComponent(q)}&limit=6`, { token });
      setFound(res.users);
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (!data) {
    return (
      <section className="panel stack-tight auf">
        <h3 className="section-title">👥 Friends</h3>
        {error ? <p className="form-error">{error}</p> : <p className="muted small">Loading…</p>}
      </section>
    );
  }

  const shown = all ? data.friends : data.friends.slice(0, FIRST);
  const blockedIds = new Set(data.blocked.map((b) => b.id));
  const results = (found ?? []).filter((u) => u.id !== userId && !blockedIds.has(u.id));

  return (
    <section className={cx('panel stack-tight auf', busy && 'busy')}>
      <h3 className="section-title">
        👥 Friends <span className="muted">{data.friends.length}</span>
      </h3>
      {error && <p className="form-error">{error}</p>}

      <div className={cx('auf-ban', data.friendBan && 'off')}>
        <span className="auf-who">
          <b>{data.friendBan ? '🚫 Friend requests are off' : '✅ Friend requests are on'}</b>
          <span className="muted small">{data.friendBan ? "Can't send or accept any. Friends stay." : 'Can send and accept friend requests.'}</span>
        </span>
        <button className={cx('btn small', data.friendBan ? 'primary' : 'danger')} disabled={busy} onClick={() => setBan(!data.friendBan)}>
          {data.friendBan ? 'Turn on' : 'Turn off'}
        </button>
      </div>

      {data.friends.length === 0 ? (
        <p className="muted small">No friends yet.</p>
      ) : (
        <ul className="auf-list">
          {shown.map((p) => (
            <Person key={p.id} p={p} note={p.since ? `since ${dateTime(p.since)}` : undefined}>
              <button className="btn small ghost danger-text" disabled={busy} onClick={() => remove(p, 'friend')}>
                Remove
              </button>
            </Person>
          ))}
        </ul>
      )}
      {data.friends.length > FIRST && (
        <button className="btn small ghost" onClick={() => setAll(!all)}>
          {all ? 'Show less' : `Show all ${data.friends.length}`}
        </button>
      )}

      {(data.incoming.length > 0 || data.outgoing.length > 0) && (
        <>
          <p className="label">Open requests</p>
          <ul className="auf-list">
            {data.incoming.map((p) => (
              <Person key={p.id} p={p} note="wants to be friends">
                <button className="btn small" disabled={busy} onClick={() => remove(p, 'request')}>
                  Cancel
                </button>
              </Person>
            ))}
            {data.outgoing.map((p) => (
              <Person key={p.id} p={p} note="waiting for them">
                <button className="btn small" disabled={busy} onClick={() => remove(p, 'request')}>
                  Cancel
                </button>
              </Person>
            ))}
          </ul>
        </>
      )}

      <p className="label">🚫 Can never be friends with</p>
      {data.blocked.length === 0 ? (
        <p className="muted small">Nobody blocked.</p>
      ) : (
        <ul className="auf-list">
          {data.blocked.map((p) => (
            <Person key={p.id} p={p}>
              <button className="btn small" disabled={busy} onClick={() => block(p, false)}>
                Allow
              </button>
            </Person>
          ))}
        </ul>
      )}
      <form
        className="auf-search"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <input className="input" value={query} placeholder="Block someone: name or username" onChange={(e) => setQuery(e.target.value)} />
        <button className="btn small" type="submit" disabled={busy || !query.trim()}>
          Find
        </button>
      </form>
      {found && results.length === 0 && <p className="muted small">Nobody found.</p>}
      {results.length > 0 && (
        <ul className="auf-list">
          {results.map((u) => (
            <Person key={u.id} p={{ id: u.id, username: u.username, displayName: u.displayName, avatar: u.avatar, since: null }}>
              <button className="btn small ghost danger-text" disabled={busy} onClick={() => block(u, true)}>
                Block
              </button>
            </Person>
          ))}
        </ul>
      )}

      {confirm && (
        <Backdrop center onClose={() => setConfirm(null)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>{confirm.title}</h3>
            <p className="muted">{confirm.body}</p>
            <div className="confirm-actions">
              <button className="btn ghost" onClick={() => setConfirm(null)}>
                Cancel
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  const go = confirm.run;
                  setConfirm(null);
                  void run(go);
                }}
              >
                {confirm.action}
              </button>
            </div>
          </div>
        </Backdrop>
      )}
    </section>
  );
}
