import { inviteLink, inviteMessage, inviteText, whatsappUrl, type InviteFrom } from '../lib/invite';
import { WhatsAppIcon } from './Icons';

interface Props {
  code: string;
  onToast: (text: string) => void;
  /** logged-in players can also invite online friends directly */
  onFriends?: () => void;
  /** friend requests waiting, shown on the Friends button */
  requests?: number;
  /** friends online now, shown in green on the Friends button */
  online?: number;
  /** host of a locked room: the PIN goes into the invite */
  pin?: string | null;
  /** the room's game (preview card) and my first name (preview title) */
  from?: InviteFrom;
}

/** one compact row: WhatsApp, share sheet, copy, friends; the link drops people straight into this room */
export function InvitePanel({ code, onToast, onFriends, requests = 0, online = 0, pin = null, from }: Props) {
  const link = inviteLink(code, pin, from);
  const canShare = typeof navigator.share === 'function';

  const share = async () => {
    try {
      // text + url separately: apps like WhatsApp join them into one message
      await navigator.share({ title: 'Game Baithak', text: inviteText(code, pin), url: link });
    } catch {
      // share sheet closed
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteMessage(code, pin, from));
      onToast('Invite copied, paste it anywhere');
    } catch {
      // clipboard is blocked on plain-http pages, so let the player copy it by hand
      window.prompt('Copy this invite', inviteMessage(code, pin, from));
    }
  };

  return (
    <section className="invite-bar">
      <p className="invite-caption">Invite friends</p>
      <div className="share-row">
        <a className="share-btn whatsapp" href={whatsappUrl(code, pin, from)} target="_blank" rel="noopener noreferrer">
          <span>
            <WhatsAppIcon />
          </span>
          WhatsApp
        </a>
        {canShare && (
          <button className="share-btn" onClick={share}>
            <span>📤</span>Share
          </button>
        )}
        <button className="share-btn" onClick={copy}>
          <span>🔗</span>Copy
        </button>
        {onFriends && (
          <button className="share-btn" aria-label={online > 0 ? `Friends, ${online} online` : undefined} onClick={onFriends}>
            {requests > 0 && <i className="req-dot">{requests}</i>}
            {online > 0 && <i className="online-dot-badge">{online}</i>}
            <span>👥</span>Friends
          </button>
        )}
      </div>
    </section>
  );
}
