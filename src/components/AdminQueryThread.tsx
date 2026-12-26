// Admin 📨 Queries: one player's thread. The player's details and "Open player" on top, then what they wrote, every
// admin's answers (with the admin's name) and the game's notices, oldest first, and the reply box
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQueriesEvent } from '../lib/adminQueries';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { compactCoins } from '../lib/coins';
import { DM_MAX_LENGTH, type AdminQueryMessage, type AdminQueryReplyBody, type AdminQueryThreadResponse, type AdminQueryUser } from '../types';
import type { Auth } from '../useAuth';
import { Avatar } from './Avatar';
import { FullPage } from './FullPage';
import { LevelBadge } from './LevelBadge';
import '../styles/dm.css';

interface Props {
  auth: Auth;
  /** the player as the list row has them, shown until the thread loads */
  seed: AdminQueryUser;
  /** the admin user page is open over this thread; back from it, the thread is read again */
  userOpen: boolean;
  onOpenUser: (userId: string) => void;
  /** my answer went out: the list's row stops waiting */
  onReplied: (message: AdminQueryMessage) => void;
  onBack: () => void;
}

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayOf = (iso: string) => new Date(iso).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
/** e.g. "5 Nov 2026" */
const dateOf = (iso: string) => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

/** adds messages by id, oldest first */
const merge = (list: AdminQueryMessage[], more: AdminQueryMessage[]) => {
  const byId = new Map(list.map((m) => [m.id, m]));
  for (const m of more) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.at.localeCompare(b.at));
};

export function AdminQueryThread({ auth, seed, userOpen, onOpenUser, onReplied, onBack }: Props) {
  const [user, setUser] = useState(seed);
  const [messages, setMessages] = useState<AdminQueryMessage[]>([]);
  /** older messages wait above (null until the first page is in) */
  const [more, setMore] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  /** keeps the view still while older messages load above it */
  const keepFrom = useRef<number | null>(null);
  const stick = useRef(true);
  const scroller = () => endRef.current?.closest('.page') as HTMLElement | null;
  const path = `/admin/queries/${seed.id}`;

  /** the newest page: at first, on the server's event, and back from the admin user page */
  const load = useCallback(() => {
    api<AdminQueryThreadResponse>(path, { token: auth.token })
      .then((res) => {
        const el = scroller();
        stick.current = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        setUser(res.user);
        setMessages((prev) => merge(prev, res.messages));
        // only the first page says whether older ones wait; later it is "Load older messages" that knows
        setMore((m) => m ?? res.more);
        setError('');
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [path, auth.token]);

  useEffect(() => {
    if (!userOpen) load();
  }, [userOpen, load]);
  useQueriesEvent(load);

  // to the newest message, or hold still after loading older ones
  useLayoutEffect(() => {
    const el = scroller();
    if (keepFrom.current !== null && el) {
      el.scrollTop += el.scrollHeight - keepFrom.current;
      keepFrom.current = null;
    } else if (stick.current && messages.length > 0) {
      endRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages]);

  const loadOlder = async () => {
    const first = messages[0];
    if (!first) return;
    try {
      const res = await api<AdminQueryThreadResponse>(`${path}?before=${encodeURIComponent(first.at)}`, { token: auth.token });
      keepFrom.current = scroller()?.scrollHeight ?? null;
      stick.current = false;
      setMessages((prev) => merge(prev, res.messages));
      setMore(res.more);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await api<{ message: AdminQueryMessage }>(`${path}/reply`, { body: { text: body } satisfies AdminQueryReplyBody, token: auth.token });
      stick.current = true;
      setMessages((prev) => merge(prev, [res.message]));
      setText('');
      onReplied(res.message);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSending(false);
    }
  };

  const left = DM_MAX_LENGTH - [...text.trim()].length;
  return (
    <FullPage title={`📨 ${user.displayName}`} onBack={onBack}>
      <div className="aq-page">
        <section className="panel aq-user">
          <div className="aq-user-top">
            <Avatar name={user.displayName} avatar={user.avatar} size="sm" />
            <div className="grow aq-user-who">
              <b className="aq-name" data-no-translate>
                {user.displayName}
              </b>
              <span className="muted small" data-no-translate>
                @{user.username}
              </span>
            </div>
            <button type="button" className="btn small aq-open" onClick={() => onOpenUser(user.id)}>
              Open player
            </button>
          </div>
          <p className="aq-facts">
            <LevelBadge level={user.level} />
            <span className="coin-chip" data-no-translate>
              🪙 {compactCoins(user.coins)}
            </span>
            <span className="tag dim">{`Joined ${dateOf(user.createdAt)}`}</span>
            {user.blocked && <span className="tag danger-tag">Blocked</span>}
            {user.resetCode && <span className="tag">Reset code on</span>}
          </p>
        </section>
        <div className="dm-thread aq-thread">
          {more && (
            <button className="link-btn dm-older" onClick={() => void loadOlder()}>
              Load older messages
            </button>
          )}
          {loading && <p className="muted small dm-empty">Loading…</p>}
          {!loading && messages.length === 0 && !error && <p className="muted small dm-empty">No messages yet</p>}
          {messages.map((m, i) => {
            const newDay = i === 0 || dayOf(messages[i - 1].at) !== dayOf(m.at);
            const admin = m.from === 'admin';
            return (
              <div key={m.id} className="dm-item">
                {newDay && <p className="dm-day">{dayOf(m.at)}</p>}
                {m.from === 'game' ? (
                  // the game's own notice: plain, in the middle, in the app's language
                  <p className="aq-notice">
                    <span>{m.text}</span> <span className="dm-time">{timeOf(m.at)}</span>
                  </p>
                ) : (
                  <>
                    {admin && (
                      <p className="aq-by">
                        <span data-no-translate>{m.adminName ?? 'Admin'}</span> <span>(admin)</span>
                      </p>
                    )}
                    {/* the player's on the left, the admins' on the right; a person's words stay as written */}
                    <div className={cx('dm-bubble', admin ? 'mine' : 'theirs')}>
                      <span className="dm-text" data-no-translate>
                        {m.text}
                      </span>
                      <span className="dm-time">{timeOf(m.at)}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>
      <form
        className="dm-compose aq-reply"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        {error && <p className="form-error">{error}</p>}
        <div className="dm-compose-row">
          <textarea
            className="input dm-input aq-input"
            rows={1}
            placeholder="Reply to the player"
            aria-label="Reply to the player"
            maxLength={DM_MAX_LENGTH + 20}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends on a computer; Shift+Enter is a new line
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <button className="btn primary aq-send" type="submit" disabled={sending || !text.trim() || left < 0}>
            Send
          </button>
        </div>
        {left < 40 && <p className={cx('muted small dm-left', left < 0 && 'over')}>{`${left} left`}</p>}
      </form>
    </FullPage>
  );
}
