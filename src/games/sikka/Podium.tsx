import type { RoomView, SikkaView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';

// Sikka Line game over: the line maker (or both Jodi partners) first, the rest by place, then longest line

export function SikkaPodium({ view, sv, colorOf, onDone }: { view: RoomView; sv: SikkaView; colorOf: (id: string) => string; onDone: () => void }) {
  const order = sv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const long = (id: string) => sv.best[id] ?? 0;
  const place = (id: string) => sv.places[id] ?? (sv.winners.includes(id) ? 1 : 99);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || long(b) - long(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (sv.draw ? '🤝 Draw' : sv.win && sv.winners.includes(id) ? `🪙 ${sv.win.length} in a row` : `🪙 Longest line ${long(id)}`);
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <>
          <p className="label">🪙 Game recap</p>
          <ul>
            <li>{`${sv.moves} coins on a ${sv.cols} × ${sv.rows} board`}</li>
            {sv.draw ? (
              <li>🤝 The board filled up: a draw</li>
            ) : sv.win && sv.winners.length > 0 ? (
              <li>
                {`🏆 Lined up ${sv.win.length}: `}
                <b data-no-translate>{sv.winners.map(name).join(' & ')}</b>
              </li>
            ) : sv.winners.length > 0 ? (
              <li>
                {sv.moves >= sv.cols * sv.rows ? '🏆 Longest line: ' : '🏆 Won: '}
                <b data-no-translate>{sv.winners.map(name).join(' & ')}</b>
              </li>
            ) : null}
          </ul>
        </>
      }
    />
  );
}
