import { GAME_PAGE_SIZE, type GameKind, type GamePage, type GameSummary } from '../types';

/** the query for one page of saved games, optionally one game only */
export const gamePageQuery = (page: number, game: GameKind | null) => `limit=${GAME_PAGE_SIZE}&page=${page}${game ? `&game=${game}` : ''}`;

/** a page as the app uses it; an older server sends only the games */
export function asGamePage(body: Partial<GamePage> & { games: GameSummary[] }): GamePage {
  return {
    games: body.games,
    total: body.total ?? body.games.length,
    page: body.page ?? 1,
    size: body.size ?? GAME_PAGE_SIZE,
    game: body.game ?? null,
    byGame: body.byGame ?? [],
  };
}
