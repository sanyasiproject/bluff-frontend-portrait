import type { BotLevel, PluggedKind } from '../types';

// Offline pass-and-play: the games it offers and one game's setup (seats, options)

/** the games that play on one phone with no server */
export const OFFLINE_GAMES = ['ludo', 'snakes', 'chess', 'gomoku', 'uttt', 'dots', 'colorwar', 'carrom', 'darts'] as const satisfies readonly PluggedKind[];
export type OfflineKind = (typeof OFFLINE_GAMES)[number];
export const isOfflineKind = (k: unknown): k is OfflineKind => (OFFLINE_GAMES as readonly unknown[]).includes(k);

/** a computer seat's level: Normal/Hard/Expert, or chess's 1–8 */
export type SeatLevel = BotLevel | number;

/** one seat: a person on this phone (name, colour) or a computer (level) */
export interface OfflineSeat {
  id: string;
  name: string;
  /** person seats: their colour (hex) for the banner and chips */
  color: string;
  /** set for a computer seat */
  bot?: SeatLevel;
}

export interface OfflineSetup {
  game: OfflineKind;
  opts: Record<string, string | number | boolean>;
  /** 2v2 partners (Ludo, Carrom with 4 seats) */
  teams: boolean;
  seats: OfflineSeat[];
  /** chess: turn the board to whoever moves */
  flipBoard: boolean;
}

/** person colours to pick from */
export const SEAT_COLORS = ['#e53935', '#43a047', '#fdd835', '#1e88e5', '#8e24aa', '#fb8c00', '#00acc1', '#ec407a'];
