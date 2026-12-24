// Bomb Pass, case by case. The numbers beside the names are the hearts each player has left
import { PARTY_COLORS_8 } from '../../types';
import { arrowTask, at, biggerTask, BombScenes, colourTask, countTask, oddTask, pick, rest, seat, sumTask, type BombScene } from '../boards/bomb';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop, type LearnRun } from '../types';

const TASKS = 'The 6 tasks';
const LEFT = 'Hearts left';
const SOON = 'New round in 3 seconds';
const END = '🏁 Game over';
const all = [3, 3, 3, 3];
/** one heart less for this seat */
const lose = (hearts: number[], who: number) => hearts.map((h, i) => (i === who ? h - 1 : h));
const minus = (who: number): LearnPop => ({ at: at(who), text: '−1', seat: who, tone: 'bad' });
/** the way of the bomb from seat to seat */
const way = (...seats: number[]): LearnRun[] => [{ path: seats.map(rest), color: '#ffd54a' }];

const sum = sumTask('7 + 8', 14, 15, 17, 20);
const fruit = oddTask('🍎', '🍌', '🐶', '🍇');
const five: [number, number][] = [[0.2, 0.3], [0.5, 0.2], [0.8, 0.35], [0.34, 0.75], [0.68, 0.74]];
const dots = countTask(five, 4, 5, 6, 7);
const right = arrowTask('right');

const afterAsha = lose(all, 1);
const yours2 = lose(all, 0);

const basics: LearnCase<BombScene>[] = [
  {
    id: 'goal',
    icon: '💣',
    title: 'Pass the bomb in time',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'Everyone starts with 3 hearts. A bomb burns on the table. Now Asha has it.', scene: { hearts: all, holder: 1, heat: 1, task: fruit }, score: all },
      { say: 'BOOM! The bomb bursts. Asha has it, so Asha loses 1 heart.', scene: { hearts: afterAsha, boom: 1, note: SOON }, pops: [minus(1)], score: afterAsha, sum: '3 − 1 = 2', tone: 'bad' },
      { say: 'No hearts left: you are out. The last player left wins.', scene: { hearts: [1, 0, 0, 0], signs: ['🥇'], note: END }, score: [1, 0, 0, 0], tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'When you have the bomb',
    group: GROUPS.basic,
    steps: [
      { say: 'You have the bomb. Solve the small task on the card.', scene: { hearts: all, holder: 0, task: sum } },
      { say: '15 is right! At once the bomb goes to the next player: Asha.', scene: { hearts: all, holder: 1, from: 0, task: sum, picked: 1 }, tap: pick(1), runs: way(0, 1), sum: '7 + 8 = 15', tone: 'good' },
      { say: 'Asha gets a new task. Everyone can see it, but only Asha can answer.', scene: { hearts: all, holder: 1, task: fruit } },
      { say: 'The bomb always goes this way round: you, Asha, Ravi, Meera, and back to you.', scene: { hearts: all, holder: 0, ring: true, note: 'Always the same way round' } },
    ],
  },
  {
    id: 'round',
    icon: '🔁',
    title: 'How a round goes',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'After 3, 2, 1 luck gives the bomb to a player: Ravi. A secret timer starts.', scene: { hearts: all, holder: 2, fuse: 0.96, round: 1 }, score: all },
      { say: 'Ravi and Meera answer right. Now you have it. Passing does not stop the timer.', scene: { hearts: all, holder: 0, from: 3, fuse: 0.45, round: 1 }, runs: way(2, 3, 0), score: all },
      { say: 'You pass it to Asha. BOOM! The timer ends, so Asha loses 1 heart.', scene: { hearts: afterAsha, boom: 1, fuse: 0, round: 1 }, pops: [minus(1)], score: afterAsha, sum: '3 − 1 = 2', tone: 'bad' },
      { say: '3 seconds later a new round starts. The next player, Ravi, gets the bomb and a new timer.', scene: { hearts: afterAsha, holder: 2, fuse: 0.96, round: 2 }, score: afterAsha },
    ],
  },
  {
    id: 'timer',
    icon: '⏱️',
    title: 'When does it burst?',
    group: GROUPS.basic,
    steps: [
      { say: 'Nobody knows. The timer runs 12 to 30 seconds, and every round it is different.', scene: { hearts: all, big: true, fuse: 0.85, fuseNote: '12 to 30 seconds' } },
      { say: 'So look at the bomb. It is black and calm: there is still time.', scene: { hearts: all, big: true, fuse: 0.6 } },
      { say: 'It glows and ticks faster: less than 10 seconds are left.', scene: { hearts: all, big: true, heat: 1, fuse: 0.28 } },
      { say: 'It is red and ticks very fast: only 1 or 2 seconds are left!', scene: { hearts: all, big: true, heat: 3, fuse: 0.07 }, tone: 'bad' },
    ],
  },
];

const points: LearnCase<BombScene>[] = [
  {
    id: 'boom',
    icon: '💔',
    title: 'When you lose a heart',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'You have the bomb and you wait too long. The task stays, but the timer runs on.', scene: { hearts: all, holder: 0, heat: 2, task: dots }, score: all },
      { say: 'BOOM! You still have the bomb, so you lose 1 heart. The others lose nothing.', scene: { hearts: yours2, boom: 0, note: SOON }, pops: [minus(0)], score: yours2, sum: '3 − 1 = 2', tone: 'bad' },
      { say: 'A right answer gives no heart and no points. It only sends the bomb away.', scene: { hearts: yours2, holder: 1, from: 0, task: right, picked: 1 }, runs: way(0, 1), score: yours2, sum: '2 + 0 = 2' },
    ],
  },
  {
    id: 'wrong',
    icon: '❌',
    title: 'A wrong answer',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'You have the bomb. The task is 9 + 6.', scene: { hearts: all, holder: 0, task: sumTask('9 + 6', 14, 16, 15, 20) }, score: all },
      { say: 'You tap 14. Wrong: the answer is 15. The bomb shakes and stays with you.', scene: { hearts: all, holder: 0, task: sumTask('9 + 6', 14, 16, 15, 20), picked: 0, no: true }, tap: pick(0), score: all, sum: '9 + 6 = 15', tone: 'bad' },
      { say: 'Then you get a new task. You lost no heart, but you lost time: the timer runs on.', scene: { hearts: all, holder: 0, heat: 1, task: right }, score: all, sum: '3 − 0 = 3' },
      { say: 'BOOM can also come while the bomb shakes. Then you lose 1 heart.', scene: { hearts: yours2, boom: 0, note: SOON }, pops: [minus(0)], score: yours2, sum: '3 − 1 = 2', tone: 'bad' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'Ravi has only 1 heart left, and the bomb is with Ravi.', scene: { hearts: [2, 1, 1, 2], holder: 2, heat: 3, task: fruit }, score: [2, 1, 1, 2] },
      { say: 'BOOM! Ravi has no heart left: out. Who is out first gets the last place, here 4th.', scene: { hearts: [2, 1, 0, 2], boom: 2, signs: ['', '', '4th'], note: SOON }, pops: [minus(2)], score: [2, 1, 0, 2], sum: '1 − 1 = 0', tone: 'bad' },
      { say: 'Now the bomb skips Ravi: from Asha it goes to Meera.', scene: { hearts: [2, 1, 0, 2], holder: 3, from: 1, signs: ['', '', '4th'], task: dots }, runs: way(1, 3), score: [2, 1, 0, 2] },
      { say: 'Asha goes out (3rd), then Meera (2nd). You are the last one left: you win!', scene: { hearts: [1, 0, 0, 0], signs: ['🥇', '🥉', '4th', '🥈'], note: END }, score: [1, 0, 0, 0], tone: 'good' },
      { say: 'There is never a draw: each BOOM takes a heart from only one player.', scene: { hearts: [1, 0, 0, 0], signs: ['🥇', '🥉', '4th', '🥈'], note: END }, score: [1, 0, 0, 0] },
    ],
  },
];

const easy = sumTask('5 + 6', 10, 11, 13, 16);
const two = biggerTask(23, 41);
const ink = colourTask('red', 'blue', 'green', 'red', 'yellow', 'blue');
const left = arrowTask('left');

const tasks: LearnCase<BombScene>[] = [
  {
    id: 'sum',
    icon: '➕',
    title: 'Sum and bigger number',
    group: TASKS,
    steps: [
      { say: 'Sum: work it out and tap the right number.', scene: { hearts: all, holder: 0, task: easy } },
      { say: 'Right: the answer is 11. The bomb goes on.', scene: { hearts: all, holder: 1, from: 0, task: easy, picked: 1 }, tap: pick(1), sum: '5 + 6 = 11', tone: 'good' },
      { say: 'Bigger number: tap the bigger one of the two.', scene: { hearts: all, holder: 0, task: two } },
      { say: '41 is bigger than 23, so 41 is right.', scene: { hearts: all, holder: 1, from: 0, task: two, picked: 1 }, tap: pick(1), tone: 'good' },
    ],
  },
  {
    id: 'colour',
    icon: '🎨',
    title: 'Colour and odd one out',
    group: TASKS,
    steps: [
      { say: 'Be careful: the word says RED, but the letters are blue. Tap the colour you see.', scene: { hearts: all, holder: 0, task: ink } },
      { say: 'BLUE is right. What the word says does not count.', scene: { hearts: all, holder: 1, from: 0, task: ink, picked: 3 }, tap: pick(3), tone: 'good' },
      { say: 'Odd one out: 3 belong together and 1 does not. Find that one.', scene: { hearts: all, holder: 0, task: fruit } },
      { say: 'Here are 3 fruits and a dog. The dog does not belong here, so it is right.', scene: { hearts: all, holder: 1, from: 0, task: fruit, picked: 2 }, tap: pick(2), tone: 'good' },
    ],
  },
  {
    id: 'dots',
    icon: '🔢',
    title: 'Dots and arrow',
    group: TASKS,
    steps: [
      { say: 'Dots: count them and tap the number.', scene: { hearts: all, holder: 0, task: dots } },
      { say: 'There are 5 dots, so 5 is right.', scene: { hearts: all, holder: 1, from: 0, task: dots, picked: 1 }, tap: pick(1), tone: 'good' },
      { say: 'Arrow: it points to the left. Swipe to the left, or tap the same arrow.', scene: { hearts: all, holder: 0, task: left } },
      { say: 'The same arrow: that is it. The bomb goes on.', scene: { hearts: all, holder: 1, from: 0, task: left, picked: 3 }, tap: pick(3), tone: 'good' },
    ],
  },
  {
    id: 'harder',
    icon: '📈',
    title: 'The tasks get harder',
    group: TASKS,
    steps: [
      { say: 'Rounds 1 and 2 are easy: small sums like 4 + 7.', scene: { hearts: all, holder: 0, round: 1, task: sumTask('4 + 7', 11, 12, 9, 16) } },
      { say: 'From round 3 the numbers are bigger, and there is minus too.', scene: { hearts: [3, 2, 3, 2], holder: 0, round: 3, task: sumTask('13 − 6', 8, 5, 7, 12) } },
      { say: 'It gets harder again in round 5 and in round 7. After that it stays like this.', scene: { hearts: [2, 1, 2, 1], holder: 0, round: 7, task: biggerTask(471, 468) } },
    ],
  },
];

const special: LearnCase<BombScene>[] = [
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'With 2 players the bomb goes from you to Asha and straight back to you.', scene: { hearts: [3, 3], holder: 1, from: 0, task: fruit }, runs: way(0, 1, 0) },
      { say: 'Up to 8 can play. You wait longer for the bomb, but the timer is the same for all.', scene: { hearts: [3, 3, 3, 3, 3, 3, 3, 3], holder: 0, fuse: 0.6 }, runs: way(0, 1, 2, 3, 4, 5, 6, 7, 0) },
      { say: 'Everyone plays alone. There are no teams.', scene: { hearts: [3, 3, 3], holder: 2, task: dots } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha has the bomb and leaves the game. Asha loses, even with 3 hearts.', scene: { hearts: all, holder: 1, signs: ['', '🚪'], fuse: 0.5 }, tone: 'bad' },
      { say: 'The bomb goes to the next player, Ravi, with a new task. The same timer runs on.', scene: { hearts: all, holder: 2, from: 1, gone: [1], signs: ['', '🚪'], fuse: 0.45 }, runs: way(1, 2) },
      { say: 'Ravi and Meera leave too: only you are left, so you win. If the host removed them, nobody would win.', scene: { hearts: all, gone: [1, 2, 3], signs: ['🥇', '🚪', '🚪', '🚪'], note: END }, tone: 'good' },
      { say: 'If you are out already, you can watch or leave. You keep your place.', scene: { hearts: [0, 2, 1, 3], holder: 2, signs: ['4th'], task: dots } },
      { say: 'No internet? The bomb still comes to you and can burst. After 90 seconds (60 if you play for coins) you are out.', scene: { hearts: all, holder: 0, heat: 2, task: sum, signs: ['offline'] }, tone: 'bad' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'Hearts: everyone starts with 3 hearts, or with 2 for a shorter game.', scene: { hearts: [2, 2, 2, 2], max: 2, holder: 3, task: dots }, glow: [seat(0), seat(1), seat(2), seat(3)] },
      { say: 'Fuse Normal: the bomb bursts after 12 to 30 seconds.', scene: { hearts: all, holder: 0, fuse: 1, fuseNote: '12 to 30 seconds' } },
      { say: 'Fuse Fast: it bursts sooner, after 8 to 20 seconds.', scene: { hearts: all, holder: 0, fuse: 0.66, fuseNote: '8 to 20 seconds' } },
    ],
  },
  {
    id: 'back',
    icon: '🪙',
    title: 'Come back with coins',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'You are out. You can pay coins to come back. You have 5 seconds to decide.', scene: { hearts: [0, 2, 1, 3], signs: ['4th'], offer: true }, score: [0, 2, 1, 3] },
      { say: 'You pay: you are in the game again with 1 heart.', scene: { hearts: [1, 2, 1, 3], offer: true, picked: 0 }, tap: pick(0), pops: [{ at: at(0), text: '+1', seat: 0, tone: 'good' }], score: [1, 2, 1, 3], sum: '0 + 1 = 1', tone: 'good' },
      { say: 'You lose this heart too: now you are out for good. You can come back only once a game.', scene: { hearts: [0, 2, 1, 3], boom: 0, signs: ['4th'], note: SOON }, pops: [minus(0)], score: [0, 2, 1, 3], sum: '1 − 1 = 0', tone: 'bad' },
      { say: 'You cannot come back in cups, in games for coins, or if only 1 other player is left.', scene: { hearts: [0, 2, 1, 3], signs: ['4th'], note: SOON }, score: [0, 2, 1, 3] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'Meera has the bomb, so you are next. Get ready: your own new task comes at once.', scene: { hearts: all, holder: 3, heat: 1, task: easy } },
      { say: 'Do not guess: a wrong answer costs time, and you have to solve a new task.', scene: { hearts: all, holder: 0, heat: 2, task: dots, picked: 3, no: true }, tone: 'bad' },
      { say: 'The bomb is red? Answer at once: then it bursts at the next player.', scene: { hearts: afterAsha, boom: 1, note: SOON }, tone: 'good' },
    ],
  },
];

const game: LearnGame<BombScene> = {
  kind: 'bomb',
  goal: 'Pass the bomb on before it bursts. The last player left wins.',
  seats: ['You', 'Asha', 'Ravi', 'Meera'].map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  cases: [...basics, ...points, ...tasks, ...special],
  Board: BombScenes,
};

export default game;
