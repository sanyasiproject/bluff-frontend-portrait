// Dev only (?cupsPreview=trophies&sheet=1 / &profile=1): someone's player sheet and my profile with a trophy case, on fake data
import { useMemo, useState } from 'react';
import { MY_TROPHIES } from '../cups/fixtures';
import type { FeaturedCup, LifetimeStats, PublicProfile, PublicUser } from '../types';
import type { Auth } from '../useAuth';
import { PlayerSheet } from './PlayerSheet';
import { ProfilePage } from './ProfilePage';

const noop = async () => null;

const STATS = {
  gamesPlayed: 212, wins: 97, losses: 115, bluffs: 140, bluffsCaught: 52, goodCalls: 61, wrongCalls: 30, cardsPickedUp: 400, plays: 900, chances: 700,
  crazy7Games: 20, bonusXp: 600, perGame: {}, cupsPlayed: 15, cupsWon: 9, cupKinds: { knockout: 4, tables: 1, league: 2 },
} as LifetimeStats;

const PINNED: FeaturedCup[] = [
  { kind: 'knockout', teams: false, tier: 'legend' },
  { kind: 'league', teams: false, tier: 'gold' },
  { kind: 'tables', teams: false, tier: 'silver' },
];

const PROFILE: PublicProfile = {
  id: 'u-priya', username: 'priya', displayName: 'Priya', avatar: 'meera.candy', level: 14, joinedAt: '2026-03-02T10:00:00.000Z', online: true, lastSeen: null,
  stats: STATS, status: 'friend', rank: { division: 'gold', points: 1320 }, seasons: [], aura: null, trophies: MY_TROPHIES, featuredCups: PINNED,
};

// the sheet reads /api/players/:name; everything else answers "preview"
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.includes('/api/players/') && !url.endsWith('/rival')) return new Response(JSON.stringify({ profile: PROFILE }), { status: 200 });
  if (url.includes('/api/')) return new Response(JSON.stringify({ error: 'Preview' }), { status: 404 });
  return realFetch(input, init);
};

const ME: PublicUser = {
  id: 'u-dev', username: 'meera', displayName: 'Meera', avatar: 'meera.candy', cardBack: null, tableTheme: null, role: 'user', coins: 1250, stats: STATS,
  createdAt: '2026-01-10T10:00:00.000Z', giftLeft: 0, tutorials: [], rank: null, loginStreak: 3, spunToday: true, trophies: MY_TROPHIES, featuredCups: PINNED.slice(0, 2),
};

export function TrophyCasePreview({ screen, fail }: { screen: 'sheet' | 'profile'; fail?: boolean }) {
  const [user, setUser] = useState<PublicUser>(ME);
  const auth = useMemo(() => {
    const setFeaturedCups = async (keys: string[]) => {
      await new Promise((r) => setTimeout(r, 300));
      if (fail) throw new Error('No connection to the server, try again');
      const best = new Map(PINNED.map((c) => [`${c.kind}:${c.teams ? 'team' : 'solo'}`, c]));
      setUser((u) => ({ ...u, featuredCups: keys.flatMap((k) => best.get(k) ?? []) }));
    };
    const base: Record<string, unknown> = { user, token: 'dev', checking: false, accountsOn: true, guestsAllowed: true, friendRequests: 0, gifts: [], setFeaturedCups };
    return new Proxy(base, { get: (t, k: string) => (k in t ? t[k] : noop) }) as unknown as Auth;
  }, [user, fail]);
  if (screen === 'sheet') return <PlayerSheet auth={auth} name="Priya" username="priya" onClose={() => undefined} />;
  return <ProfilePage auth={auth} onClose={() => undefined} />;
}
