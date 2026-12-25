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

/** a question mark: help, for places too small for the words */
const Question = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M7.4 8.6a4.7 4.7 0 1 1 7.2 4c-1.7 1.1-2.6 1.9-2.6 3.6" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="20.6" r="2.1" fill="currentColor" />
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
        <Question />
        <span>How to play</span>
      </button>
      {open && <LearnPage kind={open} config={config} onClose={close} onPlay={onPlay && play} />}
    </>
  );
}
