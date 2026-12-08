import type { RastaView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { stepsText } from './lib';
import { RastaRecap } from './RastaRecap';
import type { RastaLog } from './useRastaLog';

// Rasta Rok game over: the runner who got across first, the rest by place (shortest path left), then the recap table

export function RastaPodium({ view, rv, log, colorOf, onDone }: { view: RoomView; rv: RastaView; log: RastaLog; colorOf: (id: string) => string; onDone: () => void }) {
  const order = rv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const place = (id: string) => rv.places[id] ?? (rv.winner === id ? 1 : 99);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => {
    if (id === rv.winner && rv.end === 'goal') return '🏁 Reached the far side';
    if (rv.pawns[order.indexOf(id)] < 0) return '🚪 Left the game';
    return `👣 ${stepsText(Math.max(0, rv.dist[id] ?? 0))}`;
  };
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <>
          <p className="label">🧱 Game recap</p>
          <RastaRecap v={rv} log={log} colorOf={colorOf} nameOf={name} />
        </>
      }
    />
  );
}
