// Ultimate Tic-Tac-Toe, case by case. Every position is a real game, replayed with the game's own rules
import { board, cell, UtttScenes, won, O_COLOR, X_COLOR, type UtttScene } from '../boards/uttt';
import { GROUPS, type LearnCase, type LearnGame, type LearnStep } from '../types';

const COUNT = 'Small boards won';

/** a picture with the small boards won beside the names */
const show = (scene: UtttScene): Pick<LearnStep<UtttScene>, 'scene' | 'score'> => ({ scene, score: won(scene) });
/** the first moves of a game */
const upTo = (play: string, moves: number): string => play.split(' ').slice(0, moves).join(' ');

// you win the middle board in 5 moves; then Asha takes a middle square
const FIRST = '4.0 0.4 4.1 1.4 4.2 2.4';
// your square picks her board, her square picks yours
const SEND = '4.2 2.6 6.4 4.4';
// you win the middle board with its own middle square
const OWN = '4.0 0.4 4.8 8.4 4.4';
// 17 moves: you win the three boards on the right
const RIGHT = '2.7 7.8 8.5 5.8 8.2 2.8 8.8 3.5 5.6 6.2 2.1 1.5 5.2 2.2 2.4 4.2 5.4';
// 18 moves: Asha wins the three boards at the top
const TOP = '2.2 2.6 6.2 2.8 8.2 2.7 7.0 0.3 3.0 0.6 6.1 1.1 1.0 0.0 8.1 1.4 4.1 1.7';
// 27 moves: you win with 3 boards against her 4
const FEWER = '8.6 6.0 0.6 6.4 4.5 5.5 5.6 6.8 8.3 3.4 4.3 3.2 2.2 2.0 0.2 2.8 8.2 2.4 4.4 3.6 8.4 5.4 5.8 1.7 7.4 5.3 0.4';
// 33 moves: before the last one no big line is possible any more, then all nine boards are finished
const DRAW = '2.0 0.8 8.4 4.7 7.2 2.3 3.4 4.4 4.8 8.3 3.0 0.7 7.8 8.7 7.5 5.8 8.0 0.6 6.7 4.1 1.5 5.2 2.1 1.7 8.8 5.5 3.8 6.5 2.2 6.2 1.4 6.8 1.3';
// 21 moves: the top right board is full and nobody has a line in it; then it is picked
const FULL = '2.5 5.0 0.2 2.3 3.1 1.5 5.2 2.2 2.0 0.1 1.2 2.8 8.2 2.7 7.3 3.2 2.4 4.2 2.6 6.2 2.1 1.7 7.2';
// Asha has 2 in a line in the top left board
const TRAP = '4.0 0.4 4.6 6.3 3.0 0.8';

const basic: LearnCase<UtttScene>[] = [
  {
    id: 'goal',
    icon: '🏆',
    title: 'Win 3 small boards in a line',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'One big board with 9 small boards. You are X, Asha is O. In your turn you draw one X.', scene: { quiet: true } },
      { say: 'Here the game is almost over. You have won 2 small boards on the right side.', ...show({ play: upTo(RIGHT, 16), quiet: true }), glow: [board(2), board(8)] },
      { say: 'You win the one between them too: 3 small boards in a line. You win the game!', ...show({ play: RIGHT }), tap: cell('5.4'), pops: [{ at: cell('5.2'), text: '+1', seat: 0, tone: 'good' }], sum: '2 + 1 = 3 in a line', tone: 'good' },
    ],
  },
  {
    id: 'small',
    icon: '❌',
    title: 'Win a small board',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'Get 3 of your signs in a line: across, down or diagonal.', scene: { marks: '0.3 0.4 0.5 4.1 4.4 4.7 8.0 8.4 8.8', lines: ['0.3 0.5', '4.1 4.7', '8.0 8.8'] } },
      { say: 'You have 2 X side by side here, and the third square is empty.', ...show({ play: upTo(FIRST, 4) }), glow: [cell('4.2')] },
      { say: 'You take it: this small board is yours. It is closed now, nobody plays in it any more.', ...show({ play: upTo(FIRST, 5), quiet: true }), tap: cell('4.2'), pops: [{ at: board(4), text: '+1', seat: 0, tone: 'good' }], sum: '0 + 1 = 1', tone: 'good' },
    ],
  },
  {
    id: 'send',
    icon: '📮',
    title: 'Your square picks her board',
    group: GROUPS.basic,
    steps: [
      { say: 'This makes the game special. Watch the square you take! You start and may play anywhere.', scene: {} },
      { say: 'You take a top right square. So Asha must play in the top right small board.', scene: { play: upTo(SEND, 1), send: true }, tap: cell('4.2') },
      { say: 'She takes the bottom left square there. So you must play in the bottom left board.', scene: { play: upTo(SEND, 2), send: true } },
      { say: 'You take the middle square: now she must play in the middle board.', scene: { play: upTo(SEND, 3), send: true }, tap: cell('6.4') },
      { say: 'She takes the middle square of the middle board. So you play in that same board.', scene: { play: SEND }, glow: [cell('4.4')] },
    ],
  },
  {
    id: 'glow',
    icon: '✨',
    title: 'Only the glowing board is open',
    group: GROUPS.basic,
    steps: [
      { say: 'You must play in the glowing board. You may not play in the others now.', scene: { play: upTo(SEND, 2), locks: true } },
      { say: 'A square with a sign is taken. You may not draw there, so pick an empty one.', scene: { play: SEND }, glow: [cell('4.2'), cell('4.4')] },
    ],
  },
];

const points: LearnCase<UtttScene>[] = [
  {
    id: 'count',
    icon: '🔢',
    title: 'The numbers: small boards won',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'This game has no points. The number beside a name shows the small boards won.', ...show({ play: upTo(FEWER, 24), quiet: true }) },
      { say: 'Asha has won 4 small boards and you only 2. But your 2 are in a line.', ...show({ play: upTo(FEWER, 26), quiet: true }), glow: [board(4), board(8)], pops: [{ at: board(5), text: '+1', seat: 1, tone: 'bad' }] },
      { say: 'You win the top left one too: a line from corner to corner. You win with 3 against 4!', ...show({ play: FEWER }), tap: cell('0.4'), pops: [{ at: cell('0.2'), text: '+1', seat: 0, tone: 'good' }], sum: '2 + 1 = 3 in a line', tone: 'good' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    steps: [
      { say: 'Way 1: win 3 small boards in a line. Across, down or diagonal, as in the small boards.', scene: { play: RIGHT }, tone: 'good' },
      { say: 'Way 2: Asha leaves the game.', scene: { play: upTo(RIGHT, 9), quiet: true }, pops: [{ at: board(1), text: '👋' }], tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'How you lose',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'Asha has 2 small boards at the top, and you just sent her to the one between them.', ...show({ play: upTo(TOP, 17), send: true }) },
      { say: 'She wins it: 3 small boards in a line, so you lose.', ...show({ play: TOP }), pops: [{ at: board(1), text: '+1', seat: 1, tone: 'bad' }], sum: '2 + 1 = 3 in a line', tone: 'bad' },
      { say: 'You also lose if you leave the game.', scene: { play: upTo(TOP, 9), quiet: true }, pops: [{ at: board(1), text: '👋' }], tone: 'bad' },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'When it is a draw',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'Only 1 small board is open. No big line is possible any more, but you still play on.', ...show({ play: upTo(DRAW, 32) }) },
      { say: 'All 9 are finished now and nobody has 3 in a line: a draw. Nobody wins.', ...show({ play: DRAW }), tap: cell('1.3'), pops: [{ at: cell('1.2'), text: '+1', seat: 0, tone: 'good' }] },
      { say: 'You have 5 small boards and Asha 4. That does not matter: only a line wins.', ...show({ play: DRAW }), sum: '5 and 4: still a draw' },
    ],
  },
];

const special: LearnCase<UtttScene>[] = [
  {
    id: 'closed',
    icon: '🗝️',
    title: 'Sent to a board that is won',
    group: GROUPS.special,
    steps: [
      { say: 'You won the middle board, so it is closed. Asha plays in the glowing board now.', scene: { play: upTo(FIRST, 5) } },
      { say: 'Her middle square picks the middle board. That one is closed, so you get a free move: any open board!', scene: { play: FIRST, send: true }, tone: 'good' },
      { say: 'You choose the board yourself. That helps a lot, so try not to give Asha a free move.', scene: { play: `${FIRST} 3.5`, send: true }, tap: cell('3.5') },
    ],
  },
  {
    id: 'full',
    icon: '📦',
    title: 'Sent to a full board',
    group: GROUPS.special,
    steps: [
      { say: 'All 9 squares are taken here and nobody has 3 in a line. This board counts for nobody.', scene: { play: upTo(FULL, 22) }, glow: [board(2)] },
      { say: 'You take a top right square, but that board is full. So Asha may play in any open board.', scene: { play: FULL, send: true }, tap: cell('7.2') },
    ],
  },
  {
    id: 'own',
    icon: '🎯',
    title: 'The board you just finished',
    group: GROUPS.special,
    steps: [
      { say: 'You can win the middle board with its middle square.', scene: { play: upTo(OWN, 4) }, glow: [cell('4.4')] },
      { say: 'It is yours! But this square picks the middle board for her. It is closed now, so she gets a free move.', scene: { play: OWN }, tap: cell('4.4') },
    ],
  },
  {
    id: 'who',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'X always starts and may play anywhere.', scene: { play: '4.4' } },
      { say: 'Who is X? That is decided by chance, in every new game.', scene: {} },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for every turn. You wait too long here.', scene: { play: upTo(FIRST, 4) }, pops: [{ at: board(8), text: '⏰ 3', tone: 'bad' }] },
      { say: 'Time over: the game makes a good move for you.', scene: { play: upTo(FIRST, 5) }, pops: [{ at: board(8), text: '⏰ 0', tone: 'bad' }] },
      { say: 'Too late 2 times in a row? Then you get only 8 seconds, until you make a move yourself.', scene: { play: FIRST }, pops: [{ at: board(8), text: '⏰ 8', tone: 'bad' }] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha leaves: you win at once. If you leave, she wins.', scene: { play: upTo(OWN, 4), quiet: true }, pops: [{ at: board(1), text: '👋' }], tone: 'good' },
      { say: 'The host removes Asha: the game stops and nobody wins.', scene: { play: upTo(OWN, 4), quiet: true }, pops: [{ at: board(1), text: '🚫' }] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'First look where your square sends Asha. Here she has 2 in a line and would win that board!', scene: { play: TRAP, idea: '8.0' }, glow: [cell('0.0')] },
      { say: 'Not sure? Press and hold a square: the game shows you where it sends her.', scene: { play: TRAP, hold: '8.2' } },
      { say: 'This square sends her to an empty board. Much better!', scene: { play: `${TRAP} 8.2`, send: true }, tap: cell('8.2'), tone: 'good' },
    ],
  },
];

const game: LearnGame<UtttScene> = {
  kind: 'uttt',
  goal: 'Win 3 small boards in a line. The square you take decides where the other player must play.',
  seats: [
    { name: 'You', color: X_COLOR },
    { name: 'Asha', color: O_COLOR },
  ],
  cases: [...basic, ...points, ...special],
  Board: UtttScenes,
};

export default game;
