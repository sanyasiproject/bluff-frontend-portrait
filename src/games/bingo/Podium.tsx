import { gameLookOf } from '../../lib/gameLooks';
import type { BingoView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { GridsStrip } from './Parts';

// Bingo game over: the BINGO caller first, the rest by place (lines), then everyone's grid revealed

/** podium stands: gold, silver, bronze */
const STAND = ['#ffc83d', '#cfd8e6', '#e0995a'];

export function BingoPodium({ view, bv, onDone }: { view: RoomView; bv: BingoView; onDone: () => void }) {
  const order = bv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const lines = (id: string) => bv.lines[id] ?? 0;
  const place = (id: string) => bv.places[id] ?? (bv.winner === id ? 1 : 99);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || lines(b) - lines(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (bv.winner === id ? '🔢 BINGO!' : `➖ ${lines(id)} lines`);
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={(id) => STAND[(bv.places[id] ?? ranking.indexOf(id) + 1) - 1] ?? '#9b7bff'}
      sub={sub}
      onDone={onDone}
      recap={
        <>
          <p className="label bg-recap-label">{`🎟️ Everyone's cards · ${bv.called.length} calls`}</p>
          <GridsStrip bv={bv} order={order} name={name} meId={view.meId} marker={gameLookOf(view.players, 'bingo', view.meId).marker} />
        </>
      }
    />
  );
}
