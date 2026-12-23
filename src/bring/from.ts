// Who shared the link this phone came through (?u=ravi_07&by=Ravi, or /i/friend/ravi_07): kept for a week, so a sign-up sends it along
// and both get their reward. Read once while the app loads, before cups/nav.ts and lib/invite.ts tidy the address
import { useSyncExternalStore } from 'react';
import { loadAuthToken, loadPref, savePref } from '../lib/storage';

export interface Inviter {
  /** their username, sent with a sign-up */
  user: string;
  /** their first name, for "Ravi invited you" */
  name: string | null;
  at: number;
}

const KEY = 'inviter';
const KEEP_MS = 7 * 24 * 3_600_000;
const USER = /^[a-z0-9_]{3,20}$/;

const cleanName = (raw: string | null | undefined): string | null =>
  [...(raw ?? '').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, ' ').trim()].slice(0, 20).join('').trim() || null;

/** takes the sharer out of the address (a cup link's ?by= stays: cups/nav.ts reads it too) */
function takeLink(): Inviter | null {
  try {
    const url = new URL(location.href);
    const path = /^\/i\/friend\/([a-z0-9_]{3,20})\/?$/i.exec(url.pathname)?.[1].toLowerCase();
    const user = path ?? url.searchParams.get('u');
    if (user === null) return null;
    const name = cleanName(url.searchParams.get('by'));
    url.searchParams.delete('u');
    if (!url.searchParams.has('cup') && !url.pathname.startsWith('/i/cup/')) url.searchParams.delete('by');
    if (path) url.pathname = '/';
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    return USER.test(user) ? { user, name, at: Date.now() } : null;
  } catch {
    return null;
  }
}

function load(): Inviter | null {
  const link = takeLink();
  // someone with an account here isn't a new friend
  if (loadAuthToken()) return null;
  if (link) {
    savePref(KEY, JSON.stringify(link));
    return link;
  }
  try {
    const saved = JSON.parse(loadPref(KEY) || 'null') as Partial<Inviter> | null;
    if (!saved || typeof saved.user !== 'string' || !USER.test(saved.user) || typeof saved.at !== 'number' || Date.now() - saved.at > KEEP_MS) return null;
    return { user: saved.user, name: cleanName(saved.name), at: saved.at };
  } catch {
    return null;
  }
}

let inviter: Inviter | null = load();
const listeners = new Set<() => void>();

export const getInviter = (): Inviter | null => inviter;

/** signed up or logged in: the link has done its job */
export function clearInviter(): void {
  if (!inviter) return;
  inviter = null;
  savePref(KEY, '');
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** who invited this phone (null: nobody, or it's used) */
export const useInviter = (): Inviter | null => useSyncExternalStore(subscribe, getInviter, getInviter);
