// The friend spin: one for every friend I brought who really plays. The daily spin's wheel with its own prizes, coins only
import { useRef, useState } from 'react';
import { Icon } from '../art/icons';
import { Backdrop } from '../components/Overlays';
import { api, errorText } from '../lib/api';
import { formatCoins } from '../lib/coins';
import { FRIEND_SPIN_PRIZES, type FriendSpinResponse } from '../types';
import type { Auth } from '../useAuth';

const SLICE = 360 / FRIEND_SPIN_PRIZES.length;
const SPIN_MS = 4200;
const TOP = Math.max(...FRIEND_SPIN_PRIZES);
/** gold for the biggest prize, then by size */
const COLOR: Record<number, string> = { 500: '#5b3bd6', 1000: '#0f766e', 2500: '#be185d', 5000: '#d4a017' };

/** a point on the wheel's edge, in degrees clockwise from the top */
const at = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return `${100 + r * Math.cos(rad)} ${100 + r * Math.sin(rad)}`;
};

/** the wheel: the server picks the slice, the wheel turns to it, then the coins are shown and added */
export function FriendSpinSheet({ auth, onClose }: { auth: Auth; onClose: () => void }) {
  const [turn, setTurn] = useState(0);
  const [state, setState] = useState<'ready' | 'spinning' | 'done'>('ready');
  const [result, setResult] = useState<FriendSpinResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const left = auth.user?.friendSpins ?? 0;

  const spin = async () => {
    setState('spinning');
    setError(null);
    setResult(null);
    try {
      const res = await api<FriendSpinResponse>('/me/friend-spin', { method: 'POST', token: auth.token });
      // five more full turns, then the chosen slice under the pointer
      setTurn((t) => (Math.floor(t / 360) + 6) * 360 - (res.index * SLICE + SLICE / 2));
      timer.current = setTimeout(() => {
        setResult(res);
        setState('done');
        auth.takeUser(res.user);
      }, SPIN_MS);
    } catch (err) {
      setError(errorText(err));
      setState('ready');
      void auth.refresh();
    }
  };

  const close = () => {
    // closed mid-spin: the coins are already added, so show the new balance
    if (timer.current && state === 'spinning') void auth.refresh();
    if (timer.current) clearTimeout(timer.current);
    onClose();
  };

  return (
    <Backdrop center onClose={state === 'spinning' ? undefined : close}>
      <div className="reveal popup spin-pop">
        <h3 className="reveal-title">
          <Icon name="spin" size={26} /> Friend spin
        </h3>
        <div className="spin-wheel-wrap">
          <i className="spin-pointer" aria-hidden />
          <svg className="spin-wheel" viewBox="0 0 200 200" style={{ transform: `rotate(${turn}deg)`, transitionDuration: `${SPIN_MS}ms` }} role="img" aria-label="Prize wheel">
            {FRIEND_SPIN_PRIZES.map((coins, i) => {
              const a = i * SLICE;
              const mid = a + SLICE / 2;
              return (
                <g key={i}>
                  <path d={`M100 100 L${at(a, 96)} A96 96 0 0 1 ${at(a + SLICE, 96)} Z`} fill={COLOR[coins] ?? '#1d4ed8'} stroke="rgba(0,0,0,0.35)" />
                  <text x="100" y="30" transform={`rotate(${mid} 100 100)`} textAnchor="middle" className="spin-label">
                    {coins >= 1000 ? `${coins / 1000}K` : coins}
                  </text>
                  <text x="100" y="44" transform={`rotate(${mid} 100 100)`} textAnchor="middle" className="spin-icon">
                    🪙
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="14" fill="#1a1a1a" stroke="#d4a017" strokeWidth="3" />
          </svg>
        </div>
        {error && <p className="form-error">{error}</p>}
        {state === 'done' && result ? (
          <>
            <p className="spin-prize">{`You won 🪙 ${formatCoins(result.coins)}`}</p>
            {left > 0 ? (
              <button className="btn primary block shine" onClick={() => void spin()}>
                {`🎡 Spin again · ${left} left`}
              </button>
            ) : (
              <button className="btn primary block" onClick={close}>
                Nice!
              </button>
            )}
          </>
        ) : (
          <>
            <button className="btn primary block shine" disabled={state === 'spinning' || left < 1} onClick={() => void spin()}>
              {state === 'spinning' ? 'Spinning…' : '🎡 Spin'}
            </button>
            <p className="muted small">{`One spin for each friend you bring · up to 🪙 ${formatCoins(TOP)}`}</p>
          </>
        )}
      </div>
    </Backdrop>
  );
}
