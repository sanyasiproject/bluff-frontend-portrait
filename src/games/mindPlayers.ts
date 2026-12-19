// The six 2-sided mind games: how they seat 2, 3 or 4 players, in the lobby's words (the same file in both apps)
import type { GameKind } from '../types';

const PILES = '2 players: duel · 3–4: knockout (no move = out, fresh deal, last one in wins) · 4 with 2 vs 2: teams, partners take turns in turn';
export const DOMINEERING_SEATS = '2 players, or 4 in 2 vs 2';

const WORDS: Partial<Record<GameKind, string>> = { nim: PILES, wythoff: PILES, fibnim: PILES, grundy: PILES, staircase: PILES, domineering: DOMINEERING_SEATS };

/** the game's player counts and what 2 vs 2 means there, or null for every other game */
export const mindPlayers = (game: GameKind): string | null => WORDS[game] ?? null;

/** why Start waits: Domineering plays 2, or 4 in 2 vs 2 (the server refuses the rest) */
export const mindSeatsBlock = (game: GameKind, players: number, teams: boolean): string | null =>
  game === 'domineering' && players > 2 && !(teams && players === 4) ? `Domineering needs ${DOMINEERING_SEATS}` : null;
