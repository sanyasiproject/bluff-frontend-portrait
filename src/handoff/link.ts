// Opening the other app (Wide ↔ Upright) with the same login and seat. The link carries only a random key after "#"; at the tap
// this app tells the server what the key stands for, so the link opens at once with nothing to wait for (types.ts, HANDOFF_SECONDS).
import { APP_VARIANT, type AppVariant } from '../art/appVariant';
import { getInviter } from '../bring/from';
import { getCupNav } from '../cups/nav';
import { getLang } from '../lib/i18n/lang';
import { inviteCode, invitePin } from '../lib/invite';
import { SERVER_URL } from '../lib/socket';
import { loadAuthToken, loadTabSession } from '../lib/storage';
import type { HandoffBody } from '../types';

export const OTHER: AppVariant = APP_VARIANT === 'wide' ? 'upright' : 'wide';
export const APP_NAMES: Record<AppVariant, string> = { wide: 'Wide', upright: 'Upright' };

const LIVE: Record<AppVariant, string> = {
  wide: 'https://bluff-frontend.vercel.app',
  upright: 'https://bluff-frontend-portrait.vercel.app',
};

/** the other app's address: VITE_OTHER_APP_URL, else the live one; without https (this computer, home Wi-Fi) the other dev port */
function otherAddress(): string {
  const set = (import.meta.env.VITE_OTHER_APP_URL as string | undefined)?.trim().replace(/\/$/, '');
  if (set) return set;
  if (location.protocol === 'https:') return LIVE[OTHER];
  // pairs: 5173 Wide and 5174 Upright, 4173 and 4174 for a preview
  const port = Number(location.port);
  return `http://${location.hostname}:${port % 2 ? port + 1 : port - 1}`;
}

/** the other app's address; it knows where I come from and, the first time, my language; over: it opens over this app, which stays */
export function otherLink(key?: string | null, over = false): string {
  const q = new URLSearchParams({ from: APP_VARIANT });
  if (getLang() === 'hi') q.set('lang', 'hi');
  if (key && loadTabSession()) q.set('seat', over ? 'over' : '1');
  // an invite not used yet comes along, as in the link it came with: the room, and who sent it
  const [room, pin, sender] = [inviteCode(), invitePin(), getInviter()];
  if (room) q.set('room', room);
  if (room && pin) q.set('pin', pin);
  if (sender) q.set('u', sender.user);
  if (sender?.name) q.set('by', sender.name);
  // and the cup whose page is open, or waits on Home
  const cup = getCupNav();
  if (cup.open && cup.page === 'cup' && cup.code) {
    const { by, hint } = cup;
    const about = { cup: cup.code, by, n: hint?.name, g: hint?.game, p: hint?.top, e: hint?.entry };
    for (const [k, v] of Object.entries(about)) if (v) q.set(k, String(v));
  }
  return `${otherAddress()}/?${q}${key ? `#go=${key}` : ''}`;
}

/** 32 random bytes as base64url (HANDOFF_KEY) */
function newKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

const SENT = 'bluff.sentSeat';
/** the seat (its token) this tab sent to the other app, once */
export function takeSentSeat(): string | null {
  try {
    const token = sessionStorage.getItem(SENT);
    sessionStorage.removeItem(SENT);
    return token;
  } catch {
    return null;
  }
}

/** makes a key and tells the server it stands for my login and the seat I hold here; null when I have neither */
export function sendKey(): string | null {
  const login = loadAuthToken();
  const seat = loadTabSession();
  if (!login && !seat) return null;
  try {
    if (seat) sessionStorage.setItem(SENT, seat.token);
  } catch {
    // storage blocked: the way back asks once more
  }
  const body: HandoffBody = { key: newKey(), seat: seat && { code: seat.code, token: seat.token, name: seat.name } };
  void fetch(`${SERVER_URL}/api/auth/handoff`, {
    method: 'POST',
    // still arrives when the link closes this page
    keepalive: true,
    headers: { 'Content-Type': 'application/json', ...(login ? { Authorization: `Bearer ${login}` } : {}) },
    body: JSON.stringify(body),
  }).catch(() => {});
  return body.key;
}
