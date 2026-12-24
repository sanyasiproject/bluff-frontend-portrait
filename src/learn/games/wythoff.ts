// Wythoff, case by case. Every take is made and checked by boards/nim.tsx as the server does it
import { PARTY_COLORS, TURN_SECONDS, TURN_TIMER } from '../../types';
import { coin, coins, GO, MORE, NAMES, pile, table, take, tip, who, type NimScene } from '../boards/nim';
import { A, AB, B, BOTH, TIP_BOTH, WythoffScenes, type WythoffScene } from '../boards/wythoff';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const no = (i: number): LearnPop => ({ at: coins(i), text: '❌' });
/** the winners get a cup */
const won = (s: NimScene, ...seats: number[]): NimScene => ({ ...s, turn: null, marks: { ...s.marks, ...Object.fromEntries(seats.map((x) => [x, '🏆'])) } });

const near = table([1, 3]);
const near1 = take(near, B, 1);
const near2 = take(near1, A, 1);
const near3 = won(take(near2, B, 2), 0);

const turn = table([4, 2], { dock: true });
const two = table([3, 4], { dock: true });

const single = table([0, 4]);
const single1 = won(take(single, B, 4), 0);
const equal = table([3, 3], { moves: 1 });
const equal1 = won(take(equal, AB, 3), 0);

const slip = table([2, 4]);
const slip1 = take(slip, B, 2);
const slip2 = won(take(slip1, AB, 2), 1);
const better = take(slip, B, 3);

/** one of Asha's four answers to 2 and 1; every one flies off anew */
const answer = (n: number, from: number | number[], count: number): WythoffScene => ({ ...take(better, from, count), moves: better.moves + n });

const pair = table([3, 7]);
const pair1 = take(pair, B, 2);
const pair2 = take(pair1, AB, 1);
const pair3 = take(pair2, B, 3);

// three players: Asha takes the last coins, then you
const trio = table([1, 2], { players: 3 });
const trio1 = take(take(trio, A, 1), B, 2, true);
const again = table([2, 1], { players: 3, turn: 2, out: [1], marks: { 1: '🥇' } });
const again1 = take(take(again, B, 1), A, 2, true);

const pairs = table([2, 3], { players: 4, teams: true });
const pairs1 = take(pairs, AB, 1);
const pairs2 = take(pairs1, B, 2);
const pairs3 = won(take(pairs2, A, 1), 0, 2);

const late = table([3, 4], { clock: 5 });

const cases: LearnCase<WythoffScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Take the last coin and win',
    group: GROUPS.basic,
    steps: [
      { say: 'You and Asha take coins from these 2 piles, one after the other. It is your turn.', scene: near },
      { say: 'You take 1 coin from pile B. It had 3 coins, now it has 2.', scene: near1, tap: tip(B), sum: '3 − 1 = 2' },
      { say: 'Asha must take a coin too. She takes the one in pile A.', scene: near2 },
      { say: 'You take the last 2 coins. Nothing is left: you win!', scene: near3, tap: tip(B), sum: '2 − 2 = 0', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. You may take from pile A, from pile B or from both.', scene: turn },
      { say: 'Tap the pile you want. The picked coins go up. Here it is 1 coin.', scene: { ...turn, pick: { from: [A], count: 1 } }, tap: tip(A) },
      { say: 'Press + to pick 1 coin more.', scene: { ...turn, pick: { from: [A], count: 2 } }, tap: MORE },
      { say: 'Or tap a coin: it and all coins above it are picked. Now 3 are picked.', scene: { ...turn, pick: { from: [A], count: 3 } }, tap: coin(A, 1) },
      { say: 'Press Take. The 3 coins are gone and it is Asha’s turn.', scene: take(turn, A, 3), tap: GO, sum: '4 − 3 = 1' },
    ],
  },
  {
    id: 'both',
    icon: '🙌',
    title: 'The special move: Both',
    group: GROUPS.basic,
    steps: [
      { say: 'In one turn you may also take from both piles. Use the Both button.', scene: two, glow: [BOTH] },
      { say: 'Tap Both. Now 1 coin is picked in each pile.', scene: { ...two, pick: { from: AB, count: 1 } }, tap: TIP_BOTH },
      { say: 'Press +. Now 2 coins are picked in each pile. It is always the same number.', scene: { ...two, pick: { from: AB, count: 2 } }, tap: MORE },
      { say: 'Press Take. You took 2 from pile A and 2 from pile B in one turn.', scene: take(two, AB, 2), tap: GO, sum: '2 + 2 = 4' },
    ],
  },
  {
    id: 'may',
    icon: '🚫',
    title: 'What is not allowed',
    group: GROUPS.basic,
    steps: [
      { say: 'Not allowed: 3 coins from pile A and 1 from pile B. From both it must be the same number.', scene: table([5, 2], { pick: { from: AB, count: 1, each: [3, 1] } }), pops: [no(A), no(B)], tone: 'bad' },
      { say: 'The smaller pile is the limit for Both. Pile B has 2, so take 1 or 2 from each.', scene: table([5, 2], { pick: { from: AB, count: 2 } }) },
      { say: 'Pile B is empty? Then Both does not work. Take from pile A.', scene: table([4, 0]), pops: [{ at: BOTH, text: '❌' }] },
      { say: 'You cannot skip a turn. Take at least 1 coin.', scene: table([4, 0]), glow: [who(0)] },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    steps: [
      { say: 'Look: only 1 pile has coins left, and it is your turn.', scene: single, glow: [pile(B)] },
      { say: 'Take the whole pile. The last coin is yours, so you win!', scene: single1, tap: tip(B), sum: '4 − 4 = 0', tone: 'good' },
      { say: 'Another game: both piles are equal, and it is your turn.', scene: equal, glow: [pile(A), pile(B)] },
      { say: 'Take all coins with Both. Nothing is left: you win!', scene: equal1, tap: TIP_BOTH, sum: '3 + 3 = 6', tone: 'good' },
      { say: 'Only the last coin counts, not how many coins you took. There is never a draw.', scene: equal1 },
    ],
  },
  {
    id: 'lose',
    icon: '😮',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: 'Pile A has 2 coins and pile B has 4. It is your turn.', scene: slip },
      { say: 'You take 2 from pile B. That is a mistake: now both piles are equal.', scene: slip1, tap: tip(B), sum: '4 − 2 = 2', tone: 'bad' },
      { say: 'Asha takes all with Both. The last coin is hers, so you lose.', scene: slip2, sum: '2 + 2 = 4', tone: 'bad' },
      { say: 'Better: take 3 from pile B. 2 and 1 are left. The next example shows why.', scene: better, sum: '4 − 3 = 1', tone: 'good' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick: leave 1 and 2',
    group: GROUPS.points,
    steps: [
      { say: 'You left 2 coins and 1 coin for Asha. Now you win, whatever she does. Look:', scene: table([2, 1], { turn: 1, moves: better.moves }), glow: [pile(A), pile(B)] },
      { say: 'She takes 1 from pile A? Now both piles are equal. Take all with Both.', scene: answer(1, A, 1), glow: [BOTH], tone: 'good' },
      { say: 'She takes all of pile A? Take all of pile B.', scene: answer(2, A, 2), glow: [coins(B)], tone: 'good' },
      { say: 'She takes all of pile B? Take all of pile A.', scene: answer(3, B, 1), glow: [coins(A)], tone: 'good' },
      { say: 'She takes 1 from each pile? Take the last coin. You win every time!', scene: answer(4, AB, 1), glow: [coins(A)], tone: 'good' },
    ],
  },
  {
    id: 'pairs',
    icon: '🧠',
    title: 'More good pairs to leave',
    group: GROUPS.points,
    steps: [
      { say: '3 and 5 is a good pair too. It is your turn, and the piles have 3 and 7 coins.', scene: pair },
      { say: 'You take 2 from pile B. Now 3 and 5 are left for Asha.', scene: pair1, tap: tip(B), sum: '7 − 2 = 5', tone: 'good' },
      { say: 'Asha takes 1 coin from each pile. 2 and 4 are left.', scene: pair2 },
      { say: 'You take 3 from pile B. 2 and 1 are left again, so you will win!', scene: pair3, tap: tip(B), sum: '4 − 3 = 1', tone: 'good' },
      { say: 'Good pairs to leave: 1 and 2, 3 and 5, 4 and 7, 6 and 10.', scene: table([6, 10], { turn: 1 }) },
    ],
  },
];

const more: LearnCase<WythoffScene>[] = [
  {
    id: 'start',
    icon: '🎬',
    title: 'How a game starts',
    group: GROUPS.special,
    steps: [
      { say: 'There are always 2 piles: A and B. Most games start with 1 to 16 coins in each.', scene: table([9, 14], { turn: null }) },
      { say: 'The game picks who starts. Here it is Asha. Then you take turns.', scene: table([9, 14], { turn: 1 }), glow: [who(1)] },
      { say: 'Play again: the piles are new, and the one who lost the last game starts.', scene: table([12, 5]), glow: [who(0)] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: 'Everyone plays alone, one after the other: you, Asha, Ravi. Then you again.', scene: trio },
      { say: 'You take 1 coin. Asha takes the last 2: she wins this round and is first.', scene: { ...trio1, marks: { 1: '🥇' } } },
      { say: 'Asha is done. You and Ravi get new piles. Ravi starts, he sits after Asha.', scene: again, glow: [who(2)] },
      { say: 'Ravi takes 1, you take the last 2 coins. You are second and Ravi is third.', scene: { ...again1, marks: { 0: '🥈', 1: '🥇', 2: '🥉' } }, tone: 'good' },
      { say: '4 players play the same way, just 1 round more. The one who is left at the end is last.', scene: table([5, 8], { players: 4 }) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi play against Asha and Meera. The turns go: you, Asha, Ravi, Meera.', scene: pairs, glow: [who(0), who(2)] },
      { say: 'You take 1 coin from each pile. Now it is Asha’s turn.', scene: pairs1, tap: TIP_BOTH },
      { say: 'Asha takes all of pile B. Now it is Ravi’s turn.', scene: pairs2 },
      { say: 'Ravi takes the last coin. It counts for both of you: your team wins!', scene: pairs3, tone: 'good' },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `A room can have a clock: ${TURN_SECONDS.join(', ').replace(/, (\d+)$/, ' or $1')} seconds for each turn.`, scene: late, glow: [who(0)] },
      { say: 'No move in time? The game takes coins for you. Then it is Asha’s turn.', scene: { ...take(late, AB, 2), clock: undefined } },
      { say: `Miss ${TURN_TIMER.missesToAway} turns in a row and you get only ${TURN_TIMER.awaySec} seconds, until you play yourself again.`, scene: table([1, 1], { clock: TURN_TIMER.awaySec }), glow: [who(0)], tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: '2 players: Asha leaves the game. You win at once, even with coins on the table.', scene: won(table([3, 5], { marks: { 1: '👋' }, out: [1] }), 0), tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: table([3, 5], { turn: null, marks: { 1: '🚫' }, out: [1] }) },
      { say: '3 or 4 players: Ravi leaves and is last. The others play on with the same piles.', scene: table([3, 5], { players: 3, marks: { 2: '👋' }, out: [2] }) },
      { say: '2 vs 2: Ravi leaves. Now you play his turns too. If you also leave, the others win.', scene: table([3, 5], { players: 4, teams: true, marks: { 2: '👋' }, out: [2] }) },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host chooses how big the piles can be. Small: up to 10 coins in a pile.', scene: table([10, 6], { turn: null }) },
      { say: 'Medium: up to 16 coins in a pile. Most games use this.', scene: table([11, 16], { turn: null }) },
      { say: 'Big: up to 25 coins in a pile.', scene: table([25, 18], { turn: null }) },
    ],
  },
];

const game: LearnGame<WythoffScene> = {
  kind: 'wythoff',
  goal: 'Take coins from pile A, pile B or both. The last coin wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  // the coins of a case keep the size its biggest pile needs
  cases: [...cases, ...more].map((c) => {
    const tall = Math.max(...c.steps.flatMap((s) => s.scene.piles));
    return { ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, tall, ...s.scene } })) };
  }),
  Board: WythoffScenes,
};

export default game;
