// Staircase Nim, case by case. Every move is played by the server's rule (boards/staircase.tsx: move)
import { PARTY_COLORS } from '../../types';
import { block, coins, GO, GROUND, MORE, move, NAMES, stairs, StaircaseScenes, step, tapAt, who, type StaircaseScene } from '../boards/staircase';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const ENDS = 'Win or lose';

// 8 coins on 4 steps
const start = stairs([2, 1, 3, 2]);
const asked = { ...start, dock: true };
const one: StaircaseScene = { ...start, dock: true, pick: [3, 1] };
const two: StaircaseScene = { ...start, dock: true, pick: [3, 2] };
const moved = { ...move(start, 3, 2), dock: true };

const down = move(start, 4, 2);
const off = move(down, 1, 2);

const nearly = stairs([1, 0, 0, 0], { ground: 7 });
const won = { ...move(nearly, 1, 1), line: 'You win! 🏆' };

// a short game: 3 coins left
const few = stairs([2, 1, 0, 0], { ground: 5 });
const few1 = move(few, 1, 2);
const few2 = move(few1, 2, 1);
const few3 = { ...move(few2, 1, 1), line: 'You win! 🏆' };

// only step 1 has coins
const last = stairs([3, 0, 0, 0], { ground: 5 });
const all = { ...move(last, 1, 3), line: 'You win! 🏆' };
const less = move(last, 1, 1);
const hers = { ...move(less, 1, 2), line: 'Asha wins 🏆' };

const forced = stairs([0, 1, 0, 0], { ground: 7 });
const forced1 = move(forced, 2, 1);
const forced2 = { ...move(forced1, 1, 1), line: 'Asha wins 🏆' };

const empty = stairs([2, 0, 3, 1], { ground: 2 });

// the trick: step 1 and step 3 hold the same
const equal = move(start, 3, 1);
const broken = move(equal, 4, 2);
const again = move(broken, 3, 2);

const clock = { ...start, line: '⏰ 30' };
const late = { ...move(start, 4, 1), line: '⏰ 0' };
// Asha has moved, so it is your turn again
const short = { ...move(late, 3, 1), line: '⏰ 8' };

// Asha leaves: a game of 2 is over, a game of 3 goes on with the same coins
const gone = { ...start, turn: null, out: [1], marks: { 1: '👋' }, line: 'You win! 🏆' };
const removed = { ...start, turn: null, out: [1], marks: { 1: '🚫' } };
const three = stairs([2, 1, 3, 2], { players: 3, turn: 2, out: [1], marks: { 1: '👋' } });

// 3 players: a round for each place
const round1 = stairs([1, 0, 0, 0], { ground: 7, players: 3, turn: 2, line: 'Round 1' });
const ravi = { ...move(round1, 1, 1), out: [2], marks: { 2: '🥇' }, line: 'Round 1' };
const round2 = stairs([3, 1, 2, 4], { players: 3, turn: 0, out: [2], marks: { 2: '🥇' }, line: 'Round 2' });
const near2 = { ...round2, steps: [2, 0, 0, 0], ground: 8 };
const you = { ...move(near2, 1, 2), out: [0, 2], marks: { 0: '🥈', 1: '🥉', 2: '🥇' }, line: 'Round 2' };
const four = stairs([2, 4, 1, 3], { players: 4, turn: 3, line: 'Round 1' });

// 2 vs 2: you and Ravi are blue, Asha and Meera orange
const duo = stairs([2, 0, 0, 0], { ground: 6, players: 4, teams: true, turn: 2 });
const duoWon = { ...move(duo, 1, 2), line: 'Your team wins! 🏆' };
const duoStart = stairs([2, 1, 3, 2], { players: 4, teams: true });
const alone = { ...duoStart, out: [2], marks: { 2: '👋' } };

const basics: LearnCase<StaircaseScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Make the last move',
    group: GROUPS.basic,
    steps: [
      { say: 'Coins stand on the stairs. The big number is how many. Step 1 is the lowest.', scene: start, glow: [block(1), block(2), block(3), block(4)] },
      { say: 'On the left is the ground. All coins must come down to it, step by step.', scene: start, glow: [GROUND] },
      { say: 'Now 7 coins are down. The last one is on step 1, and it is your turn.', scene: nearly, glow: [step(1)] },
      { say: 'You move it to the ground. You made the last move, so you win!', scene: won, tap: tapAt(1), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. Pick 1 step that has coins.', scene: asked, glow: [who(0)] },
      { say: 'You tap step 3. Now choose how many of its 3 coins go down.', scene: one, tap: block(3) },
      { say: 'Tap + for one more. 1, 2 or all 3: you choose.', scene: two, tap: MORE },
      { say: 'Press Move: 2 coins go from step 3 to step 2. Then it is Asha’s turn.', scene: moved, tap: GO, sum: '1 + 2 = 3 coins' },
    ],
  },
  {
    id: 'down',
    icon: '⬇️',
    title: 'Only one step down',
    group: GROUPS.basic,
    steps: [
      { say: 'Coins go down only 1 step in a turn. From step 4 they come to step 3.', scene: down, sum: '3 + 2 = 5 coins' },
      { say: 'From step 1 they go to the ground.', scene: off, sum: 'Ground: 0 + 2 = 2' },
      { say: 'Coins on the ground stay there. They never come back.', scene: off, glow: [GROUND] },
    ],
  },
  {
    id: 'short',
    icon: '🎬',
    title: 'The end of a game',
    group: GROUPS.basic,
    steps: [
      { say: 'Only 3 coins are left on the stairs. It is your turn.', scene: few, glow: [step(1), step(2)] },
      { say: 'You move both coins of step 1 to the ground.', scene: few1, tap: tapAt(1) },
      { say: 'Asha has only one move: the last coin comes down to step 1.', scene: few2 },
      { say: 'You move it to the ground. No coin is left on the stairs: you win!', scene: few3, tap: tapAt(1), tone: 'good' },
    ],
  },
];

const ends: LearnCase<StaircaseScene>[] = [
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: ENDS,
    steps: [
      { say: 'Only step 1 has coins, and it is your turn. This is what you want!', scene: last, glow: [step(1)] },
      { say: 'Move all 3 in one go. Nobody can move any more: you win!', scene: all, tap: tapAt(1), tone: 'good' },
      { say: 'Coins only go down, so every game has an end. There is never a draw.', scene: all, glow: [GROUND] },
    ],
  },
  {
    id: 'lose',
    icon: '😬',
    title: 'How you lose',
    group: ENDS,
    steps: [
      { say: 'The same 3 coins. But now you move only 1 of them.', scene: less },
      { say: 'Asha takes the other 2 down. Her move was the last one, so she wins.', scene: hers, tone: 'bad' },
      { say: 'It does not matter who moved more coins. Only the last move counts.', scene: hers },
    ],
  },
  {
    id: 'must',
    icon: '😖',
    title: 'You cannot skip a turn',
    group: ENDS,
    steps: [
      { say: 'Your turn, and only step 2 has a coin. You must move it.', scene: forced, glow: [step(2)] },
      { say: 'It comes down to step 1.', scene: forced1, tap: tapAt(2) },
      { say: 'Asha moves it to the ground and wins. So give her this kind of turn!', scene: forced2, tone: 'bad' },
    ],
  },
];

const special: LearnCase<StaircaseScene>[] = [
  {
    id: 'not',
    icon: '✋',
    title: 'What you may not do',
    group: GROUPS.special,
    steps: [
      { say: 'Step 2 is empty, so you cannot pick it.', scene: empty, pops: [{ at: tapAt(2), text: '🚫' }] },
      { say: 'Only 1 step in a turn. You picked step 1, so step 3 has to wait.', scene: { ...empty, pick: [1, 2] }, pops: [{ at: coins(3), text: '🚫' }] },
      { say: 'At least 1 coin must go down. All coins of the step is the most.', scene: empty },
    ],
  },
  {
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'With 4 steps, look only at step 1 and step 3. Here they have 2 and 3 coins.', scene: start, glow: [step(1), step(3)] },
      { say: 'Make them equal: move 1 coin from step 3. Now both have 2.', scene: equal, tap: tapAt(3), glow: [block(1), block(3)], sum: '3 − 1 = 2', tone: 'good' },
      { say: 'Asha moves 2 coins from step 4 to step 3. Now 2 and 4: not equal.', scene: broken, glow: [block(1), block(3)], sum: '2 + 2 = 4' },
      { say: 'Move the same 2 coins one step on. Both have 2 again.', scene: again, tap: tapAt(3), glow: [block(1), block(3)], sum: '4 − 2 = 2', tone: 'good' },
      { say: 'Do this in every turn and you win. With 5 or 6 steps it is harder: step 5 counts too.', scene: again },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game it is luck: the game picks who starts. Here it is Asha.', scene: { ...start, turn: 1 }, glow: [who(1)] },
      { say: 'Then you play again. The player who lost the last game starts.', scene: start, glow: [who(0)] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for each turn.', scene: clock },
      { say: 'No move in time? The game makes one for you, and it counts.', scene: late },
      { say: 'Miss 2 turns one after the other: now you get only 8 seconds, until you play again.', scene: short, tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: '2 players: Asha leaves in the middle of the game. You win at once.', scene: gone, glow: [who(1)], tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: removed, glow: [who(1)] },
      { say: '3 players: Asha leaves and is last. You and Ravi play on with the same coins.', scene: three, glow: [who(1)] },
    ],
  },
  {
    id: 'three',
    icon: '👥',
    title: '3 or 4 players: rounds',
    group: GROUPS.special,
    steps: [
      { say: 'You move in turn: you, Asha, Ravi. Who makes the last move of round 1 is 1st.', scene: round1, glow: [who(2)] },
      { say: 'Ravi moves the last coin. He is 1st and does not play any more.', scene: ravi, glow: [who(2)] },
      { say: 'You and Asha get new coins and play for 2nd place. The player after Ravi starts: you.', scene: round2, glow: [who(0)] },
      { say: 'Later you make the last move of round 2: 2nd place. Asha is left, so she is 3rd.', scene: you, glow: [who(0)], tone: 'good' },
      { say: '4 players: 3 rounds, for 1st, 2nd and 3rd place. Who is left at the end is 4th.', scene: four },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are the blue team. Asha and Meera are orange.', scene: duoStart, glow: [who(0), who(2)] },
      { say: 'The turns go round: you, Asha, Ravi, Meera. Now it is Ravi’s turn.', scene: duo, glow: [who(2)] },
      { say: 'Ravi makes the last move. You both win!', scene: duoWon, glow: [who(0), who(2)], tone: 'good' },
      { say: 'If Ravi leaves, you play his turns too. If both of a team leave, the other team wins.', scene: alone, glow: [who(2)] },
    ],
  },
  {
    id: 'room',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The stairs have 4, 5 or 6 steps. 5 is the usual size.', scene: stairs([3, 1, 4, 2, 1]) },
      { say: 'Few coins: 1 to 4 on each step. More coins: 2 to 7, as here.', scene: stairs([5, 2, 7, 3, 6, 4]) },
    ],
  },
];

const game: LearnGame<StaircaseScene> = {
  kind: 'staircase',
  goal: 'Move coins down the stairs. Who makes the last move wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases: [...basics, ...ends, ...special],
  Board: StaircaseScenes,
};
export default game;
