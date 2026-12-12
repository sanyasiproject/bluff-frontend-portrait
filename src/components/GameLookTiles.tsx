import { lazy, Suspense, useEffect, useState } from 'react';
import { cx } from '../lib/cards';
import { saveGameLook, useGameLook } from '../lib/gameLooks';
import { GAME_LOOKS, gameInfo, type GameKind, type GameLookSlot } from '../types';
import { Backdrop } from './Overlays';
import '../styles/my-looks.css';

// My looks: one game's slots as rows of design tiles (pick, selected ring, locked ones say their level), and the lobby's 🎨 My look sheet

const LudoLookPicker = lazy(() => import('../games/ludo/LookPicker').then((m) => ({ default: m.LudoLookPicker })));

/** who sees a slot's design */
const SHOWS: Record<GameLookSlot['shows'], string> = {
  mine: 'Everyone sees it',
  turn: 'Everyone sees it on your turn',
  self: 'Only you see it',
};

/** Ludo and Saanp Seedhi dress up with the Ludo looks */
export const usesLudoLooks = (kind: GameKind) => kind === 'ludo' || kind === 'snakes';
/** the game has looks to pick in a lobby */
export const hasLooks = (kind: GameKind) => !!GAME_LOOKS[kind] || usesLudoLooks(kind);

/** every slot of a game: a row of tiles each; tapping a locked tile says the level it opens at */
export function GameLookSlots({ kind, level }: { kind: GameKind; level: number }) {
  const picks = useGameLook(kind, level);
  const [hint, setHint] = useState<{ slot: string; level: number; key: number } | null>(null);
  useEffect(() => {
    if (!hint) return;
    const t = window.setTimeout(() => setHint(null), 2200);
    return () => window.clearTimeout(t);
  }, [hint]);
  return (
    <div className="ml-slots">
      {(GAME_LOOKS[kind] ?? []).map((s) => (
        <div key={s.slot} className="ml-slot">
          <p className="ml-slot-head">
            <b>{s.name}</b>
            <small>{SHOWS[s.shows]}</small>
          </p>
          <div className="ml-tiles" role="radiogroup" aria-label={s.name}>
            {s.looks.map((l) => {
              const locked = l.level > level;
              const on = !locked && picks[s.slot] === l.id;
              return (
                <button
                  // re-keyed when picked, so the ring pops each time
                  key={`${l.id}${on ? '-on' : ''}`}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-disabled={locked || undefined}
                  aria-label={locked ? `${l.name}, unlocks at level ${l.level}` : l.name}
                  className={cx('ml-tile', on && 'on', locked && 'locked')}
                  onClick={() => (locked ? setHint({ slot: s.slot, level: l.level, key: Date.now() }) : !on && saveGameLook(kind, s.slot, l.id))}
                >
                  <span className="ml-emoji" aria-hidden>
                    {l.emoji}
                  </span>
                  <b>{l.name}</b>
                  <small>{locked ? `🔒 Level ${l.level}` : on ? 'Using' : 'Use'}</small>
                </button>
              );
            })}
          </div>
          {hint?.slot === s.slot && (
            <p key={hint.key} className="ml-hint" role="status">
              {`🔒 Unlocks at level ${hint.level}`}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/** a game's looks in a sheet: its own slots, or the Ludo looks for Ludo and Saanp Seedhi */
export function GameLookSheet({ kind, level, guest, onClose }: { kind: GameKind; level: number; guest: boolean; onClose: () => void }) {
  const info = gameInfo(kind);
  return (
    <Backdrop onClose={onClose}>
      <div className="ml-sheet">
        <h3>{`🎨 My look · ${info.name}`}</h3>
        {guest && <p className="muted small">Log in and level up to unlock more</p>}
        {usesLudoLooks(kind) ? (
          <Suspense fallback={null}>
            <LudoLookPicker level={level} compact />
          </Suspense>
        ) : (
          <GameLookSlots kind={kind} level={level} />
        )}
        <button type="button" className="btn primary block" onClick={onClose}>
          Done
        </button>
      </div>
    </Backdrop>
  );
}

/** the lobby's small 🎨 My look button for the room's game (nothing when the game has no looks) */
export function LobbyLookButton({ kind, level, guest }: { kind: GameKind; level: number; guest: boolean }) {
  const [open, setOpen] = useState(false);
  if (!hasLooks(kind)) return null;
  return (
    <>
      <button type="button" className="link-btn ml-lobby-btn" onClick={() => setOpen(true)}>
        🎨 My look
      </button>
      {open && <GameLookSheet kind={kind} level={level} guest={guest} onClose={() => setOpen(false)} />}
    </>
  );
}
