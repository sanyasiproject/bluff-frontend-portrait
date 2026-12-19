import type { AainaView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import type { AainaLamp, AainaRayDraw } from './Board';
import { AainaRecap } from './Parts';

// Aaina Mahal game over: most points first (the server's places), leavers last; the palace as it ended beside the numbers

const pts = (n: number) => (n === 1 ? '1 point' : `${n} points`);

export function AainaPodium({ view, av, colorOf, lamps, rays, onDone }: { view: RoomView; av: AainaView; colorOf: (id: string) => string; lamps: AainaLamp[]; rays: AainaRayDraw[]; onDone: () => void }) {
  const order = av.seats;
  const score = (id: string) => av.scores[id] ?? 0;
  const gone = (id: string) => av.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const place = (id: string) => av.places[id] ?? (gone(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (gone(id) ? `👋 Left · ${pts(score(id))}` : `✨ ${pts(score(id))}`);
  return <PartyPodium view={view} ranking={ranking} colorOf={colorOf} sub={sub} onDone={onDone} recap={<AainaRecap av={av} lamps={lamps} rays={rays} />} />;
}
