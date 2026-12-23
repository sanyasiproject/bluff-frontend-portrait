import { useKept } from '../../lib/useKept';
import { cx } from '../../lib/cards';
import { DICE_UI } from '../../fun/diceText';
import type { LudoColor, LudoTwoDice } from '../../types';
import { Dice } from './Dice';
import { Goti } from './Goti';
import type { Die } from './twoDice';
import '../../styles/ludo-two.css';

// Two dice in the dock's one spot: one tap rolls both, then a tap on a die picks it

export function TwoDiceDock({
  two,
  seq,
  skin,
  canRoll,
  rolled,
  picked,
  canPick,
  onPickDie,
  color,
  gotiStyle,
  who,
  mine,
  watching,
  hint,
  onRoll,
}: {
  two: LudoTwoDice;
  seq: number;
  skin: string;
  canRoll: boolean;
  /** this roll is still being moved: used and blocked dice show it */
  rolled: boolean;
  /** the die my next goti moves by; null: not marked */
  picked: Die | null;
  canPick: boolean;
  onPickDie: (die: Die) => void;
  /** the turn player's colour, null between games */
  color: LudoColor | null;
  gotiStyle: string;
  /** the turn player's name */
  who: string | null;
  mine: boolean;
  watching: boolean;
  hint?: string;
  onRoll: () => void;
}) {
  const line = !who ? '🏁' : mine ? 'Your turn' : `${who}'s turn`;
  // between turns the last roll stays, dimmed
  const shown = useKept(two.dice);
  return (
    <div className={cx('ld-roll ld-dock ld-two', color && `ld-${color}`, canRoll && 'live', mine && 'mine')} role="group" aria-label="Dice">
      <div className={cx('ld-pair', !two.dice && 'idle')}>
        {([0, 1] as const).map((d) => {
          const used = rolled && two.used[d];
          const stuck = rolled && !used && two.movable[d].length === 0;
          return (
            <button
              key={d}
              type="button"
              className={cx('ld-die', picked === d && 'on', used && 'used', stuck && 'stuck')}
              disabled={!canPick}
              aria-pressed={canPick ? picked === d : undefined}
              aria-label={two.dice ? DICE_UI.die(two.dice[d]) : 'Dice'}
              title={used ? DICE_UI.used : stuck ? DICE_UI.cant : undefined}
              onClick={() => onPickDie(d)}
            >
              <Dice value={shown?.[d] ?? null} seq={seq} skin={skin} />
              {(used || stuck) && (
                <i className="ld-die-mark" aria-hidden>
                  {used ? '✓' : '✕'}
                </i>
              )}
            </button>
          );
        })}
      </div>
      <span className="ld-dock-who">
        {color && (
          <span className="pc-icon" aria-hidden>
            <Goti color={color} style={gotiStyle} id={`dock-${color}`} />
          </span>
        )}
        <b>{line}</b>
      </span>
      <span className="ld-roll-label">{canRoll ? 'Tap to roll' : (hint ?? (watching ? '👀 Watching' : ''))}</span>
      {canRoll && <button type="button" className="ld-dock-tap" aria-label="Your turn: roll both dice" onClick={onRoll} />}
    </div>
  );
}
