// Admin ⚙️ Switches: room chat, quick chat, private messages and live voice (and voice in cups) on or off for everyone
import { cx } from '../lib/cards';
import type { AppChat, AppSettings, SettingsPatch } from '../types';
import { Seg } from './AdminSwitchParts';

/** the switches in the order shown, with their names */
const CHAT_SWITCHES: [keyof AppChat, string][] = [
  ['room', 'Room chat'],
  ['quick', 'Quick chat'],
  ['dm', 'Private messages'],
  ['voice', '🎧 Live voice'],
  ['cupVoice', '🏆 Voice in cups'],
];

/** the saved chat switches; older servers have none: all on */
export const chatOf = (s: AppSettings | null): AppChat => ({
  room: s?.chat?.room !== false,
  quick: s?.chat?.quick !== false,
  dm: s?.chat?.dm !== false,
  voice: s?.chat?.voice !== false,
  cupVoice: s?.chat?.cupVoice !== false,
});

/** adds the changed chat switches to the patch and the confirm lines */
export function addChatDiff(saved: AppSettings, chat: AppChat, patch: SettingsPatch, lines: string[]): void {
  const before = chatOf(saved);
  const part: Partial<AppChat> = {};
  for (const [k, name] of CHAT_SWITCHES) {
    if (chat[k] === before[k]) continue;
    part[k] = chat[k];
    lines.push(`${name}: ${chat[k] ? 'on' : 'off'}`);
  }
  if (Object.keys(part).length > 0) patch.chat = part;
}

/** the 💬 Chat group: one On/Off per switch */
export function ChatEditor({ chat, onChange }: { chat: AppChat; onChange: (chat: AppChat) => void }) {
  const anyOff = !chat.room || !chat.quick || !chat.dm || chat.voice === false || chat.cupVoice === false;
  return (
    <section className={cx('panel as-panel', anyOff && 'sw-maint-on')}>
      <h3>💬 Chat</h3>
      <span className="muted small">Off: nobody can send that kind of message. Old messages can still be read and deleted.</span>
      {CHAT_SWITCHES.map(([k, name]) => (
        <div key={k} className="setting-row">
          <span className="grow">{name}</span>
          <Seg label={name} value={chat[k] ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onPick={(v) => onChange({ ...chat, [k]: v === 'on' })} />
        </div>
      ))}
    </section>
  );
}
