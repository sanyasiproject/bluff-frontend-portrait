import { previewActions, previewView } from '../games/previewKit';
import type { RoomView } from '../types';
import type { Auth } from '../useAuth';
import { Lobby } from './Lobby';

// Dev only (?lobbyPreview=player | watch, add &homePreview=1 to skip the intro): the lobby as a non-host, no server.
// Priya hosts a Ludo room; I sit in it, or watch. Suggest needs the server, so it answers "No connection" here

export function LobbyPreview({ auth, mode }: { auth: Auth; mode: string }) {
  const base = previewView('ludo', null, ['me', 'b1', 'b2'], {}, null, null);
  const players = base.players.map((p) => ({ ...p, bot: false }));
  const me = players[0];
  const watching = mode === 'watch';
  const view = {
    ...base,
    phase: 'lobby',
    hostId: 'b1',
    plugged: null,
    players: watching ? players.slice(1) : players,
    watchers: watching ? [{ id: me.id, name: me.name, avatar: null, connected: true, username: null, level: me.level, byChoice: true }] : [],
    watchTalk: true,
  } as unknown as RoomView;
  return <Lobby view={view} actions={previewActions(() => undefined)} auth={auth} />;
}
