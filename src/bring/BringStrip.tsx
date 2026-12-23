// One line about a friend's link on Home: for a guest who came through it, and for the new account until its first full game pays the gift
import { useEffect } from 'react';
import { cupToast } from '../cups/kit';
import { useCupNav } from '../cups/nav';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { socket } from '../lib/socket';
import { FRIEND_REWARD, type FriendSpinEvent } from '../types';
import type { Auth } from '../useAuth';
import { useInviter } from './from';
import '../styles/bring.css';

type Line = { kind: 'guest' | 'gift'; title: string; text: string };

/** what Home's line says; null: nothing (it takes the prize banner's place) */
export function useBringLine(auth: Auth): Line | null {
  const inviter = useInviter();
  const cup = useCupNav();
  const gift = auth.user?.welcomeGift;
  if (gift) return { kind: 'gift', title: `🎁 ${formatCoins(gift.coins)} coins are waiting for you`, text: `A gift for coming through ${gift.from}'s link: play one full game with others` };
  // a cup link says it on its own page
  if (auth.user || auth.checking || !inviter || auth.accountsOn !== true || (cup.open && cup.fromLink)) return null;
  return { kind: 'guest', title: inviter.name ? `${inviter.name} invited you` : "You're invited", text: `Sign up free: ${formatCoins(FRIEND_REWARD.welcome)} coins after your first full game` };
}

export function BringStrip({ line, onSignUp, className }: { line: Line; onSignUp: () => void; className?: string }) {
  const text = (
    <span className="bring-strip-text">
      <b>{line.title}</b>
      <small>{line.text}</small>
    </span>
  );
  if (line.kind === 'gift') return <div className={cx('bring-strip is-gift', className)}>{text}</div>;
  return (
    <button type="button" className={cx('bring-strip', className)} onClick={onSignUp}>
      <span className="bring-strip-icon" aria-hidden>
        🎁
      </span>
      {text}
      <span className="bring-strip-go">Sign up</span>
    </button>
  );
}

/** the sign-up form's line for someone who came through a link */
export function InviterLine() {
  const inviter = useInviter();
  if (!inviter) return null;
  return (
    <p className="bring-inviter">
      <b>{inviter.name ? `🎁 ${inviter.name} invited you` : "🎁 You're invited"}</b>
      <span>{`${formatCoins(FRIEND_REWARD.welcome)} coins after your first full game`}</span>
    </p>
  );
}

/** a friend I brought has played enough: say so wherever I am, and the spin shows on Home */
export function useFriendSpinNews(auth: Auth): void {
  const { refresh } = auth;
  useEffect(() => {
    const onSpin = (e: FriendSpinEvent) => {
      cupToast(`🎁 ${e.name} has played ${FRIEND_REWARD.games} games. Your friend spin is ready!`);
      void refresh();
    };
    socket.on('friend:spin', onSpin);
    return () => {
      socket.off('friend:spin', onSpin);
    };
  }, [refresh]);
}
