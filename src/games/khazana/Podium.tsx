import type { CSSProperties } from 'react';
import type { KhazanaView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { JeepIcon } from './bits';

// Khazana game over: the finder first, everyone else after; every hunter's secret tip in the recap

export function KhazanaPodium({ view, kv, colorOf, onDone }: { view: RoomView; kv: KhazanaView; colorOf: (id: string) => string; onDone: () => void }) {
  const order = kv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const plain = (id: string) => all.find((p) => p.id === id)?.name ?? '?';
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id);
  const place = (id: string) => kv.places[id] ?? (kv.winner === id ? 1 : 9);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const found = kv.winner !== null && kv.treasure !== null && kv.last?.type === 'dig' && kv.last.found;
  const sub = (id: string) => (id === kv.winner ? (found ? '💰 Found the khazana' : '🏆 Last one hunting') : left(id) ? '🚪 Left the game' : kv.winner ? '🗺️ Still hunting' : '🤝 Nobody found it');
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <div className="kz-recap">
          <p className="label">{found ? `💰 Found in ${kv.moves} moves` : `🔁 ${kv.moves} moves played`}</p>
          {order.map((id) => (
            <p key={id} className="kz-endtip" style={{ '--pc': colorOf(id) } as CSSProperties}>
              <JeepIcon color={colorOf(id)} size={22} />
              <span>
                <b data-no-translate>{plain(id)}</b>
                <small>{kv.tips?.[id]?.text ?? '?'}</small>
              </span>
            </p>
          ))}
        </div>
      }
    />
  );
}
