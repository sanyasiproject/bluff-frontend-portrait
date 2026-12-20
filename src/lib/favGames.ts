import { byPopularity, type GameKind, type PublicSettings, type PublicUser } from '../types';

/** how many games this account has played of one kind (its own stats) */
export const myPlays = (user: PublicUser | null | undefined, kind: GameKind): number => user?.stats.perGame?.[kind]?.played ?? 0;

/**
 * Home order: my favourite games first (the ones I play most first), then NEW games, then most played by everyone.
 * Guests and accounts with no favourites get the usual order.
 */
export function homeOrder<T extends { kind: GameKind }>(
  games: T[],
  settings: PublicSettings | null | undefined,
  isNew: (g: T) => boolean,
  user: PublicUser | null | undefined,
): T[] {
  const base = byPopularity(games, settings?.popular, isNew);
  const favs = new Set(user?.favGames ?? []);
  if (favs.size === 0) return base;
  const at = new Map(base.map((g, i) => [g.kind, i]));
  const mine = base.filter((g) => favs.has(g.kind)).sort((a, b) => myPlays(user, b.kind) - myPlays(user, a.kind) || (at.get(a.kind) ?? 0) - (at.get(b.kind) ?? 0));
  return [...mine, ...base.filter((g) => !favs.has(g.kind))];
}
