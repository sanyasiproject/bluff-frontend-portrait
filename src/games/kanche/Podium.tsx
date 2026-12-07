import type { KancheView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';

// Kanche Jhatka game over: places from the server, the Kancha King crown, and each player's self vs gifted locks

export function KanchePodium({ view, kv, colorOf, onDone }: { view: RoomView; kv: KancheView; colorOf: (id: string) => string; onDone: () => void }) {
  const order = kv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const score = (id: string) => kv.score[id] ?? 0;
  const ranking = [...order].sort((a, b) => (kv.places[a] ?? 99) - (kv.places[b] ?? 99) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const king = kv.winner ?? ranking.find((id) => kv.places[id] === 1) ?? null;
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={(id) => (kv.gone.includes(id) ? '🚪 Left the game' : `🔒 ${score(id)} locked`)}
      onDone={onDone}
      recap={
        <>
          <p className="label">🔮 Game recap</p>
          {king && (
            <p className="kc-king">
              👑 Kancha King: <b data-no-translate>{name(king)}</b>
            </p>
          )}
          <ul>
            {ranking.map((id) => (
              <li key={id}>
                <b data-no-translate>{name(id)}</b>
                <span>{` · ${kv.selfLocked[id] ?? 0} self · ${kv.gifted[id] ?? 0} gifted · biggest ${kv.biggest[id] ?? 0}`}</span>
              </li>
            ))}
          </ul>
        </>
      }
    />
  );
}
