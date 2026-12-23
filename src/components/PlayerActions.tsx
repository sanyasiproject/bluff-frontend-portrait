import { useState } from 'react';
import type { TalkCost } from '../coins/prices';
import { COIN_UI } from '../coins/text';
import { cx } from '../lib/cards';
import { sendGift, type GiftTarget } from '../lib/gifts';
import { DAILY_GIFT_LIMIT, GIFT_STEPS, THROWS } from '../types';
import type { Auth } from '../useAuth';
import '../styles/coin-prices.css';

/** emoji to throw at someone; everyone in the room sees it fly. cost: what one costs me (missing: free) */
export function ThrowRow({ onThrow, cost }: { onThrow: (index: number) => void; cost?: TalkCost }) {
  // too few coins, or a guest who must log in
  const cant = !!cost && (cost.short || cost.login);
  return (
    <div className="throw-box">
      <p className="label">{cost && cost.price > 0 ? COIN_UI.throw(cost.price) : 'Throw an emoji'}</p>
      {cost && cant && <p className="cn-have warn">{cost.login ? COIN_UI.talkLogin : COIN_UI.talkNeed(cost.price)}</p>}
      <div className={cx('throw-row', cant && 'cn-off')}>
        {THROWS.map((emoji, i) => (
          <button key={emoji} className="throw-btn" aria-label={`Throw ${emoji}`} disabled={cant} onClick={() => onThrow(i)}>
            {emoji}
          </button>
        ))}
      </div>
      {/* the animated emoji are CC BY 4.0, which asks for credit where they're used */}
      <p className="muted throw-credit">
        Animated emoji:{' '}
        <a href="https://googlefonts.github.io/noto-emoji-animation/" target="_blank" rel="noreferrer">
          Noto by Google
        </a>
        , <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
      </p>
    </div>
  );
}

/** coins for a friend, within the daily limit */
export function GiftRow({ auth, name, target }: { auth: Auth; name: string; target: GiftTarget }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const user = auth.user;
  if (!user) return null;
  const left = user.giftLeft;

  const send = async (amount: number) => {
    setBusy(true);
    setResult(null);
    try {
      await sendGift(target, amount);
      setResult({ ok: true, text: `Sent 🪙 ${amount} to ${name} 🎁` });
      await auth.refresh();
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : "Couldn't send coins" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gift-box">
      <p className="label">🎁 Send coins to {name}</p>
      <div className="gift-row">
        {GIFT_STEPS.map((n) => (
          <button key={n} className="btn small" disabled={busy || n > left || n > user.coins} onClick={() => void send(n)}>
            🪙 {n}
          </button>
        ))}
      </div>
      <p className="muted small">
        {left > 0 ? `You can give 🪙 ${left} more today` : "You've given today's coins. More tomorrow"} · {DAILY_GIFT_LIMIT} a day in total
      </p>
      {result && <p className={result.ok ? 'gift-ok' : 'form-error'}>{result.text}</p>}
    </div>
  );
}
