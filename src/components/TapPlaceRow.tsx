// "Tap again to place" On / Off in the table's ⋯ menu, for the tables that lay or take in two taps (a choice per phone: lib/tapPlace).
// Identical in both apps.
import { cx } from '../lib/cards';
import { useTapAgainToPlace } from '../lib/tapPlace';
import type { GameKind } from '../types';

/** tables where a second tap on the shown pick can lay or take it (add a game here once its table reads the setting) */
export const TAP_PLACE_GAMES: readonly GameKind[] = ['chomp', 'coinrow', 'stonerow', 'khazana', 'domineering', 'hadd', 'imli'];

/** the menu row; nothing for other games */
export function TapPlaceRow({ game }: { game: GameKind }) {
  const [on, setOn] = useTapAgainToPlace();
  if (!TAP_PLACE_GAMES.includes(game)) return null;
  return (
    <div className="setting-row tap-place-row">
      <div className="grow">
        <b>👆 Tap again to place</b>
        <span>Off: confirm with the button</span>
      </div>
      <div className="mini-seg" role="group" aria-label="Tap again to place">
        {([true, false] as const).map((v) => (
          <button key={String(v)} type="button" className={cx(v === on && 'on')} aria-pressed={v === on} onClick={() => v !== on && setOn(v)}>
            {v ? 'On' : 'Off'}
          </button>
        ))}
      </div>
    </div>
  );
}
