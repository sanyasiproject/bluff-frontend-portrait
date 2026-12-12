import { KANCHE_GREY, type KancheView, type RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { lockedOf } from './lib';
import { KancheTray, Marble } from './Tray';
import '../../styles/kanche.css';
import '../../styles/kanche-over.css';

// Kanche Jhatka game over: places from the server, the Kancha King crown, the final tray (locked groups bright) and each player's self / gifted / biggest group

const noop = () => undefined;

export function KanchePodium({ view, kv, colorOf, looks, onDone }: { view: RoomView; kv: KancheView; colorOf: (id: string) => string; looks?: readonly string[]; onDone: () => void }) {
  const order = kv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const score = (id: string) => kv.score[id] ?? 0;
  const colour = (id: string) => (kv.gone.includes(id) ? KANCHE_GREY : Math.max(0, order.indexOf(id)));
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
        <div className="kc-recap">
          {king && !view.stopped && (
            <p className="kc-king">
              <Marble colour={colour(king)} look={looks?.[colour(king)]} />
              <span>
                👑 Kancha King: <b data-no-translate>{name(king)}</b>
              </span>
            </p>
          )}
          <div className="kc-recap-body">
            <div className="kc-recap-tray">
              <KancheTray
                mini
                size={kv.size}
                cells={kv.cells}
                locked={lockedOf(kv.size * kv.size, kv.locked)}
                khatra={new Set()}
                placed={null}
                edges={new Set()}
                roll={null}
                ghost={null}
                lean={null}
                over
                looks={looks}
                canSwipe={false}
                onTapCell={noop}
                onLean={noop}
                onSwipe={noop}
              />
            </div>
            <ul className="kc-recap-rows">
              {ranking.map((id) => (
                <li key={id}>
                  <Marble colour={colour(id)} look={looks?.[colour(id)]} />
                  <b data-no-translate>{name(id)}</b>
                  <strong>{`🔒 ${score(id)}`}</strong>
                  <small>{`${kv.selfLocked[id] ?? 0} self · ${kv.gifted[id] ?? 0} gifted · biggest ${kv.biggest[id] ?? 0}`}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      }
    />
  );
}
