// Domineering, case by case. Every domino is laid and every "moves left" is counted with the game's own rules (boards/domineering.tsx)
import { gameOpt } from '../../types';
import { DomineeringScenes, key, lay, left, signs, sq, two, type DomineeringScene } from '../boards/domineering';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const MOVES = 'Moves left';
const ENDS = 'Win or lose';

/** a board with everyone's moves left */
const show = (scene: DomineeringScene, more: Partial<DomineeringScene> = {}) => ({ scene: { ...scene, ...more }, score: left(scene) });
/** the board after a domino: what it took from each number flies there */
const play = (from: DomineeringScene, to: DomineeringScene) => ({ scene: to, pops: signs(from, to), score: left(to) });

// one short game: you stand, Asha lies; the last domino is yours
const empty: DomineeringScene = { laid: [] };
const two1: DomineeringScene = { laid: ['B1|', 'A3-'] };
const three1: DomineeringScene = { laid: ['B1|', 'A3-', 'D1|'] };
const four1: DomineeringScene = { laid: ['B1|', 'A3-', 'D1|', 'A4-'] };
const won = lay(four1, 'C3|');

const turn: DomineeringScene = { ...two1, keys: ['place'] };

// 3 by 3 squares: easy to count
const tiny: DomineeringScene = { size: 3, laid: [] };
const tiny1 = lay(tiny, 'B1|');

const late: DomineeringScene = { laid: ['B1|', 'A3-', 'A1|', 'C2-', 'D3|'] };
const lost = lay(late, 'B4-');

const even: DomineeringScene = { laid: ['B1|', 'A3-', 'A1|', 'C1-', 'D3|', 'B4-'] };
const none = lay(even, 'C2|');

const swap: DomineeringScene = { first: 1, laid: ['C1|', 'A2-', 'D2|'] };

const team: DomineeringScene = { ...four1, teams: true };

const free: DomineeringScene = { both: true, laid: ['C1-', 'B3|', 'A1-', 'D2|', 'A2|', 'B2-'], keys: ['down', 'across', 'place'], on: 'down' };
const freeWon = lay(free, 'C4-', { on: 'across' });

const turns: DomineeringScene = { corners: true, laid: ['A1L0', 'C1L1', 'A3L3', 'C3L2'] };
const box: DomineeringScene = { corners: true, laid: ['C1L0', 'A3L1', 'B2|', 'C3L3'], keys: ['domino', 'corner', 'turn', 'place'], on: 'domino' };
const boxWon = lay(box, 'A1L2', { on: 'corner' });

const cases: LearnCase<DomineeringScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Who wins',
    group: GROUPS.basic,
    steps: [
      { say: 'You and Asha lay dominoes on one board, in turns. One domino covers 2 squares.', scene: two1 },
      { say: 'You are red. Your dominoes always stand: down ↕.', scene: four1, glow: [two('B1|'), two('D1|')] },
      { say: 'Asha is blue. Her dominoes always lie: across ↔.', scene: four1, glow: [two('A3-'), two('A4-')] },
      { say: 'You lay this one. Now Asha has no room for hers, so she loses. You win!', scene: { ...won, stamp: true }, tap: sq('C3'), tone: 'good' },
      { say: 'There are no points here. Whoever lays the last domino wins.', scene: won },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn. Look for 2 empty squares, one above the other.', scene: turn, glow: [two('D1|')] },
      { say: 'Tap one of them. Your domino shows there, but it is not laid yet.', scene: { ...turn, ghost: 'D1|' }, tap: sq('D1') },
      { say: 'Another place is better? Tap there and your domino moves.', scene: { ...turn, ghost: 'C2|' }, tap: sq('C2') },
      { say: 'Press Place ↕. Now it is laid and stays there.', scene: lay(turn, 'C2|', { on: 'place' }), tap: key('place') },
      { say: 'Then Asha lays one of hers, across ↔. After that it is your turn again.', scene: lay(lay(turn, 'C2|'), 'A4-') },
    ],
  },
  {
    id: 'fit',
    icon: '🧩',
    title: 'Where your domino fits',
    group: GROUPS.basic,
    steps: [
      { say: 'Your domino fits where 2 empty squares are one above the other.', scene: two1, glow: [two('A1|'), two('C1|'), two('D3|')] },
      { say: 'These 2 are side by side. Only Asha’s domino fits there.', scene: two1, glow: [two('A4-')] },
      { say: 'In your turn such squares are dark: no domino of yours fits there any more.', scene: { ...two1, dark: true }, glow: [sq('A4'), sq('B4')] },
      { say: 'Nobody can move a domino or take it off. So the room gets less and less.', scene: four1 },
    ],
  },
  {
    id: 'left',
    icon: '🔢',
    title: 'Moves left: count them',
    group: ENDS,
    count: MOVES,
    steps: [
      { say: 'Moves left: in how many places your domino fits now. On this small board: 6.', ...show(tiny, { places: 0 }), sum: '3 columns × 2 = 6' },
      { say: 'Asha’s domino fits in 6 places too, across ↔.', ...show(tiny, { places: 1 }), sum: '3 rows × 2 = 6' },
      { say: 'You lay in the middle. That takes 2 places from you, but 4 from Asha.', ...play(tiny, tiny1), tap: sq('B1'), sum: 'Asha: 6 − 4 = 2', tone: 'good' },
      { say: 'Asha has only these 2 places left.', ...show(tiny1, { fresh: false, places: 1 }) },
      { say: 'So count before you lay: take many places from Asha and few from yourself.', ...show(tiny1, { fresh: false, places: 0 }) },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: ENDS,
    count: MOVES,
    steps: [
      { say: 'Your turn. Asha has only 2 places left: these.', ...show(four1, { places: 1 }) },
      { say: 'One domino of yours covers a part of both. Asha has 0 now.', ...play(four1, won), tap: sq('C3'), sum: 'Asha: 2 − 2 = 0', tone: 'good' },
      { say: 'It is her turn and she has no room. She loses, you win. The game ends at once.', ...show(won, { stamp: true }), tone: 'good' },
      { say: '6 squares are still empty. But no 2 of them are side by side, so Asha cannot lay.', ...show(won, { fresh: false }), glow: ['A1', 'A2', 'C1', 'C2', 'D3', 'D4'].map(sq) },
    ],
  },
  {
    id: 'lose',
    icon: '🚫',
    title: 'How you lose',
    group: ENDS,
    count: MOVES,
    steps: [
      { say: 'It is Asha’s turn. You have only 1 place left: here.', ...show(late), glow: [two('C3|')] },
      { say: 'Asha covers one half of it. Now your domino fits nowhere.', ...play(late, lost), sum: 'You: 1 − 1 = 0', tone: 'bad' },
      { say: 'It is your turn and you have no room. You lose.', ...show(lost, { stamp: true }), tone: 'bad' },
      { say: 'These 2 squares are empty, but side by side. Only Asha could use them.', ...show(lost, { fresh: false }), glow: [two('C1-')] },
    ],
  },
  {
    id: 'even',
    icon: '⚖️',
    title: 'Both have 0 moves left',
    group: ENDS,
    count: MOVES,
    steps: [
      { say: 'You and Asha have 1 place left each. Both places need this square.', ...show(even), glow: [sq('C2')] },
      { say: 'It is your turn, so you take it. Now both of you have 0.', ...play(even, none), tap: sq('C2'), sum: '1 − 1 = 0', tone: 'good' },
      { say: 'Asha is next. She has to lay and has no room, so she loses.', ...show(none, { stamp: true }), tone: 'good' },
      { say: 'So a game never ends equal. One of you always wins.', ...show(none, { fresh: false }) },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: ENDS,
    count: MOVES,
    steps: [
      { say: 'Where to lay first? Not at the edge. Leave 1 free square beside your domino.', scene: empty, glow: [two('B1|')] },
      { say: 'Now this place is only yours. Asha’s domino is too wide for it.', scene: lay(empty, 'B1|'), tap: sq('B1'), glow: [two('A1|')], tone: 'good' },
      { say: 'Here you made one more. Do not use them now, keep them for the end.', scene: three1, glow: [two('A1|'), two('C1|')] },
      { say: 'First lay where Asha can lay too. At the end you still have places and she has none.', ...show(won, { fresh: false }), glow: [two('A1|'), two('C1|'), two('D3|')], tone: 'good' },
    ],
  },
  {
    id: 'start',
    icon: '🎬',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'The one who lays down ↕ always starts. Here it is you.', scene: lay(empty, 'B1|') },
      { say: 'Who lays down ↕? Chance picks. Here it is Asha: blue stands and your red ones lie.', scene: swap },
      { say: 'Play again: whoever lost the last game lays down ↕ now and starts.', scene: { ...swap, laid: ['C1|'] } },
      { say: 'The host can fix it in the room instead: Host lays Down or Across.', scene: { ...swap, laid: [] } },
    ],
  },
  {
    id: 'time',
    icon: '⏰',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for every turn.', scene: { ...two1, dark: true, note: '⏰ 3' } },
      { say: 'Too late? The game lays a domino for you. You do not lose because of that.', scene: lay(two1, 'D1|', { note: '⏰ 0' }) },
      { say: 'Too late 2 times in a row? Then you get only 8 seconds, until you lay one yourself.', scene: { ...four1, dark: true, note: '⏰ 8' } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha leaves in the middle of the game. Her dominoes stay on the board.', scene: { ...four1, note: '👋 Asha' }, glow: [two('A3-'), two('A4-')] },
      { say: 'Then the game ends at once and you win.', scene: { ...four1, note: '👋 Asha' }, pops: [{ at: sq('C3'), text: '🏆' }], tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: { ...four1, note: '🚫 Asha' }, pops: [{ at: sq('C3'), text: '✋' }] },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'With Teams on, 4 can play: you and Ravi are blue, Asha and Meera are orange. 3 cannot.', scene: team, glow: [two('B1|'), two('D1|')] },
      { say: 'Partners lay the same way. Here blue stands ↕ and orange lies ↔.', scene: team, glow: [two('A3-'), two('A4-')] },
      { say: 'The turns go round: you, Asha, Ravi, Meera. Then you again.', scene: team, pops: ['B1|', 'A3-', 'D1|', 'A4-'].map((m, i) => ({ at: two(m), text: String(i + 1) })) },
      { say: 'You lay here. Asha is next and has no room: her team loses. You and Ravi win.', scene: { ...lay(team, 'C3|'), stamp: true }, tap: sq('C3'), tone: 'good' },
      { say: 'If Ravi leaves, you play his turns too. If both of you leave, the other team wins.', scene: { ...team, note: '👋 Ravi' }, glow: [two('D1|')] },
    ],
  },
  {
    id: 'both',
    icon: '🔀',
    title: 'Setting: Both ways',
    group: GROUPS.special,
    count: MOVES,
    steps: [
      { say: 'With Both ways on, everybody may lay down ↕ and across ↔.', ...show(free), glow: [two('A1-'), two('A2|')] },
      { say: 'Every free place is good for both of you. So both have the same moves left.', ...show(free, { places: 0 }) },
      { say: 'First pick Down ↕ or Across ↔ at the board.', ...show(free, { on: 'across' }), tap: key('across') },
      { say: 'Then tap a square and press Place ↔.', ...show(free, { on: 'across', ghost: 'C4-' }), tap: sq('C4') },
      { say: 'No 2 empty squares are together now. Asha has no room and loses.', ...play(free, { ...freeWon, stamp: true }), tap: key('place'), tone: 'good' },
    ],
  },
  {
    id: 'corners',
    icon: '📐',
    title: 'Setting: + L corners',
    group: GROUPS.special,
    count: MOVES,
    steps: [
      { say: 'One more piece: the L corner. It covers 3 squares and can be turned 4 ways.', scene: turns },
      { say: 'In your turn you lay your domino or an L. Moves left counts both.', ...show(box), sum: '1 domino + 1 L = 2' },
      { say: 'Your domino here would leave 2 squares side by side. Asha could lay there.', ...show(box, { ghost: 'A1|' }), tap: sq('A1'), glow: [two('B1-')] },
      { say: 'So pick L corner instead. ⟳ Turn turns the L.', ...show(box, { on: 'corner', ghost: 'A1L2' }), tap: key('corner') },
      { say: 'Press Place L. Now no domino and no L fits for Asha. You win!', ...play(box, { ...boxWon, stamp: true }), tap: key('place'), tone: 'good' },
    ],
  },
  {
    id: 'board',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    count: MOVES,
    steps: [
      { say: 'The real board is bigger: 7 × 7 squares. You start with 42 moves left each.', ...show({ size: 7, laid: [] }), sum: '7 columns × 6 = 42' },
      { say: 'The host can choose 6 × 6 squares for a shorter game: 30 moves left.', scene: { size: 6, laid: [] }, sum: '6 columns × 5 = 30' },
      { say: 'Or 8 × 8 squares for a longer game: 56 moves left.', scene: { size: 8, laid: [] }, sum: '8 columns × 7 = 56' },
    ],
  },
];

const game: LearnGame<DomineeringScene> = {
  kind: 'domineering',
  goal: 'Lay the last domino. No room for yours in your turn? You lose.',
  seats: [
    { name: 'You', color: '#ff5252' },
    { name: 'Asha', color: '#40c4ff' },
  ],
  cases,
  first: (config) => (gameOpt<string>(config, 'lay') === 'both' ? 'both' : gameOpt<string>(config, 'pieces') === 'corners' ? 'corners' : undefined),
  Board: DomineeringScenes,
};

export default game;
