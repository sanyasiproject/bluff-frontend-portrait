import '../../styles/nava-rules.css';
import type { NavaEnd, NavaView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { NavaChip } from './NavaArt';
import { MiniBoard } from './NavaPics';
import { SEAT_COLORS, SEAT_NAMES } from './lib';

// Navakankari game over: the winner first (a draw keeps seat order), the final board, gotis left and taken, how it ended

/** how the game ended, in one line */
const END_LINE: Record<NavaEnd, string> = {
  two: '⭕ Down to 2 gotis',
  blocked: '🚫 No moves left',
  quiet: '⏳ 50 moves with no goti taken: a draw',
  repetition: '🔁 Same position three times: a draw',
  resign: '🏳️ Resigned',
  left: '🚪 The other player left',
};

export function NavaPodium({ view, nv, looks, onDone }: { view: RoomView; nv: NavaView; looks: readonly string[]; onDone: () => void }) {
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const seat = (id: string) => Math.max(0, nv.seats.indexOf(id));
  const ranking = [...nv.seats].sort((a, b) => (a === nv.winner ? -1 : b === nv.winner ? 1 : 0));
  const left = (id: string) => (nv.onBoard[id] ?? 0) + (nv.inHand[id] ?? 0);
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={(id) => SEAT_COLORS[seat(id)]}
      sub={(id) => `${SEAT_NAMES[seat(id)]} · took ${nv.taken[id] ?? 0}`}
      onDone={onDone}
      recap={
        <div className="nv-recap">
          <MiniBoard gotis={nv.cells} looks={looks} className="nv-recap-board" />
          <div className="nv-recap-side">
            <p className="label">⭕ Game recap</p>
            <ul>
              {nv.seats.map((id, s) => (
                <li key={id} className={nv.winner === id ? 'won' : undefined}>
                  <NavaChip seat={s} look={looks[s]} />
                  <b data-no-translate={id !== view.meId || undefined}>{name(id)}</b>
                  <span>{`${SEAT_NAMES[s]} · ${left(id)} left · took ${nv.taken[id] ?? 0}`}</span>
                </li>
              ))}
            </ul>
            <p className="nv-recap-line">{`${nv.moves} moves`}</p>
            {nv.end && <p className="nv-recap-line">{END_LINE[nv.end]}</p>}
          </div>
        </div>
      }
    />
  );
}
