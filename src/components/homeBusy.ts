import type { LifetimeStats, PublicUser } from '../types';
import type { Auth } from '../useAuth';

// Dev only (?homePreview=busy): Home's top bar at its fullest, to check nothing overlaps: a signed-in player with big
// coins, friends online, unread messages and a friend request. No server needed

export const HOME_BUSY = import.meta.env.DEV && new URLSearchParams(location.search).get('homePreview') === 'busy';
/** the corner's counts in the busy preview */
export const BUSY_COUNTS = { online: 3, unread: 2 };

const STATS = { gamesPlayed: 212, wins: 97, losses: 115, bluffs: 140, bluffsCaught: 52, goodCalls: 61, wrongCalls: 30, cardsPickedUp: 400, plays: 900, chances: 700, crazy7Games: 20, bonusXp: 600, perGame: {} } as unknown as LifetimeStats;

const USER = {
  id: 'u-busy', username: 'ravi_07', displayName: 'Ravi Kumar', avatar: null, cardBack: null, tableTheme: null, role: 'user', coins: 12_500, stats: STATS,
  createdAt: '2026-01-10T10:00:00.000Z', giftLeft: 0, tutorials: [], rank: null, loginStreak: 3, spunToday: true,
} as unknown as PublicUser;

/** a signed-in look-alike of the real auth for the preview (everything else still the real one) */
export const busyAuth = (auth: Auth): Auth => ({ ...auth, user: { ...(auth.user ?? USER), coins: 12_500 }, accountsOn: true, checking: false, friendRequests: Math.max(1, auth.friendRequests) });
