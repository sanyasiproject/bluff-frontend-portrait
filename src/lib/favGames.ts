import { byPopularity, gameInfo, type GameKind, type PublicSettings, type PublicUser } from '../types';

/** how many games this account has played of one kind (its own stats) */
export const myPlays = (user: PublicUser | null | undefined, kind: GameKind): number => user?.stats.perGame?.[kind]?.played ?? 0;

/**
 * Home order: my favourite games first (the ones I play most first), then NEW games, then the rest; both most played by everyone first.
 * Guests and accounts with no favourites start with the NEW games. The big banner moves through the same order.
 */
export function homeOrder<T extends { kind: GameKind }>(games: T[], settings: PublicSettings | null | undefined, user: PublicUser | null | undefined): T[] {
  const played = byPopularity(games, settings?.popular);
  const isNew = (g: T) => settings?.games[g.kind]?.isNew ?? gameInfo(g.kind).isNew ?? false;
  const base = [...played.filter(isNew), ...played.filter((g) => !isNew(g))];
  const favs = new Set(user?.favGames ?? []);
  if (favs.size === 0) return base;
  const at = new Map(base.map((g, i) => [g.kind, i]));
  const mine = base.filter((g) => favs.has(g.kind)).sort((a, b) => myPlays(user, b.kind) - myPlays(user, a.kind) || (at.get(a.kind) ?? 0) - (at.get(b.kind) ?? 0));
  return [...mine, ...base.filter((g) => !favs.has(g.kind))];
}
