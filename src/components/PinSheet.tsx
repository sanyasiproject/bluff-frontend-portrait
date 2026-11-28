import { useState } from 'react';
import { Backdrop } from './Overlays';

// Joining a room locked with a PIN: four digits, then Join

export function PinSheet({ code, wrong, onJoin, onClose }: { code: string; wrong: boolean; onJoin: (pin: string) => Promise<unknown>; onClose: () => void }) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const join = async () => {
    setBusy(true);
    await onJoin(pin);
    setBusy(false);
    setPin('');
  };
  return (
    <Backdrop center onClose={onClose}>
      <div className="confirm-box pin-sheet">
        <h3>🔒 This room needs a PIN</h3>
        <p className="muted small">{wrong ? 'Wrong PIN, try again' : `Ask the host of room ${code} for its 4-digit PIN`}</p>
        <input
          className="input pin-input"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          autoFocus
          aria-label="Room PIN"
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          onKeyDown={(e) => e.key === 'Enter' && pin.length === 4 && void join()}
        />
        <div className="confirm-actions">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={pin.length !== 4 || busy} onClick={() => void join()}>
            Join
          </button>
        </div>
      </div>
    </Backdrop>
  );
}
