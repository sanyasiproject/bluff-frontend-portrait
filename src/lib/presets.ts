import { PRESETS_PER_GAME, type GameConfig, type GameKind, type PresetsResponse, type RoomPreset } from '../types';
import { api } from './api';

// Saved lobby settings: on the account when logged in, on this phone for guests

const KEY = 'bluff.presets';

function phoneAll(): RoomPreset[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as RoomPreset[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function phoneWrite(all: RoomPreset[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage full: the preset just isn't kept
  }
}
const ofGame = (all: RoomPreset[], game: GameKind) => all.filter((p) => p.game === game).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export async function listPresets(token: string | null, game: GameKind): Promise<RoomPreset[]> {
  if (!token) return ofGame(phoneAll(), game);
  return (await api<PresetsResponse>(`/me/presets?game=${game}`, { token })).presets;
}

/** saves (the same name for the same game replaces it); the game's presets after */
export async function savePreset(token: string | null, name: string, config: GameConfig, bots: number): Promise<RoomPreset[]> {
  if (token) return (await api<PresetsResponse>('/me/presets', { token, body: { name, config, bots } })).presets;
  const all = phoneAll();
  const others = all.filter((p) => !(p.game === config.game && p.name === name));
  if (ofGame(others, config.game).length >= PRESETS_PER_GAME) throw new Error(`Up to ${PRESETS_PER_GAME} presets per game`);
  const preset: RoomPreset = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name, game: config.game, config, bots, updatedAt: new Date().toISOString() };
  phoneWrite([...others, preset]);
  return ofGame([...others, preset], config.game);
}

export async function deletePreset(token: string | null, p: RoomPreset): Promise<RoomPreset[]> {
  if (token) return (await api<PresetsResponse>(`/me/presets/${p.id}`, { token, method: 'DELETE' })).presets;
  const all = phoneAll().filter((x) => x.id !== p.id);
  phoneWrite(all);
  return ofGame(all, p.game);
}
