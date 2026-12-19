// Hawa Ka Rukh sounds from the shared sfx: a pick, a set, the lock, the wind's drift, villages won, a jam, a balloon lost, the clock
import { sfx } from '../../lib/sounds';

export const hawaSfx = {
  /** a balloon picked */
  pick: () => sfx.gomokuGhost(),
  /** up, hold or down set */
  set: (_d: number) => sfx.gomokuGhost(),
  /** locked in */
  lock: () => sfx.gomokuStone(),
  /** every balloon drifts: a gust */
  drift: () => sfx.dartWhoosh(),
  /** I won village points */
  score: () => sfx.dotsBox(1),
  /** a village jammed */
  jam: () => sfx.spikeThud(),
  /** my balloon blown off the edge */
  lost: () => sfx.snakeSlide(),
  /** the monsoon shift: two gusts */
  shift: () => {
    sfx.dartWhoosh();
    window.setTimeout(() => sfx.dartWhoosh(), 220);
  },
  /** the last seconds of a round */
  tick: (high = false) => sfx.arcadeTick(high),
  /** a tap that isn't allowed */
  nope: () => sfx.ludoOops(),
};
