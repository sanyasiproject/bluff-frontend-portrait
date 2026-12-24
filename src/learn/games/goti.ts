// Goti Kood, case by case, on a 6 × 6 board: you are White at the bottom. Every move, dot and cross was checked on the server's rules
import { GotiScenes, left, losses, sq, type GotiScene } from '../boards/goti';
import { GROUPS, type LearnCase, type LearnGame } from '../types';
import { gameOpt, type GotiStyle } from '../../types';

const KINGS = 'Long jumps and kings';
const STYLES = 'The 2 other styles';
const LEFT = 'Gotis left';

/** a picture with the number of gotis left beside the names */
const show = (scene: GotiScene) => ({ scene, score: left(scene) });
/** a move that takes: every taken goti comes off its player's number */
const take = (scene: GotiScene) => ({ ...show(scene), pops: losses(scene).map(({ at, seat }) => ({ at, text: '−1', seat })) });

const END: GotiScene = { w: 'a1 c3 f2', b: 'd4' };
const OPEN: GotiScene = { w: 'a1 c1 e1 b2 d2 f2', b: 'a5 c5 e5 b6 d6 f6' };
const JUMP: GotiScene = { w: 'b2 c3 f2', b: 'd4 a5 b6' };
const WALK: GotiScene = { w: 'b2 f2', b: 'd4 a5' };
const CHAIN: GotiScene = { w: 'a1 c1 f2', b: 'd2 d4 a5 f6' };
const CROWN: GotiScene = { w: 'c5 b2', b: 'f4' };
const KING: GotiScene = { w: 'Ke5 f2', b: 'd4 b2 a5' };
const LAST: GotiScene = { w: 'b4 f2', b: 'c5 e5 a5' };
const TAKEN: GotiScene = { w: 'Kc3 f2', b: 'd4 a5' };
const BLOCK: GotiScene = { w: 'b4 d2 e1', b: 'a5' };
const STUCK: GotiScene = { w: 'f2', b: 'e3 c5 b6' };
const EVEN: GotiScene = { w: 'Kc1 f2', b: 'Kd6 a5' };
const TRAP: GotiScene = { w: 'b2 c3 d2 f2', b: 'd4 f6 a5', force: false };
const TRICK: GotiScene = { w: 'a1 b2 d2', b: 'b4 d4 b6' };

const basics: LearnCase<GotiScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Take all her gotis',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'Your gotis are white, at the bottom. Asha’s are black. Each of you starts with 12.', scene: { size: 8 } },
      { say: 'Here the game is almost over, on a smaller board. Asha has only 1 goti left.', ...show(END), glow: [sq('d4')] },
      { say: 'You jump over it and take it. She has no goti left: you win!', ...take({ ...END, play: ['c3 e5'], won: 'w' }), sum: '1 − 1 = 0', tone: 'good' },
    ],
  },
  {
    id: 'move',
    icon: '👆',
    title: 'How a goti moves',
    group: GROUPS.basic,
    steps: [
      { say: 'White starts. Then each of you makes one move, again and again.', scene: { ...OPEN, can: 'b2 d2 f2' } },
      { say: 'Tap a goti. The green dots show where it may go.', scene: { ...OPEN, pick: 'd2', to: 'c3 e3' }, tap: sq('d2') },
      { say: 'Tap a dot. The goti goes one step ahead, to the left or to the right.', scene: { ...OPEN, play: ['d2 e3'] }, tap: sq('e3') },
      { say: 'Never straight, never sideways, never back. Only along the dark squares.', scene: { ...OPEN, w: 'a1 c1 e1 b2 e3 f2', pick: 'e3', to: 'd4 f4', no: 'e4 d3 f3 e2 d2' } },
      { say: 'Now it is Asha’s turn. Her gotis come down towards you.', scene: { ...OPEN, play: ['d2 e3', 'c5 b4'] } },
    ],
  },
  {
    id: 'jump',
    icon: '⚔️',
    title: 'Jump over and take',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'Asha’s goti stands right next to yours, and the square behind it is empty.', ...show(JUMP), glow: [sq('d4'), sq('e5')] },
      { say: 'Tap your goti. The orange ring shows where it lands.', ...show({ ...JUMP, pick: 'c3', to: 'e5' }), tap: sq('c3') },
      { say: 'It jumps over her goti. That goti is out for good: she has 1 less.', ...take({ ...JUMP, play: ['c3 e5'] }), tap: sq('e5'), sum: '3 − 1 = 2', tone: 'good' },
      { say: 'Is the square behind it full? Then you cannot jump.', scene: { w: 'b2 c3 f2', b: 'd4 e5 a5', arrows: ['!c3 e5'] }, glow: [sq('e5')] },
      { say: 'You also never jump over your own goti.', scene: { w: 'c3 d4 f2', b: 'a5 f6', arrows: ['!c3 e5'] }, glow: [sq('d4')] },
    ],
  },
  {
    id: 'must',
    icon: '❗',
    title: 'If you can take, you must',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'Orange glow: this goti can take. Then you must take, and your other gotis may not move.', ...show({ ...JUMP, must: 'c3', no: 'b2 f2' }) },
      { say: 'Two of your gotis can take? You choose which one jumps.', scene: { w: 'b2 c3 e3', b: 'd4 a5', must: 'c3 e3', arrows: ['c3 e5', 'e3 c5'] } },
      { say: 'Asha must take too. Here you step right in front of her goti.', ...show({ ...WALK, play: ['b2 c3'], must: 'd4' }) },
      { say: 'She jumps over yours: now you have 1 less. Look first, then move!', ...take({ ...WALK, play: ['b2 c3', 'd4 b2'] }), sum: '2 − 1 = 1', tone: 'bad' },
    ],
  },
];

const kings: LearnCase<GotiScene>[] = [
  {
    id: 'chain',
    icon: '🔁',
    title: 'Jump again and again',
    group: KINGS,
    count: LEFT,
    steps: [
      { say: 'Your goti can jump, and from there it can jump again. All this is one move.', ...show({ ...CHAIN, pick: 'c1', to: 'e3', arrows: ['c1 e3 c5'] }) },
      { say: 'Tap the orange ring. Your goti jumps on by itself and takes 2 gotis.', ...take({ ...CHAIN, play: ['c1 e3 c5'] }), tap: sq('e3'), sum: '4 − 2 = 2', tone: 'good' },
      { say: 'Two ways to go on? Tap each square where it lands, one after the other.', scene: { w: 'a1 f2', b: 'b2 b4 d4', pick: 'a1', to: 'c3', arrows: ['a1 c3 a5', 'a1 c3 e5'] } },
      { say: 'You go on as long as you can jump. You cannot stop halfway.', scene: { ...CHAIN, arrows: ['c1 e3 c5'], no: 'e3' } },
    ],
  },
  {
    id: 'king',
    icon: '👑',
    title: 'A goti becomes a king',
    group: KINGS,
    count: LEFT,
    steps: [
      { say: 'Your goti is one step from the last row.', scene: { ...CROWN, pick: 'c5', to: 'b6 d6' } },
      { say: 'It gets there and becomes a king with a crown. Now it is Asha’s turn.', scene: { ...CROWN, play: ['c5 d6'] }, tap: sq('d6'), tone: 'good' },
      { say: 'A king goes one step too, but ahead and back.', scene: { w: 'Kd4 a1', b: 'a5', pick: 'd4', to: 'c5 e5 c3 e3' } },
      { say: 'It also jumps back. This king can jump twice.', ...show({ ...KING, pick: 'e5', to: 'c3', arrows: ['e5 c3 a1'] }) },
      { say: 'Tap the orange ring: 2 gotis taken in one move.', ...take({ ...KING, play: ['e5 c3 a1'] }), tap: sq('c3'), sum: '3 − 2 = 1', tone: 'good' },
    ],
  },
  {
    id: 'last',
    icon: '🛑',
    title: 'Jump onto the last row',
    group: KINGS,
    count: LEFT,
    steps: [
      { say: 'This jump lands on the last row. From there one more jump looks possible.', ...show({ ...LAST, pick: 'b4', to: 'd6', arrows: ['b4 d6'] }), glow: [sq('e5')] },
      { say: 'Your goti becomes a king, and your move ends right there. No second jump now.', ...take({ ...LAST, play: ['b4 d6'], arrows: ['!d6 f4'] }), tap: sq('d6'), sum: '3 − 1 = 2' },
    ],
  },
];

const points: LearnCase<GotiScene>[] = [
  {
    id: 'count',
    icon: '🔢',
    title: 'The numbers: gotis left',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'This game has no points. The number beside a name shows how many gotis are left.', ...show(TAKEN) },
      { say: 'Asha may take your king too. A king is 1 goti, like all others.', ...take({ ...TAKEN, play: ['d4 b2'] }), sum: '2 − 1 = 1', tone: 'bad' },
      { say: 'More gotis make it easier. But you can still win with fewer gotis.', ...show({ ...TAKEN, play: ['d4 b2'] }) },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    steps: [
      { say: 'Way 1: take all her gotis.', scene: { ...END, play: ['c3 e5'], won: 'w' }, tone: 'good' },
      { say: 'Way 2: leave her no move. Here yours stands in her way, but she can still jump over it.', scene: { ...BLOCK, arrows: ['a5 c3'] } },
      { say: 'You fill the square behind it. Now she cannot step and cannot jump: you win!', scene: { ...BLOCK, play: ['d2 c3'], arrows: ['!a5 c3'], won: 'w' }, tap: sq('c3'), tone: 'good' },
      { say: 'Way 3: Asha gives up or leaves the game.', scene: { ...EVEN, won: 'w' }, tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: 'Your last goti could jump over this one in your next turn.', scene: { ...STUCK, arrows: ['f2 d4'] } },
      { say: 'But Asha fills the square behind it. You cannot step or jump in your turn: you lose.', scene: { ...STUCK, play: ['c5 d4'], arrows: ['!f2 d4'], won: 'b' }, tone: 'bad' },
      { say: 'You also lose if all your gotis are taken, if you give up or if you leave.', scene: { w: '', b: 'b2 d4', won: 'b' }, tone: 'bad' },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'When it is a draw',
    group: GROUPS.points,
    steps: [
      { say: 'In her turn, Asha offers a draw. Say yes and the game ends: nobody wins.', scene: { ...EVEN, ask: true }, glow: ['[data-ask="yes"]'] },
      { say: 'Say no, or just make your move: the game goes on. In your turn you can offer a draw too.', scene: { ...EVEN, play: ['c1 d2'] } },
      { say: 'You both go there and back. The same position comes 3 times: a draw.', scene: { ...EVEN, arrows: ['c1 d2 c1', 'd6 e5 d6'] }, pops: [{ at: sq('c4'), text: '×3' }] },
      { say: 'Only kings move and nobody takes, for 40 moves each: a draw.', scene: { ...EVEN, arrows: ['c1 d2', 'd6 e5'] }, sum: '40 + 40 = 80 moves' },
    ],
  },
];

const special: LearnCase<GotiScene>[] = [
  {
    id: 'setting',
    icon: '⚙️',
    title: 'Setting “Must capture: No”',
    group: GROUPS.special,
    steps: [
      { say: 'In such a room you may take, but you do not have to.', scene: { ...TRAP, pick: 'c3', to: 'b4 e5' } },
      { say: 'If you jump here, the goti at the top takes yours right after. A bad idea!', scene: { ...TRAP, arrows: ['c3 e5'] }, glow: [sq('f6')] },
      { say: 'So you make another move instead.', scene: { ...TRAP, play: ['d2 e3'] }, tap: sq('e3'), tone: 'good' },
      { say: 'But if you start a jump, you go on to the end, also in this room.', scene: { ...CHAIN, w: 'a1 c1', force: false, arrows: ['c1 e3 c5'], no: 'e3' } },
    ],
  },
  {
    id: 'who',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'White makes the first move. Who gets white? That is decided by chance.', scene: { size: 8, can: 'a3 c3 e3 g3' } },
      { say: 'Or the host picks a colour in the settings. If not, the loser gets white when you play again.', scene: { size: 8 } },
      { say: 'Are your gotis black? The board turns round, so they are at the bottom too.', scene: { size: 8, flip: true } },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'Some rooms have a clock for every turn. You wait too long here.', ...show({ ...JUMP, must: 'c3' }) },
      { say: 'Time over: the game makes a good move for you.', ...take({ ...JUMP, play: ['c3 e5'] }) },
      { say: 'Too late 2 times? Then you get only 8 seconds, until you make a move yourself.', ...show({ ...JUMP, play: ['c3 e5', 'b6 c5'] }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha leaves: you win at once. If you leave, she wins.', scene: { ...JUMP, won: 'w' }, tone: 'good' },
      { say: 'The host removes a player: the game stops and nobody wins.', scene: JUMP },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'You step in front of her goti on purpose. Asha must take it.', ...show({ ...TRICK, play: ['b2 c3'], must: 'd4' }) },
      { say: 'She jumps over it. You lose 1 goti.', ...take({ ...TRICK, play: ['b2 c3', 'd4 b2'] }), sum: '3 − 1 = 2', tone: 'bad' },
      { say: 'But now you jump twice and take 2. You gave 1 and got 2!', ...take({ ...TRICK, play: ['b2 c3', 'd4 b2', 'a1 c3 a5'] }), sum: '3 − 2 = 1', tone: 'good' },
      { say: 'And a goti at the side is safe. Nobody can jump over it.', ...show({ ...TRICK, play: ['b2 c3', 'd4 b2', 'a1 c3 a5'] }), glow: [sq('a5')] },
    ],
  },
];

const RUSSIAN = { style: 'russian' } as const;
const WORLD = { style: 'international' } as const;
const BACK: GotiScene = { ...RUSSIAN, w: 'd4 a1', b: 'c3 a5' };
const MOST: GotiScene = { ...WORLD, w: 'c1 f2', b: 'b2 d2 b4 a5' };

const styles: LearnCase<GotiScene>[] = [
  {
    id: 'russian',
    icon: '🪆',
    title: 'Russian: jump back too',
    group: STYLES,
    count: LEFT,
    steps: [
      { say: 'Russian style: gotis still step only ahead. But each goti may also jump back.', ...show({ ...BACK, pick: 'd4', to: 'b2' }) },
      { say: 'Your goti takes the one behind it.', ...take({ ...BACK, play: ['d4 b2'] }), tap: sq('b2'), sum: '2 − 1 = 1', tone: 'good' },
    ],
  },
  {
    id: 'middle',
    icon: '⤴️',
    title: 'Last row in the middle of a jump',
    group: STYLES,
    count: LEFT,
    steps: [
      { say: 'Russian: your goti touches the last row in a jump. It is a king at once and jumps on.', ...show({ ...RUSSIAN, ...LAST, pick: 'b4', to: 'd6', arrows: ['b4 d6 f4'] }) },
      { say: 'It takes 2. In Classic it had to stop on the last row.', ...take({ ...RUSSIAN, ...LAST, play: ['b4 d6 f4'] }), tap: sq('d6'), sum: '3 − 2 = 1', tone: 'good' },
      { say: 'International: it jumps on too, but stays a goti. To be a king it must stop on the last row.', ...show({ ...WORLD, ...LAST, play: ['b4 d6 f4'] }), glow: [sq('f4')] },
    ],
  },
  {
    id: 'fly',
    icon: '🕊️',
    title: 'Kings that fly',
    group: STYLES,
    steps: [
      { say: 'In Russian and International a king goes as far as it likes along a line.', scene: { ...RUSSIAN, w: 'Kb2 f2', b: 'a5', pick: 'b2', to: 'a1 a3 c1 c3 d4 e5 f6' } },
      { say: 'It takes from far away and lands on any empty square behind.', scene: { ...RUSSIAN, w: 'Ka1 f2', b: 'c3 a5', pick: 'a1', to: 'd4 e5 f6' } },
      { say: 'If it can jump on from one of them, it must land there.', scene: { ...RUSSIAN, w: 'Ka1 e1', b: 'b2 e3', pick: 'a1', to: 'd4', arrows: ['a1 d4 f2'] } },
      { say: 'The gotis you jumped over go at the end of the move. You cannot jump over one twice.', scene: { ...RUSSIAN, w: 'Ka1 e1', b: 'b2 e3', arrows: ['a1 d4 f2'] }, glow: [sq('b2'), sq('e3')] },
      { say: 'Two gotis one behind the other stop it.', scene: { ...RUSSIAN, w: 'Ka1 f2', b: 'c3 d4', pick: 'a1', to: 'b2', arrows: ['!a1 e5'] } },
    ],
  },
  {
    id: 'inter',
    icon: '🌍',
    title: 'International: 10 × 10',
    group: STYLES,
    count: LEFT,
    steps: [
      { say: 'International style: a bigger board, 20 gotis each. Gotis jump back too, kings fly.', scene: { ...WORLD, size: 10 } },
      { say: 'Here you must take as many as you can: this way 2, not that way 1.', ...show({ ...MOST, arrows: ['c1 a3 c5', '!c1 e3'] }) },
      { say: 'Your goti goes left and takes 2. In Classic and Russian you may choose.', ...take({ ...MOST, play: ['c1 a3 c5'] }), sum: '4 − 2 = 2', tone: 'good' },
      { say: 'If only kings move and nobody takes, it is a draw after 25 moves each, not 40.', scene: { ...WORLD, ...EVEN, arrows: ['c1 d2', 'd6 e5'] }, sum: '25 + 25 = 50 moves' },
    ],
  },
];

const FIRST: Partial<Record<GotiStyle, string>> = { russian: 'russian', international: 'inter' };

const game: LearnGame<GotiScene> = {
  kind: 'goti',
  goal: 'Jump over the other player’s gotis and take them all, or leave them no move.',
  seats: [
    { name: 'You', color: '#f3e3c3' },
    { name: 'Asha', color: '#a1887f' },
  ],
  cases: [...basics, ...kings, ...points, ...special, ...styles],
  first: (config) => FIRST[gameOpt<GotiStyle>(config, 'style')],
  Board: GotiScenes,
};

export default game;
