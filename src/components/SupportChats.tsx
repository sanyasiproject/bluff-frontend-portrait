import { lazy, Suspense, useState } from 'react';
import { useDmUnread } from '../lib/dm';
import { useSupportChats } from '../lib/support';
import type { SupportChat } from '../types';
import type { Auth } from '../useAuth';
import { Avatar } from './Avatar';
import { DmPage } from './DmPage';

// Support chats in Friends: a player sees "🛟 Admin" (each admin who wrote to them or got their request), an admin sees
// "🛟 Support" (players who asked, with a 🔑 Password tag and a link to their admin page, where the reset code is made)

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
      <p className="label">{admin ? '🛟 Support' : '🛟 Admin'}</p>
      {admin && <p className="muted small">Players who asked for help. Make a reset code on their admin page, then send it in the chat.</p>}
      <ul className="friend-list support-list">
        {chats.map((c) => {
          const n = unread.bySupport?.[c.id] ?? c.unread;
          return (
            <li key={c.id} className="friend-row support-row">
              <button type="button" className="row-open" aria-label={`Message ${c.displayName}`} onClick={() => setChatWith(c)}>
                <Avatar name={c.displayName} avatar={c.avatar} size="sm" />
                <div className="grow">
                  {/* the name gets the whole line; the tags sit under it with the last message */}
                  <span className="friend-name">
                    <b data-no-translate>{c.displayName}</b>
                  </span>
                  <p className="muted small support-last">
                    {c.admin && <span className="support-tag admin">Admin</span>}
                    {admin && c.passwordRequestAt && <span className="support-tag">🔑 Password</span>}
                    <span data-no-translate>{c.last ? c.last.text : `@${c.username}`}</span>
                  </p>
                </div>
              </button>
              <div className="row-actions">
                {admin && (
                  <button type="button" className="btn small ghost support-admin" aria-label="Admin page" title="Admin page" onClick={() => setUserPage(c.id)}>
                    🛠️
                  </button>
                )}
                <button type="button" className="btn small dm-btn" aria-label={`Message ${c.displayName}`} onClick={() => setChatWith(c)}>
                  💬
                  {n > 0 && <span className="req-dot">{n}</span>}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {chatWith && <DmPage auth={auth} friend={chatWith} support={{ open: chatWith.open }} onClose={() => setChatWith(null)} />}
      {userPage && (
        <Suspense fallback={null}>
          <AdminUserPage auth={auth} userId={userPage} onBack={() => setUserPage(null)} />
        </Suspense>
      )}
    </>
  );
}
