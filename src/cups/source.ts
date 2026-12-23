// Where the cups screens get their data: the live server (socket + HTTP) or the previews' fake, behind one shape
import { api } from '../lib/api';
import { request, socket } from '../lib/socket';
import type { CupCallEvent, CupCard, CupInviteEvent, CupMineEvent, CupReadyEvent, CupSettings, CupSoonEvent, CupView, FriendView, FriendsResponse, MyCupsResponse } from '../types';

/** who I am in the cups screens (logged in only) */
export interface CupSourceMe {
  id: string;
  name: string;
  avatar: string | null;
}

export interface CupsSource {
  me(): CupSourceMe | null;
  /** GET /api/me/cups */
  mine(): Promise<MyCupsResponse>;
  /** GET /api/cups/:code (invite links; logged out too: a public card) */
  card(code: string): Promise<CupCard>;
  /** cup:open, and follow its cup:update from then on */
  open(code: string): Promise<CupView>;
  /** cup:close: stop following it */
  close(id: string): void;
  /** cup:update for every cup followed */
  onUpdate(cb: (cup: CupView) => void): () => void;
  create(settings: CupSettings): Promise<CupView>;
  /** entry: the coins shown for coming in (0: free); refused when it costs more than that */
  join(code: string, entry?: number): Promise<CupView>;
  leave(id: string): Promise<void>;
  setSettings(id: string, settings: CupSettings): Promise<void>;
  setTeams(id: string, pairs: [string, string][]): Promise<void>;
  setSeeds(id: string, order: string[]): Promise<void>;
  remove(id: string, entrant: string): Promise<void>;
  start(id: string): Promise<void>;
  /** takes my seat in the match room (the app then shows the room); false if refused (the reason is toasted) */
  play(id: string, match: string): Promise<boolean>;
  watch(id: string, match: string, board?: number): Promise<boolean>;
  host(id: string, match: string, action: 'startNow' | 'walkover' | 'replay', side?: string): Promise<void>;
  end(id: string): Promise<void>;
  /** the next cup with the same rules; entry: the coins shown for it, as the host pays too */
  again(id: string, entry?: number): Promise<CupView>;
  invite(id: string, userId: string): Promise<void>;
  /** cup:nudge: the match's missing players get their ready popup and push again (once a minute per match) */
  nudge(id: string, match: string): Promise<void>;
  /** cup:queue: open cups, ▶ Play now (on) or stop waiting (off) */
  queue(id: string, on: boolean): Promise<CupView>;
  /** my friends for the invite list, online first */
  friends(): Promise<FriendView[]>;
  /** cup:ready: a match of mine is ready (live only) */
  onReady?(cb: (e: CupReadyEvent) => void): () => void;
  /** cup:invited: a friend asks me into their cup (live only) */
  onInvited?(cb: (e: CupInviteEvent) => void): () => void;
  /** cup:mine: my ready matches and lobby cups changed (live only) */
  onMine?(cb: (e: CupMineEvent) => void): () => void;
  /** cup:soon: a cup of mine starts soon, or it's time to meet (live only) */
  onSoon?(cb: (e: CupSoonEvent) => void): () => void;
  /** cup:call: someone in my open cup wants a game and nobody was free (live only) */
  onCall?(cb: (e: CupCallEvent) => void): () => void;
  /** cup:friends: a friend made a cup I can join (live only) */
  onFriends?(cb: () => void): () => void;
  /** the connection came back: followed cups are read again (live only) */
  onReconnect?(cb: () => void): () => void;
}

/** what the live source needs from the app: the login and the room actions that seat me */
export interface CupsLink {
  token(): string | null;
  me(): CupSourceMe | null;
  play(id: string, match: string): Promise<boolean>;
  watch(id: string, match: string, board?: number): Promise<boolean>;
  /** I paid an entry, or tried to: my coins are read again */
  paid(): void;
}

/** online friends first, then by name */
export const friendsOnlineFirst = (list: FriendView[]): FriendView[] =>
  [...list].sort((a, b) => Number(b.online) - Number(a.online) || a.displayName.localeCompare(b.displayName));

/** a socket event as a listener with its off */
function listen<T>(event: string, cb: (data: T) => void): () => void {
  socket.on(event, cb);
  return () => {
    socket.off(event, cb);
  };
}

/** the server's cups: socket events for the cup itself, HTTP for my list and invite cards */
export function liveSource(link: CupsLink): CupsSource {
  const token = () => {
    const t = link.token();
    if (!t) throw new Error('Log in to play cups');
    return t;
  };
  const cupOf = async (event: string, payload: object) => (await request<{ cup: CupView }>(event, payload)).cup;
  /** the same for an event that takes an entry (0: free) */
  const payFor = (event: string, payload: object, entry: number) => (entry ? cupOf(event, payload).finally(() => link.paid()) : cupOf(event, payload));
  const send = async (event: string, payload: object) => {
    await request(event, payload);
  };
  return {
    me: () => link.me(),
    mine: () => api<MyCupsResponse>('/me/cups', { token: token() }),
    card: async (code) => {
      // guests from a WhatsApp link get the public card
      const res = await api<CupCard | { cup: CupCard }>(`/cups/${encodeURIComponent(code)}`, { token: link.token() });
      const card = 'cup' in res ? res.cup : res;
      return { ...card, next: card.next ?? null };
    },
    open: (code) => cupOf('cup:open', { code }),
    close: (id) => void request('cup:close', { id }).catch(() => undefined),
    onUpdate: (cb) => listen('cup:update', cb),
    create: (settings) => payFor('cup:create', { settings }, settings.entry ?? 0),
    join: (code, entry = 0) => payFor('cup:join', { code, entry }, entry),
    leave: (id) => send('cup:leave', { id }),
    setSettings: (id, settings) => send('cup:settings', { id, settings }),
    setTeams: (id, pairs) => send('cup:teams', { id, pairs }),
    setSeeds: (id, order) => send('cup:seeds', { id, order }),
    remove: (id, entrant) => send('cup:remove', { id, entrant }),
    start: (id) => send('cup:start', { id }),
    play: (id, match) => link.play(id, match),
    watch: (id, match, board) => link.watch(id, match, board),
    host: (id, match, action, side) => send('cup:host', { id, match, action, ...(side && { side }) }),
    end: (id) => send('cup:end', { id }),
    again: (id, entry = 0) => payFor('cup:again', { id, entry }, entry),
    invite: (id, userId) => send('cup:invite', { id, userId }),
    nudge: (id, match) => send('cup:nudge', { id, match }),
    queue: (id, on) => cupOf('cup:queue', { id, on }),
    friends: async () => friendsOnlineFirst((await api<FriendsResponse>('/friends', { token: token() })).friends),
    onReady: (cb) => listen('cup:ready', cb),
    onInvited: (cb) => listen('cup:invited', cb),
    onMine: (cb) => listen('cup:mine', cb),
    onSoon: (cb) => listen('cup:soon', cb),
    onCall: (cb) => listen('cup:call', cb),
    onFriends: (cb) => listen('cup:friends', () => cb()),
    onReconnect: (cb) => listen('connect', cb),
  };
}
