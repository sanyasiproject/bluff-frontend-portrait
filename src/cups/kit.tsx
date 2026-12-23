// Upright app's adapter for the shared cups screens: page and popup shells, games, me, toasts, clock, sounds, the room,
// sharing, the connection and notifications. Every other file in src/cups is byte-identical in both apps; only this file and the CSS differ.
import { lazy, Suspense, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { BackButton } from '../components/BackButton';
import { WhatsAppIcon } from '../components/Icons';
import { Backdrop, GameOver } from '../components/Overlays';
import { RoomVoteContext } from '../components/RemoveVote';
import { Toasts } from '../components/Toasts';
import { prefetchGame as prefetchTable } from '../games/prefetch';
import { errorText } from '../lib/api';
import { chatOn, getAppSettings, listedGames, useAppSettings } from '../lib/appSettings';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { enablePush, pushState, pushTurnedOff } from '../lib/push';
import { serverClock, serverNow as clockNow } from '../lib/serverClock';
import { request, socket } from '../lib/socket';
import { sfx as sounds } from '../lib/sounds';
import { isMuted, onMuteChange } from '../lib/mute';
import { loadPref, savePref } from '../lib/storage';
import { formatCoins } from '../lib/coins';
import { homeOrder } from '../lib/favGames';
import { APP_NAME, levelOf, type CupEntryEvent, type CupPrizeEvent, type GameInfo, type GameKind, type PublicUser, type RoomView } from '../types';
import type { Auth } from '../useAuth';
import type { Actions, Note } from '../useBluff';
import { ENTRY_UI } from './entry/text';
import type { CupInvite } from './invite';
import { cupInviteLink } from './link';
import { liveSource, type CupsSource } from './source';

/** me as the cups screens show me */
export interface CupMe {
  id: string;
  name: string;
  avatar: string | null;
  level: number | null;
}

/** the room actions the cups code uses (both apps have them) */
export type CupRoomActions = Pick<Actions, 'leave' | 'cupPlay' | 'cupWatch' | 'toast'>;

// ---------- page and popup shells ----------

/** a full page over Home with a back button; actions sit at the right of the bar */
export function CupFullPage({ title, onBack, actions, className, children }: { title: ReactNode; onBack: () => void; actions?: ReactNode; className?: string; children: ReactNode }) {
  useBack(onBack);
  return (
    <div className={cx('page nt-scope cups-page', className)} role="dialog" aria-modal aria-label={typeof title === 'string' ? title : 'Cups'}>
      <header className="page-head cups-head">
        <BackButton onClick={onBack} />
        <h2 className="grow cups-head-title">{typeof title === 'string' ? <span className="page-head-title">{title}</span> : title}</h2>
        {actions && <div className="cups-head-actions">{actions}</div>}
      </header>
      <div className="page-body">{children}</div>
    </div>
  );
}

/** a centred popup (the phone's back button closes it); wide for big content. Upright's Backdrop takes no panel class, so the box carries it */
export function CupModal({ onClose, children, wide }: { onClose?: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <Backdrop center onClose={onClose}>
      <div className={cx('cups-modal-box nt-scope', wide ? 'cups-modal-wide' : 'cups-modal')}>{children}</div>
    </Backdrop>
  );
}

// ---------- games, sounds, clock ----------

/** games a cup may play: listed and switched on by the admin */
export function useCupGames(): GameInfo[] {
  const settings = useAppSettings();
  // Home's order: my favourites, then new games, then most played by everyone; a new cup starts with the first that fits
  const user = app.auth?.user ?? null;
  return useMemo(() => homeOrder(listedGames(settings), settings, user), [settings, user]);
}

/** dev previews: &entryMax=10000 is what the admin allows, as no server says it there */
const PREVIEW_ENTRY_MAX = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('entryMax')) || 0 : 0;

/** the highest entry a host may ask from each player; 0: every cup is free (also with an older server) */
export const useCupEntryMax = (): number => useAppSettings()?.coins?.cupEntryMax ?? PREVIEW_ENTRY_MAX;

/** start downloading a game's table before its match */
export function prefetchGame(kind: GameKind | null | undefined): void {
  if (!kind) return;
  if (kind === 'bluff') void import('../components/Table').catch(() => undefined);
  else if (kind === 'crazy7') void import('../components/Crazy7Table').catch(() => undefined);
  else if (kind === 'rang') void import('../components/RangTable').catch(() => undefined);
  else prefetchTable(kind);
}

export const sfx = {
  win: () => sounds.win(),
  levelUp: () => sounds.levelUp(),
  nudge: () => sounds.nudge(),
  turn: () => sounds.turn(),
};

/** "3 matches", "1 match" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** the server's clock on this phone */
export const serverNow = (): number => clockNow();

/** a server time seen in a cup view (its `now`) */
export const noteServerNow = (at: number): void => {
  if (Number.isFinite(at) && at > 0) serverClock.atLeast(at);
};

/** the server's clock, ticking every `ms` */
export function useServerNow(ms = 1000): number {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return clockNow();
}

// ---------- me, toasts and the room ----------

let me: CupMe | null = null;
let meUser: PublicUser | null | undefined;
const meListeners = new Set<() => void>();
let toaster: ((text: string) => void) | null = null;

const meOf = (u: PublicUser | null): CupMe | null => (u ? { id: u.id, name: u.displayName, avatar: u.avatar, level: levelOf(u.stats) } : null);

/** keeps `me` in step with the account (during render, so this render's children see it; others hear it after) */
function takeMe(next: CupMe | null): void {
  if (me?.id === next?.id && me?.name === next?.name && me?.avatar === next?.avatar && me?.level === next?.level) return;
  me = next;
  queueMicrotask(() => meListeners.forEach((l) => l()));
}

const subscribeMe = (l: () => void) => {
  meListeners.add(l);
  return () => {
    meListeners.delete(l);
  };
};

/** me, or null for guests */
export const useCupMe = (): CupMe | null => useSyncExternalStore(subscribeMe, () => me, () => me);

/** a short message at the top of the screen */
export const cupToast = (text: string): void => (toaster ? toaster(text) : console.info('cups:', text));

/** the room I'm in (null on Home) and its actions; Upright's room context is only set inside a room, so Home gets the app's actions */
export function useRoomBits(): { view: RoomView | null; actions: CupRoomActions } | null {
  return useContext(RoomVoteContext) ?? homeBits();
}

// ---------- the live source ----------

const app: { auth: Auth | null; actions: Actions | null } = { auth: null, actions: null };
let live: CupsSource | null = null;

/** dev previews: the fake source and the connection / notification state they pretend */
let preview: { source: CupsSource; online: boolean; push: CupPushState | null } | null = null;

let home: { view: null; actions: Actions } | null = null;

/** Home: no view, the app's actions (as Wide's room context gives); previews have none outside their fake room, as in Wide */
function homeBits(): { view: null; actions: Actions } | null {
  if (preview || !app.actions) return null;
  if (home?.actions !== app.actions) home = { view: null, actions: app.actions };
  return home;
}

/** the app's one live cups source (a preview's fake one in dev previews); the login and room actions are read fresh on every call */
export function cupsSource(): CupsSource {
  if (preview) return preview.source;
  return (live ??= liveSource({
    token: () => app.auth?.token ?? null,
    me: () => me,
    play: (id, match) => app.actions?.cupPlay(id, match) ?? Promise.resolve(false),
    watch: (id, match, board) => app.actions?.cupWatch(id, match, board) ?? Promise.resolve(false),
    paid: () => void app.auth?.refresh(),
  }));
}

// ---------- sharing a cup: WhatsApp first, then the phone's share sheet, then copy ----------

/** the invite link (link.ts): /i/cup/CODE shows the cup's name, game, prize and entry as a picture in chats, then opens the cup */
export const cupLink = (i: CupInvite): string => cupInviteLink(i, { by: me?.name, user: app.auth?.user?.username });

/** "Join my cup 🏆 Diwali Cup on Game Baithak · Code: DIWAL", when to come, what it costs and what 1st place can win */
export const cupShareText = (i: CupInvite) =>
  [`Join my cup 🏆 ${i.name} on ${APP_NAME} · Code: ${i.code}`, i.when && `⏰ ${i.when}`, i.top ? `🪙 ${ENTRY_UI.share(i.entry)}, win up to ${formatCoins(i.top)} coins. More players, bigger prize!` : null].filter(Boolean).join('\n');

const cupMessage = (i: CupInvite) => `${cupShareText(i)}\n${cupLink(i)}`;

/** WhatsApp with the invite already written */
export const cupWhatsappUrl = (i: CupInvite) => `https://wa.me/?text=${encodeURIComponent(cupMessage(i))}`;

/** the phone's share sheet; false when there is none (a closed sheet counts as done) */
async function shareSheet(i: CupInvite): Promise<boolean> {
  if (typeof navigator.share !== 'function') return false;
  try {
    await navigator.share({ title: APP_NAME, text: cupShareText(i), url: cupLink(i) });
  } catch (err) {
    return err instanceof DOMException && err.name === 'AbortError';
  }
  return true;
}

/** the invite to the clipboard (or a box to copy it by hand) */
async function copyCup(i: CupInvite): Promise<void> {
  try {
    await navigator.clipboard.writeText(cupMessage(i));
    cupToast('Invite copied, paste it anywhere');
  } catch {
    window.prompt('Copy this invite', cupMessage(i));
  }
}

/** one tap to invite: WhatsApp first, else the share sheet, else copy */
export async function shareCup(i: CupInvite): Promise<'whatsapp' | 'shared' | 'copied'> {
  const tab = window.open(cupWhatsappUrl(i), '_blank');
  if (tab) {
    tab.opener = null;
    return 'whatsapp';
  }
  if (await shareSheet(i)) return 'shared';
  await copyCup(i);
  return 'copied';
}

/** WhatsApp · Share · Copy for a cup */
export function CupShareRow({ invite, className }: { invite: CupInvite; className?: string }) {
  const canShare = typeof navigator.share === 'function';
  return (
    <div className={cx('share-row cup-share', className)}>
      <a className="share-btn whatsapp" href={cupWhatsappUrl(invite)} target="_blank" rel="noopener noreferrer">
        <span>
          <WhatsAppIcon />
        </span>
        WhatsApp
      </a>
      {canShare && (
        <button type="button" className="share-btn" onClick={() => void shareSheet(invite)}>
          <span>📤</span>Share
        </button>
      )}
      <button type="button" className="share-btn" onClick={() => void copyCup(invite)}>
        <span>🔗</span>Copy
      </button>
    </div>
  );
}

// ---------- the connection ----------

const subscribeConn = (l: () => void) => {
  socket.on('connect', l);
  socket.on('disconnect', l);
  return () => {
    socket.off('connect', l);
    socket.off('disconnect', l);
  };
};

/** the server can be reached right now */
export const cupOnline = (): boolean => (preview ? preview.online : socket.connected);

/** the same, live (cups screens say "Reconnecting…" and hold their buttons otherwise) */
export const useCupOnline = (): boolean => useSyncExternalStore(subscribeConn, cupOnline, () => true);

// ---------- notifications: "Ping me when my match is ready" ----------

/** off: this phone could get pings but doesn't; install: an iPhone gets them only from the Home Screen app */
export type CupPushState = 'off' | 'install';

export interface CupPingOffer {
  state: CupPushState;
  busy: boolean;
  error: string;
  /** straight from a tap, so the phone shows its prompt */
  turnOn: () => Promise<void>;
  /** Not now: not asked again on this phone */
  close: () => void;
}

const pingSeen = (userId: string) => `cupPing.${userId}`;

/** the ping offer while my phone gets no cup pings (null: already on, can't work, said no, or switched off in Profile) */
export function useCupPing(): CupPingOffer | null {
  const userId = useCupMe()?.id ?? null;
  const [state, setState] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    let on = true;
    setState(null);
    if (preview) setState(preview.push);
    else if (userId && !pushTurnedOff(userId) && loadPref(pingSeen(userId)) !== '1') void pushState().then((s) => on && setState(s));
    return () => {
      on = false;
    };
  }, [userId]);
  if (!userId || closed || (state !== 'off' && state !== 'install')) return null;
  const close = () => {
    if (!preview) savePref(pingSeen(userId), '1');
    setClosed(true);
  };
  const turnOn = async () => {
    setBusy(true);
    setError('');
    try {
      if (preview) cupToast('Pings on (preview)');
      else await enablePush(app.auth?.token ?? null);
      setState('on');
    } catch (err) {
      setError(errorText(err));
      if ('Notification' in window && Notification.permission === 'denied') close();
    } finally {
      setBusy(false);
    }
  };
  return { state, busy, error, turnOn, close };
}

/** a cup prize was settled: my coins are read again, and a line says what I won */
function useCupPrize(auth: Auth): void {
  const { refresh } = auth;
  useEffect(
    () =>
      onCupEvent<CupPrizeEvent>('cup:prize', (e) => {
        // a part of the entries always comes, also when the day's prizes are used up
        if (e.pot) {
          void refresh();
          return cupToast(ENTRY_UI.won(e));
        }
        // the finish prize has its own small daily limit: nothing to say when it's reached
        if (!e.paid) return e.place === 0 ? undefined : cupToast("You've reached today's cup prizes. Come back tomorrow");
        void refresh();
        cupToast(e.place === 0 ? `🪙 +${formatCoins(e.coins)} coins for playing to the end of ${e.name}` : `🪙 +${formatCoins(e.coins)} coins · ${['1st', '2nd', '3rd'][e.place - 1] ?? 'Prize'} in ${e.name}`);
      }),
    [refresh],
  );
}

/** a cup's entry came back: my coins are read again, and a line says which cup and why */
function useCupEntry(auth: Auth): void {
  const { refresh } = auth;
  useEffect(
    () =>
      onCupEvent<CupEntryEvent>('cup:entry', (e) => {
        void refresh();
        cupToast(ENTRY_UI.cameBack(e));
      }),
    [refresh],
  );
}

/** App, every render: hands the login and room actions to the cups code */
export function useLiveCups(auth: Auth, actions: Actions): CupsSource {
  app.auth = auth;
  app.actions = actions;
  toaster = actions.toast;
  if (auth.user !== meUser) {
    meUser = auth.user;
    takeMe(meOf(auth.user));
  }
  useCupPrize(auth);
  useCupEntry(auth);
  return cupsSource();
}

// ---------- dev previews ----------

let previewNoteSeq = 0;

/** dev previews: a fake me, toasts on screen; with a source, everything (Home's strip and badge too) reads that source */
export function CupPreviewShell({ me: fakeMe, source, online = true, push = null, children }: {
  me: CupMe | null;
  source?: CupsSource;
  online?: boolean;
  /** pretend this phone gets no notifications */
  push?: CupPushState | null;
  children: ReactNode;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  if (source) preview = { source, online, push };
  takeMe(fakeMe);
  toaster = (text) => setNotes((prev) => [...prev.slice(-3), { key: ++previewNoteSeq, kind: 'info', text, at: Date.now() }]);
  return (
    <>
      {children}
      <Toasts notes={notes} />
    </>
  );
}

/** dev previews: a fake room around the children (its actions only toast) */
export function CupPreviewRoom({ view, children }: { view: RoomView; children: ReactNode }) {
  const value = useMemo(() => {
    const toast = (text: string) => cupToast(text);
    const actions = new Proxy({} as Actions, {
      get: (_t, key) => (key === 'toast' ? toast : async () => (toast(`${String(key)} (preview)`), true)),
    });
    return { view, actions };
  }, [view]);
  return <RoomVoteContext.Provider value={value}>{children}</RoomVoteContext.Provider>;
}

/** dev previews: the app's own game over for a fake room */
export function AppGameOver({ view }: { view: RoomView }) {
  return <GameOver view={view} onLobby={() => cupToast('Back to lobby (preview)')} />;
}

// dev only (dropped from production builds): a real table and the real Home on fake data
const PreviewTable = import.meta.env.DEV ? lazy(() => import('../games/devPreviews').then((m) => ({ default: m.TablePreview }))) : null;
const PreviewHome = import.meta.env.DEV ? lazy(() => import('../games/devPreviews').then((m) => ({ default: m.HomePreview }))) : null;

/** dev previews: a game in progress (Ludo), for the busy pill over it */
export function CupPreviewTable() {
  return PreviewTable ? (
    <Suspense fallback={null}>
      <PreviewTable />
    </Suspense>
  ) : null;
}

/** dev previews: the app's Home (signed in), for the cups strip on it */
export function CupPreviewHome() {
  return PreviewHome ? (
    <Suspense fallback={null}>
      <PreviewHome />
    </Suspense>
  ) : null;
}

// dev only (dropped from production builds): the app's player sheet and profile with trophies pinned
const PreviewCase = import.meta.env.DEV ? lazy(() => import('../components/TrophyCasePreview').then((m) => ({ default: m.TrophyCasePreview }))) : null;

/** dev previews: someone's player sheet (sheet) or my profile (profile) with a trophy case; fail: saving pins fails */
export function CupPreviewCase({ screen, fail }: { screen: 'sheet' | 'profile'; fail?: boolean }) {
  return PreviewCase ? (
    <Suspense fallback={null}>
      <PreviewCase screen={screen} fail={fail} />
    </Suspense>
  ) : null;
}

// ---------- cup voice: the connection and the admin switches ----------

/** a cup event to the server and its answer (throws with a message to show) */
export const cupRequest = <T extends object = object>(event: string, payload: object = {}): Promise<T> => request<T>(event, payload);

/** listens to a server event; returns a function that stops listening */
export function onCupEvent<T>(event: string, fn: (payload: T) => void): () => void {
  socket.on(event, fn as (...args: unknown[]) => void);
  return () => void socket.off(event, fn as (...args: unknown[]) => void);
}

/** runs after every reconnect (the server forgets cup voice with the old connection) */
export const onCupReconnect = (fn: () => void): (() => void) => onCupEvent('connect', fn);

/** live voice and cup voice are on for the app (admin switches; older servers: on) */
export const cupVoiceOnNow = (): boolean => chatOn('voice', getAppSettings()) && chatOn('cupVoice', getAppSettings());
export function useCupVoiceOn(): boolean {
  const s = useAppSettings();
  return chatOn('voice', s) && chatOn('cupVoice', s);
}

/** muted by me on this phone (from their player card): their cup voice is silent for me too */
export const cupUserMuted = (username: string): boolean => isMuted({ id: '', username });
export const onCupMuteChange = (fn: () => void): (() => void) => onMuteChange(fn);
