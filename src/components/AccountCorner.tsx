import { Suspense, useEffect, useState } from 'react';
import { compactCoins } from '../lib/coins';
import { levelOf } from '../types';
import type { Auth } from '../useAuth';
import type { InviteAck } from '../useBluff';
import { useOnlineFriends } from '../lib/onlineFriends';
import { unreadTotal, useDmUnread } from '../lib/dm';
import { AccountSheet } from './AccountSheet';
import { FriendsSheet } from './FriendsSheet';
import { LazyProfilePage } from '../lazyScreens';
import { Avatar } from './Avatar';
import { Icon } from '../art/icons';

type Sheet = 'login' | 'register' | 'profile' | 'friends';

interface Props {
  auth: Auth;
  /** shown on the home screen only */
  onOpenAdmin?: () => void;
  /** when in a room, friends can be invited to it */
  roomCode?: string;
  onInvite?: (userId: string) => Promise<InviteAck | null>;
  onJoin?: (userId: string, watch: boolean) => Promise<boolean>;
  /** the green online-friends count; off where the screen has its own Friends button (lobby) */
  showOnline?: boolean;
  /** shows a line after Forgot password logs in */
  onToast?: (text: string) => void;
}

/** top-right corner: coins + avatar that opens the profile page, or a Log in button for guests */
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
  const unreadCount = unreadTotal(useDmUnread(auth.user ? auth.token : null));
  const close = () => setSheet(null);
  // a cached account shows while the saved login is still being checked
  if (!auth.accountsOn || (auth.checking && !auth.user)) return null;

  const user = auth.user;
  const onlineCount = friends ? friends.filter((f) => f.online).length : 0;
  return (
    <>
      {/* how many friends are online; one tap opens Friends */}
      {user && showOnline && onlineCount > 0 && (
        <button className="online-pill" aria-label={`${onlineCount} friends online`} onClick={() => setSheet('friends')}>
          <i className="live-dot on" aria-hidden />
          {onlineCount}
        </button>
      )}
      {/* unread private messages; one tap opens Friends, where each friend's 💬 shows theirs */}
      {user && unreadCount > 0 && (
        <button className="online-pill dm-pill" aria-label={`${unreadCount} unread messages`} onClick={() => setSheet('friends')}>
          💬 {unreadCount}
        </button>
      )}
      {user ? (
        <button className="account-btn" aria-label="My profile" onClick={() => setSheet('profile')}>
          <span className="coin-mini">
            <Icon name="coins" size={18} />
            {compactCoins(user.coins)}
          </span>
          <span className="lv-mini" aria-label={`Level ${levelOf(user.stats)}`}>
            <Icon name="xp" size={16} />
            {levelOf(user.stats)}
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
