import { useCallback, useEffect, useState, useRef } from 'react';
import { clearInviter, getInviter } from './bring/from';
import { onMyCoins, setMyCoins } from './coins/wallet';
import { api, ApiError, serverStatus } from './lib/api';
import { asGamePage, gamePageQuery } from './lib/gamePage';
import { disablePush } from './lib/push';
import { reconnectSocket, socket } from './lib/socket';
import { loadAuthToken, saveAuthToken } from './lib/storage';
import { loadCachedUser, saveCachedUser } from './lib/userCache';
import { RESCUE } from './types';
import type {
  AuthResponse,
  GameKind,
  GameSummary,
  GiftClaim,
  HardMissionResponse,
  LeagueResponse,
  MissionsResponse,
  PassClaimAllResponse,
  PassClaimResponse,
  PassResponse,
  ProfileOverview,
  PublicUser,
  ReplayResponse,
  RescuePaid,
  ResetPasswordBody,
  RivalRecord,
  RivalsResponse,
  ServerInfo,
  ShopLookKind,
  ShopResponse,
  SpinResponse,
} from './types';

/** the logged-in account (null = guest) and account actions */
export function useAuth() {
  const [token, setToken] = useState<string | null>(loadAuthToken);
  // the last known account shows at once; the server's answer replaces it
  const [user, setUser] = useState<PublicUser | null>(loadCachedUser);
  /** true while a saved token is being checked at startup */
  const [checking, setChecking] = useState(() => loadAuthToken() !== null);
  /** null until known; false when the server runs guest-only */
  const [accountsOn, setAccountsOn] = useState<boolean | null>(() => (loadCachedUser() ? true : null));
  /** an admin can turn guest play off: then everyone must log in to play */
  const [guestsAllowed, setGuestsAllowed] = useState(true);
  /** friend invites reach offline phones (keys on the server and the admin switch on); null until the server says */
  const [pushInvites, setPushInvites] = useState<boolean | null>(null);
  /** daily login bonus just received, shown once as a popup */
  const [bonus, setBonus] = useState(0);
  /** admin gifts just paid, shown once as one popup */
  const [gifts, setGifts] = useState<GiftClaim[]>([]);
  /** rescue coins just paid, shown once */
  const [rescue, setRescue] = useState<RescuePaid | null>(null);
  /** friend requests waiting for me, shown as a red count */
  const [friendRequests, setFriendRequests] = useState(0);

  // my coins for places far from here (the chat tray), and back: a balance that came with an answer
  useEffect(() => setMyCoins(user?.coins ?? null), [user]);
  useEffect(() => onMyCoins((n) => n !== null && setUser((u) => (u && u.coins !== n ? { ...u, coins: n } : u))), []);

  /** when the account was last asked for, so the app's start doesn't ask twice */
  const refreshedAt = useRef(0);
  const refresh = useCallback(async () => {
    refreshedAt.current = Date.now();
    const saved = loadAuthToken();
    if (!saved) {
      setUser(null);
      setFriendRequests(0);
      setChecking(false);
      return;
    }
    try {
      const res = await api<{ user: PublicUser; bonus: number; friendRequests?: number; gifts?: GiftClaim[]; rescue?: RescuePaid }>('/me', { token: saved });
      setUser(res.user);
      setFriendRequests(res.friendRequests ?? 0);
      if (res.bonus > 0) setBonus(res.bonus);
      if (res.rescue) setRescue(res.rescue);
      const paid = res.gifts ?? [];
      if (paid.length > 0) setGifts((had) => [...had, ...paid.filter((g) => !had.some((h) => h.id === g.id))]);
    } catch (err) {
      // expired or revoked: fall back to guest
      if (err instanceof ApiError && err.status === 401) {
        saveAuthToken(null);
        setToken(null);
        setUser(null);
        reconnectSocket();
      }
    } finally {
      setChecking(false);
    }
  }, []);

  // the cache follows the account once the saved login is checked
  useEffect(() => {
    if (!checking) saveCachedUser(user);
  }, [user, checking]);

  useEffect(() => {
    void refresh();
    const check = () =>
      serverStatus()
        .then((s) => {
          setAccountsOn(s.accountsOn);
          setGuestsAllowed(s.guestsAllowed);
        })
        // a failed check (asleep, or blocked by a browser shield) never hides what the game connection already said
        .catch(() => setAccountsOn((known) => known ?? false));
    void check();
    // a sleeping or restarting server can fail the first check; look again whenever the game reconnects
    const onConnect = () => {
      void check();
      // the app's start asked a moment ago: the first connection doesn't ask again
      if (Date.now() - refreshedAt.current > 3000) void refresh();
    };
    // someone sent, accepted or removed a friend request: update the red count right away
    const onFriends = () => void refresh();
    socket.on('connect', onConnect);
    socket.on('friends:changed', onFriends);
    // a friend sent me coins
    socket.on('gift:received', onFriends);
    // the price of a game I'm not in any more came back
    socket.on('coins:back', onFriends);
    // a game left me low and the server gave rescue coins
    const onRescue = (paid: RescuePaid) => {
      setRescue(paid);
      void refresh();
    };
    socket.on('coins:rescue', onRescue);
    // an admin turned guest play or invite notifications on or off
    // a new ranked season (the rank moves into it), or one booked or called off (the countdown): the account is read afresh
    let season: number | null = null;
    let nextSeason: string | null | undefined = undefined;
    const onSettings = (s: { guestsAllowed: boolean; pushInvites?: boolean; rankedSeason?: number; nextSeasonAt?: string | null }) => {
      setGuestsAllowed(s.guestsAllowed);
      if (typeof s.pushInvites === 'boolean') setPushInvites(s.pushInvites);
      const seasonMoved = typeof s.rankedSeason === 'number' && s.rankedSeason !== season;
      const bookingMoved = s.nextSeasonAt !== undefined && s.nextSeasonAt !== nextSeason;
      if (typeof s.rankedSeason === 'number') season = s.rankedSeason;
      if (s.nextSeasonAt !== undefined) nextSeason = s.nextSeasonAt;
      if (seasonMoved || bookingMoved) void refresh();
    };
    socket.on('settings:changed', onSettings);
    // sent on every connection and when a guest is turned away, so Log in and the guest lock show even if /health is blocked
    const onInfo = (s: ServerInfo) => {
      setAccountsOn(s.accounts);
      setGuestsAllowed(s.guestsAllowed);
      setPushInvites(s.pushInvites ?? false);
    };
    socket.on('server:info', onInfo);
    return () => {
      socket.off('server:info', onInfo);
      socket.off('connect', onConnect);
      socket.off('friends:changed', onFriends);
      socket.off('gift:received', onFriends);
      socket.off('coins:back', onFriends);
      socket.off('coins:rescue', onRescue);
      socket.off('settings:changed', onSettings);
    };
  }, [refresh]);

  // spent down low (shop, messages, gifts): the server is asked for rescue coins
  const low = !checking && !!user && user.coins < RESCUE.below && (user.rescuesLeft ?? 0) > 0;
  useEffect(() => {
    if (low) void refresh();
  }, [low, refresh]);

  const signIn = (res: AuthResponse): AuthResponse => {
    saveAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    if (res.bonus > 0) setBonus(res.bonus);
    reconnectSocket();
    clearInviter();
    return res;
  };

  return {
    user,
    token,
    checking,
    accountsOn,
    guestsAllowed,
    pushInvites,
    bonus,
    clearBonus: () => setBonus(0),
    gifts,
    clearGifts: () => setGifts([]),
    rescue,
    clearRescue: () => setRescue(null),
    friendRequests,
    setFriendRequests,
    refresh,
    login: async (username: string, password: string) =>
      signIn(await api<AuthResponse>('/auth/login', { body: { username, password } })),
    register: async (username: string, password: string, displayName: string) =>
      signIn(await api<AuthResponse>('/auth/register', { body: { username, password, displayName, invitedBy: getInviter()?.user } })),
    /** forgot password: the admin's 6-digit code sets a new password and logs in, like login */
    resetPassword: async (username: string, code: string, password: string) =>
      signIn(await api<AuthResponse>('/auth/reset', { body: { username, code, password } satisfies ResetPasswordBody })),
    /** my own password, with the current one: a new login for this device like a reset, every other device is logged out */
    /** the player's own display name; throws with the server's reason (e.g. when the next change is allowed) */
    changeName: async (displayName: string) => {
      const res = await api<{ user: PublicUser }>('/me/name', { body: { displayName }, token });
      setUser(res.user);
    },
    /** today's free spin; the caller shows the wheel stop, then takeUser(res.user). Throws when already spun today */
    spin: async () => api<SpinResponse>('/me/spin', { method: 'POST', token }),
    /** an account read elsewhere (e.g. after the spin wheel stops) */
    takeUser: (u: PublicUser) => setUser(u),
    /** a new avatar ("face.bg"), or null for the first letter; throws with the server's reason (e.g. a level too low) */
    setAvatar: async (avatar: string | null) => {
      const res = await api<{ user: PublicUser }>('/me/avatar', { body: { avatar }, token });
      setUser(res.user);
    },
    /** the table theme: this player's felt, and the seat box everyone else sees round their name */
    setTableTheme: async (table: string | null) => {
      const res = await api<{ user: PublicUser }>('/me/table', { body: { table }, token });
      setUser(res.user);
    },
    /** the card back everyone at the table sees on this player's cards */
    setCardBack: async (back: string | null) => {
      const res = await api<{ user: PublicUser }>('/me/back', { body: { back }, token });
      setUser(res.user);
    },
    /** named cups pinned to the profile, in order (shelf keys, at most 3); throws with the server's reason */
    setFeaturedCups: async (keys: string[]) => {
      const res = await api<{ user: PublicUser }>('/me/featured-cups', { body: { keys }, token });
      setUser(res.user);
    },
    /** star or unstar a game for this account: favourites lead the home list; throws with the server's reason */
    setFavGame: async (game: GameKind, on: boolean) => {
      const res = await api<{ user: PublicUser }>('/me/favourite-game', { body: { game, on }, token });
      setUser(res.user);
    },
    /** this account finished or skipped a practice lesson; a local copy covers a failed request */
    markTutorial: async (game: GameKind) => {
      if (!token) return;
      try {
        const res = await api<{ user: PublicUser }>('/me/tutorial', { body: { game }, token });
        if (res?.user) setUser(res.user);
      } catch {
        // lib/tutorial keeps it on this phone
      }
    },
    logout: async () => {
      const old = token;
      saveAuthToken(null);
      setToken(null);
      setUser(null);
      setFriendRequests(0);
      reconnectSocket();
      if (!old) return;
      // this phone stops getting the old account's invites before the login is dropped
      await disablePush(old).catch(() => undefined);
      await api('/auth/logout', { method: 'POST', token: old }).catch(() => undefined);
    },
    myGames: async () => (await api<{ games: GameSummary[] }>('/me/games?limit=10', { token })).games,
    /** one page of my saved games, newest first, optionally one game only */
    myGamesPage: async (page: number, game: GameKind | null = null) =>
      asGamePage(await api<{ games: GameSummary[] }>(`/me/games?${gamePageQuery(page, game)}`, { token })),
    /** one of my games move by move */
    replay: (id: string) => api<ReplayResponse>(`/me/games/${encodeURIComponent(id)}/replay`, { token }),
    overview: () => api<ProfileOverview>('/me/overview', { token }),
    /** today's and this week's missions; a new day or week brings a fresh set */
    missions: () => api<MissionsResponse>('/me/missions', { token }),
    /** today's free swap of one unfinished mission; throws with the server's reason */
    swapMission: (id: string) => api<MissionsResponse>('/me/missions/swap', { body: { id }, token }),
    /** buys the week's hard mission at the price I saw; my coins update everywhere; throws with the server's reason */
    buyHardMission: async (price: number): Promise<MissionsResponse> => {
      const { coins, ...missions } = await api<HardMissionResponse>('/me/missions/hard', { body: { price }, token });
      setMyCoins(coins);
      return missions;
    },
    /** the season pass for the ranked season now on */
    pass: () => api<PassResponse>('/me/pass', { token }),
    /** claim one reached pass tier; the account's coins update everywhere; throws with the server's reason */
    claimPass: async (tier: number) => {
      const res = await api<PassClaimResponse>('/me/pass/claim', { body: { tier }, token });
      setUser(res.user);
      return res;
    },
    /** claim every reached pass tier at once; the account's coins update everywhere; throws with the server's reason */
    claimPassAll: async () => {
      const res = await api<PassClaimAllResponse>('/me/pass/claim-all', { method: 'POST', token });
      setUser(res.user);
      return res;
    },
    /** this week's friends league board and last week's */
    league: () => api<LeagueResponse>('/me/league', { token }),
    /** leave me off my friends' league boards, or put me back */
    setLeagueHidden: (hidden: boolean) => api<LeagueResponse>('/me/league/hide', { body: { hidden }, token }),
    /** my coins, running rentals and the looks I show */
    shop: () => api<ShopResponse>('/me/shop', { token }),
    /** rent a shop item (again adds its time); the account's coins update everywhere; throws with the server's reason */
    buyShop: async (id: string) => {
      const res = await api<{ shop: ShopResponse; user: PublicUser }>('/me/shop/buy', { body: { id }, token });
      setUser(res.user);
      return res.shop;
    },
    /** show a running look to others, or null to take it off */
    wearShop: async (kind: ShopLookKind, id: string | null) => {
      const res = await api<{ shop: ShopResponse; user: PublicUser }>('/me/shop/wear', { body: { kind, id }, token });
      setUser(res.user);
      return res.shop;
    },
    /** my records against every friend I've played */
    rivals: () => api<RivalsResponse>('/me/rivals', { token }),
    /** my record against one friend; null when not a friend or no games together */
    rivalOf: async (username: string) => (await api<{ record: RivalRecord | null }>(`/players/${encodeURIComponent(username)}/rival`, { token })).record,
  };
}

export type Auth = ReturnType<typeof useAuth>;
