import { lazy, Suspense, useState } from 'react';
import { useDmUnread } from '../lib/dm';
import { isNotice, useSupportChats } from '../lib/support';
import { SUPPORT_ID, SUPPORT_NAME, type SupportChat } from '../types';
import type { Auth } from '../useAuth';
import { Avatar } from './Avatar';
import { DmPage } from './DmPage';

// Support chats in Friends: a player sees "🛟 Admin" (each admin who wrote to them or got their request), an admin sees
// "🛟 Support" (players who asked, with a 🔑 Password tag and a link to their admin page, where the reset code is made)
// since the one Support thread: a player sees one "🛟 Support" row (id SUPPORT_ID, not an account: no avatar, no @name, no admin's name)

const AdminUserPage = lazy(() => import('./AdminUserPage').then((m) => ({ default: m.AdminUserPage })));

/** `demo` shows made-up chats (dev preview) */
export function SupportChats({ auth, demo }: { auth: Auth; demo?: SupportChat[] }) {
  const admin = auth.user?.role === 'admin';
  const chats = useSupportChats(auth.token, demo);
  const unread = useDmUnread(auth.token);
  const [chatWith, setChatWith] = useState<SupportChat | null>(null);
  const [userPage, setUserPage] = useState<string | null>(null);
  if (!chats || chats.length === 0) return null;
  return (
    <>
      <p className="label">{admin || chats.some((c) => c.id === SUPPORT_ID) ? '🛟 Support' : '🛟 Admin'}</p>
      {admin && <p className="muted small">Players who asked for help. Make a reset code on their admin page, then send it in the chat.</p>}
      <ul className="friend-list support-list">
        {chats.map((c) => {
          const n = unread.bySupport?.[c.id] ?? c.unread;
          // my one Support chat: the game's own name and a lifebuoy, never a person's
          const own = c.id === SUPPORT_ID;
          const name = own ? SUPPORT_NAME : c.displayName;
          return (
            <li key={c.id} className="friend-row support-row">
              <button type="button" className="row-open" aria-label={`Message ${name}`} onClick={() => setChatWith(c)}>
                {own ? (
                  <span className="avatar sm support-avatar" aria-hidden>
                    🛟
                  </span>
                ) : (
                  <Avatar name={c.displayName} avatar={c.avatar} size="sm" />
                )}
                <div className="grow">
                  {/* the name gets the whole line; the tags sit under it with the last message */}
                  <span className="friend-name">
                    <b data-no-translate={own ? undefined : true}>{name}</b>
                  </span>
                  <p className="muted small support-last">
                    {c.admin && !own && <span className="support-tag admin">Admin</span>}
                    {admin && c.passwordRequestAt && !own && <span className="support-tag">🔑 Password</span>}
                    <span data-no-translate={isNotice(c.last) ? undefined : true}>{c.last ? c.last.text : own ? '' : `@${c.username}`}</span>
                  </p>
                </div>
              </button>
              <div className="row-actions">
                {admin && !own && (
                  <button type="button" className="btn small ghost support-admin" aria-label="Admin page" title="Admin page" onClick={() => setUserPage(c.id)}>
                    🛠️
                  </button>
                )}
                <button type="button" className="btn small dm-btn" aria-label={`Message ${name}`} onClick={() => setChatWith(c)}>
                  💬
                  {n > 0 && <span className="req-dot">{n}</span>}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {chatWith && <DmPage auth={auth} friend={chatWith.id === SUPPORT_ID ? { id: SUPPORT_ID, displayName: SUPPORT_NAME } : chatWith} support={{ open: chatWith.open }} onClose={() => setChatWith(null)} />}
      {userPage && (
        <Suspense fallback={null}>
          <AdminUserPage auth={auth} userId={userPage} onBack={() => setUserPage(null)} />
        </Suspense>
      )}
    </>
  );
}
