// Getting people in: the invite card (big code, WhatsApp first, share, copy, friends) and the friends sheet with Invite buttons
import { useEffect, useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import type { CupView, FriendView } from '../../types';
import { EmptyArt, Loading } from '../bits';
import { inviteOf } from '../invite';
import { CupModal, CupShareRow, cupToast, cupWhatsappUrl, serverNow } from '../kit';
import type { CupsSource } from '../source';
import { agoText } from './util';

/** WhatsApp's speech bubble with the phone */
export function WhatsAppGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.4 21.6l4.8-1.3A9.7 9.7 0 1 0 12 2.2z" fill="#fff" />
      <path
        d="M8.6 7.1c-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.5 0 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4l-.5-.3-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1-.2-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.5v-.5l-.8-1.9z"
        fill="#25d366"
      />
    </svg>
  );
}

/** the code in big letters, the kit's share row (WhatsApp first) and Friends for the invite sheet */
export function InviteCard({ cup, onFriends, className }: { cup: CupView; onFriends: () => void; className?: string }) {
  return (
    <section className={cx('cup-sec cup-invite', className)}>
      <div className="cup-invite-top">
        <span className="cup-invite-label">Cup code</span>
        <div className="cup-invite-code" data-no-translate aria-label={`Code ${cup.code}`}>
          {[...cup.code].map((ch, i) => (
            <span key={i} style={{ animationDelay: `${i * 70}ms` }}>
              {ch}
            </span>
          ))}
        </div>
      </div>
      <div className="cup-invite-row">
        <CupShareRow invite={inviteOf(cup, serverNow())} />
        <button type="button" className="share-btn cup-invite-friends" onClick={onFriends}>
          <span aria-hidden>👥</span>Friends
        </button>
      </div>
    </section>
  );
}

/** a friend's line: online now, playing, or last seen */
function friendState(f: FriendView, now: number): string {
  if (f.online) return f.inRoom ? 'Playing now' : 'Online';
  return f.lastSeen ? `Seen ${agoText(Date.parse(f.lastSeen), now)}` : 'Offline';
}

/** my friends, the ones not in the cup first (online on top), each with an Invite button (sent ones say so) */
export function InviteSheet({ cup, source, onClose }: { cup: CupView; source: CupsSource; onClose: () => void }) {
  const [friends, setFriends] = useState<FriendView[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  useEffect(() => {
    let on = true;
    source.friends().then(
      (list) => on && setFriends(list),
      (err) => on && setError(err instanceof Error ? err.message : 'Could not load your friends'),
    );
    return () => {
      on = false;
    };
  }, [source]);
  const invite = async (f: FriendView) => {
    setSent((s) => ({ ...s, [f.id]: true }));
    try {
      await source.invite(cup.id, f.id);
      cupToast(`Invite sent to ${f.displayName}`);
    } catch (err) {
      setSent((s) => ({ ...s, [f.id]: false }));
      cupToast(err instanceof Error ? err.message : 'Could not send the invite');
    }
  };
  const now = Date.now();
  const inCup = (id: string) => cup.entrants.some((e) => e.id === id && !e.left);
  // the ones I can still invite come first
  const list = friends && [...friends.filter((f) => !inCup(f.id)), ...friends.filter((f) => inCup(f.id))];
  return (
    <CupModal onClose={onClose}>
      <div className="cup-friends">
        <header className="cup-how-head">
          <h3>Invite friends</h3>
          <button type="button" className="cup-x" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        {!list ? (
          error ? <p className="cup-friends-error">{error}</p> : <Loading />
        ) : list.length === 0 ? (
          <EmptyArt art="list" title="No friends yet" line="Share the code on WhatsApp instead">
            <a className="cup-act is-wa" href={cupWhatsappUrl(inviteOf(cup, serverNow()))} target="_blank" rel="noopener noreferrer">
              <WhatsAppGlyph />
              WhatsApp
            </a>
          </EmptyArt>
        ) : (
          <ul className="cup-friends-list">
            {list.map((f) => (
              <li key={f.id} className={cx('cup-friend', f.online && 'online')}>
                <Avatar name={f.displayName} avatar={f.avatar} size="sm">
                  {f.online && <i className="cup-online-dot" aria-hidden />}
                </Avatar>
                <span className="cup-friend-name">
                  <b data-no-translate>{f.displayName}</b>
                  <small>{friendState(f, now)}</small>
                </span>
                {inCup(f.id) ? (
                  <span className="cup-friend-in">In the cup ✓</span>
                ) : (
                  <button type="button" className={cx('btn small', sent[f.id] ? 'ghost' : 'primary')} disabled={sent[f.id]} onClick={() => void invite(f)}>
                    {sent[f.id] ? 'Sent ✓' : 'Invite'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </CupModal>
  );
}
