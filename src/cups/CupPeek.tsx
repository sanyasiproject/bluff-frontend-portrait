// In a cup match room: 🏆 opens the whole cup over the game (every match live now with 👀 Watch, the bracket or table, players) without leaving the seat
import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../lib/cards';
import type { CupMatchLink } from '../types';
import { cupsSource } from './kit';
import '../styles/cup-peek.css';

// the cup's page loads only when opened, so tables stay light
const CupHub = lazy(() => import('./CupHub').then((m) => ({ default: m.CupHub })));

/** the cup's page in a layer above the table (at the page's root: tables are turned in 3D, which would shrink it to its button's bar); its back button closes it */
export function CupPeekLayer({ link, onClose }: { link: CupMatchLink; onClose: () => void }) {
  return createPortal(
    <div className="cup-peek">
      <Suspense fallback={<div className="cup-peek-wait">🏆</div>}>
        <CupHub source={cupsSource()} code={link.code} onBack={onClose} onEdit={() => undefined} />
      </Suspense>
    </div>,
    document.body,
  );
}

/** the 🏆 button; wide: with words (menus) */
export function CupPeekButton({ link, wide = false, className }: { link: CupMatchLink; wide?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  // 👀 Watch another match from the layer moves this phone to that match: the layer closes there
  const at = `${link.cupId}:${link.matchId}:${link.board}`;
  useEffect(() => setOpen(false), [at]);
  return (
    <>
      <button
        type="button"
        className={cx(wide ? 'btn small cup-peek-wide' : 'live-btn cup-peek-btn', className)}
        aria-label={`${link.name}: see every match, the bracket and the table`}
        onClick={() => setOpen(true)}
      >
        {wide ? (
          '🏆 See the whole cup ›'
        ) : (
          <>
            <span className="live-icon">🏆</span>
            <small>Cup</small>
          </>
        )}
      </button>
      {open && <CupPeekLayer link={link} onClose={() => setOpen(false)} />}
    </>
  );
}
