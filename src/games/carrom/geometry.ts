import { CARROM, toLocal as frameOf, type CarromSide } from './lib';

// Board geometry for the app, in board units (the surface is 1 × 1). "Screen" here means my frame: the board turned
// so my baseline is at the bottom.

export interface Pt {
  x: number;
  y: number;
}

/** a board point on my screen (my side at the bottom) */
export function toScreen(side: CarromSide, x: number, y: number): Pt {
  const [u, f] = frameOf(side, x, y);
  return { x: u, y: 1 - f };
}

/** the striker's centre on my baseline for x in 0..1, on my screen */
export const strikerAt = (x: number): Pt => ({
  x: CARROM.baseFrom + Math.max(0, Math.min(1, x)) * (CARROM.baseTo - CARROM.baseFrom),
  y: 1 - CARROM.baseAt,
});
