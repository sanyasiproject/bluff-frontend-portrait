import type { MelaView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { coinsText } from './geom';
import { MelaRecap } from './MelaPanel';

// Mela Maidan game over: most coins first (the server's places), leavers last; the fair as it ended beside the numbers

export function MelaPodium({ view, mv, colorOf, cols, rows, onDone }: { view: RoomView; mv: MelaView; colorOf: (id: string) => string; cols: number; rows: number; onDone: () => void }) {
  const order = mv.seats;
  const score = (id: string) => mv.scores[id] ?? 0;
  const gone = (id: string) => mv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const place = (id: string) => mv.places[id] ?? (gone(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (gone(id) ? `👋 Left · ${coinsText(score(id))}` : `🪙 ${coinsText(score(id))}`);
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? '?'));
  // the podium shows four places; a fifth player gets a line under it
  const fifth = ranking[4];
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <>
          {fifth && (
            <p className="muted small ml-fifth">
              5️⃣ · <span data-no-translate>{name(fifth)}</span> · {sub(fifth)}
            </p>
          )}
          <MelaRecap av={mv} cols={cols} rows={rows} upright />
        </>
      }
    />
  );
}
