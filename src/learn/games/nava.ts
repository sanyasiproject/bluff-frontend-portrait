// Navakankari, case by case. Every line, take and way comes from the game's own rules (boards/nava.tsx)
import { NAVA_GOTIS, NAVA_POINTS, NAVA_QUIET_LIMIT } from '../../types';
import { board, left, lines, movable, NavaScenes, pick, place, placeable, pt, pts, slide, take, type NavaScene } from '../boards/nava';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const LEFT = 'Gotis left';

/** a board with everyone's gotis left */
const show = (scene: NavaScene) => ({ scene, score: left(scene) });
/** a goti is taken: "−1" flies to its player */
const minus = (name: string, seat: number): LearnPop => ({ at: pt(name), text: '−1', seat });

// a game that has just begun: each still has 6 gotis to put
const early = board('B2 D2 A7', 'G1 D3 F4', [6, 6]);
const line = place(early, 0, 'F2');
const taken = take(line, 0, 'F4');
const nearly = board('B2 D2 F2 D6 A7', 'G1 C5');

const empty = board('', '', [NAVA_GOTIS, NAVA_GOTIS]);
const one = place(empty, 0, 'D2');
const both = place(one, 1, 'F4');

const mid = board('D2 B4 G7 C5 D7', 'D3 F2 A4 E5 G4');

const guard = board('B2 F2 D1 A7 D6', 'G1 G4 G7 C4');
const guard1 = slide(guard, 0, 'D1', 'D2');
const allIn = slide(board('B2 F2 D1 A7 D6', 'G1 G4 G7'), 0, 'D1', 'D2');

const mill = board('B2 D2 F2 G7 A4', 'C5 E5 F6 A7 G4');
const open = slide(mill, 0, 'D2', 'D1');
const hers = slide(open, 1, 'F6', 'D6');
const shut = slide(hers, 0, 'D1', 'D2');

const cross = board('A1 G1 D2 D3', 'B4 F6 C5 E4', [5, 5]);
const cross2 = place(cross, 0, 'D1');
const cross3 = take(cross2, 0, 'E4');
const cross4 = take({ ...cross3, gold: cross2.gold }, 0, 'F6');

const danger = board('D1 B6', 'F2 F6 C4', [7, 6]);
const danger1 = place(danger, 0, 'D5');
const danger2 = place(danger1, 1, 'F4');
const danger3 = take(danger2, 1, 'D5');

const last = board('B2 F2 D1 A7', 'G4 E5 C4');
const last1 = slide(last, 0, 'D1', 'D2');
const last2 = take(last1, 0, 'E5');

const poor = board('A1 D3 F6', 'B6 D7 D5 G1');
const poor1 = slide(poor, 1, 'B6', 'D6');
const poor2 = take(poor1, 1, 'F6');

const three = board('A1 A4 F6', 'G1 D2 E5 D7 C4');
const flown = slide(three, 0, 'F6', 'A7');

const swing = board('A1 D1 G1 B2 F2', 'B4 F6 E4 D7 G7');
const swing1 = slide(swing, 0, 'D1', 'D2');
const swing2 = take(swing1, 0, 'E4');
const swing3 = slide(swing2, 1, 'F6', 'F4');
const swing4 = slide(swing3, 0, 'D2', 'D1');

const tight = board('G1 F2 A7 B4 C4 D5', 'A1 D1 A4 C5');
const closed = slide(tight, 0, 'F2', 'D2');
const stuck = board('A1 D1 A4 C5', 'G1 D2 A7 B4 C4 D5');

const quiet = board('A1 D2 B6 E5', 'G4 D7 C3 F2');
const quiet1 = slide(quiet, 0, 'D2', 'D1');
const quiet2 = slide(quiet1, 1, 'G4', 'G7');
const quiet3 = slide(quiet2, 0, 'D1', 'D2');
const quiet4 = slide(quiet3, 1, 'G7', 'G4');

const cases: LearnCase<NavaScene>[] = [
  {
    id: 'goal',
    icon: '🎯',
    title: '3 in a line takes a goti',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'You have the light gotis, Asha has the dark ones. Each has 9: 3 on the board, 6 still to put.', ...show(early) },
      { say: 'You bring 3 of yours into a line. Now you may take 1 of Asha’s gotis.', ...show(line), tap: pt('F2'), tone: 'good' },
      { say: 'Tap a red one. It is out of the game and never comes back.', ...show(taken), tap: pt('F4'), pops: [minus('F4', 1)], sum: '9 − 1 = 8', tone: 'good' },
      { say: 'Go on like this. When Asha has only 2 gotis left, you win.', scene: nearly, glow: pts('G1 C5') },
    ],
  },
  {
    id: 'place',
    icon: '👇',
    title: 'First: put your 9 gotis',
    group: GROUPS.basic,
    count: 'Gotis to put',
    steps: [
      { say: `The board has ${NAVA_POINTS} points: the small holes. In your turn put 1 goti on a free one.`, scene: placeable(empty), score: empty.hand },
      { say: 'Tap a point. Now you have 8 more to put.', scene: one, score: one.hand, tap: pt('D2'), sum: '9 − 1 = 8' },
      { say: 'Then Asha puts one, and so on until all are on the board. Lines count here too.', scene: both, score: both.hand },
    ],
  },
  {
    id: 'line',
    icon: '📏',
    title: 'What is a line?',
    group: GROUPS.basic,
    steps: [
      { say: 'A line is 3 points next to each other on one straight line of the board.', scene: { ...empty, good: lines('A1 D1 G1', 'F2 F4 F6', 'D5 D6 D7') } },
      { say: 'No line: cornerwise, round a corner, or across the empty middle.', scene: { ...empty, bad: lines('A7 B6 C5', 'D1 G1 G4', 'B4 C4 E4') } },
    ],
  },
  {
    id: 'slide',
    icon: '👉',
    title: 'Then: move your gotis',
    group: GROUPS.basic,
    steps: [
      { say: 'All gotis are on the board. Now you move 1 in every turn. The green ones can go.', scene: movable(mid) },
      { say: 'This one cannot go: both points next to it are full.', scene: movable(mid), glow: [pt('G7')] },
      { say: 'Tap one. It goes 1 step along a line, to a free point next to it.', scene: pick(mid, 'D2'), tap: pt('D2') },
      { say: 'Tap the point. Never cornerwise and never over another goti.', scene: slide(mid, 0, 'D2', 'B2'), tap: pt('B2') },
    ],
  },
  {
    id: 'safe',
    icon: '🛡️',
    title: 'Which goti you may take',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'You can make a line now. But 3 of Asha’s gotis stand in a line too.', scene: { ...guard, good: lines('G1 G4 G7') }, score: left(guard) },
      { say: 'Gotis in a line are safe: they have a shield. You may only take the red one.', ...show(guard1), tap: pt('D2') },
      { say: 'Take it. Asha has 1 goti less.', ...show(take(guard1, 0, 'C4')), tap: pt('C4'), pops: [minus('C4', 1)], sum: '4 − 1 = 3', tone: 'good' },
      { say: 'Here all of Asha’s gotis are in a line. Then none is safe: you may take any.', ...show(allIn) },
    ],
  },
  {
    id: 'again',
    icon: '🔁',
    title: 'Open and close your line',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'You have a line. It counts only when you make it. Now it just stands there.', scene: { ...mill, good: lines('B2 D2 F2') }, score: left(mill) },
      { say: 'So open it: move 1 goti out.', ...show(open), tap: pt('D1') },
      { say: 'Asha makes her move.', ...show(hers) },
      { say: 'Move it back: that is a new line! Take 1 more goti.', ...show(shut), tap: pt('D2'), tone: 'good' },
      { say: 'You can do this again and again.', ...show(take(shut, 0, 'D6')), tap: pt('D6'), pops: [minus('D6', 1)], sum: '5 − 1 = 4', tone: 'good' },
    ],
  },
  {
    id: 'two',
    icon: '🔥',
    title: '2 lines with 1 goti',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'This free point is part of 2 lines. Both wait for your goti.', ...show(cross), glow: [pt('D1')] },
      { say: '2 lines at once! In most rooms you still take only 1 goti.', ...show(cross2), tap: pt('D1'), tone: 'good' },
      { say: 'You take 1.', ...show(cross3), tap: pt('E4'), pops: [minus('E4', 1)], sum: '9 − 1 = 8', tone: 'good' },
      { say: 'If the room is set to “Take 2”, you take one more in the same turn.', ...show(cross4), tap: pt('F6'), pops: [minus('F6', 1)], sum: '9 − 2 = 7', tone: 'good' },
    ],
  },
  {
    id: 'hers',
    icon: '😬',
    title: 'Asha can take yours too',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'Look out: Asha has 2 in a line, and the third point is free. It is your turn.', ...show(danger), glow: [pt('F4')] },
      { say: 'You put your goti somewhere else. That is a mistake!', ...show(danger1), tap: pt('D5'), tone: 'bad' },
      { say: 'Asha fills her line. Now she may take 1 of yours.', ...show(danger2), tone: 'bad' },
      { say: 'You have 1 goti less.', ...show(danger3), pops: [minus('D5', 0)], sum: '9 − 1 = 8', tone: 'bad' },
      { say: 'Better: put your own goti on that point first. Then Asha gets no line.', scene: place(danger, 0, 'F4'), glow: [pt('F4')], tone: 'good' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'Asha has only 3 gotis left, and you can make a line.', ...show(movable(last)) },
      { say: 'Your line is full. Take 1 more goti.', ...show(last1), tap: pt('D2') },
      { say: 'Now Asha has 2. With 2 gotis nobody can make a line, so you win!', ...show(last2), tap: pt('E5'), pops: [minus('E5', 1)], sum: '3 − 1 = 2', tone: 'good' },
    ],
  },
  {
    id: 'shut',
    icon: '🚧',
    title: 'No way to go: you win too',
    group: GROUPS.points,
    steps: [
      { say: 'Asha still has 4 gotis. Only one free point is next to them.', scene: tight, glow: [pt('D2')] },
      { say: 'You go there. Now every way of every goti of Asha is closed.', scene: closed, tap: pt('D2') },
      { say: 'It is Asha’s turn and she cannot move: you win at once.', scene: { ...closed, ways: undefined, bad: lines('A1 D1', 'A1 A4', 'D1 G1', 'D1 D2', 'A4 A7', 'A4 B4', 'C5 C4', 'C5 D5') }, tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '😟',
    title: 'How you lose',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'You have only 3 gotis left. Asha makes a line.', ...show(poor1) },
      { say: 'She takes 1. You have 2 left, so you lose.', ...show(poor2), pops: [minus('F6', 0)], sum: '3 − 1 = 2', tone: 'bad' },
      { say: 'You also lose when it is your turn and none of your gotis can move.', scene: stuck, glow: pts('A1 D1 A4 C5'), tone: 'bad' },
    ],
  },
  {
    id: 'fly',
    icon: '✈️',
    title: 'With 3 left your gotis fly',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'All gotis are on the board and you have only 3 left. Now yours can fly!', ...show(movable(three)) },
      { say: 'Tap one. It may go to any free point, also far away.', ...show(pick(three, 'F6')), tap: pt('F6') },
      { say: 'It flies into a line, over all the others. Take 1 goti.', ...show(flown), tap: pt('A7'), tone: 'good' },
      { say: 'You take 1. Asha still has 4, so her gotis cannot fly: they go only 1 step.', ...show(movable(take(flown, 0, 'D2'), 1)), tap: pt('D2'), pops: [minus('D2', 1)], sum: '5 − 1 = 4' },
      { say: 'A room can switch flying off. Then you go 1 step, also with only 3 left.', scene: movable(three, 0, false) },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'When it is a draw',
    group: GROUPS.special,
    steps: [
      { say: `If nobody takes a goti for ${NAVA_QUIET_LIMIT} moves, it is a draw. The moves of both players count.`, scene: quiet },
      { say: 'Here you go 1 step and Asha goes 1 step.', scene: { ...quiet2, ways: [...quiet1.ways!, ...quiet2.ways!] } },
      { say: 'Then you both go back. The same board is there again.', scene: { ...quiet4, ways: [...quiet3.ways!, ...quiet4.ways!] } },
      { say: 'If the same board comes 3 times, it is a draw too.', scene: { ...quiet4, ways: undefined } },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'Always 2 players: one has the light gotis, the other has the dark ones.', scene: both },
      { say: 'In the first game it is by chance who puts the first goti.', scene: placeable(empty) },
      { say: 'If you play again, the one who lost starts: here Asha. After a draw it is by chance again.', scene: place(empty, 1, 'F4') },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'Some tables have a clock for each turn. You do nothing until the time is over?', scene: movable(mid) },
      { say: 'Then the game does it for you: it puts, moves or takes a goti.', scene: slide(mid, 0, 'D2', 'B2') },
      { say: 'If that happens 2 times in a row, you get only 8 seconds, until you move yourself again.', scene: movable(slide(slide(mid, 0, 'D2', 'B2'), 1, 'D3', 'D2')) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha leaves in the middle of the game? Then you win at once.', scene: quiet, glow: pts('G4 D7 C3 F2'), tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: quiet, glow: pts('G4 D7 C3 F2') },
      { say: 'You want to give up? Tap 🏳️ Resign, also when it is not your turn. Then Asha wins.', scene: quiet, glow: pts('A1 D2 B6 E5'), tone: 'bad' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'You have a line at the top. Right under it, 2 gotis wait for the third.', scene: { ...swing, good: lines('A1 D1 G1') }, score: left(swing), glow: [pt('D2')] },
      { say: 'Move the middle goti down: now the lower line is full. Take 1.', ...show(swing1), tap: pt('D2'), tone: 'good' },
      { say: 'Asha has 1 goti less.', ...show(swing2), tap: pt('E4'), pops: [minus('E4', 1)], sum: '5 − 1 = 4', tone: 'good' },
      { say: 'Asha moves. None of her gotis can reach your free point.', ...show(swing3), glow: [pt('D1')] },
      { say: 'Move it up again: the upper line is full. So you take 1 goti in every turn!', ...show(swing4), tap: pt('D1'), tone: 'good' },
    ],
  },
];

const game: LearnGame<NavaScene> = {
  kind: 'nava',
  goal: 'Make lines of 3 and take gotis, until the other player has only 2.',
  seats: [
    { name: 'You', color: '#f3e3c3' },
    { name: 'Asha', color: '#a1887f' },
  ],
  // a new case starts with its gotis in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  Board: NavaScenes,
};

export default game;
