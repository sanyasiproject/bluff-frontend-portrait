import { PREVIEW_IDS, previewActions, previewView } from '../games/previewKit';
import type { GameKind, RoomView } from '../types';
import type { Auth } from '../useAuth';
import { Lobby } from './Lobby';

// Dev only (?lobbyPreview=player | watch, add &homePreview=1 to skip the intro): the lobby as a non-host, no server.
// Priya hosts a Ludo room; I sit in it, or watch. Suggest needs the server, so it answers "No connection" here
// &game=darts&n=2..8: that game with n seated (6 to 8 for the 8-seat games)
// ?lobbyPreview=pairs (or =pairs-guest): 👥 Pair up on, 5 people in 3 sides, me hosting (or Priya); &swap=out my ask to swap sides, &swap=in Raju asks me

export function LobbyPreview({ auth, mode }: { auth: Auth; mode: string }) {
  if (mode.startsWith('pairs')) return <PairsPreview auth={auth} host={mode === 'pairs'} />;
  const q = new URLSearchParams(location.search);
  const n = Math.min(8, Math.max(2, Number(q.get('n')) || 3));
  const base = previewView((q.get('game') as GameKind | null) ?? 'ludo', null, PREVIEW_IDS.slice(0, n), {}, null, null);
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

function PairsPreview({ auth, host }: { auth: Auth; host: boolean }) {
  const ids = ['me', 'b1', 'b2', 'b3', 'b4'];
  const base = previewView('ludo', null, ids, {}, null, null);
  const names = ['Ravi', 'Priya', 'Raju', 'Meera', 'Asha'];
  const players = base.players.map((p, i) => ({ ...p, name: names[i], bot: false, ready: true }));
  const swap = new URLSearchParams(location.search).get('swap');
  const view = {
    ...base,
    phase: 'lobby',
    hostId: host ? 'me' : 'b1',
    plugged: null,
    config: { ...base.config, pairs: true },
    players,
    sides: [['me', 'b1'], ['b2', 'b3'], ['b4']],
    swapAsks: swap === 'out' ? [{ fromId: 'me', toId: 'b2' }] : swap === 'in' ? [{ fromId: 'b2', toId: 'me' }] : [],
    seatId: 'me',
    watchTalk: true,
  } as unknown as RoomView;
  return <Lobby view={view} actions={previewActions(() => undefined)} auth={auth} />;
}
