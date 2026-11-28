import { useEffect } from 'react';
import { sfx } from '../lib/sounds';

// "Priya's turn: pass the phone", shown when the turn moves from one person on this phone to another

const SHOW_MS = 1800;

export function PassBanner({ name, color, onDone }: { name: string; color: string; onDone: () => void }) {
  useEffect(() => {
    sfx.turn();
    const t = window.setTimeout(onDone, SHOW_MS);
    return () => window.clearTimeout(t);
  }, [name]);
  return (
    <div className="off-pass" role="status" aria-live="assertive" onClick={onDone}>
      <div className="off-pass-card" style={{ borderColor: color }}>
        <span className="off-pass-dot" style={{ background: color }} aria-hidden>
          📱
        </span>
        <span className="off-pass-line">{`${name}'s turn: pass the phone`}</span>
        <span className="muted small">Tap to start</span>
      </div>
    </div>
  );
}
