// A cup's invite link. /i/cup/CODE is a page for chat apps (api/i.ts): its card shows the cup's name, game, top prize and entry, all read from
// the address (never from the server, which may be asleep), then it opens /?cup=CODE
import type { CupInvite } from './invite';

/** who shares it: a first name for "Ravi invited you", and the username that gets the reward for bringing a friend */
export interface CupSharer {
  by?: string | null;
  user?: string | null;
}

/** a short text for the address: letters, numbers and a few signs, at most `max` */
const tidy = (raw: string | null | undefined, max: number): string =>
  [...(raw ?? '').replace(/[^\p{L}\p{M}\p{N} &'!-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();

export function cupInviteLink(i: CupInvite, { by, user }: CupSharer = {}): string {
  const q = new URLSearchParams();
  const first = tidy(by, 20).split(' ')[0];
  if (first) q.set('by', first);
  if (user && /^[a-z0-9_]{3,20}$/.test(user)) q.set('u', user);
  const name = tidy(i.name, 32);
  if (name) q.set('n', name);
  if (i.game) q.set('g', i.game);
  if (i.top) q.set('p', String(i.top));
  if (i.entry) q.set('e', String(i.entry));
  const query = q.toString();
  return `${location.origin}/i/cup/${i.code}${query ? `?${query}` : ''}`;
}
