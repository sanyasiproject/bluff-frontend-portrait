// Live cups state for the screens: a cup followed while it's shown, my cups list and badge, the ready / invite alerts, and ▶ Play
import { useCallback, useSyncExternalStore } from 'react';
import type { CupCallEvent, CupCard, CupInviteEvent, CupMineEvent, CupReadyEvent, CupSoonEvent, CupView, GameKind, MyCupsResponse } from '../types';
import { cupOnline, cupToast, noteServerNow, prefetchGame, serverNow, sfx, useRoomBits } from './kit';
import type { CupsSource } from './source';

const errText = (err: unknown) => (err instanceof Error && err.message ? err.message : 'Something went wrong');

// ---------- older servers: the newer fields filled in ----------

/** a cup view with every newer field present (members, tables' gameId / here, hold, stops, tiebreak, username, byAverage) */
export function fixCup(cup: CupView): CupView {
  const teams = cup.teams ?? [];
  return {
    ...cup,
    teams,
    feed: cup.feed ?? [],
    tables: cup.tables ?? {},
    gone: cup.gone ?? [],
    members: cup.members ?? Object.fromEntries((cup.sides ?? []).map((s) => [s, teams.find((t) => t.id === s)?.members ?? [s]])),
    entrants: (cup.entrants ?? []).map((e) => (e.username === undefined ? { ...e, username: '' } : e)),
    stages: (cup.stages ?? []).map((s) => (s.byAverage === undefined ? { ...s, byAverage: false } : s)),
    matches: (cup.matches ?? []).map((m) => ({
      ...m,
      hold: m.hold ?? null,
      stops: m.stops ?? 0,
      tiebreak: m.tiebreak ?? null,
      tables: (m.tables ?? []).map((t) => (t.gameId === undefined || t.here === undefined ? { ...t, gameId: t.gameId ?? null, here: t.here ?? [] } : t)),
    })),
  };
}

const fixCard = (c: CupCard): CupCard => (c.next === undefined ? { ...c, next: null } : c);
const fixMine = (d: MyCupsResponse): MyCupsResponse => ({ ...d, cups: (d.cups ?? []).map(fixCard), trophies: d.trophies ?? [], friends: (d.friends ?? []).map(fixCard) });

/** my match in this cup is ready: its table starts downloading now (once per match; no engine here, it isn't in the first download) */
const prefetched = new Set<string>();
function prefetchMine(source: CupsSource, cup: CupView): void {
  const meId = source.me()?.id;
  if (!meId) return;
  const side = Object.entries(cup.members ?? {}).find(([, ids]) => ids.includes(meId))?.[0] ?? null;
  const next = side ? cup.matches.find((m) => m.status === 'ready' && m.slots.some((x) => x.side === side) && !(m.absent ?? []).includes(side)) : null;
  if (!next || prefetched.has(`${cup.id}:${next.id}`)) return;
  prefetched.add(`${cup.id}:${next.id}`);
  prefetchGame(next.game?.game);
}

/** a value with listeners; starts on the first listener and stops a moment after the last (so switching screens doesn't close and reopen) */
interface Store<T> {
  get(): T;
  set(next: T): void;
  subscribe(l: () => void): () => void;
}

const STOP_AFTER_MS = 1500;

function makeStore<T>(initial: T, start: (store: Store<T>) => () => void): Store<T> {
  let value = initial;
  let stop: (() => void) | null = null;
  let stopTimer: number | undefined;
  const listeners = new Set<() => void>();
  const store: Store<T> = {
    get: () => value,
    set: (next) => {
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe: (l) => {
      listeners.add(l);
      window.clearTimeout(stopTimer);
      if (!stop) stop = start(store);
      return () => {
        listeners.delete(l);
        if (listeners.size > 0) return;
        window.clearTimeout(stopTimer);
        stopTimer = window.setTimeout(() => {
          if (listeners.size > 0 || !stop) return;
          stop();
          stop = null;
        }, STOP_AFTER_MS);
      };
    },
  };
  return store;
}

const noSubscribe = () => () => undefined;

// ---------- one cup, followed while shown ----------

export interface CupViewState {
  cup: CupView | null;
  /** the last failure (not found, no connection); the cup stays as last seen */
  error: string | null;
  loading: boolean;
}

const IDLE: CupViewState = { cup: null, error: null, loading: false };
const cupStores = new WeakMap<CupsSource, Map<string, Store<CupViewState>>>();

/** a newer view wins; an older one (a late answer) is dropped */
function takeCup(source: CupsSource, store: Store<CupViewState>, raw: CupView): void {
  const had = store.get().cup;
  if (had && had.id === raw.id && raw.now < had.now) return;
  noteServerNow(raw.now);
  const cup = fixCup(raw);
  store.set({ cup, error: null, loading: false });
  prefetchMine(source, cup);
  noteLine(source, cup);
}

// ---------- open cups: ▶ Play now ----------

/** open cups where I'm waiting for a game: the next one there seats me by itself */
const inLine = new Set<string>();

/** a view of an open cup says whether I'm still waiting (or just got my game) */
function noteLine(source: CupsSource, cup: CupView): void {
  const meId = source.me()?.id;
  if (!meId || cup.settings.format !== 'open') return;
  if (cup.waiting?.some((w) => w.id === meId)) inLine.add(cup.id);
  else if (!cup.matches.some((m) => m.status === 'ready' && m.slots.some((s) => s.side === meId))) inLine.delete(cup.id);
}

/** true once per game: I asked for it with ▶ Play now, so its table opens by itself */
export const takeLine = (cupId: string): boolean => inLine.delete(cupId);
export const isInLine = (cupId: string): boolean => inLine.has(cupId);

/** ▶ Play now in an open cup (on) or stop waiting (off); false if refused (the reason is toasted) */
export async function queueCup(source: CupsSource, cupId: string, on: boolean): Promise<boolean> {
  try {
    if (on) inLine.add(cupId);
    primeCup(source, await source.queue(cupId, on));
    return true;
  } catch (err) {
    inLine.delete(cupId);
    cupToast(errText(err));
    return false;
  }
}

function openInto(source: CupsSource, code: string, store: Store<CupViewState>): void {
  source.open(code).then(
    (cup) => takeCup(source, store, cup),
    // offline: still loading (the last view stays); the reconnect opens it again
    (err) => store.set(cupOnline() ? { ...store.get(), error: errText(err), loading: false } : { ...store.get(), error: null, loading: true }),
  );
}

function cupStore(source: CupsSource, code: string): Store<CupViewState> {
  let byCode = cupStores.get(source);
  if (!byCode) cupStores.set(source, (byCode = new Map()));
  const known = byCode.get(code);
  if (known) return known;
  const store = makeStore<CupViewState>({ cup: null, error: null, loading: true }, (st) => {
    openInto(source, code, st);
    const offUpdate = source.onUpdate((cup) => {
      if (cup.code === code || cup.id === st.get().cup?.id) takeCup(source, st, cup);
    });
    // the server forgets followers when the socket drops: open it again on every reconnect
    const offAgain = source.onReconnect?.(() => openInto(source, code, st));
    return () => {
      offUpdate();
      offAgain?.();
      const id = st.get().cup?.id;
      if (id) source.close(id);
    };
  });
  byCode.set(code, store);
  return store;
}

/** a cup by its code, live (cup:update) while shown, read again after a reconnect */
export function useCupView(source: CupsSource, code: string | null): CupViewState & { reload: () => void } {
  const store = code ? cupStore(source, code) : null;
  const subscribe = useCallback((l: () => void) => (store ? store.subscribe(l) : noSubscribe()), [store]);
  const state = useSyncExternalStore(subscribe, () => store?.get() ?? IDLE, () => store?.get() ?? IDLE);
  const reload = useCallback(() => {
    if (store && code) openInto(source, code, store);
  }, [store, source, code]);
  return { ...state, reload };
}

/** a cup I just made or joined: its page shows it at once */
export function primeCup(source: CupsSource, cup: CupView): void {
  takeCup(source, cupStore(source, cup.code), cup);
}

/** joins a cup by its code, paying the entry shown (0: free); false if refused (the reason is toasted; its page still opens to say more) */
export async function joinCup(source: CupsSource, code: string, entry = 0): Promise<boolean> {
  try {
    const cup = await source.join(code, entry);
    primeCup(source, cup);
    cupToast(`You're in ${cup.settings.name}!`);
    return true;
  } catch (err) {
    cupToast(errText(err));
    return false;
  }
}

// ---------- my cups ----------

export interface MyCupsState {
  data: MyCupsResponse | null;
  error: string | null;
  loading: boolean;
  /** the newest cup:mine counts, until my list is read again */
  counts: CupMineEvent | null;
}

const POLL_MS = 60_000;
const BURST_MS = 1200;
const NONE: MyCupsState = { data: null, error: null, loading: false, counts: null };
const mineStores = new WeakMap<CupsSource, { store: Store<MyCupsState>; refresh: () => void }>();

function mineStore(source: CupsSource) {
  const known = mineStores.get(source);
  if (known) return known;
  let forId: string | null = null;
  let busy = false;
  let again = false;
  const store = makeStore<MyCupsState>({ data: null, error: null, loading: true, counts: null }, (st) => {
    refresh();
    let burst: number | undefined;
    const soon = () => {
      window.clearTimeout(burst);
      burst = window.setTimeout(refresh, BURST_MS);
    };
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    // unfinished cups move on their own: look again now and then while one is on
    const poll = window.setInterval(() => {
      const { cups = [], friends = [] } = st.get().data ?? {};
      if (!document.hidden && (friends.length > 0 || cups.some((c) => c.status === 'lobby' || c.status === 'running'))) refresh();
    }, POLL_MS);
    // read again on connect, on cup changes, alerts and cup:mine (whose counts show at once)
    const offs = [
      source.onUpdate(soon),
      source.onReady?.(refresh),
      source.onInvited?.(soon),
      source.onFriends?.(soon),
      source.onMine?.((counts) => {
        st.set({ ...st.get(), counts });
        soon();
      }),
      source.onReconnect?.(refresh),
    ];
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(burst);
      window.clearInterval(poll);
      offs.forEach((off) => off?.());
      document.removeEventListener('visibilitychange', onVisible);
    };
  });
  function refresh(): void {
    const meNow = source.me();
    if (!meNow) {
      forId = null;
      store.set(NONE);
      return;
    }
    if (busy) {
      again = true;
      return;
    }
    // another account: forget the old list first
    if (forId !== meNow.id) {
      forId = meNow.id;
      store.set({ data: null, error: null, loading: true, counts: null });
    }
    busy = true;
    const asked = serverNow();
    source
      .mine()
      .then(
        (raw) => {
          if (forId !== meNow.id) return;
          const data = fixMine(raw);
          store.set({ data, error: null, loading: false, counts: null });
          settleAlerts(source, data, asked);
        },
        (err) => forId === meNow.id && store.set({ ...store.get(), error: errText(err), loading: false }),
      )
      .finally(() => {
        busy = false;
        if (again) {
          again = false;
          refresh();
        }
      });
  }
  const entry = { store, refresh };
  mineStores.set(source, entry);
  return entry;
}

/** my cups and trophies (GET /api/me/cups), fresh on connect, on cup updates and when a match of mine is ready; null source: nothing */
export function useMyCups(source: CupsSource | null): MyCupsState & { refresh: () => void } {
  const entry = source ? mineStore(source) : null;
  const subscribe = useCallback((l: () => void) => (entry ? entry.store.subscribe(l) : noSubscribe()), [entry]);
  const state = useSyncExternalStore(subscribe, () => entry?.store.get() ?? NONE, () => entry?.store.get() ?? NONE);
  return { ...state, refresh: entry?.refresh ?? (() => undefined) };
}

/** my cups as last read, without asking the server again (null: not read yet) */
export const peekMyCups = (source: CupsSource): MyCupsResponse | null => mineStores.get(source)?.store.get().data ?? null;

/** how many of my matches are ready to play (the Cups badge) */
export const myReadyCount = (data: MyCupsResponse | null): number => data?.cups.filter((c) => c.mine === 'ready').length ?? 0;

/** the Cups badge: my matches ready to play (cup:mine's count while it's the newest, else my list) */
export function useCupBadge(source: CupsSource | null): number {
  const { data, counts } = useMyCups(source);
  return counts ? counts.ready : myReadyCount(data);
}

// ---------- alerts: a match of mine is ready, a friend invites me, a cup starts soon, someone wants a game ----------

/** a ready match waiting for me (later: its popup was put off; the Home strip and the in-game pill still show it), a friend's invite,
 *  a cup of mine about to start, or someone in my open cup looking for a game */
export type CupAlert =
  | { key: number; kind: 'ready'; ready: CupReadyEvent; later: boolean; at: number }
  | { key: number; kind: 'invite'; invite: CupInviteEvent; at: number }
  | { key: number; kind: 'soon'; soon: CupSoonEvent; at: number }
  | { key: number; kind: 'call'; call: CupCallEvent; at: number };
export type CupReadyAlert = Extract<CupAlert, { kind: 'ready' }>;

/** "Ravi wants a game" is old news after this long */
const CALL_MS = 3 * 60_000;
/** a start or meeting time is still worth saying this long after it */
const SOON_MS = 3 * 60_000;

let alertSeq = 0;
const alertStores = new WeakMap<CupsSource, Store<CupAlert[]>>();

const sameMatch = (a: CupAlert, cupId: string, matchId?: string) => a.kind === 'ready' && a.ready.cupId === cupId && (!matchId || a.ready.match.id === matchId);

function alertStore(source: CupsSource): Store<CupAlert[]> {
  const known = alertStores.get(source);
  if (known) return known;
  const store = makeStore<CupAlert[]>([], (st) => {
    const offReady = source.onReady?.((ready) => {
      sfx.nudge();
      prefetchGame(ready.match.game);
      // a nudge sends it again: it pops up again even if it was put off
      st.set([...st.get().filter((a) => !sameMatch(a, ready.cupId, ready.match.id)), { key: ++alertSeq, kind: 'ready', ready, later: false, at: serverNow() }]);
    });
    const offInvite = source.onInvited?.((invite) => {
      sfx.turn();
      st.set([...st.get().filter((a) => !(a.kind === 'invite' && a.invite.cupId === invite.cupId)), { key: ++alertSeq, kind: 'invite', invite, at: serverNow() }]);
    });
    const offSoon = source.onSoon?.((soon) => {
      sfx.nudge();
      st.set([...st.get().filter((a) => !(a.kind === 'soon' && a.soon.cupId === soon.cupId)), { key: ++alertSeq, kind: 'soon', soon, at: serverNow() }]);
    });
    const offCall = source.onCall?.((call) => {
      sfx.turn();
      st.set([...st.get().filter((a) => !(a.kind === 'call' && a.call.cupId === call.cupId)), { key: ++alertSeq, kind: 'call', call, at: serverNow() }]);
    });
    // a followed cup says the match is over or gone (or the cup itself has started, or is over): its alerts go
    const offUpdate = source.onUpdate((cup) => {
      const list = st.get();
      const keep = list.filter((a) => {
        if (a.kind === 'ready') return a.ready.cupId !== cup.id || cup.matches.some((m) => m.id === a.ready.match.id && (m.status === 'ready' || m.status === 'live'));
        if (a.kind === 'soon') return a.soon.cupId !== cup.id || cup.status === (a.soon.open ? 'running' : 'lobby');
        if (a.kind === 'call') return a.call.cupId !== cup.id || !!cup.waiting?.some((w) => w.id === a.call.fromId);
        return true;
      });
      if (keep.length !== list.length) st.set(keep);
    });
    return () => {
      offReady?.();
      offInvite?.();
      offSoon?.();
      offCall?.();
      offUpdate();
    };
  });
  alertStores.set(source, store);
  return store;
}

/** my list, asked for at `asked`: ready alerts of cups that no longer need me go */
function settleAlerts(source: CupsSource, data: MyCupsResponse, asked: number): void {
  const store = alertStores.get(source);
  const list = store?.get() ?? [];
  const keep = list.filter((a) => {
    if (a.kind !== 'ready' || a.at > asked) return true;
    const card = data.cups.find((c) => c.id === a.ready.cupId);
    return !card || card.mine === 'ready' || card.mine === 'playing';
  });
  if (store && keep.length !== list.length) store.set(keep);
}

/** cup:ready and cup:invited waiting to be answered (newest last) */
export function useCupAlerts(source: CupsSource): {
  alerts: CupAlert[];
  dismiss: (key: number) => void;
  /** Later: the popup goes; the match stays on the Home strip and the in-game pill */
  later: (keys: number[]) => void;
  /** played, opened or over: the match's alert goes (a cup's every ready alert without a match id) */
  drop: (cupId: string, matchId?: string) => void;
} {
  const store = alertStore(source);
  const alerts = useSyncExternalStore(store.subscribe, store.get, store.get);
  const dismiss = useCallback((key: number) => store.set(store.get().filter((a) => a.key !== key)), [store]);
  const later = useCallback((keys: number[]) => store.set(store.get().map((a) => (a.kind === 'ready' && keys.includes(a.key) ? { ...a, later: true } : a))), [store]);
  const drop = useCallback(
    (cupId: string, matchId?: string) => {
      const list = store.get();
      if (list.some((a) => sameMatch(a, cupId, matchId))) store.set(list.filter((a) => !sameMatch(a, cupId, matchId)));
    },
    [store],
  );
  return { alerts, dismiss, later, drop };
}

/** ready alerts still worth showing (not past their deadline), soonest deadline first */
export const readyAlerts = (alerts: CupAlert[], now: number): CupReadyAlert[] =>
  alerts
    .filter((a): a is CupReadyAlert => a.kind === 'ready' && (!a.ready.deadline || a.ready.deadline > now))
    .sort((a, b) => (a.ready.deadline ?? Infinity) - (b.ready.deadline ?? Infinity));

/** the newest start or call still worth showing */
export const freshAlert = (alerts: CupAlert[], now: number): Extract<CupAlert, { kind: 'soon' | 'call' }> | null =>
  alerts
    .filter((a): a is Extract<CupAlert, { kind: 'soon' | 'call' }> => (a.kind === 'soon' && now < a.soon.at + SOON_MS) || (a.kind === 'call' && now < a.at + CALL_MS))
    .pop() ?? null;

// ---------- ▶ Play and 👀 Watch from any screen ----------

let opening: string | null = null;
const openingListeners = new Set<() => void>();
const getOpening = () => opening;
const subscribeOpening = (l: () => void) => {
  openingListeners.add(l);
  return () => {
    openingListeners.delete(l);
  };
};
function setOpening(next: string | null): void {
  opening = next;
  openingListeners.forEach((l) => l());
}

/** ▶ Play / 👀 Watch from anywhere: the table starts downloading, a room I'm in is left first (a game there counts as a loss),
 *  then the seat. While it runs, `isOpening(cup, match)` is true for every button of that match ("Opening table…"). */
export function useCupPlay(source: CupsSource) {
  const room = useRoomBits();
  const now = useSyncExternalStore(subscribeOpening, getOpening, getOpening);
  const go = useCallback(
    async (cupId: string, matchId: string, board: number | undefined, enter: () => Promise<boolean>, game?: GameKind | null): Promise<boolean> => {
      if (opening) return false;
      const view = room?.view ?? null;
      const link = view?.cupMatch ?? null;
      // already at this match's table (its lobby or its game)
      if (link && link.cupId === cupId && link.matchId === matchId && (board === undefined || link.board === board) && view?.phase !== 'over') return true;
      setOpening(`${cupId}:${matchId}`);
      prefetchGame(game);
      try {
        if (view && room && (await room.actions.leave()) === null) return false;
        return await enter();
      } finally {
        setOpening(null);
      }
    },
    [room],
  );
  const play = useCallback((cupId: string, matchId: string, game?: GameKind | null) => go(cupId, matchId, undefined, () => source.play(cupId, matchId), game), [go, source]);
  const watch = useCallback(
    (cupId: string, matchId: string, board?: number, game?: GameKind | null) => go(cupId, matchId, board, () => source.watch(cupId, matchId, board), game),
    [go, source],
  );
  const isOpening = useCallback((cupId: string, matchId: string) => now === `${cupId}:${matchId}`, [now]);
  return { opening: now, isOpening, play, watch };
}
