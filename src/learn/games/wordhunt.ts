// Word Grid Hunt, case by case. Every word lies on the letters and is in the server's word list; its points come from the game's own rule (boards/wordhunt.tsx)
import { WORDHUNT_REVEAL_MS } from '../../types';
import { block, found, listed, near, plus, SEATS, sumOf, sums, WordhuntScenes, worth, type WordhuntScene } from '../boards/wordhunt';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const G = 'srce neah ritu tahl';
const QU = '*end ieta cksm olpe';
const FIVE = 'srcem neaho ritus tahld spoke';

const all = (words: string[]) => words.reduce((a, w) => a + worth(w), 0);
/** a word that counts: it joins your words and its points fly to you */
const good = (words: string[], more: Partial<WordhuntScene> = {}) => {
  const word = words[words.length - 1];
  return { scene: { grid: G, word, as: 'ok', mine: words, ...more } as WordhuntScene, pops: [{ at: plus, text: `+${worth(word)}`, seat: 0 }], score: [all(words)], tone: 'good' as const };
};
/** a word that gives nothing: the points stay */
const none = (word: string, why: string, mine: string[], as: 'bad' | 'again' = 'bad') => ({ scene: { grid: G, word, as, why, mine } as WordhuntScene, score: [all(mine)], tone: 'bad' as const });

/** the same letters every time, so that RAIN grows into TRAINERS */
const RAIN = [8, 13, 9, 4];
const TRAINERS = [12, ...RAIN, 5, 1, 0];
const grow = (words: string[], path: number[]) => good(words, { path, mine: undefined, scale: true });

const two = [
  ['cat', 'train', 'chair'],
  ['cat', 'train', 'hat'],
];
const left = [
  ['cat', 'chair'],
  ['hat', 'tea'],
  ['chair', 'rain'],
];
const table = (rounds: number[][], marks?: Record<number, string>) => ({ scene: { rounds, marks } as WordhuntScene, score: rounds.map((r) => r.reduce((a, x) => a + x, 0)) });
const at = (seat: number, round: number) => `[data-seat="${seat}"] [data-r="${round}"]`;

const cases: LearnCase<WordhuntScene>[] = [
  {
    id: 'words',
    icon: '🔤',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: 'Points',
    steps: [
      { say: 'Everyone gets the same letters. Look for English words in them.', scene: { grid: G }, score: [0] },
      { say: 'Put your finger on the C. Slide to the A and on to the T.', scene: { grid: G, word: 'cat' }, score: [0] },
      { say: 'Lift your finger. CAT is a word with 3 letters, so you get 1 point.', ...good(['cat']) },
      { say: 'Longer words give more. CHAIR has 5 letters: 2 points.', ...good(['cat', 'chair']), sum: '1 + 2 = 3' },
    ],
  },
  {
    id: 'join',
    icon: '👆',
    title: 'Which letters you can join',
    group: GROUPS.basic,
    steps: [
      { say: 'From the A you can go to every letter that touches it, at the sides and at the corners.', scene: { grid: G, path: [6], yes: near(G, 6) } },
      { say: 'So RACE is possible: every letter touches the one before.', scene: { grid: G, word: 'race' }, tone: 'good' },
      { say: 'You cannot jump. The S and the U do not touch, so you cannot make SUN here.', scene: { grid: G, path: [0], no: [11] }, tone: 'bad' },
      { say: 'Each letter only once in a word. NINE needs two N, but here is only one.', scene: { grid: G, path: [4, 9], no: [4] }, tone: 'bad' },
      { say: 'You wanted CAT but went to the R? Slide back to the A, and the R is out again.', scene: { grid: G, path: [2, 6], back: 1 } },
    ],
  },
  {
    id: 'round',
    icon: '⏱️',
    title: 'How a round goes',
    group: GROUPS.basic,
    steps: [
      { say: '3, 2, 1: the letters are still covered. Then all players start together.', scene: { grid: G, covered: 3 } },
      { say: 'A round has 2 minutes. There are no turns: everyone finds words at the same time.', scene: { grid: G, word: 'heat', mine: ['cat', 'chair'], others: { 1: 2, 2: 1 }, clock: '1:24' }, glow: ['[data-clock]'] },
      { say: 'You see how many words the others have, but not which words.', scene: { grid: G, mine: ['cat', 'chair', 'heat'], others: { 1: 5, 2: 3 }, clock: '0:48' }, glow: ['[data-others]'] },
      { say: 'Time over: now you see everyone’s words, and the points are counted.', scene: { words: two, bonus: true } },
      { say: 'Then new letters come. After 3 rounds the most points win.', scene: { rounds: [[7, 4, 8], [5, 9, 3]], marks: { 0: '🏆' } } },
    ],
  },
  {
    id: 'length',
    icon: '📏',
    title: 'Longer words, more points',
    group: GROUPS.points,
    count: 'Points',
    steps: [
      { say: 'RAIN has 4 letters. A word with 3 or 4 letters gives 1 point.', ...grow(['rain'], RAIN) },
      { say: 'Put a T in front: TRAIN has 5 letters and gives 2 points.', ...grow(['rain', 'train'], TRAINERS.slice(0, 5)), sum: '1 + 2 = 3' },
      { say: 'Add an S: TRAINS has 6 letters and gives 3 points.', ...grow(['rain', 'train', 'trains'], [...TRAINERS.slice(0, 5), 0]), sum: '3 + 3 = 6' },
      { say: 'With E and R at the end: TRAINER has 7 letters and gives 5 points.', ...grow(['rain', 'train', 'trains', 'trainer'], TRAINERS.slice(0, 7)), sum: '6 + 5 = 11' },
      { say: 'TRAINERS has 8 letters: 11 points! Even longer words give 11 too.', ...grow(['rain', 'train', 'trains', 'trainer', 'trainers'], TRAINERS), sum: '11 + 11 = 22' },
    ],
  },
  {
    id: 'only',
    icon: '⭐',
    title: 'Words only you have: × 2',
    group: GROUPS.points,
    count: 'Points of this round',
    steps: [
      { say: 'The round is over. These are your words and Asha’s words.', scene: { words: two, bonus: false } },
      { say: 'Both of you have CAT and TRAIN. Then both get the normal points: 1 and 2.', scene: { words: two, bonus: false }, glow: [0, 1].flatMap((k) => ['cat', 'train'].map((w) => listed(w, k))), score: [3, 3], sum: '1 + 2 = 3' },
      {
        say: 'Only you have CHAIR, so it counts double. Only Asha has HAT: double too.',
        scene: { words: two, bonus: true },
        pops: [
          { at: `${listed('chair')} small`, text: '+4', seat: 0 },
          { at: `${listed('hat', 1)} small`, text: '+2', seat: 1 },
        ],
        score: sums(two),
        sum: '2 × 2 = 4',
        tone: 'good',
      },
      { say: 'So this round gives you 1 for CAT, 2 for TRAIN and 4 for CHAIR.', scene: { words: two, bonus: true }, glow: [sumOf(0)], score: sums(two), sum: '1 + 2 + 4 = 7' },
    ],
  },
  {
    id: 'none',
    icon: '🚫',
    title: 'Words that give nothing',
    group: GROUPS.points,
    count: 'Points',
    steps: [
      { say: 'RITA is a name. Names are not in the game’s word list, so you get nothing.', ...none('rita', 'not a word', ['cat']) },
      { say: 'AT is too short. Here a word needs 3 letters or more.', ...none('at', '3+ letters', ['cat']) },
      { say: 'You have CAT already. The same word counts only one time.', ...none('cat', 'already found', ['cat'], 'again'), glow: [found('cat')] },
      { say: 'A wrong word costs nothing, so just try. NITRATE is a word: 5 points!', ...good(['cat', 'nitrate']), sum: '1 + 5 = 6' },
    ],
  },
  {
    id: 'total',
    icon: '➕',
    title: 'Points add up every round',
    group: GROUPS.points,
    count: 'Total points',
    steps: [
      { say: 'Round 1 is over: 7 points for you and 5 for Asha.', ...table([[7], [5]]) },
      { say: 'In round 2 Asha finds more: 9 points. They go on top of her 5.', ...table([[7, 4], [5, 9]]), pops: [{ at: at(0, 2), text: '+4', seat: 0 }, { at: at(1, 2), text: '+9', seat: 1 }], sum: '5 + 9 = 14' },
      { say: 'Round 3 is the last one. You have 19 in all and Asha has 17, so you win.', ...table([[7, 4, 8], [5, 9, 3]], { 0: '🏆' }), pops: [{ at: at(0, 3), text: '+8', seat: 0 }, { at: at(1, 3), text: '+3', seat: 1 }], sum: '7 + 4 + 8 = 19', tone: 'good' },
    ],
  },
  {
    id: 'qu',
    icon: '🔠',
    title: 'Q and U on one tile',
    group: GROUPS.special,
    steps: [
      { say: 'Q and U are together on one tile. This tile counts as 2 letters.', scene: { grid: QU }, glow: [block(0)] },
      { say: 'QUICK needs only 4 tiles, but it has 5 letters. So it gives 2 points.', scene: { grid: QU, word: 'quick', as: 'ok', mine: ['quick'] }, pops: [{ at: plus, text: '+2' }], sum: '2 + 1 + 1 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host can choose 5\u00a0×\u00a05 letters. In 25 letters there are more words.', scene: { grid: FIVE } },
      { say: 'But on 5\u00a0×\u00a05 a word needs 4 letters or more. CAT is too short here.', scene: { grid: FIVE, word: 'cat', as: 'bad', why: '4+ letters' }, tone: 'bad' },
      { say: 'HOME has 4 letters, so it counts: 1 point.', scene: { grid: FIVE, word: 'home', as: 'ok', mine: ['home'] }, pops: [{ at: plus, text: '+1' }], tone: 'good' },
      { say: 'The host also chooses the time of a round: 1.5, 2 or 3 minutes.', scene: { grid: FIVE, clock: '3:00' }, glow: ['[data-clock]'] },
    ],
  },
  {
    id: 'time',
    icon: '⌛',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: 'Points',
    steps: [
      { say: 'In the last 10 seconds the clock is red. A short word is still possible: TEA.', ...good(['cat', 'tea'], { clock: '0:06' }) },
      { say: 'The time ended before you lifted your finger. So TRAIN does not count.', ...none('train', 'time’s up', ['cat', 'tea']), scene: { grid: G, word: 'train', as: 'bad', why: 'time’s up', mine: ['cat', 'tea'], clock: '0:00' } },
      { say: `For ${WORDHUNT_REVEAL_MS / 1000} seconds you see all words, and words that nobody found. Then the next round starts.`, scene: { words: two, bonus: true, missed: ['nitrates', 'trainers'] }, glow: ['[data-missed]'] },
    ],
  },
  {
    id: 'equal',
    icon: '⚖️',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: 'Total points',
    steps: [{ say: 'You and Asha both have 19 points. Both of you win and share place 1. Ravi is third.', ...table([[7, 4, 8], [5, 9, 5], [6, 2, 4]], { 0: '🥇', 1: '🥇', 2: '🥉' }), tone: 'good' }],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves in round 2. He is out, his points are lost and he gets no place.', scene: { rounds: [[7], [5], [6]], marks: { 2: '🚪' } }, tone: 'bad' },
      { say: 'But his words still count as found. Ravi had CHAIR too, so it is not double for you.', scene: { words: left, bonus: true, marks: { 2: '🚪' } }, glow: [listed('chair'), listed('chair', 2)] },
      { say: 'Asha leaves too. Only you are left, so you win at once.', scene: { rounds: [[7, 4], [5, 4], [6]], marks: { 0: '🏆', 1: '🚪', 2: '🚪' } }, tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: { rounds: [[7, 4], [5, 4], [6]], marks: { 1: '🚫', 2: '🚪' } } },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [{ say: '2 to 8 can play. All have the same letters, and everyone plays alone, not in teams.', scene: { grid: G, people: true }, glow: ['[data-people]'] }],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    count: 'Points',
    steps: [
      { say: 'You found TEN? Now slide the other way: NET. Two words from the same letters.', ...good(['car', 'ten', 'net']) },
      { say: 'Look for an S that touches. You have CAR already, and CARS gives 1 more point.', ...good(['car', 'ten', 'net', 'cars']) },
      { say: 'Long words are worth it. The others often miss them, and then they count double.', scene: { words: [['cat', 'trainers'], ['cat', 'tea', 'hat']], bonus: true }, glow: [listed('trainers')], sum: '11 × 2 = 22', tone: 'good' },
    ],
  },
];

const game: LearnGame<WordhuntScene> = {
  kind: 'wordhunt',
  goal: 'Find English words. After 3 rounds the most points win.',
  seats: SEATS,
  cases,
  Board: WordhuntScenes,
};

export default game;
