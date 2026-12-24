// Colour Wars, case by case. Every tap, burst and number of cells is worked out by the game's rule (boards/colorwar.tsx)
import { PARTY_COLORS_8, TURN_SECONDS, TURN_TIMER } from '../../types';
import { burst, calm, cell, ColorwarScenes, count, field, leave, NAMES, sign, signs, tap, type ColorwarScene } from '../boards/colorwar';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const NOW = 'Cells now';

/** a board with everyone's number of cells */
const show = (scene: ColorwarScene, players = 2, more?: Partial<ColorwarScene>) => ({ scene: { ...scene, ...more }, score: count(scene, players) });
/** the board after a move: each cell won or lost flies to its player's number */
const play = (from: ColorwarScene, to: ColorwarScene, players = 2) => ({ scene: to, pops: signs(from, to), score: count(to, players) });

const mix = field('y1 y2 .  .    .  y3 a2 .    .  .  a1 .    .  .  a3 a1');
const mixed = burst(tap(mix, 0, 'B2'), 0);
const won = field('y1 .  y2 .    .  y3 .  y1   y2 .  y1 .    .  y1 .  y2');

const empty = field('.  .  .  .    .  .  .  .    .  .  .  .    .  .  .  .');
const mine = tap(empty, 0, 'B2');
const hers = tap(mine, 1, 'D4');

const early = field('y1 .  .  .    .  y2 .  .    .  .  .  a1   .  .  a3 .');
const early1 = tap(early, 0, 'A1');

const ready = field('.  .  .  .    .  y3 .  .    .  .  .  .    .  .  .  a3');
const ready1 = tap(ready, 0, 'B2');
const ready2 = burst(ready1, 0);

const beside = field('.  .  .  .    .  y3 a2 .    .  .  .  .    .  .  .  a1');
const beside1 = tap(beside, 0, 'B2');
const beside2 = burst(beside1, 0);

const row = field('.  .  .  .    y3 a3 a3 .    .  .  .  .    .  .  .  a1');
const row0 = tap(row, 0, 'A2');
const row1 = burst(row0, 0);
const row2 = burst(row1, 0);
const row3 = burst(row2, 0);

const places = field('y3 .  y3 .    .  .  .  .    .  y3 .  .    .  .  .  a1');
const middle = burst(tap(places, 0, 'B3'), 0);
const edge = burst(tap({ ...places, key: 'edge' }, 0, 'C1'), 0);
const corner = burst(tap({ ...places, key: 'corner' }, 0, 'A1'), 0);

const danger = field('.  .  .  .    y1 y2 a3 .    .  .  y1 .    .  .  .  .');
const danger1 = tap(danger, 1, 'C2');
const danger2 = burst(danger1, 1);

const one = field('.  .  .  .    y1 a3 .  a1   .  .  a2 .    .  .  .  .');
const none = burst(tap(one, 1, 'B2'), 1);

const last = field('.  y1 .  .    .  y3 a3 .    .  .  .  .    y2 .  .  .');
const last1 = tap(last, 0, 'B2');
const last2 = burst(last1, 0);

const four = field('.  .  .  .    .  y3 y3 .    .  a3 a3 .    .  .  .  a1');
const four0 = tap(four, 0, 'B2');
const four1 = burst(four0, 0);
const four2 = burst(four1, 0);
const four3 = burst(four2, 0);

const trio = field('.  .  .  .    a2 y3 r2 .    .  .  .  .    .  y1 .  .');
const trio0 = tap(trio, 0, 'B2');
const trio1 = burst(trio0, 0);

const clock = field('y2 .  .  .    .  y1 .  .    .  .  a2 .    .  .  .  a1');

const party = field('y2 .  .  r1   .  y1 r3 .    .  .  .  .    a1 a3 .  .');
const noRavi = leave(party, 2);

const near = field('.  .  .  .    .  .  a3 .    .  .  .  .    .  .  .  .');
const near1 = tap(near, 0, 'B2');
const near2 = burst(tap(near1, 1, 'C2'), 1);

/** a real board after everyone's first turn */
const real = (size: number, at: [string, string]) => tap(tap(field('. '.repeat(size * size)), 0, at[0]), 1, at[1]);

const cases: LearnCase<ColorwarScene>[] = [
  {
    id: 'goal',
    icon: '🎨',
    title: 'Be the last colour on the board',
    group: GROUPS.basic,
    steps: [
      { say: 'Red cells are yours, blue cells are Asha’s. A cell has 1, 2 or 3 dots.', scene: mix, glow: ['A1', 'B1', 'B2'].map(cell) },
      { say: 'With 4 dots a cell bursts. It throws its dots out and takes the cells beside it.', scene: mixed },
      { say: 'When Asha has no cell left, she is out. The last colour on the board wins!', scene: won, tone: 'good' },
    ],
  },
  {
    id: 'first',
    icon: '🌱',
    title: 'Your first turn',
    group: GROUPS.basic,
    steps: [
      { say: 'At the start the board is empty. In your first turn you may tap any empty cell.', scene: { ...empty, live: 0, first: true } },
      { say: 'It becomes yours and gets 3 dots at once.', scene: mine, tap: cell('B2') },
      { say: 'Asha does the same in her first turn. So everyone starts with 1 cell and 3 dots.', scene: hers, glow: [cell('D4')] },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'After that, tap one of your own cells: the ones with a white ring.', scene: { ...early, live: 0 } },
      { say: 'It gets 1 more dot. Then it is Asha’s turn.', scene: early1, tap: cell('A1'), sum: '1 + 1 = 2 dots' },
      { say: 'You cannot tap an empty cell or Asha’s cell. And you cannot skip a turn.', scene: { ...early, key: 'no', live: 0, no: ['C1', 'C2', 'A3', 'D3', 'C4'] } },
    ],
  },
  {
    id: 'burst',
    icon: '💥',
    title: '4 dots: the cell bursts',
    group: GROUPS.basic,
    steps: [
      { say: 'Your cell has 3 dots and glows: with 1 more dot it bursts.', scene: ready, glow: [cell('B2')] },
      { say: 'Tap it. Now it has 4 dots.', scene: ready1, tap: cell('B2'), sum: '3 + 1 = 4 dots' },
      { say: 'It bursts! 1 dot flies to each side: up, down, left and right. These 4 cells are yours now.', scene: ready2, tone: 'good' },
      { say: 'No dot goes to these 4 cells at the corners. The cell that burst is empty now.', scene: { ...calm(ready2), no: ['A1', 'C1', 'A3', 'C3'] }, glow: [cell('B2')] },
    ],
  },
  {
    id: 'take',
    icon: '🥷',
    title: 'Take Asha’s cell',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Asha’s cell with 2 dots is beside your cell with 3 dots. It is your turn.', ...show(beside), glow: [cell('C2')] },
      { say: 'Tap your cell: 4 dots.', ...show(beside1), tap: cell('B2') },
      { say: 'It bursts and 1 dot flies into Asha’s cell. That cell is yours now.', ...play(beside1, beside2), sum: '1 − 1 + 4 = 4 cells', tone: 'good' },
      { say: 'Her 2 dots stay in it and yours is added. So you have a cell with 3 dots again!', ...show(calm(beside2)), glow: [cell('C2')], sum: '2 + 1 = 3 dots', tone: 'good' },
    ],
  },
  {
    id: 'chain',
    icon: '⛓️',
    title: 'One burst starts the next',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: '3 cells side by side have 3 dots each. The left one is yours.', ...show(row), glow: ['A2', 'B2', 'C2'].map(cell) },
      { say: 'Tap it: 4 dots.', ...show(row0), tap: cell('A2') },
      { say: 'It bursts. The next cell turns red and gets its 4th dot.', ...play(row0, row1), sum: '3 + 1 = 4 dots', tone: 'good' },
      { say: 'So that cell bursts too, all by itself. Now the third one has 4 dots.', ...play(row1, row2), sum: '3 + 1 = 4 dots', tone: 'good' },
      { say: 'It bursts as well. One tap, 3 bursts: you go from 1 cell to 9!', ...play(row2, row3), tone: 'good' },
    ],
  },
  {
    id: 'places',
    icon: '📐',
    title: 'Middle, edge and corner',
    group: GROUPS.points,
    steps: [
      { say: 'All 3 cells burst at 4 dots: in the middle, at the edge and in the corner.', scene: places, glow: ['B3', 'C1', 'A1'].map(cell) },
      { say: 'The middle has 4 sides: 4 dots fly out and no dot is lost.', scene: middle, sum: '4 − 4 = 0 dots lost', tone: 'good' },
      { say: 'The edge has only 3 sides: 3 dots fly out and 1 is lost.', scene: edge, sum: '4 − 3 = 1 dot lost' },
      { say: 'The corner has only 2 sides: 2 dots fly out and 2 are lost.', scene: corner, sum: '4 − 2 = 2 dots lost', tone: 'bad' },
    ],
  },
  {
    id: 'less',
    icon: '📉',
    title: 'You lose cells',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'It is Asha’s turn. 2 of your cells are beside her cell with 3 dots.', ...show(danger), glow: ['B2', 'C3'].map(cell) },
      { say: 'She taps it: 4 dots.', ...show(danger1) },
      { say: 'It bursts and takes both. The colour changes, the dots stay: now they are hers.', ...play(danger1, danger2), sum: '3 − 2 = 1 cell', tone: 'bad' },
      { say: 'So watch out for cells with 3 dots. Beside them your cells are in danger.', ...show(calm(danger2)), glow: [cell('B2')] },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Asha has only 1 cell left, beside your cell with 3 dots. It is your turn.', ...show(last), glow: [cell('C2')] },
      { say: 'Tap your cell: 4 dots.', ...show(last1), tap: cell('B2') },
      { say: 'It bursts and takes her last cell. She has 0 cells: she is out and you win!', ...play(last1, last2), sum: '1 − 1 = 0', tone: 'good' },
      { say: 'The game ends at once. This cell has 4 dots, but it does not burst any more.', ...show(calm(last2)), glow: [cell('C2')] },
    ],
  },
  {
    id: 'lose',
    icon: '💀',
    title: 'How you lose',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'You have only 1 cell left, beside Asha’s cell with 3 dots. It is her turn.', ...show(one), glow: [cell('A2')] },
      { say: 'She taps, her cell bursts and takes your last cell.', ...play(one, none), sum: '1 − 1 = 0', tone: 'bad' },
      { say: 'No cell left: you are out and Asha wins.', ...show(calm(none)), tone: 'bad' },
    ],
  },
  {
    id: 'both',
    icon: '🎆',
    title: '2 dots land in one cell at once',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: '4 cells have 3 dots each. The upper two are yours.', ...show(four), glow: ['B2', 'C2', 'B3', 'C3'].map(cell) },
      { say: 'Tap the left one: 4 dots.', ...show(four0), tap: cell('B2') },
      { say: 'It bursts. Now 2 cells have 4 dots. They will burst at the same moment.', ...play(four0, four1), glow: ['C2', 'B3'].map(cell) },
      { say: 'Both throw a dot into this cell. It gets 2 at once.', ...play(four1, four2), glow: [cell('C3')], sum: '3 + 2 = 5 dots' },
      { say: 'It bursts too. Only 1 dot goes to each side, so 4 fly out and 1 is lost.', ...play(four2, four3), sum: '5 − 4 = 1 dot lost' },
    ],
  },
  {
    id: 'double',
    icon: '👥',
    title: 'Two go out in one turn',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Ravi plays too. He and Asha have 1 cell each, both beside yours.', ...show(trio, 3), glow: ['A2', 'C2'].map(cell) },
      { say: 'Tap your cell: 4 dots.', ...show(trio0, 3), tap: cell('B2') },
      { say: 'It bursts and takes both. Asha and Ravi are out, you win!', ...play(trio0, trio1, 3), tone: 'good' },
      { say: 'Asha comes first after you, so she is out first: 3rd place. Ravi is 2nd.', ...show(calm(trio1), 3) },
      { say: 'It is always so: who goes out later gets the better place. There is never a draw.', ...show(calm(trio1), 3) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can switch on a clock: ${TURN_SECONDS[0]}, ${TURN_SECONDS[1]} or ${TURN_SECONDS[2]} seconds for each turn.`, scene: { ...clock, live: 0 }, pops: [{ at: cell('B4'), text: `⏰ ${TURN_TIMER.turnSec}` }] },
      { say: 'No time left? Then the game taps a cell for you.', scene: tap(clock, 0, 'A1'), glow: [cell('A1')], pops: [{ at: cell('B4'), text: '⏰ 0', tone: 'bad' }] },
      { say: `${TURN_TIMER.missesToAway} missed turns in a row: you get only ${TURN_TIMER.awaySec} seconds, until you play again yourself.`, scene: { ...clock, key: 'away', live: 0 }, pops: [{ at: cell('B4'), text: `⏰ ${TURN_TIMER.awaySec}`, tone: 'bad' }] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Ravi plays too and has 2 cells. Now he leaves the game.', ...show(party, 3), glow: ['D1', 'C2'].map(cell) },
      { say: 'His cells are empty now and his dots are gone. He has lost.', ...show(noRavi, 3), glow: ['D1', 'C2'].map(cell), sum: '2 − 2 = 0' },
      { say: 'You and Asha play on. If she leaves too, only your colour is left and you win.', ...show(leave(noRavi, 1), 3), tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', ...show({ ...leave(noRavi, 1), key: 'removed' }, 3) },
    ],
  },
  {
    id: 'players',
    icon: '🎲',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 can play. Everyone has a colour and plays alone, there are no teams.', scene: field('y3 .  .  a3   .  .  .  .    .  r3 .  k3   m3 .  .  .') },
      { say: 'The game picks who starts. Then it goes round: you, Asha, Ravi, and you again.', scene: field('.  .  .  a3   .  y3 .  .    .  .  .  .    .  .  r3 .'), pops: ['B2', 'D1', 'C4'].map((name, i) => ({ at: sign(name, true), text: `${i + 1}` })) },
      { say: 'A player who is out is skipped. The others play on until one colour is left.', scene: field('.  .  .  .    .  y3 y1 .    .  .  y2 .    .  .  r3 r1') },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The usual board has 8\u00a0×\u00a08 cells: 64 in all.', scene: real(8, ['C3', 'F6']), sum: '8 × 8 = 64' },
      { say: 'The host can pick 5\u00a0×\u00a05 for a quick game, or 7\u00a0×\u00a07.', scene: real(5, ['B2', 'D4']), sum: '5 × 5 = 25' },
      { say: 'Or 10\u00a0×\u00a010: 100 cells, good for many players.', scene: real(10, ['C3', 'H8']), sum: '10 × 10 = 100' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'It is your first turn. Asha already has a cell here. Do not start beside it!', scene: { ...near, turn: 0, no: ['C1', 'B2', 'D2', 'C3'] }, glow: [cell('C2')] },
      { say: 'Look why. You start here, and now it is Asha’s turn.', scene: near1, tap: cell('B2') },
      { say: 'She taps, her cell bursts and takes your only cell. You are out already!', scene: near2, tone: 'bad' },
      { say: 'So start far away from the others.', scene: { ...tap({ ...near, key: 'far' }, 0, 'A4') }, tone: 'good' },
    ],
  },
];

const game: LearnGame<ColorwarScene> = {
  kind: 'colorwar',
  goal: 'Take all cells. The last colour wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  // a new case starts with a fresh board
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { ...s.scene, key: `${c.id} ${s.scene.key}` } })) })),
  Board: ColorwarScenes,
};

export default game;
