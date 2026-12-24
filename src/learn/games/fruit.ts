// Fruit Slice Duel, case by case. Times, points and slow swords are the server's own (tested by replaying them there)
import { COLORS, FruitScenes, ITEM, NAMES, STRIKE, TIMES, card, fruitAt, type FruitScene } from '../boards/fruit';
import { GROUPS, type LearnGame, type LearnStep } from '../types';

type Step = LearnStep<FruitScene>;
const READY = 'Get ready…';
/** points that fly from the plate to a player */
const gain = (points: number, seat: number): Pick<Step, 'pops' | 'tone'> => ({ pops: [{ at: ITEM, text: `+${points}`, seat, tone: 'good' }], tone: seat === 0 ? 'good' : 'bad' });

const basic: LearnGame<FruitScene>['cases'] = [
  {
    id: 'fast',
    icon: '⚔️',
    title: 'The fastest takes the fruit',
    group: GROUPS.basic,
    steps: [
      { say: 'The red sword is yours, the blue one is Asha’s. Both play at the same time, after 3, 2, 1.', scene: { key: 'fast', words: '3' }, score: [0, 0], glow: [card(0), card(1)] },
      { say: 'An apple comes up on the plate. Tap Strike as fast as you can!', scene: { key: 'fast', nr: '1 / 15', item: 'apple', button: 'ready' }, score: [0, 0], glow: [ITEM] },
      { say: 'You need 0.31 seconds, Asha 0.42. You are faster: the apple is yours, 1 point.', tap: STRIKE, scene: { key: 'fast', nr: '1 / 15', item: 'apple', cut: 0, hit: [1], times: [310, 420] }, score: [1, 0], ...gain(1, 0) },
      { say: 'Then the next item comes. The most points after the last item win.', scene: { key: 'fast', nr: '2 / 15', item: 'orange', button: 'ready' }, score: [1, 0] },
    ],
  },
  {
    id: 'wait',
    icon: '⏳',
    title: 'Wait for the fruit',
    group: GROUPS.basic,
    steps: [
      { say: 'The plate is empty: wait. How long it takes is different every time.', scene: { key: 'wait', nr: '1 / 15', words: READY }, score: [0, 0] },
      { say: 'You tap now? Too early! Nothing happens, and you lose nothing.', tap: STRIKE, scene: { key: 'wait', nr: '1 / 15', words: READY, button: 'early' }, score: [0, 0] },
      { say: 'The banana is there. Now tap!', scene: { key: 'wait', nr: '2 / 15', item: 'banana', button: 'ready' }, score: [0, 0], glow: [ITEM] },
      { say: '0.34 seconds, faster than Asha: the banana is yours.', tap: STRIKE, scene: { key: 'wait', nr: '2 / 15', item: 'banana', cut: 0, hit: [1], times: [340, 410] }, score: [1, 0], ...gain(1, 0) },
      { say: 'Do not guess: a tap in the first 0.11 seconds does not count.', scene: { key: 'wait', nr: '3 / 15', item: 'grapes', button: 'early' }, score: [1, 0] },
    ],
  },
  {
    id: 'magnet',
    icon: '🧲',
    title: 'Never cut the magnet',
    group: GROUPS.basic,
    steps: [
      { say: 'Sometimes a magnet comes up, not a fruit. Do not tap!', scene: { key: 'magnet', nr: '4 / 15', item: 'magnet' }, score: [2, 2], glow: [ITEM] },
      { say: 'Nobody taps: after 2.5 seconds it goes away, and nothing happens.', scene: { key: 'magnet', nr: '4 / 15', words: READY }, score: [2, 2] },
      { say: 'But if Asha taps, it sticks to her sword: she is slow for the next 2 items.', scene: { key: 'magnet', nr: '4 / 15', item: 'magnet', hit: [1], slow: [0, 2] }, score: [2, 2], glow: [card(1)] },
      { say: 'About 1 item in 4 is a magnet. Never 2 in a row: after a magnet a fruit comes.', scene: { key: 'magnet', nr: '5 / 15', item: 'mango', slow: [0, 2], button: 'ready' }, score: [2, 2], glow: [ITEM] },
    ],
  },
];

const points: LearnGame<FruitScene>['cases'] = [
  {
    id: 'fruits',
    icon: '🍉',
    title: 'What each fruit gives',
    group: GROUPS.points,
    steps: [
      { say: 'Apple, orange and banana: 1 point each.', scene: { key: 'fruits', list: true }, score: [0, 0], glow: [fruitAt('apple'), fruitAt('orange'), fruitAt('banana')] },
      { say: 'Grapes and mango: 2 points each.', scene: { key: 'fruits', list: true }, score: [0, 0], glow: [fruitAt('grapes'), fruitAt('mango')] },
      { say: 'The melon gives the most: 3 points.', scene: { key: 'fruits', list: true }, score: [0, 0], glow: [fruitAt('melon')] },
      {
        say: 'You get a banana, a mango and a melon: 6 points.',
        scene: { key: 'fruits', list: true, mine: ['banana', 'mango', 'melon'] },
        score: [6, 0],
        sum: '1 + 2 + 3 = 6',
        pops: [{ at: fruitAt('banana'), text: '+1', seat: 0 }, { at: fruitAt('mango'), text: '+2', seat: 0 }, { at: fruitAt('melon'), text: '+3', seat: 0 }],
        tone: 'good',
      },
    ],
  },
  {
    id: 'slow',
    icon: '🐌',
    title: 'If you cut the magnet',
    group: GROUPS.points,
    steps: [
      { say: 'A magnet! Keep your finger away.', scene: { key: 'slow', nr: '5 / 15', item: 'magnet' }, score: [3, 3], glow: [ITEM] },
      { say: 'You tap it by mistake. You lose no points, but your sword is slow for 2 items.', tap: STRIKE, scene: { key: 'slow', nr: '5 / 15', item: 'magnet', hit: [0], slow: [2, 0] }, score: [3, 3], glow: [card(0)], tone: 'bad' },
      { say: 'Now the grapes. Slow means: 0.35 seconds are added to your time.', scene: { key: 'slow', nr: '6 / 15', item: 'grapes', slow: [2, 0], button: 'ready' }, score: [3, 3], glow: [card(0)] },
      { say: 'You tap after 0.30, but it counts as 0.65. Asha has 0.50: the grapes are hers.', tap: STRIKE, scene: { key: 'slow', nr: '6 / 15', item: 'grapes', cut: 1, hit: [0], times: [650, 500], plus: [0], slow: [1, 0] }, score: [3, 5], sum: '0.30 + 0.35 = 0.65', ...gain(2, 1) },
      { say: 'Still slow: 0.63. Asha has 0.70, so the apple is yours. Now you are fast again.', scene: { key: 'slow', nr: '7 / 15', item: 'apple', cut: 0, hit: [1], times: [630, 700], plus: [0], slow: [0, 0] }, score: [4, 5], sum: '0.28 + 0.35 = 0.63', ...gain(1, 0) },
    ],
  },
];

const special: LearnGame<FruitScene>['cases'] = [
  {
    id: 'over',
    icon: '⌛',
    title: 'When an item is over',
    group: GROUPS.special,
    steps: [
      { say: 'Nobody taps for 2.5 seconds: the orange is gone, and nobody gets a point.', scene: { key: 'over', nr: '3 / 15', words: 'Nobody!' }, score: [2, 2] },
      { say: 'Asha has tapped. You do not see that. But now you have only 0.7 seconds left.', scene: { key: 'over', nr: '4 / 15', item: 'mango', button: 'ready' }, score: [2, 2] },
      { say: 'You did not tap in time. So the mango is hers, even with a slow 0.75.', scene: { key: 'over', nr: '4 / 15', item: 'mango', cut: 1, times: [null, 750] }, score: [2, 4], ...gain(2, 1) },
      { say: 'Each one can tap once per item. If all have tapped, it is over at once.', scene: { key: 'over', nr: '5 / 15', item: 'apple', cut: 0, hit: [1], times: [380, 450] }, score: [3, 4], ...gain(1, 0) },
    ],
  },
  {
    id: 'tie',
    icon: '⚖️',
    title: 'Exactly the same time',
    group: GROUPS.special,
    steps: [
      { say: 'You and Asha both have 0.36 seconds. But only one can get the mango.', scene: { key: 'tie', nr: '6 / 15', item: 'mango', hit: [0, 1], times: [360, 360] }, score: [3, 3], glow: [TIMES] },
      { say: 'Then it counts whose tap came in first. Here it was yours: 2 points.', scene: { key: 'tie', nr: '6 / 15', item: 'mango', cut: 0, hit: [1], times: [360, 360] }, score: [5, 3], ...gain(2, 0) },
    ],
  },
  {
    id: 'net',
    icon: '📶',
    title: 'With slow internet',
    group: GROUPS.special,
    steps: [
      { say: 'Your own phone measures your time: from when you see the fruit to your tap.', scene: { key: 'net', nr: '7 / 15', item: 'melon', button: 'ready' }, score: [2, 4], glow: [ITEM, STRIKE] },
      { say: 'Asha’s tap came in first, with 0.40 seconds. Yours came in later, with 0.32.', scene: { key: 'net', nr: '7 / 15', item: 'melon', hit: [0, 1], times: [320, 400] }, score: [2, 4], glow: [TIMES] },
      { say: 'Your time is better, so the melon is yours. It only has to come in within 0.7 seconds.', scene: { key: 'net', nr: '7 / 15', item: 'melon', cut: 0, hit: [1], times: [320, 400] }, score: [5, 4], ...gain(3, 0) },
    ],
  },
  {
    id: 'again',
    icon: '🧲',
    title: 'Slow, and a magnet again',
    group: GROUPS.special,
    steps: [
      { say: 'Your sword is slow for 1 more item. Now a magnet comes.', scene: { key: 'again', nr: '8 / 15', item: 'magnet', slow: [1, 0] }, score: [4, 5], glow: [card(0)] },
      { say: 'Do not tap! The magnet counts as that 1 item, so now you are fast again.', scene: { key: 'again', nr: '8 / 15', words: READY, slow: [0, 0] }, score: [4, 5], glow: [card(0)], tone: 'good' },
      { say: 'But if you cut it, you are slow for 2 items again. It is never more than 2.', scene: { key: 'again', nr: '8 / 15', item: 'magnet', hit: [0], slow: [2, 0] }, score: [4, 5], glow: [card(0)], tone: 'bad' },
      { say: 'Did both cut it? Then both are slow, and the faster one still gets the fruit.', scene: { key: 'again', nr: '9 / 15', item: 'banana', cut: 0, hit: [1], times: [650, 720], plus: [0, 1], slow: [1, 1] }, score: [5, 5], ...gain(1, 0) },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    steps: [
      { say: 'Item 15 is the last one. You have 11 points, Asha has 12.', scene: { key: 'end', nr: '15 / 15', item: 'melon', button: 'ready' }, score: [11, 12], glow: ['[data-nr]'] },
      { say: 'You get the melon: 14 points. That is more than Asha has, so you win!', tap: STRIKE, scene: { key: 'end', nr: '15 / 15', item: 'melon', cut: 0, hit: [1], times: [330, 390], won: [0] }, score: [14, 12], sum: '11 + 3 = 14', ...gain(3, 0) },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    steps: [
      { say: 'The last item again. But here you have only 10 points, Asha has 12.', scene: { key: 'equal', nr: '15 / 15', item: 'mango', button: 'ready' }, score: [10, 12] },
      { say: 'The mango gives you 2, so both have 12 points. You share the win.', tap: STRIKE, scene: { key: 'equal', nr: '15 / 15', item: 'mango', cut: 0, hit: [1], times: [350, 440], won: [0, 1] }, score: [12, 12], sum: '10 + 2 = 12', ...gain(2, 0) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '3 or 4 can play too: 4 swords, but still only one fruit.', scene: { key: 'players', n: 4, nr: '15 / 15', item: 'grapes' }, score: [6, 7, 6, 2] },
      { say: 'Asha is the fastest with 0.38: 2 points for her, nothing for the others.', scene: { key: 'players', n: 4, nr: '15 / 15', item: 'grapes', cut: 1, hit: [0, 2, 3], times: [410, 380, 520, 470] }, score: [6, 9, 6, 2], pops: [{ at: ITEM, text: '+2', seat: 1, tone: 'good' }] },
      { say: 'No teams, all play alone. Asha wins. You and Ravi both have 6: you share 2nd place.', scene: { key: 'players', n: 4, nr: '15 / 15', won: [1] }, score: [6, 9, 6, 2], glow: [card(0), card(2)] },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host picks how long you play. Usually 15 items, and magnets count too.', scene: { key: 'settings', nr: '1 / 15', words: '15 items' }, glow: ['[data-nr]'] },
      { say: 'Or 25 items: a longer game. All other rules stay the same.', scene: { key: 'settings', nr: '1 / 25', words: '25 items' }, glow: ['[data-nr]'] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi has the most points, but he leaves. So he has lost. You and Asha play on.', scene: { key: 'leave', n: 3, nr: '9 / 15', words: READY, gone: [2] }, score: [6, 4, 9], glow: [card(2)] },
      { say: 'Asha leaves too. Now only you are left, and you win at once!', scene: { key: 'leave', n: 3, nr: '9 / 15', gone: [1, 2], won: [0] }, score: [6, 4, 9], tone: 'good' },
      { say: 'But if the host removes Asha and only you are left, the game stops. Nobody wins.', scene: { key: 'leave', n: 3, nr: '9 / 15', gone: [1, 2] }, score: [6, 4, 9] },
      { say: 'No internet? You miss the fruits until you are back. After 90 seconds (60 if you play for coins) you are out.', scene: { key: 'leave', n: 3, nr: '10 / 15', item: 'orange', cut: 1, times: [null, 520, 610], hit: [2] }, score: [6, 5, 9], pops: [{ at: ITEM, text: '+1', seat: 1, tone: 'good' }] },
      { say: 'Are only computer players left? Then the game ends, and nobody wins.', scene: { key: 'leave', n: 3, nr: '10 / 15', gone: [0], bots: [1, 2] }, score: [6, 5, 9] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'A magnet was just here. So the next item is always a fruit: get ready to tap!', scene: { key: 'trick', nr: '11 / 15', words: READY } },
      { say: 'After a fruit look first: it can be a magnet. Better a bit later than slow for 2 items.', scene: { key: 'trick', nr: '13 / 15', item: 'magnet' }, glow: [ITEM] },
    ],
  },
];

const game: LearnGame<FruitScene> = {
  kind: 'fruit',
  goal: 'Strike faster than the others. The most points at the end win.',
  seats: NAMES.map((name, i) => ({ name, color: COLORS[i] })),
  cases: [...basic, ...points, ...special],
  Board: FruitScenes,
};

export default game;
