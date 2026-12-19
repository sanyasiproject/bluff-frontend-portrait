// Hadd sounds from the shared sfx: a pick, the lock, pieces hopping, a claim, a chip, a capture, a thud, the clock
import { sfx } from '../../lib/sounds';

export const haddSfx = {
  /** a cell picked */
  pick: () => sfx.gomokuGhost(),
  /** locked in */
  lock: () => sfx.gomokuStone(),
  /** everyone's pieces hop together */
  hop: () => {
    sfx.ludoHop(0);
    window.setTimeout(() => sfx.ludoHop(1), 120);
  },
  /** an empty cell claimed or a cell fortified */
  claim: () => sfx.dotsLine(),
  /** a rival's fence chipped */
  chip: () => sfx.carromClack(1.2),
  /** a cell taken from a rival */
  capture: () => sfx.dotsBox(1),
  /** a bounce or a block */
  thud: () => sfx.spikeThud(),
  /** my cell taken */
  lost: () => sfx.ludoKill(),
  /** the last seconds of a turn */
  tick: (high = false) => sfx.arcadeTick(high),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
};
