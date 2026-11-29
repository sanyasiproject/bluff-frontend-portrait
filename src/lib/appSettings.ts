// Remote switches from the server (GET /api/settings, then the settings:update socket event); the last copy is kept on the phone
import { useSyncExternalStore } from 'react';
import { GAME_CATALOG, SETTINGS_EVENT, type AppBanner, type GameConfig, type GameInfo, type GameKind, type PublicSettings } from '../types';
import { api } from './api';
import { socket } from './socket';
import { loadPref, savePref } from './storage';

const KEY = 'appSettings';
const listeners = new Set<() => void>();
let current: PublicSettings | null = readCache();
let started = false;

function readCache(): PublicSettings | null {
  try {
    const s = JSON.parse(loadPref(KEY) ?? 'null') as PublicSettings | null;
    return s && typeof s === 'object' && s.games && s.maintenance ? s : null;
  } catch {
    return null;
  }
}

function apply(s: PublicSettings | null | undefined): void {
  if (!s || typeof s !== 'object' || !s.games || !s.maintenance) return;
  current = s;
  savePref(KEY, JSON.stringify(s));
  listeners.forEach((fn) => fn());
}

/** loads once and listens for changes; older servers without settings leave everything as the catalog says */
export function startAppSettings(): void {
  if (started) return;
  started = true;
  // the socket copy is always fresh; the HTTP one may come from a 60 s cache, so it never replaces a socket copy
  let live = false;
  socket.on(SETTINGS_EVENT, (s: PublicSettings) => {
    live = true;
    apply(s);
  });
  api<PublicSettings>('/settings').then((s) => !live && apply(s), () => undefined);
}

export const getAppSettings = (): PublicSettings | null => current;

function subscribe(fn: () => void): () => void {
  startAppSettings();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** the latest settings; null until the first copy arrives (then everything is on) */
export const useAppSettings = (): PublicSettings | null => useSyncExternalStore(subscribe, getAppSettings, getAppSettings);

/** a game new rooms can use */
export const gameOpen = (kind: GameKind, s: PublicSettings | null) => s?.games[kind]?.enabled !== false;

/** a game shown on Home, in the picker and for lobby switching: on and not hidden */
export const gameListed = (kind: GameKind, s: PublicSettings | null) => gameOpen(kind, s) && !s?.games[kind]?.hidden;

/** a chat switch (room, quick or dm) is on; older servers don't send them: on */
export const chatOn = (kind: keyof NonNullable<PublicSettings['chat']>, s: PublicSettings | null): boolean => s?.chat?.[kind] !== false;

/** the catalog filtered to listed games */
export const listedGames = (s: PublicSettings | null): GameInfo[] => GAME_CATALOG.filter((g) => gameListed(g.kind, s));

/** NEW badge: the settings win over the catalog */
export const isNewGame = (g: GameInfo, s: PublicSettings | null): boolean => s?.games[g.kind]?.isNew ?? g.isNew ?? false;

/** the admin's option defaults for a game's new rooms; undefined: the catalog's */
export const gameDefaults = (kind: GameKind, s: PublicSettings | null): GameConfig['opts'] | undefined => {
  const d = s?.games[kind]?.defaults;
  return d && Object.keys(d).length > 0 ? d : undefined;
};

/** the banner while it lasts */
export function activeBanner(s: PublicSettings | null, now = Date.now()): AppBanner | null {
  const b = s?.banner;
  if (!b || !b.text?.trim()) return null;
  return b.until && b.until <= now ? null : b;
}

/** a banner closed this visit stays closed until its text changes */
const DISMISS_KEY = 'bluff.bannerClosed';
export function bannerDismissed(b: AppBanner): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === b.text;
  } catch {
    return false;
  }
}
export function dismissBanner(b: AppBanner): void {
  try {
    sessionStorage.setItem(DISMISS_KEY, b.text);
  } catch {
    // storage blocked: closes for this screen only
  }
}
