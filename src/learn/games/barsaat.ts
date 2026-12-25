// Barsaat, case by case. Every number comes from the game's own rain rule (boards/barsaat.tsx)
import { BARSAAT_COLORS } from '../../games/barsaat/logic';
import { gameOpt, type BarsaatMode } from '../../types';
import { BarsaatScenes, rain, rainPops, sq, type BarsaatScene } from '../boards/barsaat';
import { GROUPS, type LearnCase, type LearnGame, type LearnRun } from '../types';

const RED = '#ff8a80';
const BLUE = '#7fd6ff';
const FARMING = 'The other mode: Baandh';
const EACH = 'Points in this rain';
const TOTAL = 'Total points';

/** water running along these squares, to a sea */
const water = (color: string, ...names: string[]): LearnRun => ({ path: names.map((n) => sq(n)), icon: '💧', color, off: 0.3 });
const toYou = water(RED, 'C3', 'D3', 'D4', 'D5', 'C5', 'B5', 'A5');
const toAsha = water(BLUE, 'C3', 'D3', 'D4', 'D5', 'E5', 'F5', 'G5');
const RIVER = ['C3', 'D3', 'D4', 'D5'];
const RED_SEA = ['A1', 'B1', 'C1', 'D1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'B7', 'C7', 'D7'].map((n) => sq(n));

const start: BarsaatScene = {};
const even: BarsaatScene = { h: { C5: 3 } };
const mine: BarsaatScene = { h: { C5: 2 } };
const f = (n: string) => sq(n, 5);
const MY_FIELDS = ['B2', 'C2', 'B3'].map(f);

const cases: LearnCase<BarsaatScene>[] = [
  {
    id: 'goal',
    icon: '🌧️',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: EACH,
    steps: [
      { say: 'This is an island. The number is the height: 9 is a high hill, 1 is low.', scene: start, glow: [sq('C2'), sq('B5')] },
      { say: 'The red sea is yours. The blue sea is Asha’s.', scene: start, glow: RED_SEA },
      {
        say: 'It rains after every round. Water always runs to the lowest square beside it, down to a sea.',
        scene: start,
        runs: [toAsha, water(RED, 'C4', 'B4', 'A4'), water(BLUE, 'E3', 'F3', 'G3'), water(RED, 'C6', 'B6', 'A6')],
      },
      { say: 'Every square whose water reaches your sea gives you 1 point.', scene: start, pops: rainPops(start), score: rain(start), sum: '11 squares × 1 = 11' },
    ],
  },
  {
    id: 'move',
    icon: '✋',
    title: 'What you do in a round',
    group: GROUPS.basic,
    steps: [
      { say: 'Everyone secretly picks one square and one of 3 actions.', scene: start, tap: sq('C5') },
      { say: 'Khodo: dig. The square goes 1 lower.', scene: { h: { C5: 3 }, marks: { C5: '−1' } }, sum: '4 − 1 = 3' },
      { say: 'Mitti daalo: put mud. The square goes 1 higher.', scene: { h: { C5: 5 }, marks: { C5: '+1' } }, sum: '4 + 1 = 5' },
      { say: 'Baandh: a dam. 3 higher, but only once in the whole game.', scene: { h: { C5: 7 }, marks: { C5: '+3' } }, sum: '4 + 3 = 7' },
      { say: 'Press Lock in. When all are ready, all actions happen together. Then it rains.', scene: { h: { C5: 3, E3: 7 }, marks: { C5: '−1', E3: '−1' } }, runs: [toYou, toAsha] },
    ],
  },
  {
    id: 'total',
    icon: '🧮',
    title: 'Points add up every round',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'Round 1: 11 squares run to you, 14 to Asha.', scene: start, pops: rainPops(start), score: [11, 14] },
      { say: 'Round 2: you dug here, so 13 squares run to you now.', scene: { ...even, marks: { C5: '−1' } }, pops: rainPops(even), score: [24, 26], sum: '11 + 13 = 24' },
      { say: 'Round 3: you dug again. Now 15. You are ahead!', scene: { ...mine, marks: { C5: '−1' } }, pops: rainPops(mine), score: [39, 36], sum: '11 + 13 + 15 = 39', tone: 'good' },
      { say: 'After 10 rounds the most points wins. With 4 or 5 players it is 8 rounds.', scene: mine, score: [39, 36] },
    ],
  },
  {
    id: 'dig',
    icon: '⛏️',
    title: 'Khodo: pull a river to you',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'This river can leave on 2 sides. Asha’s side is 3, yours is 4. Water takes the lower one.', scene: start, runs: [toAsha], glow: [sq('C5'), sq('E5')], score: rain(start) },
      { say: 'Dig your side: 4 becomes 3. Both sides are equal, so you share the river.', scene: { ...even, marks: { C5: '−1' } }, tap: sq('C5'), runs: [toYou, toAsha], score: rain(even), sum: '4 squares ÷ 2 = 2 more', tone: 'good' },
      { say: 'Dig again: 3 becomes 2. Your side is lower, so the whole river is yours.', scene: { ...mine, marks: { C5: '−1' } }, tap: sq('C5'), runs: [toYou], score: rain(mine), sum: '11 + 4 = 15 every round', tone: 'good' },
    ],
  },
  {
    id: 'pile',
    icon: '🪣',
    title: 'Mitti: turn it away from Asha',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'Both sides are 3. You and Asha share this river.', scene: even, runs: [toYou, toAsha], score: rain(even) },
      { say: 'Put mud on her side: 3 becomes 4. Now all the water turns to you.', scene: { h: { C5: 3, E5: 4 }, marks: { E5: '+1' } }, tap: sq('E5'), runs: [toYou], score: rain({ h: { C5: 3, E5: 4 } }), sum: '13 + 2 = 15', tone: 'good' },
      { say: 'So there are 2 ways to win a river: make your side lower, or the other side higher.', scene: { h: { C5: 3, E5: 4 } }, glow: [sq('C5'), sq('E5')], score: rain({ h: { C5: 3, E5: 4 } }) },
    ],
  },
  {
    id: 'dam',
    icon: '🚧',
    title: 'Baandh: the big move',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'Asha’s side is 3, yours is 4. One dig would only share the river.', scene: start, runs: [toAsha], score: rain(start) },
      { say: 'A dam on her side: 3 becomes 6. The whole river turns to you at once.', scene: { h: { E5: 6 }, marks: { E5: '+3' } }, tap: sq('E5'), runs: [toYou], score: rain({ h: { E5: 6 } }), sum: '11 + 4 = 15', tone: 'good' },
      { say: 'You have only one dam in a game. Keep it for a big river.', scene: { h: { E5: 6 } }, score: rain({ h: { E5: 6 } }) },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'How you lose points',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'The river is yours now: 15 points in every rain.', scene: mine, runs: [toYou], score: rain(mine) },
      { say: 'Asha builds a dam on your side: 2 becomes 5. The river goes to her.', scene: { h: { C5: 5 }, marks: { C5: '+3' } }, runs: [toAsha], score: rain({ h: { C5: 5 } }), sum: '15 − 4 = 11', tone: 'bad' },
      { say: 'Points you already have stay. You only get fewer in the next rains.', scene: { h: { C5: 5 } }, score: rain({ h: { C5: 5 } }) },
    ],
  },
  {
    id: 'waste',
    icon: '🤷',
    title: 'A move that gives nothing',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'Squares at the edge always drop into the sea beside them.', scene: start, runs: [water(RED, 'B3', 'A3'), water(RED, 'C2', 'C1'), water(BLUE, 'F4', 'G4'), water(BLUE, 'E6', 'E7')], score: rain(start) },
      { say: 'You dig here: 6 becomes 5. No water turns, so you get nothing more.', scene: { h: { B2: 5 }, marks: { B2: '−1' } }, tap: sq('B2'), score: rain({ h: { B2: 5 } }), sum: '11 + 0 = 11', tone: 'bad' },
      { say: 'The game shows what you would get before you lock in. White rings mark squares that change side.', scene: { ...even, marks: { C5: '−1' } }, glow: RIVER.map((n) => sq(n)), score: rain(even) },
    ],
  },
  {
    id: 'half',
    icon: '½',
    title: 'Why there are half points',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'Both sides are equal, so the water of these 4 squares goes half to you, half to Asha.', scene: even, runs: [toYou, toAsha], glow: RIVER.map((n) => sq(n)) },
      { say: 'Each of these squares gives ½ to both.', scene: even, pops: rainPops(even, RIVER), score: rain(even), sum: '4 × ½ = 2 points each' },
      { say: 'Three equal ways give one third each. That is why you may see 28.3 points.', scene: even, score: rain(even) },
    ],
  },
  {
    id: 'lake',
    icon: '🔵',
    title: 'A hole becomes a lake',
    group: GROUPS.special,
    count: EACH,
    steps: [
      { say: 'This square is 3 and everything around it is higher. Water cannot leave: a lake.', scene: { h: { D4: 3 } }, glow: [sq('D4')] },
      { say: 'It fills like a cup, then runs over its lowest side: the 5 below it.', scene: { h: { D4: 3 } }, runs: [toAsha], score: rain({ h: { D4: 3 } }) },
      { say: 'So a lake counts for the sea its water runs over to. Here that is Asha’s.', scene: { h: { D4: 3 } }, glow: RIVER.map((n) => sq(n)), score: rain({ h: { D4: 3 } }) },
    ],
  },
  {
    id: 'same',
    icon: '🤝',
    title: 'Two players pick the same square',
    group: GROUPS.special,
    steps: [
      { say: 'You dig this square. Asha puts mud on the same one.', scene: { marks: { C5: '−1 +1' } }, glow: [sq('C5')] },
      { say: 'Both count, so nothing changes.', scene: start, glow: [sq('C5')], sum: '4 − 1 + 1 = 4' },
      { say: 'If you both dig it, it goes 2 lower.', scene: { ...mine, marks: { C5: '−2' } }, sum: '4 − 1 − 1 = 2' },
    ],
  },
  {
    id: 'rock',
    icon: '🪨',
    title: 'Changed 3 times: rock',
    group: GROUPS.special,
    steps: [
      { say: 'The dots show how often a square was changed. This one: 2 times.', scene: { h: { C5: 2 }, changes: { C5: 2 } }, glow: [sq('C5')] },
      { say: 'The 3rd change turns it to rock. Nobody can change it any more.', scene: { h: { C5: 1 }, changes: { C5: 3 } }, glow: [sq('C5')] },
      { say: 'So make the last change on your river yourself: then nobody can block it there.', scene: { h: { C5: 1 }, changes: { C5: 3 } }, runs: [toYou], tone: 'good' },
    ],
  },
  {
    id: 'limits',
    icon: '📏',
    title: 'Lowest 0, highest 9',
    group: GROUPS.special,
    steps: [{ say: 'A square never goes below 0 or above 9. Mud on a 9 changes nothing.', scene: start, glow: ['C2', 'D2', 'B3', 'C4'].map((n) => sq(n)), sum: '9 + 1 stays 9' }],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [{ say: 'You have 20 seconds in every round. If you do not lock in, a simple move is made for you.', scene: start }],
  },
  {
    id: 'seas',
    icon: '🎨',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'With 2 players each of you has 2 seas. Both of yours count.', scene: { seas: 'four' }, pops: rainPops({ seas: 'four' }), score: rain({ seas: 'four' }) },
      { say: 'With 3, 4 or 5 players each has one sea. The island is bigger.', scene: { seas: 'three' }, pops: rainPops({ seas: 'three' }), score: rain({ seas: 'three' }) },
      { say: 'In 2 vs 2, partners have the same colour and their points are added.', scene: { seas: 'four' } },
    ],
  },
  {
    id: 'end',
    icon: '🏆',
    title: 'Who wins',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'After the last rain the most points wins.', scene: mine, score: [132, 118], tone: 'good' },
      { say: 'Equal points share the place.', scene: mine, score: [125, 125] },
      { say: 'If a player leaves, their sea stays but they get no more points.', scene: mine, score: [125, 60] },
    ],
  },
  {
    id: 'farm',
    icon: '🌾',
    title: 'Keep water on your fields',
    group: FARMING,
    count: 'Water on the fields',
    steps: [
      { say: 'In this mode the red squares are your fields and the blue ones are Asha’s.', scene: { farm: true }, glow: MY_FIELDS },
      { say: 'Water runs off the edge. It stays only where everything around is higher.', scene: { farm: true }, runs: [{ path: [f('B3'), f('A3')], icon: '💧', color: BLUE, off: 0.3 }], glow: [f('A3')] },
      { say: 'Your lowest wall is 2 and your fields are 1. So the water is 1 deep on each.', scene: { farm: true }, pops: MY_FIELDS.map((at) => ({ at, text: '+1', seat: 0 })), score: rain({ farm: true }), sum: '3 fields × 1 = 3' },
      { say: 'Drop a mud block on the low wall: 2 becomes 3. Now the water is 2 deep.', scene: { farm: true, h: { A3: 3 }, marks: { A3: '+1' } }, tap: f('A3'), pops: MY_FIELDS.map((at) => ({ at, text: '+1', seat: 0 })), score: rain({ farm: true, h: { A3: 3 } }), sum: '3 fields × 2 = 6', tone: 'good' },
    ],
  },
  {
    id: 'spoil',
    icon: '😈',
    title: 'Others can spoil your water',
    group: FARMING,
    count: 'Water on the fields',
    steps: [
      { say: 'Your 3 fields hold 6.', scene: { farm: true, h: { A3: 3 } }, score: rain({ farm: true, h: { A3: 3 } }), sum: '2 + 2 + 2 = 6' },
      { say: 'Asha drops a block on your field: 1 becomes 2. There is less room for water.', scene: { farm: true, h: { A3: 3, B2: 2 }, marks: { B2: '+1' } }, pops: [{ at: f('B2'), text: '−1', seat: 0 }], score: rain({ farm: true, h: { A3: 3, B2: 2 } }), sum: '1 + 2 + 2 = 5', tone: 'bad' },
    ],
  },
  {
    id: 'monsoon',
    icon: '🌧️',
    title: 'Points come 3 times',
    group: FARMING,
    count: TOTAL,
    steps: [
      { say: 'After round 3 the first monsoon counts the water on your fields.', scene: { farm: true, h: { A3: 3 } }, score: [6, 3], sum: '6 × 1 = 6' },
      { say: 'After round 6 it counts double.', scene: { farm: true, h: { A3: 3 } }, score: [18, 9], sum: '6 + (6 × 2) = 18' },
      { say: 'After round 8, the last one, it counts 3 times. The most points wins.', scene: { farm: true, h: { A3: 3 } }, score: [36, 18], sum: '18 + (6 × 3) = 36', tone: 'good' },
    ],
  },
  {
    id: 'fields',
    icon: '🚩',
    title: 'Pick fields, then drop blocks',
    group: FARMING,
    steps: [
      { say: 'First everyone picks fields, one by one: 3 each (2 each with 5 players). Low squares hold more water.', scene: { farm: true, bare: true }, tap: f('B2') },
      { say: 'Then in every round you secretly drop 2 mud blocks. Both can go on one square.', scene: { farm: true, h: { A3: 4 }, marks: { A3: '+2' } }, sum: '2 + 1 + 1 = 4' },
      { say: 'The player in last place drops 3 blocks, so nobody is out of the game early.', scene: { farm: true } },
    ],
  },
];

const game: LearnGame<BarsaatScene> = {
  kind: 'barsaat',
  goal: 'Bring the rain of as many squares as you can to your own sea.',
  seats: [
    { name: 'You', color: BARSAAT_COLORS[0] },
    { name: 'Asha', color: BARSAAT_COLORS[1] },
    { name: 'Ravi', color: BARSAAT_COLORS[2] },
  ],
  cases,
  first: (config) => (gameOpt<BarsaatMode>(config, 'mode') === 'baandh' ? 'farm' : undefined),
  Board: BarsaatScenes,
};
export default game;
