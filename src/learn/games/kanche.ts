// Kanche Jhatka, case by case. Every roll, lock and point is worked out by the game's own rules (boards/kanche.tsx)
import { KANCHE_GREY, kancheSupplyOf, PARTY_COLORS, TURN_SECONDS, TURN_TIMER } from '../../types';
import { arrow, drop, KancheScenes, plus, points, realTray, rest, sq, tilt, tray, turn, UNDO, type KancheScene } from '../boards/kanche';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const LOCKED = 'Locked marbles';
const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

/** a tray with everyone's points */
const show = (scene: KancheScene, more?: Partial<KancheScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** a tilt: a +1 flies from every marble that locked */
const play = (scene: KancheScene) => ({ scene, pops: plus(scene), score: points(scene) });
const squares = (...names: string[]) => names.map(sq);
/** marbles each player gets */
const each = (size: number, players: number) => kancheSupplyOf(size, players, true, 'auto');

// you: A4 A5 C5, Asha: E4 D5 E5; a red falling down column B joins yours
const start = tray(`. . . . .  . . . . .  . . . . .  r . . . b  r . r b b`);
const dropped = drop(start, 'B1');
const won = tilt(dropped, 'down');

const row0 = drop(tray(`b . . . .  . . . . .  r b . . .  . . . . .  r . . . .`), 'A4');
const row1 = tilt(row0, 'right');
const row2 = turn(row1, 'D1', 'down', 1);
const row3 = turn(row2, 'C1', 'down');
const row4 = turn(row3, 'A5', 'right', 1);

const CHAKKAR = `/${each(7, 2)}`;
const real = drop(realTray(7, true, { chip: `Chakkar 1${CHAKKAR}` }), 'C1');
const real1 = tilt(real, 'down');
const real2 = { ...turn(real1, 'E7', 'up', 1), chip: `Chakkar 2${CHAKKAR}` };
// the end of a game two computer players played on the server's code
const last = tray(`b b R R R B B  R R R . . B B  R R # . # . B  R R . . . . B  R R # . # . B  R . . . . . B  R . . B B B B`, { over: true, chip: 'Aakhri Chakkar' });

const shapes = tray(`R R . R R  R . . R R  R . . . .  . . . . .  . R R R R`);
const corners = tray(`. . . . .  . r . . .  . r . . .  r b . . .  r b b . b`);
const gap = tray(`. . . . .  . . . . .  . . . . b  b . . . b  r r . r r`);
const gap1 = drop(gap, 'C1');

const four = tray(`. . . . .  . . . . .  b . . . .  R . . . b  R R R b b`);
const four1 = drop(four, 'B1');
const far = drop(tray(`b . r r b  . . . . b  . . . . b  R R . . .  R R R . .`), 'B1');

const pick = drop(tray(`r . r b b  r . r . b  b . . . .  . . . . .  . . . . .`), 'B1');
const gift = drop(tray(`. . . r b  . . . . .  . . . . .  . . . . b  . r r b b`), 'B1');
const hers = drop(tray(`b r . b b  . . . . b  . . . . .  R . . . .  R R R . .`), 'E3', 1);
const loose = tray(`. . . . .  . . . . .  . . . . .  . . r . .  b r r . b`);

const near = drop(tray(`. . . . .  . . . . .  b . . . b  R . . . b  R R R . b`), 'D5');
const risk = tray(`. . . . .  . . . . .  r . . . .  r . . . r  b b . b b`);
const plug = drop(risk, 'C5');
const full = tray(`R R R R B  b . . . B  r . . . B  b . . . B  r b b r r`);

const ravi = { players: 3, lockSize: 3 };
const three = tray(`. . . . .  . . . . .  b . . . g  R . . . b  R R G G G`, ravi);
const grey = tray(`. . . . .  . . . . .  b . . . x  R . . . b  R R X X X`, { lockSize: 3 });

const greyRolls = turn(grey, 'C1', 'left');
const alone = rest({ ...greyRolls, cells: greyRolls.cells.map((c) => (c === 1 ? KANCHE_GREY : c)), players: 1 });

const big = tray(`B B B B .  . . . . .  R R . . B  R R R . B  R R R B B`, { over: true });
const even = tray(`R R . B B  R R . B B  . . . . .  B B . R R  B B . R R`, { over: true });

const pair = tray(`. . . . .  . . . . .  . . . . b  R . . . b  R R R . b`, { grow: 'pair' });
const pair1 = drop(pair, 'B1');
const pair2 = tilt(pair1, 'down');
const pair3 = drop(rest(turn(pair2, 'C1', 'down', 1)), 'A1');

const two = tray(`. . . . . . .  . . . . . . .  . . # . # . .  . . . . . . .  . . # . # . B  R . . . . . B  R R R . . B B`);
const trio = tray(`. . . . . G G  . . . . . . G  . . # . # . .  . . . . . . .  . . # . # . .  R . . . . . B  R R . . . B B`, ravi);
const quad = tray(`Y Y . . . G G  Y . . . . . G  . . # . # . .  . . . . . . .  . . # . # . .  R . . . . . B  R R . . . B B`, { players: 4, lockSize: 3 });
const count = (size: number, players: number) => ({ chip: `🔮 × ${each(size, players)}` });

const cases: LearnCase<KancheScene>[] = [
  {
    id: 'goal',
    icon: '🔒',
    title: '1 locked marble = 1 point',
    group: GROUPS.basic,
    count: LOCKED,
    steps: [
      { say: 'Red marbles are yours, blue ones are Asha’s. They roll when someone tilts the tray.', scene: start },
      { say: 'Bring 4 of yours side by side (3 if more than 2 play). Then they lock: see the gold rim.', scene: rest(won) },
      { say: 'Each locked marble gives you 1 point.', ...show(won, { roll: undefined }), pops: plus(won), sum: '4 marbles × 1 = 4', tone: 'good' },
      { say: 'Loose marbles give nothing. These 3 blue ones are not locked yet.', ...show(rest(won)), glow: squares('E4', 'D5', 'E5') },
      { say: 'When the game ends, the player with the most locked marbles wins.', ...show(rest(won)) },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: LOCKED,
    steps: [
      { say: 'First drop 1 marble on an empty square at the edge. Only the edge, not the middle.', ...show(start, { edges: true }) },
      { say: 'You tap this square. Your marble lands there.', ...show(dropped), tap: sq('B1') },
      { say: 'Now tap an arrow. The game shows where it would roll. Gold rings: these would lock.', ...show(dropped, { pick: 'down' }), tap: arrow('down') },
      { say: 'Tap the arrow again: the tray tilts, your marble rolls down and 4 lock.', ...play(won), tap: arrow('down'), sum: '4 × 1 = 4', tone: 'good' },
      { say: 'Now Asha drops and tilts, then you again. You can also swipe on the tray to tilt it.', ...play(turn(won, 'A1', 'down', 1)) },
    ],
  },
  {
    id: 'roll',
    icon: '🎱',
    title: 'How the marbles roll',
    group: GROUPS.basic,
    count: LOCKED,
    steps: [
      { say: 'You dropped a marble on the left. Now look at all marbles when you tilt.', ...show(row0) },
      { say: 'Tilt right: all loose marbles roll right, yours and Asha’s. The wall stops them.', ...play(row1), tap: arrow('right') },
      { say: 'Asha drops one and tilts down. A marble also stops when it hits another marble.', ...play(row2) },
      { say: 'You drop one and tilt down: 4 reds are side by side. They lock and never move again.', ...play(row3), sum: '4 × 1 = 4', tone: 'good' },
      { say: 'Asha tilts right. Her marble stops at your locked ones: they are a wall for everyone.', ...play(row4) },
    ],
  },
  {
    id: 'round',
    icon: '🗺️',
    title: 'The real tray and the end',
    group: GROUPS.basic,
    count: LOCKED,
    steps: [
      { say: 'The real tray has 7 × 7 squares and 4 stone pillars. You dropped a marble at the top.', scene: real },
      { say: 'You tilt down. Your marble stops at the pillar. Pillars never move.', scene: real1, tap: arrow('down') },
      { say: 'Asha drops one and tilts up. All have played once: that is 1 round (Chakkar).', scene: real2 },
      { say: `After ${each(7, 2)} rounds all marbles are used and the game ends. The most locked marbles wins.`, ...show(last), tone: 'good' },
    ],
  },
  {
    id: 'shape',
    icon: '🧩',
    title: 'What counts as a group',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: '4 or more side by side lock, in any shape: a corner, a square or a row.', scene: shapes, sum: '3 groups × 4 = 12' },
      { say: 'Here 2 and 2 touch only at a corner. That does not count, so nothing locks.', scene: corners, glow: squares('B2', 'B3', 'A4', 'A5') },
      { say: 'There is a gap between your reds: 2 and 2. You dropped a marble above it.', ...show(gap1) },
      { say: 'It rolls into the gap: 5 side by side. All 5 lock, and each one is 1 point.', ...play(tilt(gap1, 'down')), tap: arrow('down'), sum: '5 × 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'grow',
    icon: '🧲',
    title: 'More marbles join your group',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: 'Your 4 are locked. You dropped one more red above them.', ...show(four1) },
      { say: 'It touches your locked group, so it locks too. Now 1 marble alone is enough.', ...play(tilt(four1, 'down')), tap: arrow('down'), sum: '4 + 1 = 5', tone: 'good' },
      { say: 'Later: 2 of your loose reds are at the top. You drop a third one beside them.', ...show(far) },
      { say: 'All 3 roll down and join the group. Every marble that is joined to it locks.', ...play(tilt(far, 'down')), tap: arrow('down'), sum: '5 + 3 = 8', tone: 'good' },
    ],
  },
  {
    id: 'gift',
    icon: '🎁',
    title: 'A gift: points for Asha',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: 'Asha has 3 blue marbles together and 1 at the top. You dropped a red one.', ...show(gift), glow: squares('E1', 'E4', 'D5', 'E5') },
      { say: 'Tap the down arrow and look: red rings and 🎁 mean that you would lock them for Asha.', ...show(gift, { pick: 'down' }), tap: arrow('down') },
      { say: 'You tilt anyway: her 4 lock. The points go to Asha, because the marbles are hers.', ...play(tilt(gift, 'down')), tap: arrow('down'), sum: 'Asha: 4 × 1 = 4', tone: 'bad' },
      { say: 'Better: tap another arrow first. Tilt left has no red rings, so Asha gets nothing.', scene: { ...gift, pick: 'left' } },
    ],
  },
  {
    id: 'hers',
    icon: '🙌',
    title: 'Asha’s tilt can help you',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: 'Asha’s turn. She dropped a blue marble on the right and wants to tilt down.', ...show(hers), glow: squares('E3', 'B1') },
      { say: 'Her 4 lock. But your loose red rolls to your group and locks too: +1 for you.', ...play(tilt(hers, 'down', 1)), sum: 'You: 4 + 1 = 5', tone: 'good' },
      { say: 'It does not matter who tilts. The points go to the colour that locks.', ...show(rest(tilt(hers, 'down', 1))) },
    ],
  },
  {
    id: 'best',
    icon: '⚖️',
    title: 'Which arrow is the best?',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: 'Before you tilt, tap the arrows one by one and compare what each one does.', ...show(pick) },
      { say: 'Right: 5 of yours would lock, but also 4 of Asha’s.', ...show(pick, { pick: 'right' }), tap: arrow('right'), sum: 'You +5, Asha +4' },
      { say: 'Up: 5 of yours would lock, and none of Asha’s. That is better.', ...show(pick, { pick: 'up' }), tap: arrow('up'), sum: 'You +5, Asha 0' },
      { say: 'So tap Up again to tilt.', ...play(tilt(pick, 'up')), tap: arrow('up'), sum: '5 × 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'loose',
    icon: '🌪️',
    title: 'Loose marbles are not safe',
    group: GROUPS.points,
    count: LOCKED,
    steps: [
      { say: 'You have 3 reds side by side. 1 more and they lock. But now they are still loose.', ...show(loose), glow: squares('C4', 'B5', 'C5') },
      { say: 'Asha drops one and tilts right: your 3 roll apart. No points are lost, only your group.', ...play(turn(loose, 'A1', 'right', 1)), tone: 'bad' },
      { say: 'Locked marbles stay locked till the end. So your points never go down.', scene: rest(won), glow: squares('A4', 'A5', 'B5', 'C5') },
    ],
  },
  {
    id: 'after',
    icon: '⏳',
    title: 'First the tilt, then the lock',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: 'You dropped a red right beside your group. It is not locked yet: you must tilt first.', ...show(near), glow: squares('D5') },
      { say: 'Tilt up: it rolls away from your group. No lock and no point.', ...play(tilt(near, 'up')), tap: arrow('up'), tone: 'bad' },
      { say: 'Tilt down instead: it stays beside your group. Now it locks.', ...play(tilt(near, 'down')), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'undo',
    icon: '↩️',
    title: 'Change your square',
    group: GROUPS.special,
    steps: [
      { say: 'You have dropped a marble. But now you see a better square: the glowing one.', scene: { ...drop(start, 'D1'), undo: true }, glow: squares('B1') },
      { say: 'You have not tilted yet, so you may change. Tap Undo.', scene: { ...drop(start, 'D1'), undo: true, edges: true }, tap: UNDO },
      { say: 'Tap the better square: your marble moves there. After the tilt you cannot change it.', scene: { ...dropped, undo: true }, tap: sq('B1') },
    ],
  },
  {
    id: 'khatra',
    icon: '🟠',
    title: 'The orange glow (Khatra)',
    group: GROUPS.special,
    steps: [
      { say: 'Orange glow: one tilt can lock these marbles. Here Asha needs only a tilt to the left or right.', scene: { ...risk, khatra: true } },
      { say: 'Stop her: drop your marble in the gap between them.', scene: plug, tap: sq('C5') },
      { say: 'Then tilt down: your marble stays in the gap. The glow is gone.', scene: { ...tilt(plug, 'down'), khatra: true }, tap: arrow('down'), tone: 'good' },
      { say: 'If your own marbles glow, that is good: tilt the right way and take the points.', scene: { ...gap, khatra: true } },
    ],
  },
  {
    id: 'full',
    icon: '🚫',
    title: 'No empty square at the edge',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: 'All squares at the edge are full. You cannot drop a marble in this turn.', ...show(full, { live: true }) },
      { say: 'So you only tilt. One red joins your group: +1. The marble you could not drop is lost.', ...play({ ...tilt(full, 'up'), chip: '1 lost' }), tap: arrow('up'), sum: '4 + 1 = 5' },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: `A room can have a clock: ${TURN_SECONDS[0]}, ${TURN_SECONDS[1]} or ${TURN_SECONDS[2]} seconds for each turn.`, ...show(start, { edges: true, chip: `⏱️ ${TURN_TIMER.turnSec}` }) },
      // the move the server's stand-in makes here
      { say: 'Time is up? The game drops and tilts for you. It plays a good move.', ...play({ ...turn(start, 'B1', 'up'), chip: '⏱️ 0' }), sum: '4 × 1 = 4' },
      { say: `If you miss ${TURN_TIMER.missesToAway} turns in a row, you get only ${TURN_TIMER.awaySec} seconds, till you play again yourself.`, ...show(rest(turn(start, 'B1', 'up'), { chip: `⏱️ ${TURN_TIMER.awaySec}` })) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: 'Ravi plays too, with green. He has 3 locked marbles. Now he leaves the game.', ...show(three), glow: squares('E3', 'C5', 'D5', 'E5') },
      { say: 'His marbles turn grey and his points do not count. He is below all who stay.', ...show(grey), glow: squares('E3', 'C5', 'D5', 'E5') },
      { say: 'Grey marbles still roll and stop others. But they never lock again.', ...play(greyRolls) },
      { say: 'Asha leaves too: only you are left, so you win at once. If the host removed her, nobody would win.', ...show(alone), tone: 'good' },
    ],
  },
  {
    id: 'equal',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: 'Both have 8. Then the biggest group counts: yours has 8, Asha’s has 4. You win.', ...show(big), glow: squares('A3', 'B3', 'A4', 'B4', 'C4', 'A5', 'B5', 'C5'), tone: 'good' },
      { say: 'Equal groups too: 4 and 4. Then gifts do not count. Asha got 2 as gifts, so you win.', ...show(even), sum: 'You 8, Asha 6 + 🎁 2' },
      { say: 'Still equal? Then fewer lost marbles wins. After that, the one who plays later in the round.', ...show(even) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `2 players: 4 side by side lock. Each one has ${each(7, 2)} marbles.`, scene: { ...two, ...count(7, 2) } },
      { say: `3 players: only 3 side by side are enough. Each one has ${each(7, 3)} marbles.`, scene: { ...trio, ...count(7, 3) } },
      { say: `4 players: 3 side by side too. Each one has ${each(7, 4)} marbles.`, scene: { ...quad, ...count(7, 4) } },
      { say: 'Who starts? In the first game it is luck. In the next game, the one who came last.', scene: { ...realTray(7, true), edges: true } },
    ],
  },
  {
    id: 'pair',
    icon: '👯',
    title: 'Another grow rule: Pair',
    group: GROUPS.special,
    count: LOCKED,
    steps: [
      { say: 'A room can choose the rule Pair. You dropped a red above your locked group.', ...show(pair1) },
      { say: 'It touches the group but it does not lock. With Pair, 1 marble alone cannot join.', ...play(pair2), tap: arrow('down'), glow: squares('B4'), tone: 'bad' },
      { say: 'In your next turn you drop a second red.', ...show(pair3) },
      { say: 'Now 2 loose reds touch the group. Both lock together.', ...play(tilt(pair3, 'down')), tap: arrow('down'), sum: '4 + 2 = 6', tone: 'good' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: `Small tray: 6 × 6 squares, the pillars stand together. ${each(6, 2)} marbles each with 2 players.`, scene: realTray(6, true, count(6, 2)) },
      { say: `Big tray: 8 × 8 squares. ${each(8, 2)} marbles each with 2 players.`, scene: realTray(8, true, count(8, 2)) },
      { say: 'Pillars off: nothing stands in the middle, so marbles roll further.', scene: turn(realTray(7, false), 'C1', 'down') },
      { say: 'Marbles: Fewer gives each one 2 less, More gives 2 more. Lock size: always 3 or always 4.', scene: realTray(7, true, { chip: `🔮 × ${['fewer', 'auto', 'more'].map((m) => kancheSupplyOf(7, 2, true, m)).join(' / ')}` }) },
      { say: 'Tilt preview off: no rings before you tilt. Khatra glow off: no orange glow.', scene: dropped },
    ],
  },
];

const game: LearnGame<KancheScene> = {
  kind: 'kanche',
  goal: 'Lock the most marbles: get your colour side by side.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases,
  Board: KancheScenes,
};
export default game;
