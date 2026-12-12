// Navakankari small parts: the tray row beside the board (gotis to place, then the gotis taken) and the Resign button with its confirm
import { useState } from 'react';
import { cx } from '../../lib/cards';
import { ConfirmBox } from '../../components/ConfirmBox';
import { NavaCoin } from './NavaArt';

export { NavaChip } from './NavaArt';

/** a player's row above (rival) or below (me) the board: the carved tray while placing, then their taken pile (each goti in its owner's design, `looks` by seat) */
export function NavaHand({ seat, looks, left, took, placing, label, mine, turn }: { seat: number; looks: readonly string[]; left: number; took: number; placing: boolean; label: string; mine: boolean; turn: boolean }) {
  return (
    <div className={cx('nv-hand', mine && 'mine', turn && 'turn')}>
      <span className="nv-hand-label">{label}</span>
      {placing ? (
        <span className="nv-tray" role="img" aria-label={`${left} to place`}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={cx('nv-slot', i < left && 'full')}>
              {i < left && <NavaCoin seat={seat} look={looks[seat]} />}
            </span>
          ))}
        </span>
      ) : (
        <span className="nv-pile" aria-hidden>
          {Array.from({ length: took }, (_, i) => (
            <span key={i} className="nv-pile-coin">
              <NavaCoin seat={1 - seat} look={looks[1 - seat]} />
            </span>
          ))}
        </span>
      )}
      <b className="nv-hand-n">{placing ? `${left} to place` : `Took ${took}`}</b>
    </div>
  );
}

/** 🏳️ Resign under the board, with an in-app confirm */
export function NavaResign({ onResign }: { onResign: () => void }) {
  const [ask, setAsk] = useState(false);
  return (
    <>
      <button type="button" className="btn small ghost nv-resign" onClick={() => setAsk(true)}>
        🏳️ Resign
      </button>
      {ask && <ConfirmBox title="Resign this game?" body="Your opponent wins." action="Resign" onConfirm={() => (setAsk(false), onResign())} onCancel={() => setAsk(false)} />}
    </>
  );
}
