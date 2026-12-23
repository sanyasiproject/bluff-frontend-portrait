import { byPopularity, type GameKind, type PublicSettings, type PublicUser } from '../types';

/** how many games this account has played of one kind (its own stats) */
export const myPlays = (user: PublicUser | null | undefined, kind: GameKind): number => user?.stats.perGame?.[kind]?.played ?? 0;

/**
 * Home order: my favourite games first (the ones I play most first), then most played by everyone.
 * Guests and accounts with no favourites get the usual order. NEW games have their own chip and every other turn in the banner.
 */
export function homeOrder<T extends { kind: GameKind }>(games: T[], settings: PublicSettings | null | undefined, user: PublicUser | null | undefined): T[] {
  const base = byPopularity(games, settings?.popular);
  const favs = new Set(user?.favGames ?? []);
  if (favs.size === 0) return base;
  const at = new Map(base.map((g, i) => [g.kind, i]));
  const mine = base.filter((g) => favs.has(g.kind)).sort((a, b) => myPlays(user, b.kind) - myPlays(user, a.kind) || (at.get(a.kind) ?? 0) - (at.get(b.kind) ?? 0));
  return [...mine, ...base.filter((g) => !favs.has(g.kind))];
}

/** the big banner's turns: Home's order with a NEW game after each one, so new games are seen without hiding the popular ones */
export function bannerOrder<T extends { kind: GameKind }>(games: T[], settings: PublicSettings | null | undefined, isNew: (g: T) => boolean, user: PublicUser | null | undefined): GameKind[] {
  const list = homeOrder(games, settings, user);
  const fresh = list.filter(isNew);
  const out = new Set<GameKind>();
  for (const g of list) {
    out.add(g.kind);
    const next = fresh.find((n) => !out.has(n.kind));
    if (next) out.add(next.kind);
  }
  return [...out];
}
