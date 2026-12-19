// Coin sounds for the mind games from the shared sfx: a pick, clinks, a split, hops down the stairs, a nope
import { sfx } from '../../lib/sounds';

/** a few sounds one after another (kept short, so a leave mid-way is harmless) */
const run = (n: number, gap: number, play: (i: number) => void) => {
  for (let i = 0; i < n; i++) window.setTimeout(() => play(i), i * gap);
};

export const mindSfx = {
  /** a pile, step or coin picked */
  pick: () => sfx.gomokuGhost(),
  /** coins taken: a clack per coin (up to five) */
  take: (n: number) => run(Math.min(5, Math.max(1, n)), 65, (i) => sfx.carromClack(1.6 - i * 0.2)),
  /** a pile parts in two */
  split: () => {
    sfx.chessCapture();
    run(2, 90, () => sfx.carromClack(1));
  },
  /** coins hop down a step (up to four hops) */
  step: (n: number) => run(Math.min(4, Math.max(1, n)), 90, (i) => sfx.ludoHop(3 - i)),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
  /** knockout: someone is out */
  out: () => sfx.cwOut(),
  /** knockout: a fresh deal */
  deal: () => sfx.shuffle(),
  /** knockout: someone wins a round and finishes */
  won: () => sfx.win(),
};
