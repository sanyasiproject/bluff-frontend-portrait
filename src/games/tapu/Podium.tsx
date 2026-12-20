import { PARTY_COLORS_8, type RoomView, type TapuView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { TapuBoard } from './Board';
import { tapuLooks } from './pawnArt';

// Tapu game over: the last one moving first, then the rest by when they went out; the island as it ended beside the numbers

export function TapuPodium({ view, tv, colorOf, onDone }: { view: RoomView; tv: TapuView; colorOf: (id: string) => string; onDone: () => void }) {
  const order = tv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const outAt = (id: string) => tv.out.indexOf(id);
  const place = (id: string) => tv.places[id] ?? (tv.winner === id ? 1 : 99);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || outAt(b) - outAt(a) || order.indexOf(a) - order.indexOf(b));
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id);
  const sub = (id: string) => (id === tv.winner ? '🏝️ Last one moving' : left(id) ? '🚪 Left the game' : '🌊 Stuck');
  const sunk = tv.tiles.filter((x) => !x).length;
  const firstOut = tv.out[0];
  const colors = order.map((_, i) => PARTY_COLORS_8[i % PARTY_COLORS_8.length]);
  const looks = tapuLooks(view.players, order);
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <div className="tp-recap">
          <div className="tp-recap-map" aria-hidden>
            <TapuBoard mini size={tv.size} tiles={tv.tiles} pieces={tv.pieces} colors={colors} looks={looks} champ={tv.winner ? order.indexOf(tv.winner) : -1} />
          </div>
          <div className="tp-recap-side">
            <p className="label">🏝️ Game recap</p>
            <ul className="tp-recap-stats">
              <li>
                <b>{tv.moves}</b>
                <small>turns</small>
              </li>
              <li>
                <b>{sunk}</b>
                <small>tiles sunk</small>
              </li>
              <li>
                <b>{tv.tiles.length - sunk}</b>
                <small>tiles left</small>
              </li>
            </ul>
            {firstOut && (
              <p className="tp-recap-line">
                <span>🪤 First out</span>
                <b data-no-translate>{name(firstOut)}</b>
              </p>
            )}
          </div>
        </div>
      }
    />
  );
}
