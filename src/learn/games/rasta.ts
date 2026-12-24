// Rasta Rok, case by case. Every way, wall and number comes from the game's own rules (boards/rasta.tsx)
import { PARTY_COLORS, RASTA_TURN_LIMIT, rastaWallsOf } from '../../types';
import { build, left, NAMES, over, press, RastaScenes, side, spot, sq, step, toGo, wallOf, yard, type RastaScene } from '../boards/rasta';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop, type LearnRun } from '../types';

const ENDS = 'Win or lose';
const STEPS = 'Steps to go';
const WALLS = 'Walls left';

/** a yard with everyone's steps to go; with their walls left */
const show = (scene: RastaScene, more?: Partial<RastaScene>) => ({ scene: { ...scene, ...more }, score: toGo(scene) });
const bricks = (scene: RastaScene, more?: Partial<RastaScene>) => ({ scene: { ...scene, ...more, walls: true }, score: left(scene) });
/** "+1" over a goti, for its player's steps */
const longer = (seat: number, text: string): LearnPop => ({ at: over(seat), text, seat, tone: 'bad' });
/** a sign over every goti */
const signs = (texts: string[]): LearnPop[] => texts.map((text, seat) => ({ at: over(seat), text }));
/** the turn's clock, a little below your goti */
const clock = (sec: number): LearnPop => ({ at: sq('D8'), text: `⏰ ${sec}` });
const each = (names: string) => names.split(' ').map(sq);
/** a player's goti runs along these squares */
const run = (names: string, seat: number): LearnRun => ({ path: each(names), icon: ['🔴', '🔵'][seat], color: PARTY_COLORS[seat] });

// parts seen from near: at the red edge, in the middle, the upper left corner
const TOP: RastaScene['part'] = [1.64, -0.62, 5.72, 5.72];
const MIDDLE: RastaScene['part'] = [1.2, 1, 5.7, 4.85];
const FIELD: RastaScene['part'] = [1.9, 1, 5.2, 5.2];
const CORNER: RastaScene['part'] = [-0.62, -0.62, 5.6, 5.6];

const start = yard(['E9', 'E1']);
const running = yard(['C4', 'G6']);

const turn = yard(['D6', 'F4']);
const turn1 = step(turn, 0, 'D5');
const turn2 = build(turn1, 1, 'D4h');

const walk = yard(['E3', 'G7'], '', { part: TOP });
const stopped = yard(['E3', 'G7'], 'aE2h', { part: TOP });

const plan = yard(['F5', 'D3'], '', { part: MIDDLE, tools: true });

const free = yard(['G4', 'E5']);
const wall1 = build(free, 0, 'E5h');
const wall2 = build(wall1, 0, 'C5h');
const wall3 = build(wall2, 0, 'G5h');

const gap = yard(['H5', 'E5'], 'yC5h yG5h');
const face = yard(['E6', 'D4']);

const race = yard(['E2', 'F8'], 'yF6h aD3v');
const hers = { ...race, v: { ...race.v, turnId: 'Asha' } };

const meet = yard(['E4', 'E3'], '', { part: TOP });
const between = yard(['E4', 'E3'], 'aE3h', { part: TOP });
const behind = yard(['E4', 'E3'], 'aE2h', { part: TOP });

const lying = yard(['H7', 'B2'], 'aD3h', { part: FIELD, building: true });
const pocket = yard(['G6', 'B2'], 'yA2h', { part: CORNER });

// a late game played by the server's own bots: You used up all walls
const late = yard(['F3', 'C5'], 'yD8h yF8h yH8h yB8h yB7v yB5v yB3v yC3h yE3h yD4v');
const stuck = yard(['A5', 'B5', 'C5'], 'aA4h aA5h');

const all4 = yard(['D1', 'G5', 'C4', 'F6']);
const four: RastaScene = { ...all4, v: { ...all4.v, end: 'goal', winner: 'You', turnId: null } };
const tired = yard(['C3', 'G6'], 'yG7h aB3v yE4h aD6v');
const level = yard(['C3', 'G7'], 'yG4h aB3v yE4h aD6v');
/** everyone's steps to go over their goti, with a medal for the best */
const places = (scene: RastaScene, ...medals: string[]) => signs(toGo(scene).map((n, seat) => `${medals[seat] ?? ''}${n}`));
const leaving = yard(['F6', 'D4', 'C6'], 'rD4v yB7h aF3h');
const gone = (seats: number[]): RastaScene => ({ ...leaving, v: { ...leaving.v, pawns: leaving.v.pawns.map((p, i) => (seats.includes(i) ? -1 : p)) } });

const long = yard(['H4', 'C5'], 'yC5h yE5h');
const almost = step(long, 1, 'B5');
const closed = build(almost, 0, 'A5h');

const cases: LearnCase<RastaScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Be first on the far side',
    group: GROUPS.basic,
    count: STEPS,
    steps: [
      { say: 'You are the red goti at the bottom. Asha is the blue goti at the top.', scene: start, glow: each('E9 E1') },
      { say: 'You run to the red edge, the far side. Every square of that row is good.', scene: start, glow: [side(0)] },
      { say: 'The dots are your shortest way: 8 steps. Asha runs down to the blue edge, 8 steps too.', ...show(start, { ways: [0] }) },
      { say: 'The one who reaches the far side first wins.', scene: running, runs: [run('C4 C3 C2 C1', 0), run('G6 G7 G8 G9', 1)] },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: STEPS,
    steps: [
      { say: 'In your turn you do 1 thing: go 1 step or put 1 wall.', ...show(turn, { live: true }) },
      { say: 'A step: tap a square that glows. Now you have 1 step less to go.', ...show(turn1), tap: sq('D5'), sum: '5 − 1 = 4', tone: 'good' },
      { say: 'Asha’s turn. She puts a wall in front of you. You must go round it: 1 step more.', ...show(turn2, { ways: [0] }), pops: [longer(0, '+1')], sum: '4 + 1 = 5', tone: 'bad' },
      { say: 'Your turn again: a step or a wall, never both.', ...show(turn2, { live: true }) },
    ],
  },
  {
    id: 'walk',
    icon: '👣',
    title: 'How your goti walks',
    group: GROUPS.basic,
    steps: [
      { say: 'Your goti goes 1 square: up, down, left or right.', scene: { ...walk, live: true } },
      { say: 'It does not go cornerwise.', scene: { ...walk, live: true, no: ['D2', 'F2', 'D4', 'F4'] } },
      { say: 'Nobody can go through a wall. Here you cannot go up.', scene: { ...stopped, live: true, no: ['E2'] }, glow: [wallOf('E2h')] },
      { say: 'So go round it: first to the left, then up.', scene: step(stopped, 0, 'D3', { ways: [0] }), tap: sq('D3') },
    ],
  },
  {
    id: 'build',
    icon: '🧱',
    title: 'How to put a wall',
    group: GROUPS.basic,
    count: WALLS,
    steps: [
      { say: 'The blue dots are Asha’s way down. You want to put a wall in her way.', ...bricks(plan, { ways: [1] }) },
      { say: 'Press 🧱 Wall. Small dots show where walls can lie.', ...bricks(plan, { ways: [1], building: true }), tap: press('wall') },
      { say: 'Tap a line between the squares. The wall is green, but like this it does not stop her.', ...bricks(plan, { ways: [1], building: true, ghost: 'D3v' }), tap: spot('D3') },
      { say: 'Tap it again: it turns. The +1 says that her way is 1 step longer now.', ...bricks(plan, { ways: [1], building: true, ghost: 'D3h' }), tap: spot('D3') },
      { say: 'Press ✓ Place. A wall is 2 squares long and stays until the end.', ...bricks(build(plan, 0, 'D3h', { ways: [1] })), tap: press('place') },
    ],
  },
  {
    id: 'plus',
    icon: '➕',
    title: 'Walls make the way longer',
    group: ENDS,
    count: STEPS,
    steps: [
      { say: 'Asha is 4 steps from the blue edge. Count the dots.', ...show(free, { ways: [1] }) },
      { say: 'You put 1 wall in front of her. She must go 1 step to the side.', ...show(wall1, { ways: [1] }), pops: [longer(1, '+1')], sum: '4 + 1 = 5', tone: 'good' },
      { say: '2 walls in a row: now the end is 2 steps to the side.', ...show(wall2, { ways: [1] }), pops: [longer(1, '+1')], sum: '4 + 2 = 6', tone: 'good' },
      { say: '3 walls in a row: 3 steps to the side.', ...show(wall3, { ways: [1] }), pops: [longer(1, '+1')], sum: '4 + 3 = 7', tone: 'good' },
    ],
  },
  {
    id: 'worth',
    icon: '⚖️',
    title: 'A step or a wall?',
    group: ENDS,
    count: STEPS,
    steps: [
      { say: 'You need 4 steps and Asha needs 4. What is better now: a step or a wall?', ...show(gap, { live: true }) },
      { say: 'A step makes your way 1 shorter. So every step is worth 1.', ...show(gap, { live: true }), pops: [{ at: sq('H4'), text: '−1', tone: 'good' }], sum: '4 − 1 = 3' },
      { say: 'This wall makes her way 1 longer. That is worth 1 too, but then the wall is used up.', ...show(gap, { building: true, ghost: 'E7h', ways: [1] }), sum: '4 + 1 = 5' },
      { say: 'This wall closes the gap: 3 steps more for her. Put a wall when it adds 2 or more.', ...show(gap, { building: true, ghost: 'E5h', ways: [1] }), sum: '4 + 3 = 7' },
      { say: 'Now you need 4 steps and Asha needs 7. You are 3 steps ahead.', ...show(build(gap, 0, 'E5h', { ways: [1] })), pops: [longer(1, '+3')], sum: '7 − 4 = 3', tone: 'good' },
    ],
  },
  {
    id: 'own',
    icon: '🪞',
    title: 'Your wall can stop you too',
    group: ENDS,
    count: STEPS,
    steps: [
      { say: 'You go up, Asha goes down. A wall stops everyone, also the one who put it.', ...show(face, { ways: [0, 1] }) },
      { say: 'This wall is in both ways: 1 step more for her, but 1 more for you too. That is no help.', ...show(face, { building: true, ghost: 'D5h', ways: [1] }), sum: '5 + 1 = 6' },
      { say: '1 square to the left: now only Asha must go round.', ...show(face, { building: true, ghost: 'C5h', ways: [0] }), tap: spot('C5'), sum: '5 + 1 = 6' },
      { say: 'Good. Look at both ways before you put a wall.', ...show(build(face, 0, 'C5h', { ways: [0] })), pops: [longer(1, '+1')], tone: 'good' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: ENDS,
    count: STEPS,
    steps: [
      { say: 'You need 1 step. Asha needs 1 step too. But it is your turn!', ...show(race, { live: true }) },
      { say: 'You are on the far side first. You win at once, Asha gets no more turn.', ...show(step(race, 0, 'E1', { route: ['E4', 'E3', 'E2', 'E1'] })), tap: sq('E1'), sum: '1 − 1 = 0', tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '😟',
    title: 'How you lose',
    group: ENDS,
    count: STEPS,
    steps: [
      { say: 'The same place, but now it is Asha’s turn. Both of you need 1 step.', ...show(hers) },
      { say: 'She is there first. The game ends and you lose, even with only 1 step to go.', ...show(step(hers, 1, 'F9', { route: ['E6', 'E7', 'F7', 'F8', 'F9'] })), tone: 'bad' },
      { say: 'So count early: with equal steps, the one whose turn it is gets there first.', scene: { ...hers, ways: [0, 1] } },
    ],
  },
  {
    id: 'jump',
    icon: '🦘',
    title: 'Jump over a goti',
    group: GROUPS.special,
    count: STEPS,
    steps: [
      { say: 'Asha stands right in front of you. You may jump over her: the square behind her glows.', ...show(meet, { live: true }), glow: [sq('E2')] },
      { say: 'You go 2 squares in 1 turn. Nothing happens to Asha. She may jump over you too.', ...show(step(meet, 0, 'E2')), tap: sq('E2'), sum: '3 − 2 = 1', tone: 'good' },
      { say: 'A wall between you and her? Then you cannot jump. Go round.', scene: { ...between, live: true, no: ['E2'] }, glow: [wallOf('E3h')] },
    ],
  },
  {
    id: 'aside',
    icon: '↗️',
    title: 'Jump to the side',
    group: GROUPS.special,
    steps: [
      { say: 'Behind Asha is a wall, so you cannot land there. Go to a square beside her.', scene: { ...behind, live: true, no: ['E2'] }, glow: each('D3 F3') },
      { say: 'This is the only time when a goti goes cornerwise.', scene: step(behind, 0, 'D3'), tap: sq('D3') },
      { say: 'It is the same when another goti stands behind her, here Ravi’s.', scene: { ...yard(['E4', 'E3', 'E2'], '', { part: TOP }), live: true }, glow: each('D3 F3') },
      { say: 'A wall beside her closes that side. So here you can only jump to the right.', scene: { ...yard(['E4', 'E3'], 'aE2h aD2v', { part: TOP }), live: true, no: ['D3'] }, glow: [sq('F3')] },
      { say: 'Behind her is the edge: go beside her too. Here that is the far side and you win!', scene: { ...yard(['E2', 'E1'], '', { part: TOP }), live: true }, glow: each('D1 F1') },
    ],
  },
  {
    id: 'cross',
    icon: '🚫',
    title: 'Where no wall may stand',
    group: GROUPS.special,
    steps: [
      { say: 'Not on another wall, not even on half of it. The red ✕ says no.', scene: { ...lying, ghost: 'E3h' }, glow: [wallOf('D3h')] },
      { say: 'Not across another wall.', scene: { ...lying, ghost: 'D3v' } },
      { say: 'End to end is fine. The green ✓ says yes.', scene: { ...lying, ghost: 'F3h' } },
    ],
  },
  {
    id: 'shut',
    icon: '🔒',
    title: 'Never close the last way',
    group: GROUPS.special,
    count: STEPS,
    steps: [
      { say: 'Your wall is under Asha. Only the way on her right is open.', ...show(pocket, { ways: [1] }) },
      { say: 'This wall would close her last way. The red ✕ says: not allowed.', ...show(pocket, { building: true, ghost: 'B1v' }), tone: 'bad' },
      { say: '1 square lower she can still get out at the top. A longer way is allowed.', ...show(pocket, { building: true, ghost: 'B2v', ways: [1] }), tap: spot('B2'), sum: '8 + 2 = 10' },
      { say: 'One way must stay open for everyone, for you too. It may be very long.', ...show(build(pocket, 0, 'B2v', { ways: [1] })), pops: [longer(1, '+2')], sum: '8 + 2 = 10' },
    ],
  },
  {
    id: 'out',
    icon: '📭',
    title: 'No walls left, no way to go',
    group: GROUPS.special,
    count: WALLS,
    steps: [
      { say: `Late in a game: you used all your ${rastaWallsOf(2)} walls. Now you can only step.`, ...bricks(late, { live: true }) },
      { say: 'Here you cannot step: a wall above, a wall below, and 2 gotis in a row beside you.', scene: stuck, glow: [sq('A5')] },
      { say: 'Then you must put a wall. No wall left either? Your turn is skipped.', scene: stuck },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: '2 players: 10 walls for each.', scene: start, pops: signs([0, 2].map((s) => `🧱 ${rastaWallsOf(2, s)}`)) },
      { say: '3 players: 7 walls. Ravi runs from the left edge to the right edge.', scene: yard(['E9', 'E1', 'A5']), pops: signs([0, 2, 1].map((s) => `🧱 ${rastaWallsOf(3, s)}`)), glow: [side(2)] },
      { say: 'Nobody starts on the right, so his way is easier. He gets only 6 walls and never starts.', scene: yard(['E9', 'E1', 'A5']), glow: [sq('A5')] },
      { say: '4 players: 5 walls for each. Everyone runs to the edge across.', scene: yard(['E9', 'A5', 'E1', 'I5']), pops: signs([0, 1, 2, 3].map((s) => `🧱 ${rastaWallsOf(4, s)}`)) },
      { say: 'The first turn is by chance. If you play again, the player who came last starts.', scene: yard(['E9', 'A5', 'E1', 'I5']) },
    ],
  },
  {
    id: 'end',
    icon: '🔢',
    title: 'When the game ends',
    group: GROUPS.special,
    steps: [
      { say: 'You are on the far side, so the game ends for all. The numbers are the steps to go.', scene: four, pops: places(four) },
      { say: 'Fewer steps to go is the better place: Asha is second.', scene: four, pops: places(four, '🥇 ', '🥈 '), glow: [sq('G5')] },
      { say: 'Ravi and Meera both have 5. Then the one whose turn comes first after you is better: Ravi.', scene: four, pops: places(four, '🥇 ', '🥈 ', '🥉 '), glow: [sq('C4')] },
      { say: `Nobody there after ${RASTA_TURN_LIMIT} turns? The game stops. The one with the fewest steps to go wins.`, scene: tired, pops: places(tired, '🥇 ') },
      { say: 'If that is equal too, the one who started the game wins. There is no draw.', scene: level, pops: places(level, '🥇 ') },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for each turn.', scene: { ...turn, live: true }, pops: [clock(30)] },
      { say: 'No move in time? The game moves for you: a step or a wall.', scene: step(turn, 0, 'D5'), pops: [clock(0)] },
      { say: 'If that happens 2 times in a row, you get only 8 seconds, until you move yourself again.', scene: { ...turn2, live: true }, pops: [clock(8)] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves in the middle of the game. So he is last.', scene: leaving, glow: [sq('C6')] },
      { say: 'His goti goes away. All walls stay, also his green one.', scene: gone([2]), glow: [wallOf('D4v')] },
      { say: 'You and Asha play on. If she leaves too, you are the last one and you win.', scene: gone([1, 2]) },
      { say: 'But if the host removes Asha now, the game stops and nobody wins.', scene: gone([1, 2]) },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    count: STEPS,
    steps: [
      { say: 'Asha goes round your long wall, to its left end.', ...show(long, { ways: [1] }) },
      { say: 'Wait until she is there.', ...show(almost, { ways: [1] }) },
      { say: 'Now close this end. She must go all the way back: 5 steps more for only 1 wall!', ...show(closed, { ways: [1] }), tap: spot('A5'), pops: [longer(1, '+5')], sum: '4 + 5 = 9', tone: 'good' },
    ],
  },
];

const game: LearnGame<RastaScene> = {
  kind: 'rasta',
  goal: 'Bring your goti to the far side first.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  // a new case starts with its gotis in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  Board: RastaScenes,
};
export default game;
