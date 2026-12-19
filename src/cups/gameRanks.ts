// How each game decides its finishing order (1st, 2nd, 3rd…), in plain words; cups give points by that order
import type { GameKind } from '../types';

export interface GameRank {
  /** who comes 1st */
  first: string;
  /** how everyone else is placed */
  rest: string;
  /** when places can be shared */
  tie?: string;
}

// the pile games with 3–4 players: each round's last move wins it, a fresh deal for the rest; and the six 2-sided mind games in 2 vs 2
const KNOCKOUT_REST = "The other player is 2nd. With 3–4: whoever makes a round's last move wins it and takes the best place left; the rest get a fresh deal and the one left at the end is last";
const PAIR_TIE = '2 vs 2: the winning pair shares 1st, the other pair shares 2nd';

export const GAME_RANKS: Record<GameKind, GameRank> = {
  bluff: {
    first: 'First to get rid of all their cards (and the last play is not caught)',
    rest: 'The rest in the order they go out. The last one holding cards is last',
    tie: '2 v 2: the first team with both partners out wins',
  },
  crazy7: {
    first: 'First to play their last card. The game ends then',
    rest: 'Everyone else by the lowest value of cards left in hand',
    tie: 'Same card value: same place',
  },
  rang: {
    first: 'First to play their last card',
    rest: 'Everyone else by the fewest points left in hand',
    tie: 'Time runs out: lowest points in hand wins, equal points share the place',
  },
  ludo: {
    first: 'First to bring all their gotis home',
    rest: 'Then in the order they finish. Those still playing by how far their gotis got',
    tie: 'Timed Ludo: by points, equal points share the place',
  },
  snakes: {
    first: 'First to reach square 100',
    rest: 'Then in the order they reach 100. Those still playing by the square they are on',
    tie: 'Same square: same place',
  },
  rmcs: {
    first: 'Most points at the end of the game',
    rest: 'Everyone else by points',
    tie: 'Equal points share the place, 1st too',
  },
  darts: {
    first: 'First to check out to exactly 0',
    rest: 'Then in the order they check out. Those left by the fewest points still to go',
    tie: 'Same points left: same place',
  },
  dots: {
    first: 'Most boxes when the grid is full',
    rest: 'Everyone else by boxes',
    tie: 'Equal boxes share the place, 1st too',
  },
  colorwar: {
    first: 'Last colour left on the board',
    rest: 'The later you are wiped out, the higher you finish',
  },
  fruit: {
    first: 'Most points at the end of the game',
    rest: 'Everyone else by points',
    tie: 'Equal points share the place, 1st too',
  },
  spikes: {
    first: 'Last one standing',
    rest: 'The later you are knocked out, the higher you finish',
    tie: 'Knocked out by the same wall, or time runs out with the same lives: same place',
  },
  chess: {
    first: 'The winner: checkmate, time out or resign',
    rest: 'The loser is 2nd',
    tie: 'A draw: both share 1st',
  },
  carrom: {
    first: 'Most points at the end of the game',
    rest: 'Everyone else by points',
    tie: 'Equal points share the place. Classic 1 v 1: a tie goes to the winner of the last board. A cup game of 3 or 4 plays Points mode, so everyone gets a place',
  },
  bomb: {
    first: 'Last one alive',
    rest: 'The later you blow up, the higher you finish',
    tie: 'Game stopped early: by hearts left, equal hearts share the place',
  },
  seabattle: {
    first: 'Last fleet still afloat',
    rest: 'The later your fleet sinks, the higher you finish',
  },
  gomoku: {
    first: 'First to make five in a row',
    rest: 'Everyone else by their longest line',
    tie: 'Board full with no five: a draw, everyone shares 1st',
  },
  uttt: {
    first: 'First to win three small boards in a line',
    rest: 'The loser is 2nd',
    tie: 'No line on the big board: a draw, both share 1st',
  },
  wordhunt: {
    first: 'Most points for words found, at the end of the game',
    rest: 'Everyone else by points',
    tie: 'Equal points share the place, 1st too',
  },
  sikka: {
    first: 'First to drop a full line of coins',
    rest: 'Everyone else by their longest line',
    tie: 'Board full: a draw with 2 players or in Jodi; with 3–4 the longest line wins',
  },
  goti: {
    first: 'Take or block every goti of the other player',
    rest: 'The loser is 2nd',
    tie: 'A draw (agreed, repeated moves or too many quiet moves): both share 1st',
  },
  kanche: {
    first: 'Most points once every marble is played',
    rest: 'By points, then the biggest locked group, then fewer marbles lost',
    tie: 'Never shared: the tie-breaks always split players',
  },
  bingo: {
    first: 'First to finish the lines they need',
    rest: 'Everyone else by lines finished',
    tie: 'Two finish on the same call: the caller, or the next player after the caller',
  },
  nava: {
    first: 'Leave the other player with 2 gotis, or with no move',
    rest: 'The loser is 2nd',
    tie: 'A draw (repeated moves or too many quiet moves): both share 1st',
  },
  rasta: {
    first: 'First to reach the far side',
    rest: 'Everyone else by the shortest way left to go',
    tie: 'Never shared: the same way left goes by turn order',
  },
  ank: {
    first: 'Most points after 5 rounds',
    rest: 'By points, then more exact answers, then the faster total time',
    tie: 'Never shared: the tie-breaks always split players',
  },
  tapu: {
    first: 'Last player who can still move',
    rest: 'The later you get stuck, the higher you finish',
  },
  sprint: {
    first: 'First car across the line',
    rest: 'Then in the order they finish. Those still driving when the race ends by how far they got',
    tie: 'Crossing on the same step, or the same distance: same place',
  },
  nim: {
    first: 'Takes the last coin (with "Last coin: Loses", makes the other player take it). With 3–4: wins round 1',
    rest: "The other player is 2nd. With 3–4: each round's last-coin taker takes the best place left and the rest get a fresh deal (with Loses: taking the last coin puts you out and the last one in wins)",
    tie: PAIR_TIE,
  },
  wythoff: {
    first: 'Takes the last coin. With 3–4: wins round 1',
    rest: KNOCKOUT_REST,
    tie: PAIR_TIE,
  },
  fibnim: {
    first: 'Takes the last coin. With 3–4: wins round 1',
    rest: KNOCKOUT_REST,
    tie: PAIR_TIE,
  },
  grundy: {
    first: 'Makes the last split, leaving the other player none. With 3–4: wins round 1',
    rest: KNOCKOUT_REST,
    tie: PAIR_TIE,
  },
  staircase: {
    first: 'Makes the last move: every coin is on the ground. With 3–4: wins round 1',
    rest: KNOCKOUT_REST,
    tie: PAIR_TIE,
  },
  coinrow: {
    first: 'The biggest total of coins taken',
    rest: 'Everyone else by their total',
    tie: 'Equal totals share the place',
  },
  stonerow: {
    first: 'The most coins taken',
    rest: 'Everyone else by their total',
    tie: 'Equal totals share the place',
  },
  chomp: {
    first: 'Everyone who did not eat the poison',
    rest: 'Whoever eats the poison is last',
    tie: 'With 3 or 4 players, everyone but the poison eater shares 1st',
  },
  domineering: {
    first: 'Lays the last domino: the other side has no room left (2 players, or 4 in 2 vs 2)',
    rest: 'The other player is 2nd',
    tie: PAIR_TIE,
  },
  aaina: {
    first: 'The most points from lit murals after the last round',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  khazana: {
    first: 'Digs up the treasure',
    rest: 'Everyone else shares 2nd',
    tie: 'Nobody finds it in time: everyone shares 1st',
  },
  barsaat: {
    first: 'Most points after the last monsoon: water drained to your coast (Baandh: water standing on your fields)',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  hadd: {
    first: 'The highest land score (value x fence level) after the last turn',
    rest: 'Everyone else by their score',
    tie: 'Equal scores: more cells goes ahead; still equal, they share',
  },
  hawa: {
    first: 'The most village points after the last round',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  jhoomar: {
    first: 'The most points: beads won by snipping plus your beads still hanging (Last cut: whoever snips last)',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  khotasikka: {
    first: 'The most points from catching forged coins and keeping your own hidden',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  bandar: {
    first: 'The most mangoes after the last round',
    rest: 'Everyone else by their mangoes',
    tie: 'Equal mangoes share the place',
  },
  mirchi: {
    first: 'The most points: crop carried home plus chilli burns paid to you',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  raatbazaar: {
    first: 'The most earnings from opened stalls, over every market',
    rest: 'Everyone else by their earnings',
    tie: 'Equal earnings share the place',
  },
  hissa: {
    first: 'The most points from goods majorities, less spoiled tiles',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  imli: {
    first: 'The most seeds banked over the match',
    rest: 'Everyone else by their seeds',
    tie: 'Equal seeds share the place',
  },
  dhoop: {
    first: 'The most points from selling towers and leftover sunshine',
    rest: 'Everyone else by their points',
    tie: 'Equal points share the place',
  },
  mela: {
    first: 'The most coins under their stalls (bonus coins included)',
    rest: 'Everyone else by their coins',
    tie: 'Equal coins share the place',
  },
};

/** the same for every game */
export const LEAVE_LINE = "Leave a cup game early and you're placed last in it. Don't turn up and you get 0 points.";
