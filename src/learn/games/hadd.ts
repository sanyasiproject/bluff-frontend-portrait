// Hadd, case by case. Every turn and every point comes from the game's own rules (boards/hadd.tsx)
import { HADD_COLORS } from '../../games/hadd/bits';
import { HADD_LOCK_MS, HADD_TURNS } from '../../types';
import { field, HaddScenes, NAMES, piece, points, realField, signs, spot, sq, starts, turn, type HaddScene, type Spot } from '../boards/hadd';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const NOW = 'Points now';

/** a field as it is now, with everyone's points */
const show = (scene: HaddScene, more?: Partial<HaddScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** the field after a turn: what each square gave or took flies to the points */
const play = (from: HaddScene, to: HaddScene) => ({ scene: to, pops: signs(from, to), score: points(to) });
/** a sign that stays on a square */
const sign = (name: string, text: string, where?: Spot): LearnPop => ({ at: spot(name, where), text });

// your three squares are at level 1, 2 and 3; Asha's 4 is beside them
const start = field('y1 .  a1 a3   y2 y3 a2 .    .  .  .  .   .  .  .  .', ['B2', 'D1']);
const bare = { ...start, pos: [-1, -1] };
const first = turn(start, 'A3', 'D2');
const took = turn(start, 'A3');
const strong = turn(took, 'A2');
const chipped = turn(strong, 'C2');
const taken = turn(chipped, 'C2');
const step = turn(start, 'B3');

const weak = field('y1 .  a1 a3   y1 y3 a2 .    .  .  .  .   .  .  .  .', ['B2', 'D1']);
const two = turn(weak, 'A2');
const three = turn(two, 'A2');
const top = turn(three, 'A2');

const near = field('y1 .  a1 a3   y2 y3 a1 .    .  .  .  .   .  .  .  .', ['B2', 'D1']);
const best = turn(near, 'C2');

// Asha's 5 is at level 3
const wall = field('y1 .  .  .    y2 y1 .  a1   .  y1 a3 a2  .  .  .  .', ['B3', 'D3']);
const wall2 = turn(wall, 'C3');
const wall1 = turn(wall2, 'C3');
const wall0 = turn(wall1, 'C3');

// your 5 is beside Asha's piece
const raid = field('.  .  .  .    .  y3 .  a1   .  y1 y2 a2  .  .  .  a1', ['B2', 'D3']);
const raid1 = turn(raid, '', 'C3');
const raid0 = turn(raid1, '', 'C3');

// the empty 5 between you and Asha
const meet = field('y1 .  a1 a3   y2 y3 a2 .    .  y1 .  .   .  .  .  .', ['B3', 'C2']);
const third = field('y2 .  .  .    y1 r2 a1 .    .  r1 a2 .   .  .  .  .', ['A2', 'C2', 'B3'], { key: 'third' });
const saved = turn(raid1, 'C3', 'C3');
const hers = turn(saved, 'D3', 'D3');

const guard = field('y1 .  a1 a3   y2 y3 a2 .    .  .  .  .   .  .  .  .', ['A2', 'C2']);
const guard1 = turn(guard, 'C2', 'D2');
const guard2 = turn(guard1, 'C2');

const swap = field('y1 .  .  .    y2 y2 a1 .    .  y1 a2 a1  .  .  .  .', ['B2', 'C3']);
const swapped = turn(swap, 'C2', 'B3');

const cut = field('y2 .  .  .    a1 a2 a2 .    y1 .  .  .   .  .  .  .', ['A3', 'B2']);
const joined = turn(cut, 'A2');

const trio = field('y1 .  a1 a3   y2 y3 a2 .    r1 .  .  .   r2 r1 .  .', ['B2', 'D1', 'A4']);
const gone = { ...trio, pos: [trio.pos[0], trio.pos[1], -1] };
const alone = { ...turn(gone, 'A3'), pos: [turn(gone, 'A3').pos[0], -1, -1] };

const equal = field('y2 .  a1 a3   y1 .  a2 .    y1 y3 .  .   .  .  .  .', ['A3', 'C2'], { key: 'equal' });
const same = field('y2 .  a1 a3   y2 y1 a2 .    .  .  .  .   .  .  .  .', ['B2', 'C2'], { key: 'same' });

const duo = field('y2 y1 .  a2   .  r1 a1 a1   r2 r1 .  m1  .  .  m2 .', ['A1', 'D1', 'A3', 'C4'], { teams: true });
const duo1 = turn(duo, 'B2');
const duo2 = turn(duo1, 'A2', '', 'A2');

const cases: LearnCase<HaddScene>[] = [
  {
    id: 'goal',
    icon: '🌾',
    title: 'Sacks × level = points',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'The big number is how many sacks of grain a square has: 1 to 5.', scene: bare, glow: [sq('A2'), sq('B3')] },
      { say: 'Here you are red and Asha is blue. The other squares are nobody’s yet.', scene: bare, glow: [sq('A1'), sq('A2'), sq('B2')] },
      { say: 'The small bars are the level: 1, 2 or 3. The sacks count that many times.', scene: bare, pops: [sign('A1', '×1', 'bar'), sign('A2', '×2', 'bar'), sign('B2', '×3', 'bar')] },
      { say: 'So this square gives you 10 points.', scene: bare, glow: [sq('A2')], pops: signs(null, bare, ['A2']), score: [10], sum: '5 sacks × level 2 = 10', tone: 'good' },
      { say: 'Add up all your squares. The most points at the end wins.', scene: bare, pops: signs(null, bare).filter((p) => p.text !== '+10'), score: points(bare), sum: '10 + 3 + 6 = 19' },
    ],
  },
  {
    id: 'turn',
    icon: '🤫',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'You have one piece: the round Y. In every turn you pick 1 gold square for it.', ...show(start, { reach: true }), glow: [piece(0)] },
      { say: 'Tap a square and press Lock in. Asha picks too. Nobody sees the other’s pick.', ...show(start, { lock: 'A3' }), tap: sq('A3'), pops: [sign('D1', '?')] },
      { say: 'When all are ready, all picks happen at the same moment.', ...play(start, first), tone: 'good' },
      { say: `Then the next turn starts. After ${HADD_TURNS[2]} turns the most points wins.`, ...show(first, { reach: true }) },
    ],
  },
  {
    id: 'moves',
    icon: '✋',
    title: '3 things a pick can do',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'It depends on whose square you pick: nobody’s, your own or Asha’s.', ...show(start), glow: [sq('A3'), sq('A2'), sq('C2')] },
      { say: 'Nobody’s square: your piece goes there. It becomes yours, at level 1.', ...play(start, took), tap: sq('A3'), sum: '4 × 1 = 4', tone: 'good' },
      { say: 'Your own square: your piece goes there. 1 level up, 3 at most.', ...play(took, strong), tap: sq('A2'), sum: '5 × 3 = 15', tone: 'good' },
      { say: 'Asha’s square: 1 level down, so she loses points. Your piece stays.', ...play(strong, chipped), tap: sq('C2'), sum: 'Her square: 8 − 4 = 4', tone: 'good' },
      { say: 'At level 1 one more pick takes it. Your piece goes there and it is yours.', ...play(chipped, taken), tap: sq('C2'), sum: '4 × 1 = 4', tone: 'good' },
    ],
  },
  {
    id: 'reach',
    icon: '🧭',
    title: 'Where you may go',
    group: GROUPS.basic,
    steps: [
      { say: 'You may go to all your squares that are joined to your piece, near or far.', scene: start, glow: [sq('A1'), sq('A2'), sq('B2')] },
      { say: 'And 1 step outside your land: up, down, left or right.', scene: start, glow: [sq('B1'), sq('A3'), sq('B3'), sq('C2')] },
      { say: 'Not cornerwise. This 5 touches your land only at a corner, so it is not gold.', scene: { ...start, reach: true }, glow: [sq('C3')] },
      { say: 'Take the square between first. Now the 5 is gold too.', scene: { ...step, reach: true }, tap: sq('B3') },
    ],
  },
  {
    id: 'claim',
    icon: '🌱',
    title: 'Claim: take an empty square',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'An empty square gives you its sacks × 1. Which one is best here?', ...show(start, { reach: true }), pops: [sign('B1', '+2'), sign('A3', '+4'), sign('B3', '+1')] },
      { say: 'The 4. It is yours now, at level 1.', ...play(start, took), tap: sq('A3'), sum: '19 + 4 = 23', tone: 'good' },
      { say: 'Your land is bigger now, so you can also reach new squares.', ...show(took, { reach: true }), glow: [sq('A4')] },
    ],
  },
  {
    id: 'fortify',
    icon: '🧱',
    title: 'Fortify: 1 level up',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Your 5 is at level 1. It gives you 5 points.', ...show(weak), glow: [sq('A2')], sum: '5 × 1 = 5' },
      { say: 'Pick it: level 2. The 5 sacks count 2 times now.', ...play(weak, two), tap: sq('A2'), sum: '5 × 2 = 10', tone: 'good' },
      { say: 'Pick it again: level 3. Now they count 3 times.', ...play(two, three), tap: sq('A2'), sum: '5 × 3 = 15', tone: 'good' },
      { say: 'Level 3 is the highest. One more pick there gives nothing.', ...play(three, top), tap: sq('A2'), sum: '15 + 0 = 15', tone: 'bad' },
    ],
  },
  {
    id: 'chip',
    icon: '🔨',
    title: 'Chip, then capture',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Asha’s 5 is at level 3. It gives her 15 points.', ...show(wall), glow: [sq('C3')], sum: '5 × 3 = 15' },
      { say: 'Chip it: level 3 becomes 2. She loses 5. Your piece stays where it was.', ...play(wall, wall2), tap: sq('C3'), sum: '5 × 2 = 10', tone: 'good' },
      { say: 'Chip it again: level 2 becomes 1. She loses 5 more. You still get nothing.', ...play(wall2, wall1), tap: sq('C3'), sum: '5 × 1 = 5', tone: 'good' },
      { say: 'The third pick captures it. It is yours, at level 1.', ...play(wall1, wall0), tap: sq('C3'), sum: '5 × 1 = 5', tone: 'good' },
      { say: 'Level 3 needs 3 picks, level 2 needs 2, level 1 only 1.', ...show(wall0) },
    ],
  },
  {
    id: 'best',
    icon: '⚖️',
    title: 'Which pick is the best?',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Count first. The empty 4 gives you 4. One more level on your 5 gives you 5.', ...show(near), pops: [sign('A3', '+4'), sign('A2', '+5')] },
      { say: 'Asha’s 4 is at level 1. Take it: 4 more for you and 4 less for her.', ...show(near), pops: [sign('C2', '+4'), sign('C2', '−4', 'low')], sum: '4 + 4 = 8' },
      { say: 'That is the best pick here.', ...play(near, best), tap: sq('C2'), tone: 'good' },
      { say: 'Tap a square and the game shows its points for you, before you lock in.', ...show(best) },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'You lose points',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'This 5 at level 2 is your best square. But Asha’s piece is beside it.', ...show(raid, { picks: [[1, 'C3']] }), glow: [sq('C3')], sum: '5 × 2 = 10' },
      { say: 'Asha picks it: level 1. You lose 5 points.', ...play(raid, { ...raid1, picks: [[1, 'C3']] }), sum: '5 × 1 = 5', tone: 'bad' },
      { say: 'She picks it again and takes it. You lose 5 more and she gets 5.', ...play(raid1, raid0), sum: '12 − 5 = 7', tone: 'bad' },
      { say: 'Points are not kept. Only the squares you have now count.', ...show(raid0), glow: [sq('B2'), sq('B3')], sum: '6 + 1 = 7' },
    ],
  },
  {
    id: 'same',
    icon: '💥',
    title: 'Both pick one empty square',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'You and Asha both want this empty 5. Both of you lock it in.', ...show(meet, { picks: [[0, 'C3'], [1, 'C3']] }), glow: [sq('C3')] },
      { say: 'The same square: both bounce back. Nobody gets it and the turn is gone.', ...play(meet, turn(meet, 'C3', 'C3')), pops: [sign('C3', '💥', 'hit')], tone: 'bad' },
      { say: 'It is the same if you both pick Ravi’s square: you both bounce, he loses nothing.', scene: { ...third, picks: [[0, 'B2'], [1, 'B2']] }, pops: [sign('B2', '💥', 'hit')] },
    ],
  },
  {
    id: 'own',
    icon: '🏠',
    title: 'Both pick your square',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Asha wants to take your 5. In the same turn you pick it too.', ...show(raid1, { fx: undefined, picks: [[0, 'B3', 'C3'], [1, 'C3']] }), glow: [sq('C3')] },
      { say: 'It is yours, so only Asha bounces back. You get in: 1 level up.', ...play(raid1, saved), pops: [...signs(raid1, saved), sign('D3', '💥')], sum: '5 × 2 = 10', tone: 'good' },
      { say: 'Next turn: both of you pick Asha’s 3, where her piece stands.', ...show(saved, { picks: [[0, 'D3']] }), glow: [sq('D3')] },
      { say: 'This time you bounce back, and her square goes 1 level up.', ...play(saved, hers), pops: [...signs(saved, hers), sign('C3', '💥')], sum: '3 × 3 = 9', tone: 'bad' },
    ],
  },
  {
    id: 'guard',
    icon: '🛡️',
    title: 'A piece guards its square',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Asha’s piece stands on this 4. Nobody can hurt a square while a piece stands on it.', ...show(guard), glow: [sq('C2')] },
      { say: 'You pick it and she moves away. Still blocked: she was there when the turn began.', ...play(guard, guard1), pops: [...signs(guard, guard1), sign('C2', '🛡️')], tap: sq('C2'), tone: 'bad' },
      { say: 'Now nobody stands there. Pick it again: this time it works.', ...play(guard1, guard2), tap: sq('C2'), sum: 'Her square: 8 − 4 = 4', tone: 'good' },
      { say: 'Your piece guards your square too. Let it stand on your best one.', ...show(guard2), glow: [sq('A2')] },
    ],
  },
  {
    id: 'both',
    icon: '⚔️',
    title: 'Both attack at once',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'You pick Asha’s 4. In the same turn she picks your 1.', ...show(swap, { picks: [[0, 'C2'], [1, 'B3']] }) },
      { say: 'Both picks count. Nobody is first. You win a 4 and lose a 1.', ...play(swap, swapped), sum: '18 + 4 − 1 = 21', tone: 'good' },
    ],
  },
  {
    id: 'cut',
    icon: '✂️',
    title: 'Your land is cut in two',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Asha took the square in the middle. Now your land is in 2 parts.', ...show(cut), glow: [sq('A1'), sq('A3')] },
      { say: 'You cannot go to the other part. But it still gives you points.', ...show(cut, { reach: true }), glow: [sq('A1')], sum: '6 + 4 = 10' },
      { say: 'Take the middle back. Your land is one again: go anywhere in it.', ...play(cut, joined), scene: { ...joined, reach: true }, tap: sq('A2'), sum: '10 + 5 = 15', tone: 'good' },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: `You have ${HADD_LOCK_MS / 1000} seconds in every turn. When all have locked in, nobody waits for the clock.`, ...show(start, { reach: true }) },
      { say: 'No pick in time? The game makes a simple one for you. Here it takes the empty 4.', ...play(start, took) },
      { say: 'After Lock in you cannot change your pick.', ...show(took, { lock: 'B3' }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'Someone leaves',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Ravi plays too and has 11 points. Now he leaves the game.', ...show(trio), glow: [piece(2)] },
      { say: 'His piece goes away. His squares stay, but no piece guards them.', ...show(gone), glow: [sq('A3'), sq('A4'), sq('B4')] },
      { say: 'You can chip and take them. At the end he is below all who stayed.', ...play(gone, turn(gone, 'A3')), tap: sq('A3'), tone: 'good' },
      { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', ...show(alone) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `2 players: 8 × 8 squares and ${HADD_TURNS[2]} turns. Everyone starts with 1 square at level 1.`, scene: realField(2), glow: starts(2) },
      { say: `3 players: 8 × 8 squares and ${HADD_TURNS[3]} turns. The numbers around every start are the same.`, scene: realField(3), glow: starts(3) },
      { say: `4 players: 9 × 9 squares and ${HADD_TURNS[4]} turns.`, scene: realField(4), glow: starts(4) },
      { say: '5 players: the same, but one starts in the middle, where each square has only 1 sack.', scene: realField(5), glow: starts(5).slice(4) },
    ],
  },
  {
    id: 'end',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Both have 18 points. Then more squares wins: you have 4, Asha has 3. You win.', ...show(equal), glow: ['A1', 'A2', 'A3', 'B3'].map(sq), tone: 'good' },
      { say: 'Here both have 18 points and 3 squares. Then you share the first place.', ...show(same), glow: ['A1', 'A2', 'B2', 'C1', 'D1', 'C2'].map(sq) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as partners',
    group: GROUPS.special,
    count: 'Points of each team',
    steps: [
      { say: 'You and Ravi are partners with one colour. Your points are added.', ...show(duo), glow: [piece(0), piece(2)], sum: '8 + 11 = 19' },
      { say: 'His land is your land too: you may go through it and 1 step outside it.', ...show(duo, { reach: true }) },
      { say: 'You may fortify his square too. Your team gets the points.', ...play(duo, duo1), tap: sq('B2'), sum: '19 + 2 = 21', tone: 'good' },
      { say: 'Do not pick the same empty square: partners bounce back too.', ...play(duo1, { ...duo2, picks: [[0, 'A2'], [2, 'A2']] }), pops: [sign('A2', '💥', 'hit')], tone: 'bad' },
      { say: 'If Ravi leaves, you play on alone and may still use his land.', ...show({ ...duo2, pos: duo2.pos.map((p, seat) => (seat === 2 ? -1 : p)), reach: true }) },
    ],
  },
];

const game: LearnGame<HaddScene> = {
  kind: 'hadd',
  goal: 'Have the most points at the end. Every square of yours gives sacks × level.',
  seats: NAMES.map((name, i) => ({ name, color: HADD_COLORS[i] })),
  // a new case starts with its pieces in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  Board: HaddScenes,
};
export default game;
