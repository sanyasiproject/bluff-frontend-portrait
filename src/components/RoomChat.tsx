import { useEffect, useRef, useState } from 'react';
import type { TalkCost } from '../coins/prices';
import { chatOn, useAppSettings } from '../lib/appSettings';
import { FUN_UI } from '../fun/text';
import { cx } from '../lib/cards';
import { isMuted, useMuteVersion } from '../lib/mute';
import { selfIdOf } from '../lib/seats';
import { markSeen, sayInRoom, unreadOf, useRoomChatSync, useRoomMessages } from '../lib/roomChat';
import { cantPay } from '../lib/talkCost';
import { ROOM_CHAT_LENGTH, WATCH_TALK_TEXT, type RoomMessage, type RoomView } from '../types';

const timeOf = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** the room's chat lines I see (not people I muted) and how many are new; keeps the list in step with the room */
export function useRoomChat(view: RoomView | undefined, open: boolean): { list: RoomMessage[]; unread: number } {
  useRoomChatSync(view?.code ?? null);
  useMuteVersion();
  const all = useRoomMessages();
  // shared seats: me as a person (a table's meId is my seat)
  const me = view ? selfIdOf(view) : '';
  const list = view ? all.filter((m) => m.from === me || !isMuted({ id: m.from, username: m.username })) : [];
  // reading the tray counts as seen, also for lines that come in while it's open
  useEffect(() => {
    if (open) markSeen();
  }, [open, list.length]);
  return { list, unread: view ? unreadOf(list, me) : 0 };
}

/** everything said in this room, oldest first; stays scrolled to the newest line */
export function RoomChatList({ list, meId }: { list: RoomMessage[]; meId: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list.length]);
  return (
    <div ref={box} className="room-chat-list" aria-live="polite">
      {list.length === 0 ? (
        <p className="muted small room-chat-empty">No messages yet. Say hi 👋</p>
      ) : (
        list.map((m) => (
          <div key={m.id} className={cx('room-chat-line', m.from === meId && 'mine', m.quick && 'quick', m.big && 'big')}>
            {m.from !== meId && (
              <b className="room-chat-name" data-no-translate>
                {m.name}
              </b>
            )}
            {m.big && (
              <span className="room-chat-big" role="img" aria-label={FUN_UI.bigMark}>
                📣
              </span>
            )}
            <span className="room-chat-text" data-no-translate>
              {m.text}
            </span>
            <small className="room-chat-time">{timeOf(m.at)}</small>
          </div>
        ))
      )}
    </div>
  );
}

/** type a line for everyone in the room; mutedWatcher: the host muted watchers, so a line says so instead; cost: what a line costs me; onSent: it's out */
export function RoomChatInput({ mutedWatcher = false, mutedNote, cost, onSent }: { mutedWatcher?: boolean; /** the line shown while muted, when it isn't the host's mute (a hidden admin) */ mutedNote?: string; cost?: TalkCost; onSent?: () => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const left = ROOM_CHAT_LENGTH - [...text].length;
  // an admin switched room chat off: the list stays, typing waits
  const off = !chatOn('room', useAppSettings());
  const poor = !!cost && cantPay(cost);

  const submit = async () => {
    if (!text.trim() || busy || mutedWatcher || poor) return;
    setBusy(true);
    const err = await sayInRoom(text);
    setBusy(false);
    setError(err);
    if (err) return;
    setText('');
    onSent?.();
  };

  if (mutedWatcher) return <p className="room-chat-note watch-muted">{mutedNote ?? WATCH_TALK_TEXT.refused}</p>;

  return (
    <form
      className={cx('room-chat-form', poor && 'cn-off')}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <input
        className="input"
        value={text}
        maxLength={ROOM_CHAT_LENGTH}
        placeholder="Message the room"
        aria-label="Message everyone in the room"
        enterKeyHint="send"
        disabled={off || poor}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="btn primary" disabled={!text.trim() || busy || off || poor}>
        Send
      </button>
      {off ? (
        <p className="room-chat-note">Chat is turned off for now</p>
      ) : (
        (error || left <= 20) && <p className={cx('room-chat-note', error && 'form-error')}>{error ?? `${left} left`}</p>
      )}
    </form>
  );
}
