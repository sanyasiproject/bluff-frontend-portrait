// Bandar Aaya! sounds from the shared sfx: a pick, the lock, kids hopping, a mango, a snatch, a squabble, a banana, the clock
import { sfx } from '../../lib/sounds';

export const bandarSfx = {
  /** a move picked */
  pick: () => sfx.gomokuGhost(),
  /** locked in */
  lock: () => sfx.gomokuStone(),
  /** everyone hops at once */
  hop: () => {
    sfx.ludoHop(0);
    window.setTimeout(() => sfx.ludoHop(1), 120);
  },
  /** a mango picked */
  mango: () => sfx.dotsBox(1),
  /** a monkey snatches */
  snatch: () => sfx.ludoKill(),
  /** two monkeys squabble */
  squabble: () => sfx.spikeThud(),
  /** a banana thrown */
  banana: () => sfx.dartWhoosh(),
  /** one more monkey joins */
  newMonkey: () => sfx.ludoBonus(),
  /** the last seconds of a round */
  tick: (high = false) => sfx.arcadeTick(high),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
};
