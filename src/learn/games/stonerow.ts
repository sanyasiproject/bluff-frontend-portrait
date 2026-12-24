// Row of Piles, case by case. Every take is played by the server's rule (boards/stonerow.tsx: take)
import { PARTY_COLORS } from '../../types';
import { BAR, BUTTON, coins, ends, gains, LIMIT, NAMES, num, pile, row, StonerowScenes, sumText, TAKE, take, type StonerowScene } from '../boards/stonerow';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const COINS = 'Coins';
const WIN = 'You win! 🏆';
const LOSE = 'Asha wins 🏆';

/** a moment of the game with everyone's coins */
const show = (scene: StonerowScene, more?: Partial<StonerowScene>) => ({ scene: { ...scene, ...more }, score: coins(scene) });
/** the table right after a take: its coins fly to the taker */
const took = (scene: StonerowScene, more?: Partial<StonerowScene>) => ({ ...show(scene, more), pops: gains(scene) });
/** the row is empty: everyone's piles are counted */
const count = (scene: StonerowScene, line?: string) => show(scene, { count: true, line });
/** a whole game: the picture after every take */
const play = (first: StonerowScene, ...takes: number[]) => takes.reduce<StonerowScene[]>((all, n) => [...all, take(all[all.length - 1], n)], [first]);

const [start, , , , close] = play(row([5, 8, 3, 9, 6, 2]), 1, 1, 2, 2);
const [, greedy, punished] = play(start, 2, 4);
const limits = play(row([8, 7, 2, 1, 1, 2, 9, 4]), 2, 1);
const game6 = play(row([5, 3, 8, 4, 2, 5]), 1, 2, 3);
const gain = play(row([7, 4, 9, 3, 2, 6]), 1, 2, 3);
const rich = play(row([8, 9, 1, 2, 3, 3]), 2, 4);
const same = play(row([4, 8, 1, 4, 6, 1]), 2, 4);
const last = play(row([3, 5, 4], [[7, 4], [6, 8]], { m: 2 }), 3);
const trick = play(row([2, 1, 9, 8, 5]), 1, 2, 2);
const trio = play(row([7, 6, 8, 1, 3, 5, 6, 7], [[], [], []]), 1, 2, 4, 1);
const [, late] = play(start, 1);

// Asha leaves: with 2 players the game is over, with 3 it goes on with the same row
const alone = row([3, 6, 4], [[7], [6, 9]], { m: 2, turn: 0, out: [1] });
const [left, , done] = play(row([3, 7, 2, 8], [[5], [9, 7], [4]], { m: 2, turn: 2, out: [1] }), 2, 2);

const basics: LearnCase<StonerowScene>[] = [
  {
    id: 'goal',
    icon: '💰',
    title: 'Get the most coins',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'Coins lie in piles, all in one row. The number shows how many coins a pile has.', scene: { ...start, plain: true }, glow: [1, 2, 3, 4, 5, 6].map(num) },
      { say: 'You and Asha take piles in turn, always from the left end of the row.', scene: { ...start, plain: true }, glow: [num(1)] },
      { say: 'All piles are gone: count the coins. You have 17, Asha has 16. The most coins win!', ...count(close, WIN), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'Your turn. The red bar shows how far you may go: take the first pile, or the first 2.', ...show(start), glow: [BAR] },
      { say: 'Tap pile 2: now both piles are picked. The button shows how many coins you get.', ...show(start, { pick: 2 }), tap: pile(2), glow: [BUTTON], sum: '5 + 8 = 13' },
      { say: 'Press Take. The 13 coins are yours. Now it is Asha’s turn.', ...took(greedy), tap: TAKE, tone: 'good' },
    ],
  },
  {
    id: 'limit',
    icon: '📈',
    title: 'How many piles you may take',
    group: GROUPS.basic,
    steps: [
      { say: 'The limit says how many piles you may take. At the start it is 2.', scene: limits[0], glow: [LIMIT] },
      { say: 'You take 2 piles. Now the biggest take is 2. The limit is always twice that: 4.', scene: limits[1], glow: [LIMIT], sum: '2 × 2 = 4' },
      { say: 'Asha takes only 1 pile. The limit stays 4: it never gets smaller.', scene: limits[2], glow: [LIMIT], sum: '2 × 2 = 4' },
      { say: 'The limit is the same for all. So now you may take 1, 2, 3 or 4 piles.', scene: limits[2], glow: [BAR] },
    ],
  },
  {
    id: 'game',
    icon: '🎬',
    title: 'A short game',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'A small game with 6 piles. You start, and the limit is 2.', ...show(game6[0]) },
      { say: 'You take only 1 pile. The biggest take is 1, so the limit stays 2.', ...took(game6[1]) },
      { say: 'Asha takes 2 piles. The limit grows, so you may take all 3 piles that are left.', ...took(game6[2]), sum: sumText(game6[2]) },
      { say: 'You take all 3 piles.', ...took(game6[3]), sum: sumText(game6[3]), tone: 'good' },
      { say: 'The row is empty, so the game is over. You have the most coins: you win!', ...count(game6[3], WIN), sum: '5 + 11 = 16', tone: 'good' },
    ],
  },
];

const points: LearnCase<StonerowScene>[] = [
  {
    id: 'gain',
    icon: '🪙',
    title: 'What gives you points',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'Every coin you take is 1 point. The first pile has 7 coins.', ...show(gain[0]), glow: [num(1)] },
      { say: 'You take this pile: 7 points for you.', ...took(gain[1]), tone: 'good' },
      { say: 'Asha takes 2 piles in one turn. The coins of both piles count.', ...took(gain[2]), sum: sumText(gain[2]) },
      { say: 'You take the last 3 piles. They are added to the 7 coins you have.', ...took(gain[3]), sum: '7 + 3 + 2 + 6 = 18', tone: 'good' },
      { say: 'Nobody can take coins away from you. Your number only goes up.', ...count(gain[3], WIN), glow: [ends(0)] },
    ],
  },
  {
    id: 'rich',
    icon: '⚖️',
    title: 'Coins count, not piles',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'You take 2 piles, and both are big.', ...took(rich[1]), sum: sumText(rich[1]), tone: 'good' },
      { say: 'Asha takes 4 piles, but all 4 are small.', ...took(rich[2]), sum: sumText(rich[2]) },
      { say: 'Asha has 4 piles, you have only 2. But you have more coins, so you win!', ...count(rich[2], WIN), glow: [ends(0)], tone: 'good' },
    ],
  },
  {
    id: 'greedy',
    icon: '😬',
    title: 'A big take can be a mistake',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'You take 2 piles: 13 coins. It looks good. But now the limit is 4!', ...took(greedy), glow: [LIMIT], sum: sumText(greedy) },
      { say: 'So Asha may take all 4 piles that are left: 20 coins.', ...took(punished), sum: sumText(punished), tone: 'bad' },
      { say: 'You lose. If you take only 1 pile first, the limit stays 2 for Asha.', ...count(punished, LOSE), glow: [ends(1)], tone: 'bad' },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'You take 2 piles: 12 coins. 4 piles are left.', ...took(same[1]), sum: sumText(same[1]) },
      { say: 'Asha takes all 4: 12 coins too.', ...took(same[2]), sum: sumText(same[2]) },
      { say: 'Both have 12 coins. So you share 1st place, and nobody loses.', ...count(same[2]), glow: [ends(0), ends(1)] },
    ],
  },
];

const special: LearnCase<StonerowScene>[] = [
  {
    id: 'not',
    icon: '✋',
    title: 'What you may not do',
    group: GROUPS.special,
    steps: [
      { say: 'You cannot take only pile 2. A take always starts with the first pile on the left.', scene: row([4, 9, 6, 7, 2, 5]), pops: [{ at: pile(2), text: '🚫' }] },
      { say: 'You cannot take 3 piles now. The limit is 2, so pile 3 is too far.', scene: row([4, 9, 6, 7, 2, 5]), pops: [{ at: pile(3), text: '🚫' }] },
      { say: 'You cannot skip a turn. Take at least 1 pile, even if it is small.', scene: row([1, 8, 9, 7]), glow: [num(1)] },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: 'The biggest take is 2, so 4 would be the limit. But only 3 piles are left.', ...show(last[0]), glow: [LIMIT] },
      { say: 'You take all 3. The row is empty, and the game is over at once.', ...took(last[1]), sum: sumText(last[1]), tone: 'good' },
      { say: 'One row is one game: there are no more rounds. The most coins win.', ...count(last[1], WIN) },
    ],
  },
  {
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: 'Two rich piles, 9 and 8, wait behind two small ones. Take 1 pile or 2?', ...show(trick[0]), glow: [num(3), num(4)] },
      { say: 'Take only 1! The limit stays 2, so Asha cannot reach the 8.', ...took(trick[1]), glow: [num(3)], tone: 'good' },
      { say: 'Asha takes 2 piles. Only 2 piles are left, and you may take both.', ...took(trick[2]), sum: sumText(trick[2]) },
      { say: 'You take both, the 8 too!', ...took(trick[3]), sum: sumText(trick[3]), tone: 'good' },
      { say: 'You win 15 to 10. If you take 2 piles first, Asha gets 9 + 8 + 5 = 22.', ...count(trick[3], WIN), tone: 'good' },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game it is luck: the game picks who starts. Here it is Asha.', scene: row([6, 3, 8, 2, 7, 5], undefined, { turn: 1 }) },
      { say: 'Then you play again. The player with the fewest coins in the last game starts.', scene: row([3, 7, 2, 9, 4, 6]) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: 'A room can have a clock: 15, 30 or 45 seconds for each turn.', ...show(start, { line: '⏰ 30' }) },
      { say: 'No take in time? The game takes piles for you, and you get their coins.', ...took(late, { line: '⏰ 0' }) },
      { say: 'Miss 2 turns one after the other: now you get only 8 seconds, until you play again.', scene: row([6, 2, 5, 3], undefined, { m: 2, line: '⏰ 8' }), tone: 'bad' },
    ],
  },
];

special.push(
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: '2 players: Asha leaves. You win at once, even with fewer coins.', scene: { ...alone, count: true, line: WIN }, glow: [ends(0)], tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: { ...alone, plain: true, line: 'Asha 🚫' } },
      { say: '3 players: Asha leaves. You and Ravi play on with the same row.', ...show(left, { line: 'Asha 👋' }) },
      { say: 'At the end Asha has the most coins. But Asha left, so she is last.', ...count(done, WIN), glow: [ends(1)] },
    ],
  },
  {
    id: 'three',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: '3 players take in turn: you, Asha, Ravi, and then you again.', ...show(trio[0]) },
      { say: 'You took 1 pile, Asha took 2. So Ravi may take 4 piles.', ...show(trio[2]), glow: [LIMIT] },
      { say: 'Ravi takes 4. One pile is left for you.', ...took(trio[3]), sum: sumText(trio[3]) },
      { say: 'Ravi is 1st with 15 coins. You and Asha both have 14, so you share 2nd place.', ...count(trio[4]) },
      { say: '4 players: Meera plays after Ravi. The row is empty soon, so you get only a few turns.', scene: row([6, 3, 8, 2, 7, 5, 4, 9], [[], [], [], []], { turn: 3 }) },
    ],
  },
  {
    id: 'room',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'A row has 8, 10 or 12 piles, usually 10. On a small screen it goes on in a second line.', scene: row([5, 2, 8, 3, 9, 1, 6, 4, 7, 3]) },
      { say: 'Piles have 1 to 9 coins. Or play with big piles: 1 to 20 coins, as here.', scene: row([12, 5, 20, 8, 16, 3, 10, 18], undefined, { big: true }) },
    ],
  },
);

const game: LearnGame<StonerowScene> = {
  kind: 'stonerow',
  goal: 'Take piles from the left. The player with the most coins at the end wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases: [...basics, ...points, ...special],
  Board: StonerowScenes,
};
export default game;
