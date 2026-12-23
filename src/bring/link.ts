// My "come and play" link: /i/friend/ravi_07?by=Ravi is a page for chat apps (api/i.ts), then opens the app; a sign-up through it brings us both the reward
import { formatCoins } from '../lib/coins';
import { APP_NAME, FRIEND_REWARD, type PublicUser } from '../types';

export function friendLink(me: Pick<PublicUser, 'username' | 'displayName'>): string {
  const first = [...me.displayName.replace(/[^\p{L}\p{M}\p{N} .'-]/gu, ' ').trim().split(/\s+/)[0]].slice(0, 20).join('');
  return `${location.origin}/i/friend/${me.username}${first ? `?${new URLSearchParams({ by: first })}` : ''}`;
}

export const friendText = (): string => `Come and play with me on ${APP_NAME} 🎲 Ludo, Carrom, Chess, Bluff and more. You get ${formatCoins(FRIEND_REWARD.welcome)} coins after your first full game!`;

export const friendMessage = (me: Pick<PublicUser, 'username' | 'displayName'>): string => `${friendText()}\n${friendLink(me)}`;
