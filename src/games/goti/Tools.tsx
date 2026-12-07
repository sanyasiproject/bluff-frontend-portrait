// Goti Kood's own controls under the board: a ⚑ sheet with Offer a draw and Resign (each with a confirm), and the draw offer banner
import { useState } from 'react';
import { ConfirmBox } from '../../components/ConfirmBox';
import { Backdrop } from '../../components/Overlays';

interface ToolsProps {
  myTurn: boolean;
  /** I already offered on this move */
  offered: boolean;
  /** my offer waits for an answer */
  waiting: boolean;
  onOffer: () => void;
  onResign: () => void;
}

export function GotiTools({ myTurn, offered, waiting, onOffer, onResign }: ToolsProps) {
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState<'draw' | 'resign' | null>(null);
  return (
    <>
      <div className="gt-tools">
        {waiting && <span className="gt-wait">🤝 Draw offered…</span>}
        <button type="button" className="btn small ghost gt-tools-btn" onClick={() => setOpen(true)}>
          ⚑ Draw / Resign
        </button>
      </div>
      {open && (
        <Backdrop onClose={() => setOpen(false)}>
          <h3>This game</h3>
          <div className="gt-sheet">
            <button type="button" className="btn block" disabled={!myTurn || offered} onClick={() => (setOpen(false), setAsk('draw'))}>
              🤝 Offer a draw
            </button>
            <p className="muted small">{offered ? 'You already offered a draw' : myTurn ? 'They can say yes or no' : 'You can offer on your turn'}</p>
            <button type="button" className="btn danger block" onClick={() => (setOpen(false), setAsk('resign'))}>
              🏳️ Resign
            </button>
            <button type="button" className="btn ghost block" onClick={() => setOpen(false)}>
              Back to the game
            </button>
          </div>
        </Backdrop>
      )}
      {ask === 'draw' && (
        <ConfirmBox title="Offer a draw?" body="If they say yes, the game ends in a draw." action="Offer" danger={false} onConfirm={() => (setAsk(null), onOffer())} onCancel={() => setAsk(null)} />
      )}
      {ask === 'resign' && <ConfirmBox title="Resign this game?" body="Your opponent wins." action="Resign" onConfirm={() => (setAsk(null), onResign())} onCancel={() => setAsk(null)} />}
    </>
  );
}

/** the other player's draw offer, with Yes / No */
export function DrawAsk({ who, onAnswer }: { who: string; onAnswer: (yes: boolean) => void }) {
  return (
    <div className="gt-draw-ask" role="alert">
      <b>{`${who} offers a draw 🤝`}</b>
      <div className="gt-draw-btns">
        <button type="button" className="btn small ghost" onClick={() => onAnswer(false)}>
          No
        </button>
        <button type="button" className="btn small primary" onClick={() => onAnswer(true)}>
          Yes, draw
        </button>
      </div>
    </div>
  );
}
