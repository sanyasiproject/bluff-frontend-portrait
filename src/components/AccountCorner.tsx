import { Suspense, useEffect, useState } from 'react';
import { compactCoins } from '../lib/coins';
import type { Auth } from '../useAuth';
import type { InviteAck } from '../useBluff';
import { useOnlineFriends } from '../lib/onlineFriends';
import { unreadTotal, useDmUnread } from '../lib/dm';
import { AccountSheet } from './AccountSheet';
import { FriendsSheet } from './FriendsSheet';
import { LazyProfilePage } from '../lazyScreens';
import { Avatar } from './Avatar';
import { Icon } from '../art/icons';
import { BUSY_COUNTS, HOME_BUSY } from './homeBusy';

type Sheet = 'login' | 'register' | 'profile' | 'friends';

interface Props {
  auth: Auth;
  /** shown on the home screen only */
  onOpenAdmin?: () => void;
  /** when in a room, friends can be invited to it */
  roomCode?: string;
  onInvite?: (userId: string) => Promise<InviteAck | null>;
  onJoin?: (userId: string, watch: boolean) => Promise<boolean>;
  /** friends online in the Friends pill; off where the screen has its own Friends button (lobby: the pill shows only unread messages) */
  showOnline?: boolean;
  /** shows a line after Forgot password logs in */
  onToast?: (text: string) => void;
}

/** top-right corner: one Friends pill (friends online, unread messages), then coins + avatar that opens the profile page; guests see only Log in */
export function AccountCorner({ auth, onOpenAdmin, roomCode, onInvite, onJoin, showOnline = true, onToast }: Props) {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [loginHint, setLoginHint] = useState(false);
  useEffect(() => {
    if (!loginHint) return;
    const t = window.setTimeout(() => setLoginHint(false), 2400);
    return () => window.clearTimeout(t);
  }, [loginHint]);
  const friends = useOnlineFriends(auth.user && showOnline ? auth.token : null);
  // friends' and support chats' unread messages together
  const unread = unreadTotal(useDmUnread(auth.user ? auth.token : null));
  const unreadCount = HOME_BUSY ? BUSY_COUNTS.unread : unread;
  const close = () => setSheet(null);
  // a cached account shows while the saved login is still being checked
  if (!auth.accountsOn || (auth.checking && !auth.user)) return null;

  const user = auth.user;
  const onlineCount = HOME_BUSY ? BUSY_COUNTS.online : friends ? friends.filter((f) => f.online).length : 0;
  const showFriends = showOnline && onlineCount > 0;
  // what the Friends pill says, for screen readers: friends online, then unread messages
  const pillLabel = [showFriends && `${onlineCount} friends online`, unreadCount > 0 && `${unreadCount} unread messages`].filter(Boolean).join(' · ');
  return (
    <>
      {/* one Friends pill: friends online with the live dot, and a red 💬 badge for unread messages (friends' and support chats');
          it opens Friends, and hides when there's nothing to show */}
      {user && (showFriends || unreadCount > 0) && (
        <button className={`online-pill friends-pill${showFriends ? '' : ' only-unread'}`} aria-label={pillLabel} onClick={() => setSheet('friends')}>
          {showFriends ? (
            <>
              <i className="live-dot on" aria-hidden />
              <span aria-hidden>👥 {onlineCount}</span>
              {unreadCount > 0 && (
                <span className="fp-unread" aria-hidden>
                  💬 {unreadCount}
                </span>
              )}
            </>
          ) : (
            <span aria-hidden>💬 {unreadCount}</span>
          )}
        </button>
      )}
      {user ? (
        <button className="account-btn" aria-label="My profile" onClick={() => setSheet('profile')}>
          <span className="coin-mini">
            <Icon name="coins" size={18} />
            {compactCoins(user.coins)}
          </span>
          <Avatar name={user.displayName} avatar={user.avatar} size="sm" />
          {auth.friendRequests > 0 && (
            <span className="req-dot" aria-label={`${auth.friendRequests} friend requests`}>
              {auth.friendRequests}
            </span>
          )}
        </button>
      ) : (
        <button
          className={`btn small primary login-pill${roomCode ? ' off' : ''}`}
          aria-disabled={roomCode ? true : undefined}
          title={roomCode ? 'Leave the room first' : undefined}
          onClick={() => (roomCode ? setLoginHint(true) : setSheet('login'))}
        >
          Log in
        </button>
      )}
      {/* logging in inside a room would keep the old guest seat */}
      {!user && roomCode && loginHint && (
        <span className="login-hint" role="status">
          Leave the room first
        </span>
      )}

      {(sheet === 'login' || sheet === 'register') && <AccountSheet initial={sheet} auth={auth} onClose={close} onToast={onToast} />}
      {sheet === 'friends' && user && <FriendsSheet auth={auth} roomCode={roomCode} onInvite={onInvite} onJoin={onJoin} onClose={close} />}
      {sheet === 'profile' && user && (
        <Suspense fallback={null}>
          <LazyProfilePage auth={auth} onClose={close} onOpenAdmin={onOpenAdmin} roomCode={roomCode} onInvite={onInvite} onJoin={onJoin} />
        </Suspense>
      )}
    </>
  );
}
