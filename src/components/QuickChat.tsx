import { useState } from 'react';
import { TalkCoins, TalkHead } from '../coins/PriceTag';
import { COIN_UI } from '../coins/text';
import { useMyCoins } from '../coins/wallet';
import { chatOn, useAppSettings } from '../lib/appSettings';
import { FunTab, TrayTabs, useFunOn, useFunSeen, type TrayTab } from '../fun/FunTab';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { cantPay, useTalkCost } from '../lib/talkCost';
import { ADMIN_WATCH_TEXT, chatSetOf, type ChatKind, type RoomView } from '../types';
import { RoomChatInput, RoomChatList, useRoomChat } from './RoomChat';
import { useOffline } from '../offline/context';
import { adminHidden, watcherMuted } from '../lib/watchTalk';
import { selfIdOf } from '../lib/seats';

/** 💬 opens a small tray: the room's chat list and a typing box (with a view), one row of emoji, then short message pills; tap outside to close */
export function QuickChat({ onSend, view }: { onSend: (kind: ChatKind, index: number) => void; view?: RoomView }) {
  const [open, setOpen] = useState(false);
  useBack(open ? () => setOpen(false) : undefined);
  // Chat | Fun: the Fun side only while something on it is for me
  const [tab, setTab] = useState<TrayTab>('chat');
  const funOn = useFunOn(view);
  const funSeen = useFunSeen();
  const side = funOn ? tab : 'chat';
  const { list, unread } = useRoomChat(view, open && side === 'chat');
  // each game has its own emoji and lines
  const set = chatSetOf(view?.config.game);
  // an admin switched quick chat off: no emoji or quick lines
  const settings = useAppSettings();
  const quickOn = chatOn('quick', settings);
  // a watcher while the host muted watchers: read only
  const muted = watcherMuted(view);
  const quick = quickOn && !muted;
  const typing = !!view && !muted && chatOn('room', settings);
  // what each kind of message costs me; what I can't pay is dimmed
  const coins = useMyCoins();
  const emojiCost = useTalkCost('emoji');
  const readyCost = useTalkCost('ready');
  const typedCost = useTalkCost('typed');
  const costs = [...(typing ? [typedCost] : []), ...(quick ? [emojiCost, readyCost] : [])];
  // one phone, no server: no chat
  const offline = useOffline();
  if (offline) return null;

  const openTray = () => {
    setTab('chat');
    setOpen(true);
  };
  const send = (kind: ChatKind, index: number) => {
    onSend(kind, index);
    setOpen(false);
  };

  return (
    <>
      <button className="icon-btn chat-btn" aria-label={unread > 0 ? `Chat, ${unread} new` : 'Chat'} aria-expanded={open} onClick={openTray}>
        💬
        {unread > 0 && <span className="req-dot">{unread > 99 ? '99+' : unread}</span>}
        {funOn && !funSeen && <span className="fun-dot" aria-hidden />}
      </button>
      {open && (
        <div className="tray-backdrop" onClick={() => setOpen(false)}>
          <div className={cx('chat-tray', view && 'with-list', costs.some((c) => c.price > 0) && 'priced', side === 'fun' && 'fun-side')} role="dialog" aria-label="Chat" onClick={(e) => e.stopPropagation()}>
            <div className="tray-handle" />
            {funOn && <TrayTabs tab={tab} onTab={setTab} />}
            {side === 'fun' && view ? (
              <FunTab view={view} onDone={() => setOpen(false)} />
            ) : (
              <>
                <TalkCoins coins={coins} costs={costs} />
                {view && <RoomChatList list={list} meId={selfIdOf(view)} />}
                {typing && <TalkHead cost={typedCost} line={COIN_UI.typed} />}
                {view && <RoomChatInput mutedWatcher={muted} mutedNote={adminHidden(view) ? ADMIN_WATCH_TEXT.first : undefined} cost={typedCost} onSent={() => setOpen(false)} />}
                {!quickOn && <p className="muted small quick-chat-off">Quick chat is turned off for now</p>}
                {quick && <TalkHead cost={emojiCost} line={COIN_UI.emoji} />}
                {quick && (
                  <div className={cx('reaction-row', cantPay(emojiCost) && 'cn-off')}>
                    {set.reactions.map((emoji, i) => (
                      <button key={i} className="reaction-btn" aria-label={`React ${emoji}`} disabled={cantPay(emojiCost)} onClick={() => send('reaction', i)}>
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                {quick && <TalkHead cost={readyCost} line={COIN_UI.ready} />}
                {quick && (
                  <div className={cx('message-pills', cantPay(readyCost) && 'cn-off')} data-no-translate>
                    {set.messages.map((text, i) => (
                      <button key={i} className="message-pill" disabled={cantPay(readyCost)} onClick={() => send('message', i)}>
                        {text}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
