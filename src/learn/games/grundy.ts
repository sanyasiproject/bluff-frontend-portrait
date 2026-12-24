// Grundy Split, case by case. A scene is only the splits; piles, turns and the winner are worked out as on the server (boards/grundy.tsx)
import { PARTY_COLORS } from '../../types';
import { at, NAMES } from '../boards/fibnim';
import { deal, GrundyScenes, pileAt, split, type GrundyScene } from '../boards/grundy';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

// a whole game with 5 coins
const tiny = deal([5]);

const seven = deal([7]);
const six = deal([6]);

// later in a game
const mixed = deal([1, 2, 3, 4]);

// only a 3 can still be split
const near = split(deal([8], { first: 1 }), [0, 3], [1, 2], [0, 1]);
const won = split(near, [3, 1]);

// 1 and 4: every split is forced, and Asha makes the last one
const stuck = split(deal([5], { first: 1 }), [0, 1]);

// 3 and 4: three splits are left
const three = split(deal([7], { first: 1, counts: true }), [0, 3]);
const two = split(deal([7], { counts: true }), [0, 3], [1, 1]);

// two equal piles, then copy
const uneven = split(deal([11], { first: 1 }), [0, 5]);
const equal = split(uneven, [1, 1]);
const hers = split(equal, [0, 2]);
const same = split(hers, [3, 2]);

const trio = deal([6], { players: 3 });
const trio3 = split(trio, [0, 1], [1, 1], [2, 1]);
const round2 = deal([5], { players: 3, first: 1, out: [0], notes: { 0: '🥇' } });

const pair = deal([5], { players: 4, teams: true });
const duo = split(deal([9], { players: 4, teams: true }), [0, 2], [1, 3]);

const mine = split(deal([9], { first: 1 }), [0, 4]);

const basics: LearnCase<GrundyScene>[] = [
  {
    id: 'goal',
    icon: '🪙',
    title: 'Make the last split and win',
    group: GROUPS.basic,
    steps: [
      { say: 'This is one pile of 5 coins. You and Asha split piles in turn.', scene: tiny },
      { say: 'You split it into 1 and 4. The sign ✂ 5 means: the 5 was split.', scene: split(tiny, [0, 1]), glow: ['.mk-mark'] },
      { say: 'Asha splits the 4 into 1 and 3.', scene: split(tiny, [0, 1], [1, 1]) },
      { say: 'You split the 3. Now nothing can be split. The last split was yours, so you win!', scene: split(tiny, [0, 1], [1, 1], [2, 1]), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn: split one pile into two. Here there is only one pile, with 7 coins.', scene: seven },
      { say: 'Tap the pile. It opens and shows the two parts: 1 and 6.', scene: { ...seven, pick: [0, 1] }, tap: `${pileAt(0)} .mk-pile:last-of-type` },
      { say: 'Choose where to split with − and +. Now the parts are 2 and 5.', scene: { ...seven, pick: [0, 2] }, tap: at('plus') },
      { say: 'Press Split. The 7 is gone: now there is a 2 and a 5.', scene: split(seven, [0, 2]), tap: at('go'), sum: '7 = 2 + 5' },
      { say: 'Now Asha must split a pile of 3 coins or more. Here that is the 5.', scene: split(seven, [0, 2]), glow: [pileAt(1)] },
    ],
  },
  {
    id: 'equal',
    icon: '⚖️',
    title: 'Never two equal parts',
    group: GROUPS.basic,
    steps: [
      { say: 'A pile of 6 coins. You may split it into 1 and 5.', scene: { ...six, ways: 1 } },
      { say: 'You may also split it into 2 and 4.', scene: { ...six, ways: 2 } },
      { say: 'But not into 3 and 3: the two parts must never be equal.', scene: { ...six, ways: 3 }, tone: 'bad' },
      { say: 'The buttons know this too. Here the parts are 2 and 4.', scene: { ...six, pick: [0, 2] } },
      { say: 'Press +. It jumps over 3 and 3 to 4 and 2. That is the same as 2 and 4.', scene: { ...six, pick: [0, 4] }, tap: at('plus') },
    ],
  },
  {
    id: 'small',
    icon: '🔒',
    title: 'Piles that can’t be split',
    group: GROUPS.basic,
    steps: [
      { say: 'The piles of 1 and 2 coins are pale. They can’t be split any more.', scene: mixed, glow: [pileAt(0), pileAt(1)] },
      { say: 'You may choose any other pile: here the 3 or the 4.', scene: mixed, glow: [pileAt(2), pileAt(3)] },
      { say: 'Why not a 2? It would become 1 and 1, and equal parts are not allowed.', scene: deal([2], { ways: 1 }), tone: 'bad' },
      { say: 'A 3 can be split in one way only: 1 and 2.', scene: deal([3], { ways: 1 }) },
      { say: 'A 4 too: only 1 and 3. Its equal parts, 2 and 2, are not allowed.', scene: deal([4], { ways: 2 }) },
    ],
  },
  {
    id: 'start',
    icon: '🏁',
    title: 'Who starts',
    group: GROUPS.basic,
    steps: [
      { say: 'A new game: one pile. Chance picks who makes the first split.', scene: deal([13]) },
      { say: 'Play again: whoever lost the last game goes first. Here Asha lost, so Asha starts.', scene: deal([16], { first: 1 }) },
    ],
  },
];

const winning: LearnCase<GrundyScene>[] = [
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    steps: [
      { say: 'It is your turn. Only one pile can still be split: the 3.', scene: { ...near, pick: [3, 1] } },
      { say: 'You make the last split. Asha has nothing left to split, so you win!', scene: won, tap: at('go'), pops: [{ at: `${pileAt(3)} .mk-pile`, text: '🏆' }], tone: 'good' },
      { say: 'This game has no points and no draw. Someone always makes the last split.', scene: won },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: 'You have 1 and 4. You must split the 4, and only 1 and 3 is allowed.', scene: { ...stuck, pick: [1, 1] } },
      { say: 'Now there is a 3 for Asha.', scene: split(stuck, [1, 1]), tap: at('go'), glow: [pileAt(2)] },
      { say: 'Asha splits it into 1 and 2. You have nothing left to split, so you lose.', scene: split(stuck, [1, 1], [2, 1]), tone: 'bad' },
    ],
  },
  {
    id: 'count',
    icon: '🧮',
    title: 'Count the splits that are left',
    group: GROUPS.points,
    steps: [
      { say: 'How many splits are left? A 3 has 1. A 4 has 2: first into 1 and 3, then that 3.', scene: three },
      { say: 'So 3 splits are left and it is your turn. You make the 1st and the 3rd: you win.', scene: { ...three, pick: [1, 1] }, sum: '1 + 2 = 3', tone: 'good' },
      { say: 'You split the 4. Now 2 are left, and Asha is next.', scene: split(three, [1, 1]), tap: at('go'), sum: '1 + 1 = 2' },
      { say: 'Asha makes one, you make the last one. You win!', scene: split(three, [1, 1], [0, 1], [3, 1]), sum: '2 − 1 − 1 = 0', tone: 'good' },
      { say: 'But if 2 or 4 are left on your turn, the last one is Asha’s.', scene: two, sum: '1 + 1 = 2', tone: 'bad' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick: two equal piles',
    group: GROUPS.points,
    steps: [
      { say: 'Here are a 5 and a 6. Split the 6 into 1 and 5.', scene: { ...uneven, pick: [1, 1] } },
      { say: 'Now you leave two equal piles: 5 and 5. From now on copy what Asha does.', scene: equal, tap: at('go'), glow: [pileAt(0), pileAt(2)], tone: 'good' },
      { say: 'Asha splits one 5 into 2 and 3.', scene: hers },
      { say: 'You split the other 5 the same way.', scene: same },
      { say: 'Asha splits one 3, you split the other 3. So the last split is yours!', scene: split(same, [1, 1], [5, 1]), tone: 'good' },
    ],
  },
];

const special: LearnCase<GrundyScene>[] = [
  {
    id: 'three',
    icon: '👥',
    title: 'With 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi plays too. You go round the table: you, Asha, Ravi, then you again.', scene: trio },
      { say: 'Each of you made one split. Now it is your turn again and only the 3 can be split.', scene: { ...trio3, pick: [3, 1] } },
      { say: 'You make the last split: you win round 1. That is first place, and you are done.', scene: { ...split(trio3, [3, 1]), notes: { 0: '🥇' } }, tap: at('go'), tone: 'good' },
      { say: 'Asha and Ravi play on with a new pile. Asha comes after you, so Asha goes first.', scene: round2 },
      { say: 'Asha makes the last split: second place. Ravi is last. With 4 players there is 1 round more.', scene: { ...split(round2, [0, 1], [1, 1], [2, 1]), notes: { 0: '🥇', 1: '🥈', 2: '🥉' } } },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'With 4 players the host can choose 2 vs 2: you and Ravi (blue) against Asha and Meera (orange).', scene: pair },
      { say: 'The turns go round: you, Asha, Ravi, Meera. Here it is Ravi’s turn and the 3 is left.', scene: split(pair, [0, 1], [1, 1]) },
      { say: 'Ravi makes the last split. Your team wins: you and Ravi together!', scene: split(pair, [0, 1], [1, 1], [2, 1]), tone: 'good' },
      { say: 'If Ravi leaves, you play Ravi’s turns too. If you both leave, the other team wins.', scene: { ...duo, out: [2], notes: { 2: '👋' } } },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'Some rooms have a clock: 15, 30 or 45 seconds for each turn.', scene: { ...mine, clock: 30 } },
      { say: 'Time is up? The game makes a split for you. Here it splits the 5.', scene: split(mine, [1, 1]) },
      { say: 'Miss 2 turns in a row and you get only 8 seconds, until you play yourself again.', scene: { ...split(mine, [1, 1], [0, 1]), clock: 8 } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'With 2 players: Asha leaves. You win at once, even with big piles on the table.', scene: { ...mine, over: true, out: [1], notes: { 0: '🏆', 1: '👋' } }, tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: { ...mine, over: true, out: [1], notes: { 1: '🚫' } } },
      { say: 'With 3 or 4 players the others play on with the same piles. Whoever left is last.', scene: { ...split(trio, [0, 2], [1, 1]), out: [2], notes: { 2: '👋' } } },
    ],
  },
  {
    id: 'room',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'A normal game starts with one pile of 12 to 18 coins. Here are 15.', scene: deal([15]) },
      { say: 'The host can choose Few: 8 to 12 coins. Or Many: 18 to 25 coins, like here.', scene: deal([22]) },
      { say: 'The host can also choose 2 or 3 piles. Chance shares out the coins.', scene: deal([6, 4, 5]) },
    ],
  },
];

const game: LearnGame<GrundyScene> = {
  kind: 'grundy',
  goal: 'Make the last split to win. Never 2 equal parts.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases: [...basics, ...winning, ...special],
  Board: GrundyScenes,
};
export default game;
