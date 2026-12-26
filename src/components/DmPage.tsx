import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ApiError, api, errorText } from '../lib/api';
import { chatOn, useAppSettings } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { refreshUnread } from '../lib/dm';
import { socket } from '../lib/socket';
import { contactLeftOf, contactLeftText, isNotice } from '../lib/support';
import { CONTACT_LIMIT_TEXT, DM_MAX_LENGTH, SUPPORT_ID, type DirectMessage, type DmClearedEvent, type DmDeletedEvent, type DmHistoryResponse, type DmReadEvent } from '../types';
import type { Auth } from '../useAuth';
import { ConfirmBox } from './ConfirmBox';
import { contactWaitText, useContactWait } from './ContactAdmin';
import { FullPage } from './FullPage';
import '../styles/dm.css';

interface Props {
  auth: Auth;
  friend: { id: string; displayName: string };
  onClose: () => void;
  /** a support chat (an admin and a player who aren't friends); a player can write back only while it's open */
  support?: { open: boolean };
}

export const SUPPORT_CLOSED_TEXT = 'This chat closed. Request again from Settings if you still need help';
/** an admin's own Support thread holds only the game's notices */
export const SUPPORT_NOTICES_TEXT = "Notices from the game show here. You can't reply";

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayOf = (iso: string) => new Date(iso).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

/** adds messages by id, oldest first */
const merge = (list: DirectMessage[], more: DirectMessage[]) => {
  const byId = new Map(list.map((m) => [m.id, m]));
  for (const m of more) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.at.localeCompare(b.at));
};

/** a private 1:1 chat with a friend or a support chat: bubbles, live updates, load older */
export function DmPage({ auth, friend, onClose, support }: Props) {
  const me = auth.user?.id ?? '';
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  // an admin switched private messages off: reading and deleting still work
  const dmOff = !chatOn('dm', useAppSettings());
  // a closed support chat: the player reads it but can't write (admins always can)
  const closed = !!support && !support.open && auth.user?.role !== 'admin';
  // my one Support thread ('support' is not an account): no reply box; a player writes through Contact admin, once a day
  const supportThread = friend.id === SUPPORT_ID;
  // since 2026-12-26: the reply box is back for players, CONTACT_PER_DAY messages a day (null on an older server: one a day)
  const contactWait = useContactWait(auth);
  const contactLeft = contactLeftOf(auth.user);
  // (an admin's own Support chat works like a player's now)
  const player = true;
  // the account is read afresh, so a message sent from another phone today counts here too
  const refreshAccount = auth.refresh;
  useEffect(() => {
    if (supportThread) void refreshAccount();
  }, [supportThread, refreshAccount]);
  /** my message whose delete button shows */
  const [picked, setPicked] = useState<string | null>(null);
  /** my message waiting for the delete confirm */
  const [deleting, setDeleting] = useState<DirectMessage | null>(null);
  const toggle = (id: string) => setPicked((p) => (p === id ? null : id));
  const delRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  /** keeps the view still while older messages load above it */
  const keepFrom = useRef<number | null>(null);
  const stick = useRef(true);

  const scroller = () => endRef.current?.closest('.page') as HTMLElement | null;
  const markRead = useCallback(() => {
    void api(`/friends/${friend.id}/messages/read`, { method: 'POST', token: auth.token })
      .then(() => refreshUnread())
      .catch(() => undefined);
  }, [friend.id, auth.token]);

  // newest page, then mark the thread read
  useEffect(() => {
    let live = true;
    api<DmHistoryResponse>(`/friends/${friend.id}/messages`, { token: auth.token })
      .then((res) => {
        if (!live) return;
        setMessages((prev) => merge(prev, res.messages));
        setMore(res.more);
        markRead();
      })
      .catch((err) => live && setError(errorText(err)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [friend.id, auth.token, markRead]);

  // back online: fetch the newest page again for messages missed while away
  useEffect(() => {
    const onConnect = () => {
      api<DmHistoryResponse>(`/friends/${friend.id}/messages`, { token: auth.token })
        .then((res) => {
          const el = scroller();
          stick.current = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 120;
          setMessages((prev) => merge(prev, res.messages));
          if (document.visibilityState === 'visible') markRead();
        })
        .catch(() => undefined);
    };
    socket.on('connect', onConnect);
    return () => {
      socket.off('connect', onConnect);
    };
  }, [friend.id, auth.token, markRead]);

  // live: new messages in this thread, and when they read mine
  useEffect(() => {
    const onDm = (m: DirectMessage) => {
      const mine = m.from === me && m.to === friend.id;
      if (!mine && !(m.from === friend.id && m.to === me)) return;
      const el = scroller();
      stick.current = mine || !el || el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      setMessages((prev) => merge(prev, [m]));
      if (!mine && document.visibilityState === 'visible') markRead();
    };
    const onRead = (e: DmReadEvent) => {
      if (e.reader === friend.id && e.other === me) setMessages((prev) => prev.map((m) => (m.from === me ? { ...m, read: true } : m)));
    };
    const onDeleted = (e: DmDeletedEvent) => {
      if (!((e.from === me && e.to === friend.id) || (e.from === friend.id && e.to === me))) return;
      // a delete never scrolls: the view stays where it is
      stick.current = false;
      setMessages((prev) => prev.filter((m) => m.id !== e.id));
      // deleted from my other phone while its confirm is open here
      setDeleting((d) => (d?.id === e.id ? null : d));
    };
    socket.on('dm', onDm);
    socket.on('dm:read', onRead);
    socket.on('dm:deleted', onDeleted);
    return () => {
      socket.off('dm', onDm);
      socket.off('dm:read', onRead);
      socket.off('dm:deleted', onDeleted);
    };
  }, [friend.id, me, markRead]);

  // unfriended (by either of us): the chat is gone, so it closes
  useEffect(() => {
    const onCleared = (e: DmClearedEvent) => {
      if ((e.by === me && e.other === friend.id) || (e.by === friend.id && e.other === me)) onClose();
    };
    socket.on('dm:cleared', onCleared);
    return () => {
      socket.off('dm:cleared', onCleared);
    };
  }, [friend.id, me, onClose]);

  // to the newest message, or hold still after loading older ones
  useLayoutEffect(() => {
    const el = scroller();
    if (keepFrom.current !== null && el) {
      el.scrollTop += el.scrollHeight - keepFrom.current;
      keepFrom.current = null;
    } else if (stick.current) {
      endRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages]);

  // the delete button shows above the box to type in, not under it
  useLayoutEffect(() => {
    if (picked) delRef.current?.scrollIntoView({ block: 'nearest' });
  }, [picked]);

  const loadOlder = async () => {
    const first = messages[0];
    if (!first) return;
    try {
      const res = await api<DmHistoryResponse>(`/friends/${friend.id}/messages?before=${encodeURIComponent(first.at)}`, { token: auth.token });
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
      const res = await api<{ message: DirectMessage }>(`/friends/${friend.id}/messages`, { body: { text: body }, token: auth.token });
      stick.current = true;
      setMessages((prev) => merge(prev, [res.message]));
      setText('');
      // a reply in my Support chat is one of today's messages to the admins
      if (supportThread && auth.user) {
        if (contactLeft !== null) auth.takeUser({ ...auth.user, contactLeft: Math.max(0, contactLeft - 1) });
        void refreshAccount();
      }
    } catch (err) {
      setError(errorText(err));
      // today's messages went from another phone: the account knows
      if (supportThread && err instanceof ApiError && err.status === 429) void refreshAccount();
    } finally {
      setSending(false);
    }
  };

  /** deletes my message for both of us; it leaves the list only once the server says yes */
  const unsend = async (m: DirectMessage) => {
    setDeleting(null);
    setPicked(null);
    setError('');
    try {
      await api(`/friends/${friend.id}/messages/${m.id}/delete`, { method: 'POST', token: auth.token });
      // a delete never scrolls: the view stays where it is
      stick.current = false;
      setMessages((prev) => prev.filter((x) => x.id !== m.id));
    } catch (err) {
      setError(errorText(err));
    }
  };

  const lastMine = [...messages].reverse().find((m) => m.from === me);
  const left = DM_MAX_LENGTH - [...text.trim()].length;

  return (
    <FullPage title={`${support ? '🛟' : '💬'} ${friend.displayName}`} onBack={onClose}>
      <div className="dm-thread">
        {more && (
          <button className="link-btn dm-older" onClick={() => void loadOlder()}>
            Load older messages
          </button>
        )}
        {loading && <p className="muted small dm-empty">Loading…</p>}
        {!loading && messages.length === 0 && !error && <p className="muted small dm-empty">{supportThread ? 'No messages yet' : 'No messages yet. Say hi 👋'}</p>}
        {messages.map((m, i) => {
          const newDay = i === 0 || dayOf(messages[i - 1].at) !== dayOf(m.at);
          const mine = m.from === me;
          return (
            <div key={m.id} className="dm-item">
              {newDay && <p className="dm-day">{dayOf(m.at)}</p>}
              <div
                className={cx('dm-bubble', mine ? 'mine' : 'theirs', picked === m.id && 'picked')}
                role={mine ? 'button' : undefined}
                tabIndex={mine ? 0 : undefined}
                aria-expanded={mine ? picked === m.id : undefined}
                onClick={mine ? () => toggle(m.id) : undefined}
                onKeyDown={
                  mine
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggle(m.id);
                        }
                      }
                    : undefined
                }
              >
                {/* a person's words stay as written; the game's own notice follows the app's language */}
                <span className="dm-text" data-no-translate={isNotice(m) ? undefined : true}>{m.text}</span>
                <span className="dm-time">{timeOf(m.at)}</span>
              </div>
              {mine && picked === m.id && (
                <button ref={delRef} type="button" className="dm-del" onClick={() => setDeleting(m)}>
                  🗑️ Delete for everyone
                </button>
              )}
              {mine && m === lastMine && m.read && <p className="dm-seen">Seen</p>}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {supportThread && (!player || contactLeft === 0 || (contactLeft === null && contactWait.waiting)) ? (
        <div className="dm-compose dm-contact">
          {error && <p className="form-error">{error}</p>}
          {!player ? (
            <p className="muted small dm-closed">{SUPPORT_NOTICES_TEXT}</p>
          ) : contactLeft === 0 ? (
            <p className="muted small dm-closed dm-limit">{CONTACT_LIMIT_TEXT}</p>
          ) : (
            <p className="muted small dm-closed">{contactWaitText(contactWait.againAt)}</p>
          )}
        </div>
      ) : closed && !supportThread ? (
        <p className="muted small dm-compose dm-closed">{SUPPORT_CLOSED_TEXT}</p>
      ) : (
        <form
          className="dm-compose"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          {error && <p className="form-error">{error}</p>}
          {dmOff && <p className="muted small dm-off">Private messages are turned off for now</p>}
          <div className="dm-compose-row">
            <textarea
              className="input dm-input"
              rows={1}
              disabled={dmOff}
              placeholder="Message"
              aria-label={`Message ${friend.displayName}`}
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
            <button className="btn primary" type="submit" disabled={sending || !text.trim() || left < 0 || dmOff}>
              Send
            </button>
          </div>
          {left < 40 && <p className={cx('muted small dm-left', left < 0 && 'over')}>{left} left</p>}
          {/* my Support chat: how many messages to the admins are left today */}
          {supportThread && contactLeft !== null && <p className="muted small dm-quota">{contactLeftText(contactLeft)}</p>}
        </form>
      )}
      {deleting && (
        <ConfirmBox
          title="Delete this message for everyone?"
          body="It will be gone for both of you."
          action="Delete"
          onCancel={() => setDeleting(null)}
          onConfirm={() => void unsend(deleting)}
        />
      )}
    </FullPage>
  );
}
