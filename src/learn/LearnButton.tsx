// The ⓘ on a game's box and the page it opens: the game's played cases, or its lesson or rules while it has none. Light: the rest downloads when it is opened
import '../styles/learn-button.css';
import { lazy, Suspense, useState, type SyntheticEvent } from 'react';
import { cx } from '../lib/cards';
import { gameInfo, type GameConfig, type GameKind } from '../types';

const load = () => import('./LearnSheet').then((m) => ({ default: m.LearnScreen }));
/** a failed download is tried once more */
const Screen = lazy(() => load().catch(() => new Promise<void>((ok) => window.setTimeout(ok, 900)).then(load)));

export interface LearnProps {
  kind: GameKind;
  /** the room's settings, when it is opened in a room */
  config?: GameConfig;
  onClose: () => void;
  /** "Play" on the last picture */
  onPlay?: () => void;
}

/** taps and swipes on the page stay out of the card, list or pop-up it was opened from */
const stay = (e: SyntheticEvent) => e.stopPropagation();

export function LearnPage(props: LearnProps) {
  return (
    <div style={{ display: 'contents' }} onClick={stay} onPointerDown={stay} onPointerMove={stay} onPointerUp={stay} onPointerCancel={stay} onTouchStart={stay} onTouchMove={stay} onTouchEnd={stay} onKeyDown={stay}>
      <Suspense fallback={null}>
        <Screen {...props} />
      </Suspense>
    </div>
  );
}

/** the "i", drawn as a goti (game piece) */
const GotiI = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <circle cx="12" cy="5.2" r="3.5" />
    <path d="M9.6 9.8h4.8c.5 0 .7.5.5.9-.6 3 .1 5.2 2.3 7.4.9.9.4 3.3-1.2 3.3H8c-1.6 0-2.1-2.4-1.2-3.3 2.2-2.2 2.9-4.4 2.3-7.4-.2-.4 0-.9.5-.9z" />
  </svg>
);

interface ButtonProps {
  kind: GameKind;
  config?: GameConfig;
  onPlay?: (kind: GameKind) => void;
  className?: string;
}

export function LearnButton({ kind, config, onPlay, className }: ButtonProps) {
  // the game it was tapped on: the card behind may move on to another one
  const [open, setOpen] = useState<GameKind | null>(null);
  const close = () => setOpen(null);
  const play = () => {
    close();
    if (open) onPlay?.(open);
  };
  return (
    <>
      <button type="button" className={cx('lx-i', className)} aria-label={`How to play ${gameInfo(kind).name}`} onClick={() => setOpen(kind)}>
        <GotiI />
      </button>
      {open && <LearnPage kind={open} config={config} onClose={close} onPlay={onPlay && play} />}
    </>
  );
}
