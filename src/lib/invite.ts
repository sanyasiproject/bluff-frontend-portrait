import { loadCachedUser } from './userCache';

// Invite links look like https://…/i/ludo/ABCD?by=Priya&u=priya_07 (a preview page for chat apps, api/i.ts); old /?room=ABCD links still work

/** room code from the current page's invite link, if any */
export function inviteCode(): string | null {
  const code = (new URLSearchParams(location.search).get('room') ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  return code.length === 4 ? code : null;
}

/** the room PIN an invite link carries (?room=ABCD&pin=1234), if any */
export function invitePin(): string | null {
  const pin = new URLSearchParams(location.search).get('pin') ?? '';
  return /^[0-9]{4}$/.test(pin) ? pin : null;
}

/** removes ?room= so a reload or "Leave room" doesn't join again */
export function clearInvite(): void {
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
}

/** the inviter's first name for the link: one word, letters only, at most 20 */
export function inviteBy(name: string | null | undefined): string | null {
  const first = (name ?? '').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, ' ').trim().split(/\s+/)[0] ?? '';
  const short = [...first].slice(0, 20).join('').replace(/^[.'-]+|[.'-]+$/g, '');
  return short || null;
}

/** who and what the link is for: the game for its preview card, the inviter's name for its title */
export interface InviteFrom {
  kind?: string | null;
  by?: string | null;
}

// a locked room's link carries its PIN, so friends join in one tap; with a game it opens the preview page first
export function inviteLink(code: string, pin?: string | null, from: InviteFrom = {}): string {
  const q = new URLSearchParams();
  const by = inviteBy(from.by);
  if (from.kind && by) q.set('by', by);
  // my username: a new friend who signs up through it brings us both a reward (src/bring)
  const me = loadCachedUser()?.username;
  if (from.kind && me) q.set('u', me);
  if (pin) q.set('pin', pin);
  const query = q.toString();
  if (from.kind) return `${location.origin}/i/${from.kind}/${code}${query ? `?${query}` : ''}`;
  return `${location.origin}/?room=${code}${pin ? `&pin=${pin}` : ''}`;
}

export const inviteText = (code: string, pin?: string | null) => `Join my game on Game Baithak 🎲 Room code: ${code}${pin ? ` · PIN: ${pin}` : ''}`;

export const inviteMessage = (code: string, pin?: string | null, from?: InviteFrom) => `${inviteText(code, pin)}\n${inviteLink(code, pin, from)}`;

export const whatsappUrl = (code: string, pin?: string | null, from?: InviteFrom) => `https://wa.me/?text=${encodeURIComponent(inviteMessage(code, pin, from))}`;
