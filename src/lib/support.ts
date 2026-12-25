import { useEffect, useState } from 'react';
import { ApiError, api, errorText } from './api';
import { socket } from './socket';
import { LOGIN_ALERT_TEXT, PASSWORD_REQUEST_EVERY_H, SUPPORT_ID } from '../types';
import type { DirectMessage, PublicUser, SupportChat, SupportChatsResponse } from '../types';

// Support chats (an admin and a player who aren't friends; a password-change request opens one with every admin):
// the list from GET /api/friends/support, kept fresh on new messages, reads and reconnects. Older servers: none
// since the one Support thread: a player's list is one chat, id SUPPORT_ID, which is not an account

/** the game's own lines in a Support thread (fixed server text): shown in the app's language, unlike a person's words */
const NOTICES: readonly string[] = [LOGIN_ALERT_TEXT];
export const isNotice = (m: Pick<DirectMessage, 'from' | 'text'> | null): boolean => !!m && m.from === SUPPORT_ID && NOTICES.includes(m.text);

/** when this account may write to the admins again (ms); 0 if it never wrote */
export const contactAgainAt = (user: Pick<PublicUser, 'passwordRequestAt'> | null): number =>
  user?.passwordRequestAt ? Date.parse(user.passwordRequestAt) + PASSWORD_REQUEST_EVERY_H * 3_600_000 : 0;

/** a kind word for a refused ask (too soon, too many tries), else the server's own */
export function askErrorText(err: unknown): string {
  if (err instanceof ApiError && err.status === 429) return 'You asked a moment ago. Please wait a while and try again.';
  return errorText(err);
}

/** my support chats, newest first (null while loading); `demo` shows made-up chats (dev preview) */
export function useSupportChats(token: string | null, demo?: SupportChat[]): SupportChat[] | null {
  const [chats, setChats] = useState<SupportChat[] | null>(demo ?? null);
  useEffect(() => {
    if (demo || !token) return;
    let live = true;
    const load = () =>
      api<SupportChatsResponse>('/friends/support', { token })
        .then((res) => live && setChats(res.chats))
        .catch(() => live && setChats((c) => c ?? []));
    void load();
    const again = () => void load();
    for (const ev of ['dm', 'dm:read', 'dm:deleted', 'connect']) socket.on(ev, again);
    return () => {
      live = false;
      for (const ev of ['dm', 'dm:read', 'dm:deleted', 'connect']) socket.off(ev, again);
    };
  }, [token, demo]);
  return chats;
}
