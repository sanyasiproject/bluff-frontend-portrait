import { Backdrop } from '../../components/Overlays';
import type { KhazanaView } from '../../types';
import { TipsList } from './bits';
import type { Allows } from './hex';

// Khazana's Upright-only parts: the "Tips in this game" sheet

/** every tip the map can deal, and which rivals could still hold each one */
export function TipsSheet({ v, allows, me, colorOf, nameOf, onClose }: { v: KhazanaView; allows: Allows; me: string | null; colorOf: (id: string) => string; nameOf: (id: string) => string; onClose: () => void }) {
  return (
    <Backdrop onClose={onClose}>
      <div className="kz-tips-sheet">
        <h3>📜 Tips in this game</h3>
        <TipsList v={v} allows={allows} me={me} colorOf={colorOf} nameOf={nameOf} />
        <button type="button" className="btn ghost block" onClick={onClose}>
          Done
        </button>
      </div>
    </Backdrop>
  );
}
