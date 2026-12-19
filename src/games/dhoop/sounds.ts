// Dhoop Chhaon sounds from the shared sfx: a cell planned, taken back, a lock-in knock, the sun moving, a sale
import { sfx } from '../../lib/sounds';

export const dhoopSfx = {
  /** a cell planned: plant, grow or sell */
  pick: (kind: 'plant' | 'grow' | 'sell') => (kind === 'plant' ? sfx.cwTap() : kind === 'grow' ? sfx.gomokuGhost() : sfx.wordTile(3)),
  undo: () => sfx.utttMark(),
  lock: () => sfx.knock(),
  /** the phase plays out */
  sunMove: () => sfx.dotsLine(),
  /** a tower sold (a bigger sound when it is mine) */
  sale: (mine: boolean) => (mine ? sfx.ludoBonus() : sfx.wordGood()),
  nope: () => sfx.ludoOops(),
};
