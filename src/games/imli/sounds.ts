// Imli Daana sounds from the shared sfx: a pit picked, seeds clicking into pits, a toll, a capture, a stray seed
import { sfx } from '../../lib/sounds';

export const imliSfx = {
  /** a pit picked */
  pick: () => sfx.gomokuGhost(),
  /** seeds dropping one by one along the ring */
  sow(steps: number, gapMs = 110) {
    for (let i = 0; i < Math.min(steps, 14); i++) window.setTimeout(() => sfx.ludoHop(i % 2), i * gapMs);
  },
  /** a full pit pays a seed to the sower */
  toll: (atMs = 0) => window.setTimeout(() => sfx.carromClack(0.6), atMs),
  /** the last seed captures */
  capture: () => sfx.dotsBox(1),
  /** the last seed strays */
  stray: () => sfx.wordBad(),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
};
