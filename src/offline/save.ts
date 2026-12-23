import { freeOpts } from '../coins/prices';
import { gameInfo } from '../types';
import { isOfflineKind, OFFLINE_GAMES, SEAT_COLORS, type OfflineKind, type OfflineSetup } from './setupTypes';

// Offline games kept on this phone: the last setup, and the game in progress so closing the app resumes it

const SETUP_KEY = 'bluff.offline.setup';
const GAME_KEY = 'bluff.offline.game';
const OPEN_KEY = 'bluff.offline.open';

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the game still plays, it just won't resume
  }
}

/** a fresh setup for a game: two people, the catalog's defaults */
export function defaultSetup(game: OfflineKind = 'ludo', names: string[] = []): OfflineSetup {
  const info = gameInfo(game);
  const opts: OfflineSetup['opts'] = {};
  for (const o of info.options) opts[o.id] = o.default;
  const n = Math.max(2, info.minPlayers);
  return {
    game,
    opts,
    teams: false,
    flipBoard: true,
    seats: Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: names[i] ?? `Player ${i + 1}`, color: SEAT_COLORS[i] })),
  };
}

/** the last setup, without a choice that costs coins in a room */
export function loadSetup(): OfflineSetup | null {
  const s = read<OfflineSetup>(SETUP_KEY);
  return s && isOfflineKind(s.game) && Array.isArray(s.seats) ? { ...s, opts: freeOpts(s.game, s.opts ?? {}) } : null;
}
export const saveSetup = (s: OfflineSetup) => write(SETUP_KEY, s);

/** the game in progress: its setup, the engine's saved state, and when it was saved */
export interface SavedGame {
  setup: OfflineSetup;
  state: unknown;
  at: number;
}
export function loadGame(): SavedGame | null {
  const g = read<SavedGame>(GAME_KEY);
  return g && g.setup && isOfflineKind(g.setup.game) ? g : null;
}
export const saveGame = (g: SavedGame | null) => write(GAME_KEY, g);

/** the app was closed on the offline screen: open it again */
export const wasOpen = () => read<boolean>(OPEN_KEY) === true;
export const markOpen = (on: boolean) => write(OPEN_KEY, on ? true : null);

export { OFFLINE_GAMES };
