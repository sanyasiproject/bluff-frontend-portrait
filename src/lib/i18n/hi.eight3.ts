import type { Dict, Pattern } from './types';

// up to 8 seats, builder 3's games: new lines from their 6–8 player tables
export const D: Dict = {};

export const P: Pattern[] = [
  // Sea Battle's podium at 5 to 8 players
  [/^🚢 (\d+) afloat$/, '🚢 $1 तैर रहे'],
  // Darts: checking out 5th to 8th
  [/^(.+) (finish|finishes) ([5-8]th)$/, '$1 $3 पूरा'],
];
