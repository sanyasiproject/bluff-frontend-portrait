// This app was opened from the other one (Wide ↔ Upright): the key in the address is swapped, once, for a login and a seat
import { api, ApiError } from '../lib/api';
import { setLang } from '../lib/i18n/lang';
import { disablePush } from '../lib/push';
import { socket } from '../lib/socket';
import { clearSession, loadAuthToken, loadName, loadPref, loadTabSession, saveAuthToken, saveName, savePref, saveSession, type Session } from '../lib/storage';
import { loadCachedUser, saveCachedUser } from '../lib/userCache';
import type { AuthResponse, HandoffResponse, HandoffSeat } from '../types';
import { takeSentSeat } from './link';

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** I came over without a seat: one kept here from before was most likely left in the other app, so useBluff says nothing when it's gone */
export let quietSeat = false;
/** the link said that a seat comes along: if it doesn't, it's still in the other app (over: under this page) */
export let seatSent: string | null = null;

/** the key in this page's address; it leaves the address at once, so it is never reloaded, copied or shared */
function takeKey(): string | null {
  const url = new URL(location.href);
  let key = /^#go=([\w-]{43})$/.exec(url.hash)?.[1] ?? null;
  if (!key && !/^(wide|upright)$/.test(url.searchParams.get('from') ?? '')) return null;
  // the language used in the other app, until one is picked here
  if (url.searchParams.get('lang') === 'hi' && loadPref('lang') === null) setLang('hi');
  seatSent = url.searchParams.get('seat');
  for (const k of ['from', 'lang', 'seat']) url.searchParams.delete(k);
  if (key) url.hash = '';
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
  // Android can open this same address again from its recent apps: that key is spent
  if (key) {
    const mark = key.slice(0, 12);
    if (loadPref('lastKey') === mark) key = null;
    else savePref('lastKey', mark);
  }
  // a guest without a seat brings no key either
  quietSeat = !key;
  return key;
}

/** the other app tells the server about the key at the same moment, so the first tries may come too early */
const WAITS_MS = [0, 400, 700, 1000, 1500, 2000];
/** a very slow connection, or a server still waking up: the app then starts without (the intro's "Try again" would find no key any more) */
const LIMIT_MS = 25_000;
/** the same when nothing is lost by it: a login is here already and no seat is on its way */
const SHORT_MS = 6000;

async function swap(key: string): Promise<HandoffResponse | null> {
  for (const ms of WAITS_MS) {
    if (ms) await pause(ms);
    try {
      return await api<HandoffResponse>('/auth/handoff/use', { body: { key }, token: loadAuthToken() });
    } catch (err) {
      // 404: not known yet (or too old); 0: no connection. Anything else won't get better
      if (!(err instanceof ApiError) || (err.status !== 404 && err.status !== 0)) return null;
    }
  }
  return null;
}

const key = takeKey();
const limit = loadAuthToken() && !seatSent ? SHORT_MS : LIMIT_MS;
// no connection until the app has started (Arrive): it would come online with the login from before, and what the server says first would go unheard
if (key) socket.disconnect();
/** what came along, null when nothing did; the swap runs once per page. No key in the address: null right away */
export const arriving: Promise<HandoffResponse | null> | null = key ? Promise.race([swap(key), pause(limit).then(() => null)]) : null;

const sentSeat = takeSentSeat();
/** the seat this tab holds; one it sent to the other app was left there when another comes back */
export const ownSeat = (): Session | null => {
  const seat = loadTabSession();
  return seat && seat.token !== sentSeat ? seat : null;
};

/** this phone now uses that login (none: keeps its own) and sits in that seat; the app then starts as if it had always been so */
export async function settle(login: AuthResponse | null, seat: HandoffSeat | null): Promise<void> {
  const before = loadCachedUser();
  // the seat kept here is the other account's
  if (login && before && before.id !== login.user.id) clearSession();
  if (login) {
    const old = loadAuthToken();
    if (old) {
      // as if logged out first: the other account's invites stop on this phone and its login here ends
      await Promise.race([disablePush(old).catch(() => undefined), pause(2000)]);
      void api('/auth/logout', { method: 'POST', token: old }).catch(() => undefined);
    }
    saveAuthToken(login.token);
    saveCachedUser(login.user);
  }
  if (seat) {
    saveSession(seat);
    if (!loadName() && seat.name) saveName(seat.name);
  } else quietSeat = true;
}

/** "Not me": the login that came along ends unused */
export const refuse = (login: AuthResponse) => void api('/auth/logout', { method: 'POST', token: login.token }).catch(() => undefined);
