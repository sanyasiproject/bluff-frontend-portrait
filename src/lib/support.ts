import { useEffect, useState } from 'react';
import { ApiError, api, errorText } from './api';
import { socket } from './socket';
import type { SupportChat, SupportChatsResponse } from '../types';

// Support chats (an admin and a player who aren't friends; a password-change request opens one with every admin):
// the list from GET /api/friends/support, kept fresh on new messages, reads and reconnects. Older servers: none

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
