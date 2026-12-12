import type { RoomView, SprintView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { secs } from './Parts';

// Sadak Sprint game over: the server's places (ties share), each driver's time or how far they got, and the race in short (cans only in Super powers races)

export function SprintPodium({ view, sv, order, colorOf, onDone }: { view: RoomView; sv: SprintView; order: string[]; colorOf: (id: string) => string; onDone: () => void }) {
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const ids = order.filter((id) => sv.cars[id]);
  const car = (id: string) => sv.cars[id];
  const pct = (id: string) => Math.min(99, Math.floor(((car(id)?.d ?? 0) / sv.length) * 100));
  const ranking = [...ids].sort((a, b) => (sv.places[a] ?? 99) - (sv.places[b] ?? 99) || (car(b)?.d ?? 0) - (car(a)?.d ?? 0));
  const time = (id: string) => {
    const f = car(id)?.finish;
    return f != null ? `🏁 ${secs(f)} s` : `Didn't finish (${pct(id)}%)`;
  };
  const hits = (id: string) => car(id)?.hits ?? 0;
  const cans = (id: string) => car(id)?.cans ?? 0;
  const hitLine = (id: string) => `💥 ${hits(id)} hit${hits(id) === 1 ? '' : 's'}`;
  const cleanest = ids.length > 1 ? [...ids].sort((a, b) => hits(a) - hits(b))[0] : null;
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={(id) => `${time(id)} · 💥 ${hits(id)}`}
      onDone={onDone}
      recap={
        <>
          <p className="label">🏎️ Race recap</p>
          <ul className="sr-recap">
            {ranking.map((id) => (
              <li key={id}>
                <b data-no-translate>{name(id)}</b>
                <span>{time(id)}</span>
                <small>{sv.mode === 'powers' ? `${hitLine(id)} · ⚡ ${cans(id)} can${cans(id) === 1 ? '' : 's'}` : hitLine(id)}</small>
              </li>
            ))}
          </ul>
          {cleanest && hits(cleanest) < hits(ranking[ranking.length - 1] ?? cleanest) && (
            <p className="muted small">
              😇 Cleanest drive: <span data-no-translate>{name(cleanest)}</span>
            </p>
          )}
        </>
      }
    />
  );
}
