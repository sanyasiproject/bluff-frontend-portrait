// "Bring a friend": what we both get, my link to send, how far each friend is, and the friend spins waiting for me
import { useCallback, useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { WhatsAppIcon } from '../components/Icons';
import { Backdrop } from '../components/Overlays';
import { cupToast } from '../cups/kit';
import { api } from '../lib/api';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { socket } from '../lib/socket';
import { APP_NAME, FRIEND_REWARD, FRIEND_SPIN_PRIZES, type BroughtFriend, type MyInvitesResponse } from '../types';
import type { Auth } from '../useAuth';
import { FriendSpinSheet } from './FriendSpin';
import { friendLink, friendMessage, friendText } from './link';
import '../styles/bring.css';

const TOP = Math.max(...FRIEND_SPIN_PRIZES);

/** how far a friend is, in a few words */
function friendLine(f: BroughtFriend): string {
  if (f.done) return 'Done · you got a spin';
  if (f.games === 0) return 'Signed up · no full game yet';
  if (f.games < FRIEND_REWARD.games) return `${f.games} of ${FRIEND_REWARD.games} games played`;
  return 'One more game on another day';
}

/** one friend: a bar of games, full and green once my spin came */
function FriendRow({ f }: { f: BroughtFriend }) {
  return (
    <li className={cx('bring-friend', f.done && 'is-done')}>
      <Avatar name={f.name} avatar={f.avatar} size="sm" />
      <span className="bring-friend-text">
        <b data-no-translate>{f.name}</b>
        <small>{friendLine(f)}</small>
      </span>
      <span className="bring-bar" aria-hidden>
        {Array.from({ length: FRIEND_REWARD.games }, (_, i) => (
          <i key={i} className={cx(i < f.games && 'on')} />
        ))}
      </span>
    </li>
  );
}

/** WhatsApp · Share · Copy for my link */
function BringShare({ user }: { user: NonNullable<Auth['user']> }) {
  const share = async () => {
    try {
      await navigator.share({ title: APP_NAME, text: friendText(), url: friendLink(user) });
    } catch {
      // the share sheet was closed
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(friendMessage(user));
      cupToast('Invite copied, paste it anywhere');
    } catch {
      window.prompt('Copy this invite', friendMessage(user));
    }
  };
  return (
    <div className="bring-share">
      <a className="btn primary bring-wa" href={`https://wa.me/?text=${encodeURIComponent(friendMessage(user))}`} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon /> <span>Invite on WhatsApp</span>
      </a>
      {typeof navigator.share === 'function' && (
        <button type="button" className="btn ghost" aria-label="Share the link" onClick={() => void share()}>
          📤
        </button>
      )}
      <button type="button" className="btn ghost" aria-label="Copy the link" onClick={() => void copy()}>
        🔗
      </button>
    </div>
  );
}

/** the card: in the Friends sheet, and by itself after the daily spin (BringSheet); fold: only its title until tapped. Older servers: nothing */
export function BringCard({ auth, fold = false, className }: { auth: Auth; fold?: boolean; className?: string }) {
  const { user, token } = auth;
  const [data, setData] = useState<MyInvitesResponse | null>(null);
  const [off, setOff] = useState(false);
  const [spin, setSpin] = useState(false);
  const [open, setOpen] = useState<boolean | null>(null);
  const read = useCallback(() => {
    api<MyInvitesResponse>('/me/invites', { token }).then(setData, () => setOff(true));
  }, [token]);
  useEffect(() => {
    read();
    // a friend just earned me a spin
    socket.on('friend:spin', read);
    return () => {
      socket.off('friend:spin', read);
    };
  }, [read]);
  if (!user || user.friendSpins === undefined || (off && !data)) return null;
  const spins = user.friendSpins;
  const shown = open ?? (!fold || spins > 0);
  if (fold && !shown)
    return (
      <section className={cx('bring is-folded', className)}>
        <button type="button" className="bring-title" aria-expanded={false} onClick={() => setOpen(true)}>
          <span aria-hidden>🎁</span>
          <span className="grow">Bring a friend, win coins</span>
          <span className="bring-more" aria-hidden>
            ›
          </span>
        </button>
      </section>
    );
  return (
    <section className={cx('bring', className)} aria-label="Bring a friend">
      {fold ? (
        <button type="button" className="bring-title" aria-expanded onClick={() => setOpen(false)}>
          <span aria-hidden>🎁</span>
          <span className="grow">Bring a friend, win coins</span>
          <span className="bring-more" aria-hidden>
            ›
          </span>
        </button>
      ) : (
        <h4 className="bring-title">
          <span aria-hidden>🎁</span>
          <span className="grow">Bring a friend, win coins</span>
        </h4>
      )}
      <ul className="bring-deal">
        <li>
          <b>They get</b> <span>{`${formatCoins(FRIEND_REWARD.welcome)} coins after their first full game`}</span>
        </li>
        <li>
          <b>You get</b> <span>{`a spin for up to ${formatCoins(TOP)} coins, once they play ${FRIEND_REWARD.games} games on ${FRIEND_REWARD.days} days`}</span>
        </li>
      </ul>
      {spins > 0 && (
        <button type="button" className="btn primary block shine bring-spin" onClick={() => setSpin(true)}>
          {spins === 1 ? '🎡 Your friend spin is ready' : `🎡 ${spins} friend spins are ready`}
        </button>
      )}
      <BringShare user={user} />
      {data && data.friends.length > 0 && (
        <ul className="bring-friends">
          {data.friends.map((f) => (
            <FriendRow key={f.id} f={f} />
          ))}
        </ul>
      )}
      {data?.monthLeft === 0 && <p className="bring-note">{`You've had ${FRIEND_REWARD.monthMax} friend spins this month. The next ones come next month.`}</p>}
      {spin && (
        <FriendSpinSheet
          auth={auth}
          onClose={() => {
            setSpin(false);
            read();
          }}
        />
      )}
    </section>
  );
}

/** the card as a popup */
export function BringSheet({ auth, onClose }: { auth: Auth; onClose: () => void }) {
  return (
    <Backdrop center onClose={onClose}>
      <div className="reveal popup bring-pop">
        <h3 className="bring-sheet-title">Want one more spin?</h3>
        <BringCard auth={auth} className="in-sheet" />
      </div>
    </Backdrop>
  );
}
