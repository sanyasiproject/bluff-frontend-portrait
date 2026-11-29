// 🎁 admin gifts paid when the app opened: one popup for all of them
import { formatCoins } from '../lib/coins';
import type { GiftClaim } from '../types';
import { Backdrop } from './Overlays';
import '../styles/admin-gifts.css';

export function GiftPopup({ gifts, onClose }: { gifts: GiftClaim[]; onClose: () => void }) {
  const total = gifts.reduce((s, g) => s + g.coins, 0);
  return (
    <Backdrop center onClose={onClose}>
      <div className="reveal popup">
        <span className="popup-emoji">🎁</span>
        <h3 className="reveal-title">{`A gift from Game Baithak: +${formatCoins(total)} coins`}</h3>
        <ul className="gift-pop-list">
          {gifts.map((g) => (
            <li key={g.id}>
              {gifts.length > 1 && <b className="gold-text" data-no-translate>{`+${formatCoins(g.coins)} `}</b>}
              {/* the admin's words, as plain text */}
              <span data-no-translate>{g.message}</span>
            </li>
          ))}
        </ul>
        <button className="btn primary block" onClick={onClose}>
          OK
        </button>
      </div>
    </Backdrop>
  );
}
