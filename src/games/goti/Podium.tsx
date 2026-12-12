import type { GotiEnd, GotiView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import { GotiChip, GotiTray } from './Coin';
import type { GotiLooks } from './designs';
import { countOf, isKing, SIDE_COLORS, SIDE_NAMES, sideOf as pieceSide, STYLE_NAMES } from './lib';

// Goti Kood game over: the winner first (a draw keeps White first), how it ended, each side's tray of taken gotis

/** how the game ended, in one line */
const END_LINE: Record<GotiEnd, string> = {
  nomoves: '🚫 No moves left',
  resign: '🏳️ Resigned',
  agreed: '🤝 Draw agreed',
  repetition: '🔁 Same position three times: a draw',
  quiet: '⏳ Too many moves with no capture: a draw',
  left: '🚪 The other player left',
};

export function GotiPodium({ view, gv, looks, onDone }: { view: RoomView; gv: GotiView; looks: GotiLooks; onDone: () => void }) {
  const order = [gv.white, gv.black];
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const sideOf = (id: string) => (id === gv.black ? 'b' : 'w');
  const kings = (s: 'w' | 'b') => gv.cells.filter((p) => pieceSide(p) === s && isKing(p)).length;
  const winSide = gv.winner ? sideOf(gv.winner) : null;
  const ranking = [...order].sort((a, b) => (a === gv.winner ? -1 : b === gv.winner ? 1 : 0));
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={(id) => SIDE_COLORS[sideOf(id)]}
      sub={(id) => `${SIDE_NAMES[sideOf(id)]} · took ${gv.taken[sideOf(id)]}`}
      onDone={onDone}
      recap={
        <>
          <p className="label">🏁 Game recap</p>
          <ul>
            <li>{`${STYLE_NAMES[gv.style]} · ${gv.moves} moves`}</li>
            {gv.end && <li>{END_LINE[gv.end]}</li>}
            {gv.winner ? (
              <li>
                🏆 Winner: <b data-no-translate>{name(gv.winner)}</b>
              </li>
            ) : (
              <li>🤝 A draw</li>
            )}
          </ul>
          <div className="gt-recap-sides">
            {(['w', 'b'] as const).map((s) => (
              <div key={s} className={winSide === s ? 'gt-recap-side won' : 'gt-recap-side'}>
                <span className="gt-recap-who">
                  <GotiChip side={s} look={looks[s]} />
                  <b>{SIDE_NAMES[s]}</b>
                </span>
                <GotiTray side={s === 'w' ? 'b' : 'w'} n={gv.taken[s]} max={8} look={looks[s === 'w' ? 'b' : 'w']} />
                <small>{`${countOf(gv.cells, s)} left · 👑 ${kings(s)}`}</small>
              </div>
            ))}
          </div>
        </>
      }
    />
  );
}
