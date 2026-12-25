import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { setMyCoins } from './coins/wallet';
import { TYPED_EXTRA_MS } from './lib/common';
import { quietSeat } from './handoff/swap';
import { inviteCode } from './lib/invite';
import { pushPileReaction } from './lib/pileReactions';
import { request, ServerError, setRejoining, socket } from './lib/socket';
import { noteServerTime } from './lib/serverClock';
import { sfx } from './lib/sounds';
import { speak, speakLine, voiceShiftOf } from './lib/speech';
import { clearSession, clearTabSession, loadName, loadSavedSession, loadTabSession, saveName, saveSession, type Session } from './lib/storage';
import {
  chatSetOf,
  speaksQuickChat,
  THROWS,
  type Announcement,
  type ChatEvent,
  type Card,
  type ChatKind,
  type GameConfig,
  type GiftEvent,
  type GiftReceived,
  type InviteEvent,
  type PlayerPlays,
  type PluggedMove,
  type Rank,
  type RangColor,
  type Suit,
  type RoomView,
  type SazaBadge,
  type ThrowEvent,
  type GameExtra,
  type GameKind,
  type GameLooks,
  type LudoLookChoice,
  type ServerRestarting,
  SERVER_RESTART_TEXT,
  PIN_TEXT,
  ADMIN_ROOM_TEXT,
  COIN_TEXT,
  type CoinsBackEvent,
  gameInfo,
  KICKED_TEXT,
  REMOVE_VOTE,
  type RoomKickedEvent,
  type RoomMessage,
  type AdminShowBody,
} from './types';
import { isMuted, mutedMember } from './lib/mute';
import { flightOf, ownNameOf, seatOfMember } from './lib/seats';
import { openCup } from './cups/nav';
import { keepPlayed } from './cups/keepPlayed';

export interface Invite extends InviteEvent {
  key: number;
}

export type ConnStatus = 'connecting' | 'online' | 'offline';

/** a room said it needs a PIN (or the one sent was wrong): Home asks for it */
export interface PinAsk {
  code: string;
  name: string;
  wrong: boolean;
}

export interface Note {
  key: number;
  kind: Announcement['kind'] | 'error' | 'info' | 'chat' | 'forfeit';
  text: string;
  at: number;
}

/** an emoji, or a quick message, floating up the screen */
export interface Reaction {
  key: number;
  emoji: string;
  /** set for a quick message instead of an emoji */
  text?: string;
  /** the text is someone's own words, not one of the ready lines */
  typed?: boolean;
  who: string;
  at: number;
}

/** something flying from one person to another: a thrown emoji or gifted coins (member ids) */
export interface Flyer {
  key: number;
  from: string;
  to: string;
  emoji: string;
  count: number;
  /** shown where it lands, e.g. +🪙 50 */
  label?: string;
}

/** a quick message shown as a speech bubble on the sender's seat during a game */
export interface ChatBubble {
  key: number;
  from: string;
  text: string;
  /** someone's own words, not one of the ready lines */
  typed?: boolean;
  at: number;
}

type Entered = { code: string; token: string };
/** room:join answers pending when a game is running and the host has to say yes */
type JoinReply = { code: string; token?: string; pending?: boolean; askedOf?: string };

/** waiting to be let in: by the friend I asked, or the host of a game in progress */
export interface PendingWatch {
  code: string;
  name: string;
  /** the friend I asked; missing: the host */
  askedOf?: string;
}

/** a "get ready" buzz from the host */
export interface Nudged {
  key: number;
  from: string;
}

let noteSeq = 0;

/** an invite link to a different room wins over this tab's old seat */
function startSession(): Session | null {
  const s = loadTabSession();
  const invite = inviteCode();
  return s && invite && s.code !== invite ? null : s;
}

/** Connection, room state and every player action in one place */
export function useBluff() {
  const [status, setStatus] = useState<ConnStatus>(socket.connected ? 'online' : 'connecting');
  /** id of the current connection; changes only on a real reconnect, so callers can retry once per connection */
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [view, setView] = useState<RoomView | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [bubbles, setBubbles] = useState<ChatBubble[]>([]);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [replaced, setReplaced] = useState(false);
  const [pendingWatch, setPendingWatch] = useState<PendingWatch | null>(null);
  /** the host's latest "get ready" buzz to me */
  const [nudged, setNudged] = useState<Nudged | null>(null);
  const [pinAsk, setPinAsk] = useState<PinAsk | null>(null);
  const pendingRef = useRef<PendingWatch | null>(null);
  const setPending = (p: PendingWatch | null) => {
    pendingRef.current = p;
    setPendingWatch(p);
  };
  const session = useRef<Session | null>(startSession());
  const replacedRef = useRef(false);
  /** taking the seat back after a (re)connect; moves wait until it's done */
  const [rejoining, setRejoin] = useState(false);
  /** the server restarted and my game was not brought back; priced: that game cost coins */
  const [lost, setLost] = useState<{ priced: boolean } | null>(null);
  /** the server said it is restarting: a failed rejoin after it means the game is gone */
  const restartRef = useRef(false);
  /** a room left from the error screen: its updates are ignored until I rejoin it */
  const parkedRef = useRef<string | null>(null);
  // latest view for socket handlers, which are registered once
  const viewRef = useRef<RoomView | null>(null);

  const pushNote = useCallback((kind: Note['kind'], text: string) => {
    setNotes((prev) => [...prev.slice(-5), { key: ++noteSeq, kind, text, at: Date.now() }]);
  }, []);

  useEffect(() => {
    const onConnect = async () => {
      setStatus('online');
      setConnectionId(socket.id ?? null);
      const s = session.current;
      if (!s) return;
      const conn = socket.id;
      const same = () => socket.connected && socket.id === conn;
      setRejoining(true);
      setRejoin(true);
      try {
        for (let i = 0; ; i++) {
          try {
            await request('room:rejoin', { code: s.code, token: s.token });
            restartRef.current = false;
            return;
          } catch (err) {
            if (err instanceof ServerError) {
              // the room is gone (e.g. server restarted): go back home
              const v = viewRef.current;
              // a watcher dropped mid-game lost no game of their own
              const watcher = !!v?.watchers.some((w) => w.id === v.meId) && !v.seatId;
              const hadGame = v?.code === s.code && (restartRef.current || (v.phase !== 'lobby' && !watcher));
              restartRef.current = false;
              session.current = null;
              clearSession();
              viewRef.current = null;
              setView(null);
              if (hadGame) setLost({ priced: !!v?.fee });
              else if (v || !quietSeat) pushNote('error', err.message);
              return;
            }
            // no answer: try again with backoff, then start a fresh connection
            if (!same()) return;
            if (i >= 3) {
              socket.disconnect();
              socket.connect();
              return;
            }
            await new Promise((r) => window.setTimeout(r, 1000 * 2 ** i));
            if (!same()) return;
          }
        }
      } finally {
        if (socket.id === conn) {
          setRejoining(false);
          setRejoin(false);
        }
      }
    };
    const onDisconnect = () => {
      setStatus('offline');
      setRejoining(false);
      setRejoin(false);
      // the server forgets a request when the connection drops
      if (pendingRef.current) {
        pushNote('error', 'Connection dropped. Ask to join again');
        setPending(null);
      }
    };
    // the host said yes: take the seat they made for me
    const onAdmitted = async ({ code, token, name }: { code: string; token: string; name: string }) => {
      setPending(null);
      session.current = { code, token, name };
      saveSession(session.current);
      try {
        await request('room:rejoin', { code, token });
      } catch (err) {
        pushNote('error', err instanceof Error ? err.message : 'Could not join');
      }
    };
    const onDenied = ({ code, reason }: { code: string; reason?: string }) => {
      const who = pendingRef.current?.askedOf ?? 'The host';
      setPending(null);
      pushNote('error', reason ?? `${who} didn't let you into room ${code} this time`);
    };
    const onState = (raw: RoomView) => {
      if (parkedRef.current === raw.code) return;
      const v = keepPlayed(viewRef.current, raw);
      noteServerTime(v);
      viewRef.current = v;
      setView(v);
    };
    const onAnnounce = (n: Announcement) => {
      // a forfeit or a game stopped by a server error stands out from the play-by-play
      pushNote(n.forfeit ? 'forfeit' : n.error ? 'error' : n.kind, n.text);
      // tables that speak quick lines (Ludo) have no announcer voice: moves are shown, not read out
      if (n.kind !== 'room' && !speaksQuickChat(viewRef.current?.config.game)) speak(n.text);
    };
    // one place only: at the table, another player's message is a bubble on their seat; my own, a watcher's and the lobby's float up
    // shared seats: a partner's message shows on the seat they share; my own seat's (mine or my partner's) floats up
    const showLine = (v: RoomView | null, from: string, who: string, text: string, typed = false) => {
      const seat = v && v.phase !== 'lobby' ? seatOfMember(v, from) : null;
      const onSeat = !!v && !!seat && from !== v.meId && seat !== (v.seatId || v.meId);
      const line = { key: ++noteSeq, text, at: Date.now(), ...(typed && { typed, at: Date.now() + TYPED_EXTRA_MS }) };
      // a seat shows its newest line only
      if (onSeat && seat) setBubbles((prev) => [...prev.filter((b) => b.from !== seat).slice(-10), { ...line, from: seat }]);
      else setReactions((prev) => [...prev.slice(-12), { ...line, emoji: '', who }]);
    };
    // chat is shown; at tables that speak quick lines (Ludo) a quick line is also said aloud, typed lines never are
    const onChat = (c: ChatEvent) => {
      const v = viewRef.current;
      // muted by me: nothing from them reaches me
      if (mutedMember(v, c.from)) return;
      // shared seats: people by their own names, not their side's
      const who = c.from === v?.meId ? 'You' : ((v && ownNameOf(v, c.from)) ?? 'Someone');
      const set = chatSetOf(v?.config.game);
      const text = set.messages[c.index] ?? '';
      // dropped on the last play: it pops onto the pile instead of floating up
      if (c.kind === 'reaction' && c.on === 'pile') {
        pushPileReaction(set.reactions[c.index] ?? '❓', who);
        return;
      }
      if (c.kind === 'reaction') {
        setReactions((prev) => [...prev.slice(-12), { key: ++noteSeq, emoji: set.reactions[c.index] ?? '❓', who, at: Date.now() }]);
        return;
      }
      // each player in their own pitch, so you can tell who said it
      if (speaksQuickChat(v?.config.game)) {
        // each game's spoken lines carry their Hindi words and a mood
        const line = set.voice?.[c.index];
        if (line) speakLine(line, text, voiceShiftOf(c.from));
        else speak(text, false, voiceShiftOf(c.from));
      }
      showLine(v, c.from, who, text);
    };
    // a typed line shows like a ready one (a ready line comes as chat too, so it's skipped here)
    const onTyped = (m: RoomMessage) => {
      const v = viewRef.current;
      if (!v || m.quick || m.big || mutedMember(v, m.from)) return;
      const mine = m.from === v.meId;
      if (!mine && isMuted({ id: m.from, username: m.username })) return;
      showLine(v, m.from, mine ? 'You' : (ownNameOf(v, m.from) ?? m.name), m.text, true);
    };
    const onThrow = (t: ThrowEvent) => {
      if (mutedMember(viewRef.current, t.from)) return;
      const fly = () => setFlyers((prev) => [...prev.slice(-8), { key: ++noteSeq, ...flightOf(viewRef.current, t.from, t.to), emoji: THROWS[t.index] ?? '❓', count: 1 }]);
      // several sent together take off one after another
      if (t.delay) window.setTimeout(fly, t.delay);
      else fly();
    };
    const onGift = (g: GiftEvent) => {
      setFlyers((prev) => [...prev.slice(-8), { key: ++noteSeq, ...flightOf(viewRef.current, g.from, g.to), emoji: '🪙', count: 5, label: `+🪙 ${g.amount}` }]);
    };
    const onGiftReceived = (g: GiftReceived) => pushNote('info', `🎁 ${g.fromName} sent you 🪙 ${g.amount}`);
    // I'm not at that table any more, and its price came back
    const onCoinsBack = (e: CoinsBackEvent) => pushNote('info', COIN_TEXT.yours(gameInfo(e.game).name, e.coins));
    // the server is shutting down for a deploy; the app reconnects and takes the seat back
    const onRestarting = (r?: Partial<ServerRestarting>) => {
      restartRef.current = true;
      if (viewRef.current) pushNote('info', r?.text || SERVER_RESTART_TEXT.en);
    };
    const onReplaced = () => {
      replacedRef.current = true;
      setReplaced(true);
    };
    const onKicked = ({ code, admin, vote, banMin, forfeit, cup }: RoomKickedEvent) => {
      const cupCode = viewRef.current?.cupMatch?.code ?? null;
      session.current = null;
      clearSession();
      viewRef.current = null;
      setView(null);
      // a cup closed its match room (match settled, host ended the cup…): its reason, and back to the cup's page
      if (cup) {
        pushNote('info', cup);
        if (cupCode) openCup(cupCode);
      }
      // an admin closed the room or removed me: said plainly
      else if (admin) pushNote('error', ADMIN_ROOM_TEXT[admin]);
      // voted out: the ban wait, and the forfeit line when it counted as one
      else if (vote) {
        pushNote('error', KICKED_TEXT.vote(code, banMin ?? REMOVE_VOTE.banMs / 60_000));
        if (forfeit) pushNote('info', KICKED_TEXT.forfeit);
      } else pushNote('error', KICKED_TEXT.host(code));
    };
    // one invite per friend; a newer one replaces the older
    const onInvite = (i: InviteEvent) => {
      setInvites((prev) => [...prev.filter((x) => x.fromId !== i.fromId), { ...i, key: ++noteSeq }]);
    };
    // the host buzzed: vibrate (Android), a ring, and the lobby shows who is waiting
    const onNudged = ({ from }: { from: string }) => {
      navigator.vibrate?.([200, 100, 200, 100, 300]);
      sfx.nudge();
      setNudged({ key: ++noteSeq, from });
    };
    // phones pause sockets in the background; reconnect as soon as the app is visible again
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !socket.connected && !replacedRef.current) socket.connect();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('state', onState);
    socket.on('announce', onAnnounce);
    socket.on('chat', onChat);
    socket.on('room:msg', onTyped);
    socket.on('throw', onThrow);
    socket.on('gift', onGift);
    socket.on('gift:received', onGiftReceived);
    socket.on('coins:back', onCoinsBack);
    socket.on('session:replaced', onReplaced);
    socket.on('room:kicked', onKicked);
    socket.on('invite', onInvite);
    socket.on('watch:admitted', onAdmitted);
    socket.on('watch:denied', onDenied);
    socket.on('room:nudged', onNudged);
    socket.on('server:restarting', onRestarting);
    document.addEventListener('visibilitychange', onVisible);
    if (socket.connected) void onConnect();
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('state', onState);
      socket.off('announce', onAnnounce);
      socket.off('chat', onChat);
      socket.off('room:msg', onTyped);
      socket.off('throw', onThrow);
      socket.off('gift', onGift);
      socket.off('gift:received', onGiftReceived);
      socket.off('coins:back', onCoinsBack);
      socket.off('room:kicked', onKicked);
      socket.off('invite', onInvite);
      socket.off('watch:admitted', onAdmitted);
      socket.off('watch:denied', onDenied);
      socket.off('session:replaced', onReplaced);
      socket.off('room:nudged', onNudged);
      socket.off('server:restarting', onRestarting);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [pushNote]);

  const run = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | null> => {
      try {
        return await fn();
      } catch (err) {
        pushNote('error', err instanceof Error ? err.message : 'Something went wrong');
        return null;
      }
    },
    [pushNote],
  );

  const actions = useMemo(() => {
    const enter = (res: Entered, name: string) => {
      parkedRef.current = null;
      session.current = { code: res.code, token: res.token, name };
      saveSession(session.current);
      saveName(name);
    };
    // a cup match room: the server gave up my old room's seat to seat me there
    const intoCupRoom = (res: Entered) => {
      if (viewRef.current && viewRef.current.code !== res.code) {
        session.current = null;
        clearSession();
        viewRef.current = null;
        setView(null);
      }
      enter(res, loadName());
    };
    // an emoji or a ready line: when it cost coins, the answer says what I have left
    const talk = async (event: 'chat:send' | 'chat:throw' | 'chat:throwAll' | 'chat:throwBack' | 'room:sound' | 'room:big' | 'extra:buy', payload: object) => {
      const res = await request<{ coins?: number }>(event, payload);
      if (typeof res.coins === 'number') setMyCoins(res.coins);
      return res;
    };
    // the price on my screen goes along: if it went up since, the server asks me to tap again
    const shownFee = () => ({ fee: viewRef.current?.fee ?? 0 });
    // the settings version on my screen goes along too (older servers send none): changed since, the server says to look again
    const shownRev = () => (typeof viewRef.current?.configRev === 'number' ? { rev: viewRef.current.configRev } : {});
    return {
      create: (name: string, game?: GameKind) => run(async () => enter(await request<Entered>('room:create', { name, ...(game && { game }) }), name)),
      join: (code: string, name: string, pin?: string) =>
        run(async () => {
          let res: JoinReply;
          try {
            res = await request<JoinReply>('room:join', { code, name, ...(pin && { pin }) });
          } catch (err) {
            // a locked room: ask for its PIN instead of a toast
            if (err instanceof ServerError && (err.message === PIN_TEXT.needed || err.message === PIN_TEXT.wrong)) {
              setPinAsk({ code, name, wrong: err.message === PIN_TEXT.wrong });
              return;
            }
            throw err;
          }
          setPinAsk(null);
          if (res.pending) setPending({ code: res.code, name });
          else enter({ code: res.code, token: res.token! }, name);
        }),
      cancelWatch: () => {
        setPending(null);
        void request('room:cancelRequest').catch(() => undefined);
      },
      admit: (requestId: string, accept: boolean) => run(() => request('room:admit', { requestId, accept })),
      rejoinSaved: () =>
        run(async () => {
          const s = loadSavedSession();
          if (!s) return;
          parkedRef.current = null;
          try {
            await request('room:rejoin', { code: s.code, token: s.token });
          } catch (err) {
            if (err instanceof ServerError) clearSession();
            throw err;
          }
          session.current = s;
          saveSession(s);
        }),
      leave: () =>
        run(async () => {
          await request('room:leave');
          session.current = null;
          clearSession();
          viewRef.current = null;
          setView(null);
        }),
      kick: (memberId: string) => run(() => request('room:kick', { memberId })),
      /** admin Rooms: watch any room (no PIN, no host's yes); true once I'm in */
      adminWatch: async (code: string, name: string) =>
        (await run(async () => enter(await request<Entered>('admin:watch', { code }), name))) !== null,
      /** an admin who came in from the Admin section: show me to everyone as a watcher, or hide me again */
      adminShow: (on: boolean) => run(() => request('admin:show', { on } satisfies AdminShowBody)),
      /** cups: my seat in my match's room (the server opens it if needed); true once I'm in */
      cupPlay: async (id: string, match: string) => (await run(async () => intoCupRoom(await request<Entered>('cup:play', { id, match })))) !== null,
      /** cups: watch a match (board: one board of a team match); true once I'm in */
      cupWatch: async (id: string, match: string, board?: number) =>
        (await run(async () => intoCupRoom(await request<Entered>('cup:watch', { id, match, ...(board !== undefined && { board }) })))) !== null,
      /** the PIN sheet was closed */
      clearPinAsk: () => setPinAsk(null),
      /** host: lock the room with a 4-digit PIN, change it, or unlock it (null) */
      setPin: (pin: string | null) => run(() => request('room:pin', { pin })),
      /** start a vote to remove someone; my yes counts */
      voteRemove: (target: string) => run(() => request('room:voteRemove', { target })),
      vote: (yes: boolean) => run(() => request('room:vote', { yes })),
      /** host: remove (yes) or keep (no) the person everyone voted out */
      voteApprove: (yes: boolean) => run(() => request('room:voteApprove', { yes })),
      /** host: let watchers chat and talk, or mute them */
      setWatchTalk: (on: boolean) => run(() => request('room:watchTalk', { on })),
      /** host: a bot takes a free seat */
      addBot: () => run(() => request('room:addBot')),
      /** asks a friend to let me into their room (to play or watch); I get in when they say yes */
      joinFriend: async (userId: string, watch: boolean, name: string) =>
        (await run(async () => {
          const res = await request<JoinReply>('friend:join', { userId, watch });
          // the server gave up my old seat to take this one
          if (viewRef.current && viewRef.current.code !== res.code) {
            session.current = null;
            clearSession();
            viewRef.current = null;
            setView(null);
          }
          if (res.pending) setPending({ code: res.code, name, askedOf: res.askedOf });
          else enter({ code: res.code, token: res.token! }, name);
        })) !== null,
      /** the server's answer (pushed: the friend was offline and got a phone notification), or null if it failed */
      invite: (userId: string) => run(() => request<InviteAck>('friend:invite', { userId })),
      dismissInvite: (key: number) => setInvites((prev) => prev.filter((i) => i.key !== key)),
      acceptInvite: (inv: Invite, name: string) =>
        run(async () => {
          setInvites((prev) => prev.filter((i) => i.key !== inv.key));
          const current = viewRef.current;
          if (current?.code === inv.code) return;
          // leave the current room first; the server refuses mid-game
          if (current) {
            try {
              await request('room:leave');
            } catch (err) {
              throw err instanceof ServerError ? new Error('Finish your current game first') : err;
            }
            session.current = null;
            clearSession();
            viewRef.current = null;
            setView(null);
          }
          let res: JoinReply;
          try {
            res = await request<JoinReply>('room:join', { code: inv.code, name, ...(inv.pin && { pin: inv.pin }) });
          } catch (err) {
            // the room got a PIN (or a new one) after the invite: ask for it, like join()
            if (err instanceof ServerError && (err.message === PIN_TEXT.needed || err.message === PIN_TEXT.wrong)) {
              setPinAsk({ code: inv.code, name, wrong: err.message === PIN_TEXT.wrong });
              return;
            }
            throw err;
          }
          setPinAsk(null);
          if (res.pending) setPending({ code: res.code, name });
          else enter({ code: res.code, token: res.token! }, name);
        }),
      setConfig: (config: GameConfig) => run(() => request('room:config', { ...config, ...shownRev() })),
      start: () => run(() => request('room:start', { ...shownFee(), ...shownRev() })),
      /** lobby: ready to start, or not yet (the host starts once everyone is ready) */
      setReady: (ready: boolean) => run(() => request('room:ready', { ready })),
      /** host: buzz everyone not ready yet; the count buzzed, or null (cooldown, everyone ready) */
      nudge: async () => (await run(() => request<{ count: number }>('room:nudge')))?.count ?? null,
      /** the buzz banner was seen */
      clearNudge: () => setNudged(null),
      toLobby: () => run(() => request('room:lobby')),
      rematch: () => run(() => request('room:rematch', { ...shownFee(), ...shownRev() })),
      endGame: () => run(() => request('room:end')),
      /** game over: everything one player put down and still held, for the lie reveal; errors are shown where it was asked */
      playsOf: (playerId: string) => request<PlayerPlays>('room:plays', { playerId }),
      /** game over with Saza on: the winner swaps the loser's badge */
      pickSaza: (badge: SazaBadge) => run(() => request('room:saza', { badge })),
      makeHost: (memberId: string) => run(() => request('room:host', { memberId })),
      /** the co-host (COHOST): the host gives it, moves it or takes it back (null); the co-host passes it on or gives it up (null) */
      setCoHost: (memberId: string | null) => run(() => request('room:cohost', { memberId })),
      // memberId: the host moving someone else; omitted for yourself
      setWatching: (watching: boolean, memberId?: string) => run(() => request('room:watch', { watching, memberId })),
      /** shield: 🔒 Card Shield, nobody can call or peek at this play */
      play: async (cardIds: string[], rank?: Rank, shield = false) =>
        (await run(() => request('game:play', { cardIds, rank, ...(shield && { shield: true }) }))) !== null,
      pass: () => run(() => request('game:pass')),
      bluff: (playId: string, cardIndex?: number, bet = 0) => run(() => request('game:bluff', { playId, cardIndex, bet })),
      /** the card comes back only to me; null if the peek was refused */
      peek: async (playId: string, cardIndex: number) =>
        (await run(() => request<{ card: Card }>('game:peek', { playId, cardIndex })))?.card ?? null,
      /** Crazy 7: put one card on the pile */
      /** suit: the suit named with a J (power cards) */
      c7Play: async (cardId: string, suit?: Suit) => (await run(() => request('c7:play', { cardId, ...(suit && { suit }) }))) !== null,
      /** Rang: color names the colour for a wild; targetId picks who to swap hands with for a 7 (7-0 on) */
      /** extraIds: doubles, the other cards of the same number put down with it (the last one ends on top) */
      rangPlay: async (cardId: string, color?: RangColor, targetId?: string, extraIds?: string[]) =>
        (await run(() => request('rang:play', { cardId, ...(color && { color }), ...(targetId && { targetId }), ...(extraIds?.length && { extraIds }) }))) !== null,
      rangPick: () => run(() => request('rang:pick')),
      rangPass: () => run(() => request('rang:pass')),
      rangCall: () => run(() => request('rang:call')),
      rangChallenge: () => run(() => request('rang:challenge')),
      /** a registry game's move (Ludo and every game after it) */
      gameMove: async (move: PluggedMove) => (await run(() => request('game:move', move))) !== null,
      /** a real-time move (Fruit, Spikes): routine rejections (late strike, a burst of moves, the countdown) stay quiet */
      gameMoveQuiet: (move: PluggedMove) =>
        request('game:move', move).then(
          () => true,
          (err: unknown) => {
            const msg = err instanceof Error ? err.message : '';
            if (!QUIET_MOVE_ERRORS.some((q) => msg.startsWith(q))) pushNote('error', msg || 'Something went wrong');
            return false;
          },
        ),
      /** a move whose refusal the table shows itself (Word Grid Hunt): null when taken, else the server's reason; no toast */
      gameMoveTry: (move: PluggedMove): Promise<string | null> =>
        request('game:move', move).then(
          () => null,
          (err: unknown) => (err instanceof Error && err.message) || 'Something went wrong',
        ),
      /** my Ludo looks for the room (gotis and dice everyone sees, the board when I host); quiet on older servers */
      ludoLook: (look: LudoLookChoice) => void request('ludo:look', look).catch(() => undefined),
      /** my picks for every game's looks (My looks); quiet on older servers */
      gameLooks: (looks: GameLooks) => void request('game:looks', looks).catch(() => undefined),
      /** Crazy 7: pick a card, or take the 7 penalty when one waits */
      c7Pick: () => run(() => request('c7:pick')),
      c7Pass: () => run(() => request('c7:pass')),
      /** Crazy 7: say "last card" */
      c7Call: () => run(() => request('c7:call')),
      shuffleTeams: () => run(() => request('room:teams')),
      moveToSlot: (slot: number) => run(() => request('room:slot', { slot })),
      /** shared seats: move myself to a side with room; the host shuffles the pairs */
      moveToSide: (side: number) => run(() => request('room:side', { side })),
      shufflePairs: () => run(() => request('room:pairs')),
      askSwap: (memberId: string) => run(() => request('room:swap', { memberId })),
      answerSwap: (memberId: string, accept: boolean) => run(() => request('room:swapAnswer', { memberId, accept })),
      chat: (kind: ChatKind, index: number) => run(() => talk('chat:send', { kind, index })),
      /** an emoji dropped on the last play (hold the pile) */
      reactOnPile: (index: number) => run(() => talk('chat:send', { kind: 'reaction', index, on: 'pile' })),
      /** throw an emoji at someone in the room; everyone sees it fly */
      throwAt: (memberId: string, index: number) => run(() => talk('chat:throw', { to: memberId, index })),
      // paid extras: the price is what this app showed; true once it's paid and done
      sound: (index: number, price: number) => run(async () => (await talk('room:sound', { index, price }), true)),
      big: (text: string, price: number) => run(async () => (await talk('room:big', { text, price }), true)),
      /** one emoji at everyone at the table; the price is for all of them */
      throwAll: (index: number, price: number) => run(async () => (await talk('chat:throwAll', { index, price }), true)),
      /** three of what just hit me fly back */
      throwBack: (price: number, to: string) => run(async () => (await talk('chat:throwBack', { price, to }), true)),
      buyExtra: (kind: GameExtra, price: number) => run(async () => (await talk('extra:buy', { kind, price }), true)),
      /** a recorded voice note for everyone else in the room; errors come back to the mic button */
      dropFlyer: (key: number) => setFlyers((prev) => prev.filter((f) => f.key !== key)),
      reclaim: () => {
        replacedRef.current = false;
        setReplaced(false);
        socket.connect();
      },
      toast: (text: string) => pushNote('info', text),
      /** error screen: show Home without leaving the room; Home offers Rejoin */
      goHome: () => {
        const v = viewRef.current;
        if (v) parkedRef.current = v.code;
        session.current = null;
        clearTabSession();
        viewRef.current = null;
        setView(null);
      },
      /** the lost-game card was closed */
      clearLost: () => setLost(null),
    };
  }, [run, pushNote]);

  return { status, connectionId, view, notes, reactions, bubbles, flyers, invites, replaced, pendingWatch, nudged, rejoining, lost, pinAsk, actions };
}

export type Actions = ReturnType<typeof useBluff>['actions'];

/** real-time games' everyday move rejections, never toasted */
const QUIET_MOVE_ERRORS = ['Wait for the countdown', 'Too late', 'That swipe is ahead', "Time's up", 'Already sliced', 'Nothing to slice', 'Too quick', "Can't go that way", "You're out", 'Too fast, slow down', 'Wait for the item', 'You already struck', 'The game is over', 'The race is over', "You've already finished"];

/** friend:invite's answer */
export interface InviteAck {
  /** the friend was offline: a notification went to their phone */
  pushed?: boolean;
}
