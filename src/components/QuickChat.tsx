import { useState } from 'react';
import { chatOn, useAppSettings } from '../lib/appSettings';
import { useBack } from '../lib/back';
import { chatSetOf, type ChatKind, type RoomView } from '../types';
import { RoomChatInput, RoomChatList, useRoomChat } from './RoomChat';
import { useOffline } from '../offline/context';
import { watcherMuted } from '../lib/watchTalk';
import { selfIdOf } from '../lib/seats';

/** 💬 opens a small tray: the room's chat list and a typing box (with a view), one row of emoji, then short message pills; tap outside to close */
export function QuickChat({ onSend, view }: { onSend: (kind: ChatKind, index: number) => void; view?: RoomView }) {
  const [open, setOpen] = useState(false);
  useBack(open ? () => setOpen(false) : undefined);
  const { list, unread } = useRoomChat(view, open);
  // each game has its own emoji and lines
  const set = chatSetOf(view?.config.game);
  // an admin switched quick chat off: no emoji or quick lines
  const quickOn = chatOn('quick', useAppSettings());
  // a watcher while the host muted watchers: read only
  const muted = watcherMuted(view);
  const quick = quickOn && !muted;
  // one phone, no server: no chat
  const offline = useOffline();
  if (offline) return null;

  const send = (kind: ChatKind, index: number) => {
    onSend(kind, index);
    setOpen(false);
  };

  return (
    <>
      <button className="icon-btn chat-btn" aria-label={unread > 0 ? `Chat, ${unread} new` : 'Chat'} aria-expanded={open} onClick={() => setOpen(true)}>
        💬
        {unread > 0 && <span className="req-dot">{unread > 99 ? '99+' : unread}</span>}
      </button>
      {open && (
        <div className="tray-backdrop" onClick={() => setOpen(false)}>
          <div className={view ? 'chat-tray with-list' : 'chat-tray'} role="dialog" aria-label="Chat" onClick={(e) => e.stopPropagation()}>
            <div className="tray-handle" />
            {view && <RoomChatList list={list} meId={selfIdOf(view)} />}
            {view && <RoomChatInput mutedWatcher={muted} />}
            {!quickOn && <p className="muted small quick-chat-off">Quick chat is turned off for now</p>}
            {quick && (
              <div className="reaction-row">
                {set.reactions.map((emoji, i) => (
                  <button key={i} className="reaction-btn" aria-label={`React ${emoji}`} onClick={() => send('reaction', i)}>
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            {quick && (
              <div className="message-pills" data-no-translate>
                {set.messages.map((text, i) => (
                  <button key={i} className="message-pill" onClick={() => send('message', i)}>
                    {text}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
