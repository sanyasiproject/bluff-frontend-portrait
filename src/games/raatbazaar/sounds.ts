// Raat Bazaar sounds from the shared sfx: an order, Done, footsteps, a stall opening, a split, a new market, the clock
import { sfx } from '../../lib/sounds';

export const raatSfx = {
  /** an order set */
  order: () => sfx.gomokuGhost(),
  /** Done this minute */
  lock: () => sfx.gomokuStone(),
  /** runners walk a lane */
  step: () => sfx.spikeStep(),
  /** a stall opens: coins */
  open: (big = false) => sfx.dotsBox(big ? 2 : 1),
  /** someone else opened it */
  rival: () => sfx.dotsLine(),
  /** a split stall */
  split: () => sfx.wordGood(),
  /** a new market */
  market: () => sfx.chitDeal(),
  /** the last seconds of a minute */
  tick: (high = false) => sfx.arcadeTick(high),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
};
