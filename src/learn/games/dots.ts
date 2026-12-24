// Dots and Boxes, case by case. Every position is a real game: its lines in the order they were drawn, points and turns follow from them
import { PARTY_COLORS_8 } from '../../types';
import { bx, DotsScenes, draw, ln, points, signs, type DotsScene } from '../boards/dots';
import { GROUPS, type LearnGame, type LearnStep } from '../types';

const COUNT = 'Points';

/** a position with everyone's points */
const show = (scene: DotsScene) => ({ scene, score: points(scene) });
/** more lines from this position: the points fly from the boxes they close */
const play = (from: DotsScene, more: string, extra?: Partial<DotsScene>): Pick<LearnStep<DotsScene>, 'scene' | 'pops' | 'score'> => {
  const scene = draw(from, more, extra);
  return { ...show(scene), pops: signs(from, scene) };
};

const goal: DotsScene = { lines: 'A1- A1| C3- D2| C4- A2-' };
const goal1 = draw(goal, 'B1|');
const goal2 = draw(goal1, 'D3| C3|');
const turn: DotsScene = { lines: 'A1- C2|' };
const turn1 = draw(turn, 'B3|');
const turn2 = draw(turn1, 'C4-');
const turn3 = draw(turn2, 'A3-');
const three: DotsScene = { lines: 'B2- B2| A4- C2|' };
const three1 = draw(three, 'B3-');
const last: DotsScene = { size: 2, lines: 'B1| A3- A2- B1- B3- A1| A1- B2- C1| A2| B2|' };
const over = draw(last, 'C2|');
const two: DotsScene = { lines: 'B1- C1- B2- C2- B1| D1|' };
const two1 = draw(two, 'C1|');
const row: DotsScene = { lines: 'A2- C3- B3- C2- A3- B1| B2- A2|' };
const row1 = draw(row, 'B2|');
const row2 = draw(row1, 'C2|');
const row3 = draw(row2, 'D2|');
const gift: DotsScene = { lines: 'B2- C3| C4- B2|' };
const gift1 = draw(gift, 'B3-');
const must: DotsScene = { lines: 'B1- C3| C2| A3- A2- C3- B4- B2- A3| C1- D1| A1- B3| A4- B3- A2| B2|' };
const must1 = draw(must, 'C4-');
const must2 = draw(must1, 'D3|');
const trick: DotsScene = { lines: 'B3- B1- D2| C4- C2- C1- A1- B2- D3| A2- B4- A4- A3- A1|' };
const trick1 = draw(trick, 'B1|');
const trick2 = draw(trick1, 'D1|');
const trick3 = draw(trick2, 'C1|');
const early = draw(trick3, 'A2| B2| C2| C3- C3|', { fresh: 0 });
const equal: DotsScene = { size: 2, lines: 'A2| A1| A2- B2- C1| B3- B1- B1| A1- C2| B2| A3-' };
const equal3: DotsScene = { players: 3, lines: 'D2| C3| B3| A4- C1- A2- C3- B2- A2| B1| D1| C1| B1- C2- C2| B2| A3- B3- B4- A3| D3| C4- A1- A1|' };
const leave: DotsScene = { players: 3, gone: { seat: 2, at: 13 }, lines: 'C2| B2- A3| A2- A3- B4- C3| A2| B2| B3- B3| A4- C1|', note: '👋 Ravi' };
const four: DotsScene = { players: 4, lines: 'D3| A3- C1- B1|' };
const four1: DotsScene = { players: 4, lines: 'D3| A3- C3| B4- C2| D2| D1| B1| C2- C3- C4- B2- B3| B3- C1| B2| B1- C1- A1- A2| A2- A1| A3| A4-' };

const cases: LearnGame<DotsScene>['cases'] = [
  {
    id: 'goal',
    icon: '🎯',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'You and Asha draw lines between the dots, one line each, in turns. You are red.', ...show(goal) },
      { say: 'Here you draw the last side of a box. It is yours now and stays yours: 1 point.', ...play(goal, 'B1|'), tap: ln('B1|'), tone: 'good' },
      { say: 'Later Asha closes this box. It turns blue and she gets 1 point.', ...play(goal1, 'D3| C3|') },
      { say: 'When all boxes are closed, the most boxes win. 5 against 4: you win!', ...play(goal2, 'B4- D1| A4- A3| A2| C1- B1- B3| B3- A3- B2| B2- C1| C2| C2-'), sum: '5 + 4 = 9', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn. Look for a gap between 2 dots that are next to each other.', scene: turn, glow: [ln('B3|')] },
      { say: 'Tap the gap and your line is there. Nobody can take it off again.', scene: turn1, tap: ln('B3|') },
      { say: 'Then Asha draws one line, then you again.', scene: turn2, glow: [ln('C4-')] },
      { say: 'You can also put your finger on one dot and slide it to the next.', scene: { ...turn3, slide: ['A3', 'B3'] } },
      { say: 'Only straight lines work: across or down, never from corner to corner.', scene: { ...turn3, fresh: 0, wrong: ['A1', 'B2'] } },
    ],
  },
  {
    id: 'again',
    icon: '🔁',
    title: 'Close a box: draw again',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'A box has 4 sides. This one has 3 lines, so only 1 is missing.', ...show(three), pops: ['B2-', 'C2|', 'B2|'].map((l, i) => ({ at: ln(l), text: String(i + 1) })) },
      { say: 'You draw the 4th line and close the box: 1 point for you.', ...play(three, 'B3-'), tap: ln('B3-'), tone: 'good' },
      { say: 'Asha drew 2 of its lines. That does not matter: only the last line counts.', ...show({ ...three1, fresh: 0 }), glow: [ln('B2|'), ln('C2|')] },
      { say: 'After you close a box you must draw one more line. Then it is Asha’s turn.', ...play(three1, 'D1|'), tap: ln('D1|') },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'Only this box is still open and it is your turn.', ...show(last), glow: [bx('B2')] },
      { say: 'You draw its last line. Now all boxes are closed, so the game is over.', ...play(last, 'C2|'), tap: ln('C2|'), tone: 'good' },
      { say: 'You have 3 boxes and Asha has 1. The most boxes win: you win!', ...show({ ...over, fresh: 0 }), tone: 'good' },
      { say: 'It never ends earlier. Here nobody can catch your 5 boxes, but you play on to the end.', scene: early, glow: [bx('A3'), bx('B3')] },
    ],
  },
  {
    id: 'double',
    icon: '✌️',
    title: 'Two boxes with one line',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'These 2 boxes miss the same line, the one between them.', ...show(two), glow: [bx('B1'), bx('C1')] },
      { say: 'You draw it and close both boxes: 2 points with one line.', ...play(two, 'C1|'), tap: ln('C1|'), sum: '1 + 1 = 2', tone: 'good' },
      { say: 'But you draw only one more line now, not two.', ...play(two1, 'A3-'), tap: ln('A3-') },
    ],
  },
  {
    id: 'row',
    icon: '⛓️',
    title: 'Many boxes in one turn',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'Your turn. This box has 3 lines, so you can close it.', ...show(row), glow: [bx('A2')] },
      { say: '1 point, and you draw again. Now the next box has 3 lines too.', ...play(row, 'B2|'), tap: ln('B2|'), glow: [bx('B2')], tone: 'good' },
      { say: 'So you close that one too. 1 more point, and again the next box has 3 lines.', ...play(row1, 'C2|'), tap: ln('C2|'), glow: [bx('C2')], tone: 'good' },
      { say: 'You close the last one as well. 3 boxes in one turn!', ...play(row2, 'D2|'), tap: ln('D2|'), sum: '1 + 1 + 1 = 3', tone: 'good' },
      { say: 'No other box has 3 lines. You draw one more line, then it is Asha’s turn.', ...play(row3, 'A4-'), tap: ln('A4-') },
    ],
  },
  {
    id: 'gift',
    icon: '🎁',
    title: 'Giving a box away',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'Your turn. This box has 2 lines. What happens if you draw the 3rd one here?', ...show(gift), glow: [ln('B3-')] },
      { say: 'Your line closes nothing. Now only 1 line is missing, and it is Asha’s turn.', ...play(gift, 'B3-'), tap: ln('B3-'), tone: 'bad' },
      { say: 'She draws the 4th line. The point is hers, and she draws one more line.', ...play(gift1, 'C2| A1-'), tone: 'bad' },
      { say: 'So never draw the 3rd line of a box when you can draw lines like these.', scene: gift, glow: [ln('A1-'), ln('D1|'), ln('A4-')] },
    ],
  },
  {
    id: 'must',
    icon: '🤏',
    title: 'Every line gives a box away',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'You must draw a line in your turn. But here every free line is the 3rd one of a box.', ...show(must), glow: ['A1|', 'B1|', 'C1|', 'C2-', 'D2|', 'C4-', 'D3|'].map(ln) },
      { say: 'So give away as little as you can: here it is only 1 box.', ...play(must, 'C4-'), tap: ln('C4-'), glow: [bx('C3')] },
      { say: 'Asha closes it: 1 point. But now she must draw one more line.', ...play(must1, 'D3|'), sum: 'Asha: 2 + 1 = 3', tone: 'bad' },
      { say: 'She has to open the long row for you, and you close all 4 boxes.', ...play(must2, 'A1| B1| C1| C2- D2|'), sum: 'You: 2 + 4 = 6', tone: 'good' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'You could close these 3 boxes. But then you must open the long row: 6 boxes for Asha!', ...show(trick), glow: [bx('A1'), bx('B1'), bx('C1')], pops: ['A2', 'B2', 'C2', 'C3', 'B3', 'A3'].map((b, i) => ({ at: bx(b), text: String(i + 1) })) },
      { say: 'So close only the first one.', ...play(trick, 'B1|'), tap: ln('B1|'), tone: 'good' },
      { say: 'Then draw here, at the other end. You leave 2 boxes for Asha.', ...play(trick1, 'D1|'), tap: ln('D1|'), glow: [bx('B1'), bx('C1')] },
      { say: 'She closes both with one line. But now she must draw one more line.', ...play(trick2, 'C1|'), sum: 'Asha: 1 + 1 = 2' },
      { say: 'She has to open the long row, and you close all 6 boxes. 7 against 2!', ...play(trick3, 'A2| B2| C2| C3- C3| B3| A3|'), sum: 'You: 1 + 6 = 7', tone: 'good' },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: 'All 4 boxes are closed. You have 2 and Asha has 2.', ...show(equal) },
      { say: 'Then you share 1st place: both of you win.', ...show(equal), pops: [{ at: bx('A1'), text: '🏆' }, { at: bx('B2'), text: '🏆' }], tone: 'good' },
      { say: 'With 3 players it is the same. You and Asha have 4 each and win, Ravi has 1.', scene: equal3 },
    ],
  },
  {
    id: 'time',
    icon: '⏰',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for every line.', ...show({ ...three, note: '⏰ 3' }) },
      { say: 'Too late? The game draws a line for you. If it can close a box, it does: your point.', ...play(three, 'B3-', { note: '⏰ 0' }), tone: 'good' },
      { say: 'Too late 2 times in a row? Then you get only 8 seconds, until you draw one yourself.', ...show({ ...three1, fresh: 0, note: '⏰ 8' }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: 'Ravi has closed 4 boxes. Then he leaves the game.', ...show(leave) },
      { say: 'His boxes stay on the paper, but he cannot win any more.', ...show(leave), glow: ['A2', 'B2', 'A3', 'B3'].map(bx) },
      { say: 'You and Asha play on. Ravi’s 4 boxes do not count any more, so you win with 3.', ...play(leave, 'A1| C1- B1| B1- A1- C4- D2| D3| C3- C2- D1|'), tone: 'good' },
      { say: 'Only one player is left? That player wins at once.', scene: { ...three, note: '👋 Asha' }, pops: [{ at: bx('B2'), text: '🏆' }], tone: 'good' },
      { say: 'But if the host removes Asha and only you are left, nobody wins.', scene: { ...three, note: '🚫 Asha' }, pops: [{ at: bx('B2'), text: '✋' }] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: '2 to 8 players can play. Everybody plays alone, there are no teams.', scene: four },
      { say: 'Chance picks who draws first. Then it goes round: you, Asha, Ravi, Meera.', scene: four, pops: ['D3|', 'A3-', 'C1-', 'B1|'].map((l, i) => ({ at: ln(l), text: String(i + 1) })) },
      { say: 'With many players a few boxes can be enough. Here you win with 3.', ...show(four1), sum: '3 + 2 + 2 + 2 = 9', tone: 'good' },
      { say: 'With 6 or more players the board has at least 6 × 6 boxes.', scene: { size: 6, lines: '' } },
    ],
  },
  {
    id: 'board',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The usual board is bigger: 8 × 8 boxes.', scene: { size: 8, lines: '' }, sum: '8 × 8 = 64' },
      { say: 'For a shorter game the host can choose 4 × 4, 5 × 5 or 6 × 6 boxes.', scene: { size: 4, lines: '' }, sum: '4 × 4 = 16' },
      { say: 'For a long game there are 10 × 10 boxes.', scene: { size: 10, lines: '' }, sum: '10 × 10 = 100' },
    ],
  },
];

const game: LearnGame<DotsScene> = {
  kind: 'dots',
  goal: 'Close the most boxes. Draw the last line of a box and it is yours.',
  seats: ['You', 'Asha', 'Ravi', 'Meera'].map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  cases,
  Board: DotsScenes,
};

export default game;
