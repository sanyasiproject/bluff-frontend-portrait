// Khazana Khoj, case by case. Which tips and cells are out, where a cube may go and what a jeep reaches come from the game's own rules (boards/khazana.tsx)
import { KHAZANA_COLS, KHAZANA_DRIVE, KHAZANA_REACH, KHAZANA_ROWS, PARTY_COLORS_8 } from '../../types';
import { cell, key, KhazanaScenes, NAMES, type KhazanaScene } from '../boards/khazana';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const THINK = 'How to find it';
const PLACE = 'Places';
/** the server ends a game after this many rounds (its KHAZANA_ROUNDS) */
const ROUNDS = 40;

const MINE = 'on:forest';
const HERS = 'fort:1';
/** the tips Asha can have here; each fits one of your forest cells */
const THREE = [HERS, 'near:water:1', 'near:desert:1'];

const LIST = [...THREE, 'near:hills:1'];

const pair = { jeeps: ['a4', 'e1'] };
/** you stand in the middle, Asha at the top right */
const near = { jeeps: ['c4', 'e1'], tip: MINE };
const asking: KhazanaScene = { ...near, maybe: THREE };
const three = { jeeps: ['c4', 'e1', 'a3'], tip: MINE };

const basics: LearnCase<KhazanaScene>[] = [
  {
    id: 'goal',
    icon: '💰',
    title: 'Find the treasure first',
    group: GROUPS.basic,
    steps: [
      { say: 'A treasure lies under 1 of these cells. Dig there before Asha does and you win.', scene: { quiz: true, rows: 2 } },
      { say: 'You get 1 secret tip, and it is always true. Yours: on forest. Only 5 cells fit it.', scene: { ...pair, tip: MINE, other: [[1, '?']], fits: [MINE] } },
      { say: 'Asha has another tip: within 1 step of a fort. The fort and the 6 cells round it fit.', scene: { ...pair, tip: MINE, other: [[1, HERS]], fits: [HERS], ring: 1 } },
      { say: 'Only 1 cell fits both tips: the treasure is there. In every game all tips together fit just 1 cell.', scene: { ...pair, tip: MINE, other: [[1, HERS]], fits: [MINE, HERS], treasure: 'd3' }, tone: 'good' },
      { say: 'But you cannot see Asha’s tip. You find it out with questions.', scene: { ...pair, tip: MINE, other: [[1, '?']] } },
    ],
  },
  {
    id: 'turn',
    icon: '🚙',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: `The red jeep is yours. First you may drive it up to ${KHAZANA_DRIVE} steps, even over water, or stay.`, scene: { ...pair, tip: MINE, now: 'drive', turn: 0, keys: ['drive'] } },
      { say: 'Tap Drive first, then a cell with a dashed line. The jeep goes there.', scene: { ...near, turn: 0, keys: ['drive'] }, tap: cell('c4') },
      { say: `Now tap a cell, at most ${KHAZANA_REACH} steps from your jeep. Ask Asha about it, or dig there.`, scene: { ...near, now: 'reach', turn: 0, sel: 'd3', keys: ['ask', 'dig'] }, tap: cell('d3') },
      { say: 'Here you ask. Asha says yes and puts a blue disc on the cell.', scene: { ...near, turn: 0, sel: 'd3', marks: ['Ad3+'], keys: ['ask', 'dig'] }, tap: key('ask1') },
      { say: 'Then it is Asha’s turn, and so on, until someone digs up the treasure.', scene: { ...near, turn: 1, marks: ['Ad3+'], keys: [] }, glow: [cell('e1')] },
    ],
  },
  {
    id: 'ask',
    icon: '❓',
    title: 'Ask: yes or no?',
    group: GROUPS.basic,
    steps: [
      { say: 'You ask Asha if her tip fits this cell. She must tell the truth.', scene: { ...near, turn: 0, sel: 'd2', keys: ['ask'] } },
      { say: 'Yes = a disc. Her tip fits here, so the treasure can be here.', scene: { ...near, sel: 'd2', marks: ['Ad2+'], keys: ['ask'] }, tap: key('ask1'), tone: 'good' },
      { say: 'No = a cube. Her tip does not fit here, so the treasure is not here.', scene: { ...near, sel: 'b4', marks: ['Ad2+', 'Ab4-'], keys: ['ask'] }, tone: 'bad' },
      { say: 'After a no you pay: tap a red cell. Your own tip does not fit there.', scene: { ...near, now: 'leak', sel: 'd4', marks: ['Ad2+', 'Ab4-'], keys: ['place'] } },
      { say: 'Then tap Place my no cube here. All can see your cube. Now your turn is over.', scene: { ...near, turn: 1, marks: ['Ad2+', 'Ab4-', 'Yd4-'], keys: ['place'] }, tap: key('place') },
    ],
  },
  {
    id: 'think',
    icon: '🧠',
    title: 'Find out Asha’s tip',
    group: GROUPS.basic,
    steps: [
      { say: 'Asha has 1 of these 3 tips. Each fits only 1 of your forest cells: see the numbers.', scene: asking },
      { say: 'Ask here: tips 1 and 2 fit this cell, tip 3 does not. Asha says yes, so 3 is out.', scene: { ...asking, sel: 'c3', marks: ['Ac3+'] }, tap: cell('c3') },
      { say: 'Now ask here: tip 1 fits, tip 2 does not. Asha says yes again, so 2 is out too.', scene: { ...asking, sel: 'd2', marks: ['Ac3+', 'Ad2+'] }, tap: cell('d2') },
      { say: 'Only tip 1 is left. So the treasure must be in this cell.', scene: { ...asking, marks: ['Ac3+', 'Ad2+'] }, glow: [cell('d3')] },
      { say: 'Dig there: you win!', scene: { ...asking, marks: ['Ac3+', 'Ad2+', 'Yd3+'], treasure: 'd3' }, tap: cell('d3'), tone: 'good' },
    ],
  },
];

const thinking: LearnCase<KhazanaScene>[] = [
  {
    id: 'no',
    icon: '🧊',
    title: 'What a no tells you',
    group: THINK,
    steps: [
      { say: 'The same start: 3 tips, and you ask Asha about this cell.', scene: { ...asking, sel: 'c3' }, tap: cell('c3') },
      { say: 'She says no. Tips 1 and 2 fit this cell, so she has neither of them.', scene: { ...asking, sel: 'c3', marks: ['Ac3-'] } },
      { say: 'You pay 1 cube for the no. But you know it now: tip 3, so the treasure is here.', scene: { ...asking, marks: ['Ac3-', 'Yb2-'] }, glow: [cell('e3')], tone: 'good' },
    ],
  },
  {
    id: 'good',
    icon: '🎯',
    title: 'A good question',
    group: THINK,
    steps: [
      { say: 'A bad question: none of the 3 tips fits here. You know already: a no, and you pay for it.', scene: { ...asking, sel: 'd4' }, tone: 'bad' },
      { say: 'A good question: 2 tips fit here and 1 does not. Yes or no, some tips go out.', scene: { ...asking, sel: 'c3' }, tone: 'good' },
      { say: 'This cell is grass, so your own tip does not fit. You may still ask about it.', scene: { ...asking, sel: 'c3' }, glow: [cell('c3')] },
    ],
  },
  {
    id: 'cube',
    icon: '🤐',
    title: 'Where to put your cube',
    group: THINK,
    steps: [
      { say: 'All can see your cube. It tells them that your tip does not fit here.', scene: { ...near, marks: ['Ab4-', 'Yc2-'] }, glow: [cell('c2')] },
      { say: 'You can use only the red cells: your tip does not fit there and you have no mark there.', scene: { ...near, marks: ['Ab4-', 'Yc2-'], now: 'leak' } },
      { say: 'Best is a cell that has a cube already. There the others learn the least.', scene: { ...near, marks: ['Ab4-', 'Yc2-', 'Yb4-'] }, tap: cell('b4'), tone: 'good' },
    ],
  },
  {
    id: 'watch',
    icon: '👀',
    title: 'Watch the others too',
    group: THINK,
    steps: [
      { say: 'Ravi plays too. Now it is his turn, and he asks Asha about this cell.', scene: { ...three, maybe: THREE, turn: 2, sel: 'c3' } },
      { say: 'All see her answer. You learn from it too: tip 3 is out.', scene: { ...three, maybe: THREE, turn: 2, marks: ['Ac3+'], sel: 'c3' } },
    ],
  },
  {
    id: 'helper',
    icon: '🟡',
    title: 'The helper: gold rings',
    group: THINK,
    steps: [
      { say: 'With the helper on, gold rings show where the treasure can still be.', scene: { ...near, maybe: THREE, helper: true } },
      { say: 'Asha says yes here. Now her tip 3 is out, so 1 ring goes away.', scene: { ...near, maybe: THREE, helper: true, marks: ['Ac3+'], sel: 'c3' }, tap: cell('c3'), sum: '3 − 1 = 2 cells' },
      { say: 'With the helper off you see no rings. The host picks it before the game.', scene: { ...near, marks: ['Ac3+'], sel: 'c3' } },
    ],
  },
  {
    id: 'list',
    icon: '📜',
    title: 'The list of all tips',
    group: THINK,
    steps: [
      { say: 'In the game, tap 📜 All tips. You see every tip the game can have, about 30. Here are 5.', scene: { ...three, maybe: LIST, list: true } },
      { say: 'A blue dot: Asha can have this tip. A green dot: Ravi can have it.', scene: { ...three, maybe: LIST, list: true }, glow: ['.kz-tipline:not(.mine) .kz-tipline-who'] },
      { say: 'Asha and Ravi gave answers, so some dots are gone. A grey tip is out for both.', scene: { ...three, maybe: LIST, marks: ['Ac3+', 'Rd3+'], list: true } },
    ],
  },
  {
    id: 'kinds',
    icon: '🗺️',
    title: 'What a tip can say',
    group: THINK,
    steps: [
      { say: 'On 1 or 2 kinds of land. Here on forest or desert: the bright cells fit.', scene: { real: true, tip: 'on:forest:desert', fits: ['on:forest:desert'] } },
      { say: 'Near a land: 1 or 2 steps. The water cells themselves count too.', scene: { real: true, tip: 'near:water:1', fits: ['near:water:1'] } },
      { say: 'Near a fort: 1, 2 or 3 steps. 1 step is from a cell to the next cell.', scene: { real: true, tip: 'fort:1', fits: ['fort:1'] } },
      { say: 'On the rail line, or near it. Or near a rail halt, the small house on the line.', scene: { real: true, tip: 'rail:0', fits: ['rail:0'] } },
      { say: 'In one half of the map: north, south, west or east.', scene: { real: true, tip: 'half:north', fits: ['half:north'] } },
    ],
  },
];

const digging: LearnCase<KhazanaScene>[] = [
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: PLACE,
    steps: [
      { say: 'You are sure: the treasure is here. Tap the cell, then tap Dig here.', scene: { ...three, turn: 0, sel: 'd3', marks: ['Ac3+', 'Ad2+', 'Rd3+'], keys: ['ask', 'dig'] } },
      { say: 'Asha and Ravi check it with their tips. Nobody says no, so you found the treasure!', scene: { ...three, marks: ['Ac3+', 'Ad2+', 'Rd3+', 'Yd3+'], treasure: 'd3', keys: ['ask', 'dig'] }, tap: key('dig'), tone: 'good' },
      { say: 'The game is over at once. You are 1st, and all the others share the 2nd place.', scene: { ...three, marks: ['Ac3+', 'Ad2+', 'Rd3+', 'Yd3+'], treasure: 'd3', keys: ['ask', 'dig'] }, score: [1, 2, 2], tone: 'good' },
    ],
  },
  {
    id: 'wrong',
    icon: '🕳️',
    title: 'A wrong dig',
    group: GROUPS.points,
    steps: [
      { say: 'You only guess, and you want to dig here. Your own tip fits this cell.', scene: { ...three, turn: 0, sel: 'e3', keys: ['ask', 'dig'] } },
      { say: 'Your disc goes there. But Asha’s tip does not fit: she puts a cube. No treasure!', scene: { ...three, turn: 0, marks: ['Ye3+', 'Ae3-'], keys: ['ask', 'dig'] }, tap: key('dig'), tone: 'bad' },
      { say: 'The first no is enough: Ravi does not answer any more.', scene: { ...three, turn: 0, marks: ['Ye3+', 'Ae3-'], keys: ['ask', 'dig'] }, glow: [cell('a3')] },
      { say: 'You pay 2 times. First, you put a cube where your own tip does not fit.', scene: { ...three, turn: 0, now: 'leak', sel: 'd4', marks: ['Ye3+', 'Ae3-'], keys: ['place'] }, tone: 'bad' },
      { say: 'Second, your jeep is stuck in the sand: you miss your next turn.', scene: { ...three, turn: 1, stuck: [0], marks: ['Ye3+', 'Ae3-', 'Yd4-'], keys: [] }, glow: [cell('c4')], tone: 'bad' },
    ],
  },
  {
    id: 'race',
    icon: '⚖️',
    title: 'Dig now or ask once more?',
    group: GROUPS.points,
    count: PLACE,
    steps: [
      { say: '2 cells are left, 1 and 2. If you dig now, you are right 1 time out of 2.', scene: { ...asking, marks: ['Ac3+'] }, glow: [cell('d3'), cell('a2')], sum: '1 ÷ 2 = half of the time' },
      { say: 'You ask once more to be sure. Good: only cell 1 is left.', scene: { ...asking, marks: ['Ac3+', 'Ad2+'], sel: 'd2' }, tap: cell('d2') },
      { say: 'But now it is Asha’s turn. She digs there before you and wins.', scene: { ...asking, jeeps: ['c4', 'd2'], marks: ['Ac3+', 'Ad2+', 'Ad3+'], treasure: 'd3' }, score: [2, 1], tone: 'bad' },
      { say: 'So ask while many cells are left. With only 1 or 2 left, dig before the others do.', scene: { ...asking, marks: ['Ac3+'] } },
    ],
  },
  {
    id: 'nodig',
    icon: '⛔',
    title: 'What you cannot do',
    group: GROUPS.points,
    steps: [
      { say: 'Here is a cube. One no is enough: nobody can dig here any more.', scene: { ...three, sel: 'b4', marks: ['Ab4-', 'Ac3+'], keys: ['ask', 'dig'] } },
      { say: 'Your own tip does not fit here. So you cannot dig here either.', scene: { ...three, sel: 'c3', marks: ['Ab4-', 'Ac3+'], keys: ['ask', 'dig'] } },
      { say: 'Asha has a disc here already. You cannot ask her again about this cell, only Ravi.', scene: { ...three, sel: 'c3', marks: ['Ab4-', 'Ac3+'], keys: ['ask'] }, glow: [key('ask2')] },
    ],
  },
  {
    id: 'nobody',
    icon: '🤷',
    title: 'Nobody finds it',
    group: GROUPS.points,
    count: PLACE,
    steps: [
      { say: `The game has at most ${ROUNDS} rounds. In a round each player has 1 turn.`, scene: { ...three, turn: 0, marks: ['Ab4-', 'Ac3+', 'Yb2-', 'Ra4-', 'Rc3+'] } },
      { say: 'Nobody found it by then? The chest shows where it was. All share the 1st place.', scene: { ...three, marks: ['Ab4-', 'Ac3+', 'Yb2-', 'Ra4-', 'Rc3+'], treasure: 'd3' }, score: [1, 1, 1] },
    ],
  },
];

const special: LearnCase<KhazanaScene>[] = [
  {
    id: 'far',
    icon: '📏',
    title: 'The cell is too far away',
    group: GROUPS.special,
    steps: [
      { say: `This cell is more than ${KHAZANA_REACH} steps from your jeep. Drive closer first.`, scene: { jeeps: ['b4', 'e1'], tip: MINE, turn: 0, sel: 'e3', spots: true, keys: ['drive'] } },
      { say: 'Tap a glowing jeep. Yours goes there, and now you can ask or dig.', scene: { jeeps: ['c3', 'e1'], tip: MINE, turn: 0, sel: 'e3', keys: ['ask', 'dig'] }, tap: cell('c3'), sum: `${KHAZANA_DRIVE} + ${KHAZANA_REACH} = ${KHAZANA_DRIVE + KHAZANA_REACH} steps at most` },
      { say: 'Your cube after a no is different: you can use any red cell, near or far.', scene: { jeeps: ['c3', 'e1'], tip: MINE, turn: 0, now: 'leak', sel: 'e4', marks: ['Ae3-'], keys: ['place'] } },
    ],
  },
  {
    id: 'hard',
    icon: '🔥',
    title: 'Hard tips: where it is not',
    group: GROUPS.special,
    steps: [
      { say: 'The host can pick hard tips. Then a tip can also say where the treasure is not.', scene: { real: true, tip: 'not-near:water:1' } },
      { say: 'Not within 1 step of water: all cells near water are out. The bright cells are left.', scene: { real: true, tip: 'not-near:water:1', fits: ['not-near:water:1'] } },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'If the room has a clock, each turn has 15, 30 or 45 seconds. The host picks it.', scene: { ...near, turn: 0, keys: ['ask', 'dig'] } },
      { say: 'Time is over? The game plays for you. It asks someone, or it even digs.', scene: { ...near, turn: 0, marks: ['Ab4-'], keys: ['ask', 'dig'] }, glow: [cell('b4')] },
      { say: 'For the cube after a no you get new time. Too late again? The game puts it for you.', scene: { ...near, turn: 1, marks: ['Ab4-', 'Yb2-'], keys: [] }, glow: [cell('b2')] },
      { say: 'If you miss 2 turns in a row, you get only 8 seconds a turn, until you play again.', scene: { ...near, turn: 0, marks: ['Ab4-', 'Yb2-'], keys: ['ask', 'dig'] } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: PLACE,
    steps: [
      { say: 'Ravi leaves the game. His jeep goes away, and now all can see his tip.', scene: { ...three, jeeps: ['c4', 'e1', ''], other: [[2, 'near:hills:1']], marks: ['Rd3+'] }, glow: [key('tip2')] },
      { say: 'You cannot ask him any more. But his tip still counts: the treasure fits it.', scene: { ...three, jeeps: ['c4', 'e1', ''], other: [[2, 'near:hills:1']], fits: ['near:hills:1'], ring: 2, marks: ['Rd3+'] } },
      { say: 'You dig and win. Asha is 2nd. Ravi left, so he is behind her.', scene: { ...three, jeeps: ['c4', 'e1', ''], other: [[2, 'near:hills:1']], marks: ['Rd3+', 'Yd3+'], treasure: 'd3' }, score: [1, 2, 3], tone: 'good' },
      { say: 'If Asha leaves too, you are the last one. Then you win at once, without a dig.', scene: { ...three, jeeps: ['c4', '', ''], other: [[2, 'near:hills:1']], marks: ['Rd3+'] }, glow: [cell('c4')] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 can play. The real map is bigger than our sample, and new in every game.', scene: { real: true, starts: [3, 78] }, sum: `${KHAZANA_COLS} × ${KHAZANA_ROWS} = ${KHAZANA_COLS * KHAZANA_ROWS} cells` },
      { say: 'With 8 players there are 8 tips, 1 for each. You can ask any of the other 7.', scene: { real: true, starts: [73, 19, 20, 78, 6, 3, 60, 40] } },
      { say: 'Luck picks who starts the first game. After that, someone who lost the last game starts.', scene: { real: true, starts: [73, 19, 20, 78, 6, 3, 60, 40], turn: 0 } },
    ],
  },
];

const cases = [...basics, ...thinking, ...digging, ...special];

const game: LearnGame<KhazanaScene> = {
  kind: 'khazana',
  goal: 'Dig up the treasure first. It lies where all secret tips fit.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  // a new case starts with its pieces in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  Board: KhazanaScenes,
};

export default game;
