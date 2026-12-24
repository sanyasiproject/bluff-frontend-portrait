// Bingo, case by case. The full lines and who gets one come from the game's own rule (boards/bingo.tsx)
import { BINGO_CALL_SEC, BINGO_MAX } from '../../types';
import { BingoScenes, CARDS, letters, linesOf, num, player, SEATS, signs, square, type BingoScene } from '../boards/bingo';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const LINES = 'Full lines';
const beside = '[data-sign="0"]';

/** a picture with everyone's full lines; after a call the new ones fly to the players */
const show = (scene: BingoScene, seats = [0, 1]) => ({ scene, score: linesOf(scene, seats) });
const play = (from: BingoScene, to: BingoScene, seats = [0, 1]) => ({ ...show(to, seats), pops: signs(from, to) });
/** the next number is called */
const call = (s: BingoScene, n: number, by: number, more: Partial<BingoScene> = {}): BingoScene => ({ ...s, called: [...(s.called ?? []), n], by, turn: undefined, rays: undefined, ...more });

/** your card with only these numbers on it */
const only = (upTo: number, more: Record<number, number> = {}) => CARDS[0].map((n, i) => more[i] ?? (n <= upTo ? n : 0));
const EMPTY = Array<number>(BINGO_MAX).fill(0);

const row = [22, 9, 1, 12, 3];
const three = [...row, 5, 25, 8, 10, 19, 24, 18];
const five = [...three, 6, 21, 15, 17, 4];

const mine: BingoScene = { cards: [0], called: [8, 21, 3, 14], by: 1, turn: 0 };
const mine17 = call(mine, 17, 0);
const both17: BingoScene = { ...mine17, cards: [0, 1] };
const both2 = call(both17, 2, 1);

const cross: BingoScene = { cards: [0], called: [12, 14, 22, 8, 17, 1, 20, 6, 25, 10, 11], by: 1, turn: 0, rays: [1, 6] };
const cross5 = call(cross, 5, 0);

const gift: BingoScene = { cards: [0, 1], called: [7, 5, 25, 6, 13, 14, 18, 2, 11, 9], by: 0, turn: 1, rays: [1] };
const gift17 = call(gift, 17, 1, { turn: 0 });
const gift20 = call(gift17, 20, 0);

const near: BingoScene = { cards: [0], called: [8, 25, 17, 11, 16, 2, 9, 5, 18, 1, 21, 24, 15, 3, 7, 14, 10, 19], by: 1, turn: 0, rays: [4] };
const won = call(near, 6, 0);

const secret: BingoScene = { cards: [0, 1], called: [25, 1, 5, 8, 12, 18, 13, 19, 17, 20, 14, 10, 4, 2, 24, 3, 23], by: 1, turn: 0, hidden: [1] };
const lost = call(secret, 6, 0, { hidden: undefined, win: 1 });

const tie: BingoScene = { cards: [0, 1], called: [3, 5, 13, 18, 23, 25, 10, 11, 12, 20, 8, 16, 15, 2, 7, 14, 1, 24, 9], by: 1, turn: 0 };
const tie6 = call(tie, 6, 0, { win: 0 });
const trio = [0, 1, 2];

const places: BingoScene = { seats: trio, called: [21, 2, 11, 23, 16, 19, 6, 1, 5, 8, 25, 15, 3, 14, 18, 24, 13, 20, 7], marks: { 0: '🥇', 2: '🥈', 1: '🥉' } };
const places2: BingoScene = { seats: trio, called: [20, 19, 18, 7, 13, 8, 10, 15, 17, 5, 25, 23, 6, 3, 4, 24, 9, 11, 22], marks: { 0: '🥇', 1: '🥈', 2: '🥉' }, arrow: 0 };

const cases: LearnCase<BingoScene>[] = [
  {
    id: 'goal',
    icon: '🔢',
    title: '5 full lines = BINGO',
    group: GROUPS.basic,
    count: LINES,
    steps: [
      { say: 'This is your grid. It has the numbers 1 to 25, each one time.', scene: { cards: [0] } },
      { say: 'The players call numbers. A called number gets a pink spot: it is crossed.', scene: { cards: [0], called: row.slice(0, 3) }, glow: row.slice(0, 3).map((n) => num(n)) },
      { say: 'All 5 numbers of this row are crossed: 1 full line. It lights up the letter B.', scene: { cards: [0], called: row }, pops: [{ at: beside, text: '+1', seat: 0 }], score: [1], tone: 'good' },
      { say: '3 full lines light up B, I and N. Which lines they are does not matter.', scene: { cards: [0], called: three }, pops: [{ at: beside, text: '+2', seat: 0 }], score: linesOf({ called: three }, [0]) },
      { say: '5 full lines: all letters are lit. BINGO! The first player with 5 lines wins.', scene: { cards: [0], called: five }, pops: [{ at: beside, text: '+2', seat: 0 }], score: linesOf({ called: five }, [0]), tone: 'good' },
    ],
  },
  {
    id: 'fill',
    icon: '✍️',
    title: 'First you fill your grid',
    group: GROUPS.basic,
    steps: [
      { say: 'At the start all grids are empty. The ball shows the next number: 1.', scene: { fill: EMPTY }, glow: ['[data-ball="next"]'] },
      { say: 'Tap any square and the 1 goes there. Now the ball shows 2.', scene: { fill: only(1) }, tap: square(3) },
      { say: 'Go on up to 25, each number where you like. Or press Auto-fill: the rest is filled by chance.', scene: { fill: only(5, { 12: 6 }) }, glow: ['[data-key="auto"]'] },
      { say: 'Wrong place? Tap the number and it comes off. Then tap a better square.', scene: { fill: only(5) }, tap: square(12) },
      { say: 'Ready locks your grid. Empty squares are filled by chance. When all are ready, the calling starts.', scene: { fill: CARDS[0], ready: true }, tap: '[data-key="ready"]' },
    ],
  },
  {
    id: 'turn',
    icon: '📣',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn: your grid has a gold ring. Call any number that is not crossed.', scene: mine },
      { say: 'Tap the 17 on your grid. You called it, and it is crossed.', scene: mine17, tap: num(17) },
      { say: 'Every call counts for all. The 17 is crossed on Asha’s grid too, where she has it.', scene: both17, glow: [num(17), num(17, 1)] },
      { say: 'Then Asha calls the 2. It is crossed on both grids. So it goes on, turn by turn.', scene: both2, glow: [num(2), num(2, 1)] },
      { say: 'In the game Asha’s grid is a secret. You see only her letters.', scene: { ...both2, hidden: [1] }, glow: [letters(1)] },
    ],
  },
  {
    id: 'lines',
    icon: '📏',
    title: 'What is a full line?',
    group: GROUPS.points,
    steps: [
      { say: 'A row is a line: 5 crossed numbers from left to right.', scene: { cards: [0], called: [16, 2, 7, 20, 8] }, pops: [{ at: beside, text: '+1' }] },
      { say: 'A column is a line: 5 crossed numbers from top to bottom.', scene: { cards: [0], called: [25, 19, 1, 21, 16] }, pops: [{ at: beside, text: '+1' }] },
      { say: 'From corner to corner is a line too. Here are 2 of them.', scene: { cards: [0], called: [5, 19, 3, 18, 8, 25, 10, 9, 24] }, pops: [{ at: beside, text: '+2' }] },
      { say: 'No line here. In the top row the 3 is missing, and the other 5 are not straight.', scene: { cards: [0], called: [12, 22, 1, 9, 2, 20, 10, 4, 15] }, glow: [num(3)], tone: 'bad' },
      { say: 'A grid has 12 lines: 5 rows, 5 columns and 2 from corner to corner. You need any 5.', scene: { cards: [0], rays: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, sum: '5 + 5 + 2 = 12' },
    ],
  },
  {
    id: 'two',
    icon: '✌️',
    title: '2 lines with one number',
    group: GROUPS.points,
    count: LINES,
    steps: [
      { say: 'Look at the 5. This row needs only the 5, and this column needs only the 5 too.', ...show(cross), glow: [num(5)] },
      { say: 'You call the 5. Both lines are full at once, so 2 letters light up.', ...play(cross, cross5), tap: num(5), sum: '0 + 2 = 2', tone: 'good' },
    ],
  },
  {
    id: 'help',
    icon: '🎁',
    title: 'A line on Asha’s turn',
    group: GROUPS.points,
    count: LINES,
    steps: [
      { say: 'It is Asha’s turn. In this row of yours only the 17 is missing.', ...show(gift), glow: [num(17)] },
      { say: 'Asha calls the 17. It fills your row too: a full line for you, on her turn.', ...play(gift, gift17), sum: '1 + 1 = 2', tone: 'good' },
      { say: 'You can help her too. You call the 20, and Asha gets a full line.', ...play(gift17, gift20), tap: num(20), sum: '0 + 1 = 1', tone: 'bad' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: LINES,
    steps: [
      { say: 'You have 4 full lines. You need 1 more. This row needs only the 6.', ...show(near), glow: [num(6)] },
      { say: 'You call the 6: line number 5. BINGO! You win and the game ends at once.', ...play(near, won), tap: num(6), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '😞',
    title: 'How you lose',
    group: GROUPS.points,
    count: LINES,
    steps: [
      { say: 'You have 3 lines. Asha’s letters B, I, N, G are lit: she needs only 1 more line.', ...show(secret), glow: [letters(1)] },
      { say: 'You call the 6 and get line 4. But Asha needed the 6 too. She has 5 lines and wins.', ...play(secret, lost), tap: num(6), tone: 'bad' },
      { say: 'So Asha can win on your call too. At the end all grids are shown.', ...show(lost), glow: [num(6, 1)] },
    ],
  },
  {
    id: 'both',
    icon: '⚖️',
    title: 'Two get BINGO at once',
    group: GROUPS.special,
    count: LINES,
    steps: [
      { say: 'You and Asha have 4 lines each. Both of you need the 6.', ...show(tie), glow: [num(6), num(6, 1)] },
      { say: 'It is your turn and you call it. Both have 5 lines. The one who called wins: you.', ...play(tie, tie6), tap: num(6), tone: 'good' },
      { say: 'On Asha’s turn she calls the 6, and she wins. So call it as soon as you can.', ...show({ ...tie6, by: 1, win: 1 }), tone: 'bad' },
      { say: 'Ravi calls the 6, but he has no BINGO. Then the next one after Ravi wins: you.', ...show({ seats: trio, called: tie6.called, turn: 2, arrow: 2, marks: { 0: '🏆', 2: '📣' } }, trio), tone: 'good' },
    ],
  },
  {
    id: 'places',
    icon: '🥈',
    title: 'Second and third place',
    group: GROUPS.special,
    steps: [
      { say: 'You won. For the other places more full lines is better: Ravi 4, Asha 3.', scene: places },
      { say: 'Asha and Ravi both have 3? You called last, and Asha is next after you: she is second.', scene: places2 },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game chance picks who calls first. Here it is Asha.', scene: { seats: trio, called: [], turn: 1, marks: { 1: '📣' } } },
      { say: 'Then it goes round: after Asha comes Ravi, then you, then Asha again.', scene: { seats: trio, called: [4], turn: 2, arrow: 1, marks: { 2: '📣' } } },
      { say: 'You play again? The one who came last calls first. Here it is Ravi.', scene: { ...places2, called: [], lines: [5, 3, 3], arrow: undefined, turn: 2 } },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 can play. Everyone has a grid of their own. With Pair up, 2 people share one grid.', scene: { seats: [0, 1, 2, 3, 4], lines: [2, 1, 2, 0, 1] } },
      { say: 'With 2 players every second call is yours, with 5 only every fifth. All calls count for you.', scene: { seats: [0, 1, 2, 3, 4], lines: [2, 1, 2, 0, 1], called: [9], turn: 0, marks: { 0: '📣' } }, glow: [player(0)] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: LINES,
    steps: [
      { say: 'You have 60 seconds to fill your grid. The host can also set 30 or 90.', scene: { fill: only(9), clock: 4 }, glow: ['[data-clock]'] },
      { say: 'Time over? The game fills the empty squares by chance. You play with that grid.', scene: { fill: CARDS[0], ready: true, clock: 0 } },
      { say: `To call a number you have ${BINGO_CALL_SEC} seconds. The host can also set 15, 30 or 45.`, ...show({ ...cross, clock: 3, rays: undefined }), glow: ['[data-clock]'] },
      { say: 'Too slow? The game calls a number for you. It picks a good one for your grid: the 5.', ...play(cross, { ...cross5, clock: 0 }), tone: 'good' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: LINES,
    steps: [
      { say: 'Ravi leaves. He cannot win any more, and his turns are skipped. You play on.', scene: { seats: trio, lines: [2, 3, 3], out: [2], marks: { 2: '🚪' } }, score: [2, 3, 3] },
      { say: 'Asha leaves too. You are the only one left, so you win at once, with only 2 lines.', scene: { seats: trio, lines: [2, 3, 3], out: [1, 2], marks: { 0: '🏆', 1: '🚪', 2: '🚪' } }, score: [2, 3, 3], tone: 'good' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'The number in the middle is in 4 lines. No other square is in so many, so call it early.', scene: { cards: [0], rays: [2, 7, 10, 11] }, glow: [num(8)] },
      { say: 'Later look for lines with 4 crossed numbers. The 4 gives 1 line, but the 25 gives 2.', scene: { cards: [0], called: [15, 5, 8, 17, 10, 14, 11, 1, 24, 9, 22], by: 1, turn: 0 }, pops: [{ at: `${num(4)} u`, text: '+1' }, { at: `${num(25)} u`, text: '+2' }], glow: [num(25)] },
    ],
  },
];

const game: LearnGame<BingoScene> = {
  kind: 'bingo',
  goal: 'Be the first with 5 full lines. Each one lights up a letter of BINGO.',
  seats: SEATS,
  cases,
  Board: BingoScenes,
};

export default game;
