// Five in a Row, case by case. Every position is a real order of play from the middle point on, and every line is counted by the game's own rule (boards/gomoku.tsx)
import { gomokuSizeOf, PARTY_COLORS_8, TURN_SECONDS, TURN_TIMER } from '../../types';
import { board, GomokuScenes, longest, NAMES, picture, play, pt, put, realBoard, type GomokuScene } from '../boards/gomoku';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const LINE = 'Longest line';
const YOU = 0;
const ASHA = 1;
/** numbers on stones, one after the other */
const count = (points: string) => Object.fromEntries(points.split(' ').map((p, i) => [p, String(i + 1)]));
const pts = (points: string) => points.split(' ').map(pt);

const empty = board();
const four = play('5-5 5-6 4-5 4-6 6-5 7-5 3-5 6-7');

const first = put(empty, YOU, '5-5');
const second = put(first, ASHA, '6-6');

const across = put(play('5-5 5-6 4-5 6-4 6-5 3-6 3-5 7-7'), YOU, '7-5');
const up = put(play('5-5 4-5 5-4 6-6 5-6 6-4 5-3 4-7'), YOU, '5-7');
const right = put(play('5-5 5-4 4-4 4-6 6-6 6-5 3-3 3-5'), YOU, '7-7');
const left = put(play('5-5 5-6 6-4 6-6 4-6 4-4 7-3 7-5'), YOU, '3-7');
const six = put(play('5-5 5-6 4-5 4-4 7-5 7-6 3-5 3-6 8-5 6-3'), YOU, '6-5');

const attack = play('5-5 5-7 5-4 6-7 4-4 4-7 3-7 7-7');
const stopped = put(attack, YOU, '8-7');

const gap = play('5-5 4-6 4-5 5-7 7-5 6-3');
const corner = put(gap, YOU, '5-4');
const joined = put(put(corner, ASHA, '3-4'), YOU, '6-5');

const open = play('5-5 5-7 4-4 6-7 6-3 4-7');
const mine = put(open, YOU, '3-3');
const both = put(mine, ASHA, '7-7');
const lost = put(put(both, YOU, '3-7'), ASHA, '8-7');

const nearly = picture('ayya.yy ayayyay yyyyaaa aaayyay ayaaaya aayyaaa yayyayy');
const full = put(nearly, YOU, '5-7');

const won = put(play('5-5 3-5 7-5 5-4 3-6 7-4 5-6 6-3 7-6 5-3 8-7 3-3', { players: 3 }), YOU, '5-7');
// the same, but Asha has 3 too
const tie = put(play('5-5 3-5 7-5 5-4 3-6 7-4 5-6 6-3 7-6 5-3 3-7 3-3', { players: 3 }), YOU, '5-7');

const cross = play('5-5 5-6 4-5 7-7 6-6 4-4 6-7 8-6');
const fork = put(cross, YOU, '6-5');
const half = put(fork, ASHA, '7-5');
const tall = put(half, YOU, '6-4');

const trio = play('5-5 6-6 4-4 5-6 6-4 4-6', { players: 3 });
const crowd = play('5-5 6-6 4-6 5-7 6-4 4-4 4-5 7-6 3-7 5-8 5-3 3-3 6-5 8-4 2-5 7-8 7-2 2-3', { players: 6, win: 4 });
const [small, large] = [gomokuSizeOf(2), gomokuSizeOf(8)];
/** "19 × 19" that never breaks into two lines */
const grid = (n: number) => `${n}\u00a0×\u00a0${n}`;

const basics: LearnCase<GomokuScene>[] = [
  {
    id: 'goal',
    icon: '⚫',
    title: '5 stones in a row win',
    group: GROUPS.basic,
    steps: [
      { say: 'You are red, Asha is blue. The stones go where two lines cross.', scene: four },
      { say: 'You have 4 red stones in a row. One more here and you win.', scene: { ...four, wish: [YOU, '2-5'] }, glow: pts('3-5 4-5 5-5 6-5') },
      { say: 'Your stone is down: 5 in a row. You win at once!', scene: put(four, YOU, '2-5'), tap: pt('2-5'), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'The first stone of a game must go on the middle point.', scene: { ...empty, middle: true } },
      { say: 'You put it there. One stone, and your turn is over.', scene: first, tap: pt('5-5') },
      { say: 'Asha’s turn. Now every free point is allowed, near or far.', scene: second },
      { say: 'Your turn. Tap a free point: your stone shows faintly. You can still change it.', scene: { ...second, last: undefined, ghost: '4-4' }, tap: pt('4-4') },
      { say: 'Tap the same point again (or press Place) and it stays. Stones never move.', scene: put(second, YOU, '4-4'), tap: pt('4-4') },
    ],
  },
  {
    id: 'lines',
    icon: '📏',
    title: '4 ways a line can go',
    group: GROUPS.basic,
    steps: [
      { say: 'Across: 5 stones side by side.', scene: across },
      { say: 'Up and down: 5 stones, one above the other.', scene: up },
      { say: 'Slanted, like stairs that go up to the right.', scene: right },
      { say: 'Slanted to the left. It counts just the same.', scene: left },
      { say: 'You need at least 5. This stone joins 3 and 2: 6 in a row wins too.', scene: six, sum: '3 + 1 + 2 = 6' },
    ],
  },
  {
    id: 'block',
    icon: '🛡️',
    title: 'Stop Asha’s line',
    group: GROUPS.basic,
    steps: [
      { say: 'Asha has 4 in a row. You closed the left side, but on the right she can win.', scene: { ...attack, wish: [ASHA, '8-7'] }, tone: 'bad' },
      { say: 'It is your turn: put your stone there first. Her line stays 4 for ever.', scene: stopped, tap: pt('8-7'), tone: 'good' },
      { say: 'In every turn, look first: can someone make 5? Then think of your own line.', scene: stopped },
    ],
  },
];

const points: LearnCase<GomokuScene>[] = [
  {
    id: 'count',
    icon: '🔢',
    title: 'How a line is counted',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'The number is your longest line. 2 stones, a gap, then 1 stone: that counts only 2.', scene: { ...gap, tags: { '4-5': '1', '5-5': '2', '7-5': '1' } }, score: longest(gap) },
      { say: 'These 3 stones touch, but round a corner. A line must be straight: still 2.', scene: corner, tap: pt('5-4'), glow: pts('4-5 5-5 5-4'), score: longest(corner) },
      { say: 'Later you fill the gap. It joins both sides: 4 in one line.', scene: { ...joined, tags: count('4-5 5-5 6-5 7-5') }, tap: pt('6-5'), pops: [{ at: pt('6-6'), text: '+2', seat: YOU }], score: longest(joined), sum: '2 + 1 + 1 = 4', tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '🪤',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: 'Asha has 3 in a row and both sides are free. It is your turn.', scene: { ...open, wish: [ASHA, '3-7', '7-7'] } },
      { say: 'You make 3 of your own. A mistake: Asha is one stone faster!', scene: mine, tap: pt('3-3'), tone: 'bad' },
      { say: 'Asha makes 4. Now she can win on the left and on the right.', scene: { ...both, wish: [ASHA, '3-7', '8-7'] }, tone: 'bad' },
      { say: 'You stop one side, she takes the other: 5 in a row. Asha wins and you lose.', scene: lost, tone: 'bad' },
      { say: 'So stop a line of 3 at once, when both its sides are free.', scene: put(open, YOU, '7-7'), tap: pt('7-7'), tone: 'good' },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'Full board: a draw',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'A tiny board, only to show it. One point is left and nobody has 5 in a row.', scene: { ...nearly, wish: [YOU, '5-7'] }, score: longest(nearly) },
      { say: 'The board is full: a draw. Nobody wins, even if one line is longer.', scene: full, tap: pt('5-7'), score: longest(full) },
      { say: 'It is the same with 3 or more players: everybody shares 1st place.', scene: full, score: longest(full) },
      { say: 'It almost never happens. The real board has this many points:', scene: realBoard(2), sum: `${small} × ${small} = ${small * small}` },
    ],
  },
  {
    id: 'places',
    icon: '🥈',
    title: 'Who comes 2nd and 3rd',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'Ravi plays too, in green. You make 5 in a row and win. The game ends for all.', scene: won, score: longest(won, 3), tone: 'good' },
      { say: 'The others are placed by their longest line. Ravi has 3: 2nd. Asha has 2: 3rd.', scene: { ...won, tags: { ...count('7-6 7-5 7-4'), ...count('3-6 3-5') } }, score: longest(won, 3) },
      { say: 'Another game: both have 3. Asha sits before Ravi, so she is 2nd and Ravi is 3rd.', scene: { ...tie, tags: { ...count('7-6 7-5 7-4'), ...count('3-7 3-6 3-5') } }, score: longest(tie, 3) },
    ],
  },
];

const special: LearnCase<GomokuScene>[] = [
  {
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'You have 2 stones across and 2 going up. Both lines meet at one free point.', scene: { ...cross, wish: [YOU, '6-5'] }, glow: pts('4-5 5-5 6-6 6-7') },
      { say: 'Put your stone there: one stone makes 2 lines of 3. All their sides are free.', scene: fork, tap: pt('6-5'), tone: 'good' },
      { say: 'Asha can stop only one of them.', scene: half },
      { say: 'You make the other one 4. Now you can win at the top and at the bottom.', scene: { ...tall, wish: [YOU, '6-3', '6-8'] }, tap: pt('6-4'), tone: 'good' },
      { say: 'Asha stops one side, you take the other: 5 in a row. You win!', scene: put(put(tall, ASHA, '6-8'), YOU, '6-3'), tone: 'good' },
    ],
  },
  {
    id: 'start',
    icon: '🎬',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In every game the app picks who starts. It is only luck. Here it is Asha.', scene: { ...empty, wish: [ASHA, '5-5'] } },
      { say: 'Then the turns go round: Ravi, you, Asha again. Nobody can skip a turn.', scene: play('5-5 6-6 4-6', { players: 3, first: ASHA }) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `A room can have a clock: ${TURN_SECONDS.slice(0, -1).join(', ')} or ${TURN_SECONDS[TURN_SECONDS.length - 1]} seconds for each turn.`, scene: { ...attack, wish: [ASHA, '8-7'] } },
      { say: 'Time over? The game puts a good stone for you. Here it stops Asha’s line.', scene: stopped },
      { say: `Miss ${TURN_TIMER.missesToAway} turns in a row and you get only ${TURN_TIMER.awaySec} seconds, until you play again yourself.`, scene: stopped, tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves the game. His green stones stay. You and Asha play on.', scene: trio, glow: pts('4-4 4-6') },
      { say: 'If Asha leaves too, you are the last one: you win at once.', scene: trio, tone: 'good' },
      { say: 'But if the host removes the last other player, the game stops and nobody wins.', scene: trio },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `The real board is bigger. 2 players: ${grid(small)} points.`, scene: realBoard(2) },
      { say: `3 to 8 players: ${grid(large)} points. Each player gets a colour.`, scene: realBoard(5) },
      { say: 'Points too small? Tap the board twice, quickly: it gets bigger. Drag to look around.', scene: { ...realBoard(5), zoom: true }, tap: pt('10-10') },
    ],
  },
  {
    id: 'four',
    icon: '4️⃣',
    title: 'With 6 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'With 6, 7 or 8 players the board gets crowded. Then 4 in a row is enough.', scene: { ...crowd, tags: count('4-5 5-5 6-5') } },
      { say: 'You had 3. Your next stone makes 4 in a row, and you win.', scene: put(crowd, YOU, '7-5'), tap: pt('7-5'), sum: '3 + 1 = 4', tone: 'good' },
    ],
  },
];

const game: LearnGame<GomokuScene> = {
  kind: 'gomoku',
  goal: 'Be the first with 5 of your stones in a row.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  cases: [...basics, ...points, ...special],
  Board: GomokuScenes,
};
export default game;
