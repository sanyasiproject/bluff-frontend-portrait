// Dev only (the cups previews' strip and busy modes): Home signed in and a Ludo game on fake data, no server
import { useMemo } from 'react';
import { Home } from '../components/Home';
import type { PublicUser } from '../types';
import type { Auth } from '../useAuth';
import type { Actions } from '../useBluff';
import { LudoPreview } from './ludo/Preview';

const noop = async () => null;
const fakeAuth = (over: Record<string, unknown> = {}): Auth =>
  new Proxy({ user: null, token: null, checking: false, accountsOn: false, guestsAllowed: true, pushInvites: false, bonus: 0, friendRequests: 0, gifts: [], ...over } as Record<string, unknown>, {
    get: (t, k: string) => (k in t ? t[k] : noop),
  }) as unknown as Auth;

// a signed-in player for the Home dock (every stat reads 0)
const fakeUser = (): PublicUser =>
  ({
    id: 'u-dev', username: 'meera', displayName: 'Meera', avatar: 'meera.candy', cardBack: null, tableTheme: null, role: 'user', coins: 1250,
    stats: new Proxy({}, { get: () => 0 }), createdAt: new Date().toISOString(), giftLeft: 0, tutorials: [], rank: null, loginStreak: 3, spunToday: true,
  }) as unknown as PublicUser;

export function HomePreview() {
  const actions = useMemo(() => new Proxy({} as Actions, { get: () => noop }), []);
  const auth = useMemo(() => fakeAuth({ user: fakeUser(), accountsOn: true }), []);
  return <Home status="online" connectionId="dev" actions={actions} auth={auth} onOpenAdmin={() => undefined} pendingWatch={null} onOffline={() => undefined} />;
}

/** a Ludo game in progress against bots */
export function TablePreview() {
  const auth = useMemo(() => fakeAuth(), []);
  return <LudoPreview auth={auth} />;
}
