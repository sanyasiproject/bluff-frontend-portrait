import { PARTY_COLORS_8, type RoomView, type SikkaView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { MiniStand } from './Art';
import type { CoinLook } from './designs';

// Sikka Line game over: the line maker (or both Jodi partners) first, the rest by place, then longest line; the final stand as the recap

/** which way a made line runs, from its first two cells */
const lineWay = (win: readonly number[], cols: number) => {
  const d = Math.abs(win[1] - win[0]);
  return d === 1 ? 'across' : d === cols ? 'down' : 'diagonally';
};

export function SikkaPodium({ view, sv, colorOf, looks, onDone }: { view: RoomView; sv: SikkaView; colorOf: (id: string) => string; looks?: readonly (CoinLook | undefined)[]; onDone: () => void }) {
  const order = sv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const long = (id: string) => sv.best[id] ?? 0;
  const place = (id: string) => sv.places[id] ?? (sv.winners.includes(id) ? 1 : 99);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || long(b) - long(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (sv.draw ? '🤝 Draw' : sv.win && sv.winners.includes(id) ? `🪙 ${sv.win.length} in a row` : `🪙 Longest line ${long(id)}`);
  const lined = !!sv.win && sv.win.length > 1 && sv.winners.length > 0;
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
          <div className="sk-recap">
            <MiniStand id="skend" cols={sv.cols} rows={sv.rows} cells={sv.cells} palette={PARTY_COLORS_8} looks={looks} win={sv.win} label="The final board" />
            <ul>
              {lined ? (
                <li>
                  {'🏆 '}
                  <b data-no-translate>{sv.winners.map(name).join(' & ')}</b> {`lined up ${sv.win!.length} ${lineWay(sv.win!, sv.cols)}`}
                </li>
              ) : sv.draw ? (
                <li>🤝 The board filled up: a draw</li>
              ) : sv.winners.length > 0 ? (
                <li>
                  {sv.moves >= sv.cols * sv.rows ? '🏆 Longest line: ' : '🏆 Won: '}
                  <b data-no-translate>{sv.winners.map(name).join(' & ')}</b>
                </li>
              ) : null}
              <li>{`${sv.moves} coins on a ${sv.cols} × ${sv.rows} board`}</li>
            </ul>
          </div>
        </>
      }
    />
  );
}
