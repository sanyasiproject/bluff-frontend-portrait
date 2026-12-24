// Fibonacci Nim, case by case. A scene is only the takes; coins left, turns and limits are worked out as on the server (boards/fibnim.tsx)
import { PARTY_COLORS } from '../../types';
import { at, coin, deal, FibnimScenes, NAMES, take, taken, type FibnimScene } from '../boards/fibnim';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

// a whole game with 4 coins
const tiny = deal(4);

// 10 coins are left and Asha took 2
const mine = take(deal(12, { first: 1 }), 2);

// small and big takes, one after the other
const three = take(deal(19, { first: 1, list: true }), 3);
const one = take(three, 1);
const two = take(one, 2);
const four = take(two, 4);

const fresh = deal(16);

// Asha has more coins, you take the last one
const close = take(deal(18), 2, 4, 3, 6);
const won = take(close, 3);

// a big take that loses
const greedy = take(deal(16, { first: 1 }), 4);
const gift = take(greedy, 4);

// 11 coins: 4 is too many, 3 is safe
const count = take(deal(14, { first: 1 }), 3);

const small = take(deal(5, { first: 1 }), 1);
const leave3 = take(small, 1);

const trio = deal(10, { players: 3 });
const trio4 = take(trio, 2, 2, 2);
const round2 = deal(8, { players: 3, first: 1, out: [0], notes: { 0: '🥇' } });

const pair = deal(7, { players: 4, teams: true });
const duo = take(deal(9, { players: 4, teams: true }), 1, 2);

const basics: LearnCase<FibnimScene>[] = [
  {
    id: 'goal',
    icon: '🪙',
    title: 'Take the last coin and win',
    group: GROUPS.basic,
    steps: [
      { say: 'This is the pile. In this tiny game it has only 4 coins. You and Asha take coins in turn.', scene: tiny },
      { say: 'You take 1. Now 3 coins are left and it is Asha’s turn.', scene: take(tiny, 1) },
      { say: 'Asha takes 1 too. 2 coins are left.', scene: take(tiny, 1, 1) },
      { say: 'You take both. The last coin is yours, so you win!', scene: take(tiny, 1, 1, 2), pops: [{ at: '.mk-pile', text: '🏆' }], tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. The gold number says the most you may take now: 4 coins.', scene: mine, glow: [at('most')] },
      { say: 'Choose how many with − and +. Or tap a coin: it goes, and all coins above it too.', scene: { ...mine, pick: 2 }, tap: coin(mine, 2) },
      { say: 'Press Take. Your 2 coins go away and 8 are left.', scene: take(mine, 2), tap: at('go'), sum: '10 − 2 = 8' },
      { say: 'Now it is Asha’s turn. Nobody can skip a turn: you must take at least 1 coin.', scene: take(mine, 2) },
    ],
  },
  {
    id: 'limit',
    icon: '📏',
    title: 'At most twice the last take',
    group: GROUPS.basic,
    steps: [
      { say: 'Asha took 3 coins. You may take up to twice as many: 1 to 6 coins.', scene: { ...three, can: true }, sum: '3 × 2 = 6' },
      { say: 'You take only 1. So now Asha may take just 1 or 2.', scene: { ...one, can: true }, sum: '1 × 2 = 2' },
      { say: 'Asha takes 2. Now you may take up to 4.', scene: { ...two, can: true }, sum: '2 × 2 = 4' },
      { say: 'You take 4. Now Asha may take up to 8.', scene: { ...four, can: true }, sum: '4 × 2 = 8' },
      { say: 'The gold numbers say how many were allowed. Take few: the next one is small. Take many: it is big.', scene: four, glow: [at('list')] },
    ],
  },
  {
    id: 'first',
    icon: '🏁',
    title: 'Who starts, and the first take',
    group: GROUPS.basic,
    steps: [
      { say: 'A new game with 16 coins. Nobody has taken yet. Chance picks who goes first.', scene: fresh },
      { say: 'The first take may be any number, but not the whole pile: 1 coin must stay.', scene: { ...fresh, pick: 3 }, glow: [at('most')], sum: '16 − 1 = 15' },
      { say: 'You take 3. From now on each take is at most twice the one before.', scene: take(fresh, 3), tap: at('go'), sum: '3 × 2 = 6' },
      { say: 'Play again: whoever lost the last game goes first. Here Asha lost, so Asha starts.', scene: deal(20, { first: 1 }) },
    ],
  },
];

const winning: LearnCase<FibnimScene>[] = [
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: 'Coins taken so far',
    steps: [
      { say: 'Asha took 6: you may take up to 12. But only 3 are left, so the gold number says 3.', scene: { ...close, pick: 3 }, score: taken(close), sum: '6 × 2 = 12' },
      { say: 'Take all 3. The last coin is yours, so you win!', scene: won, tap: at('go'), pops: [{ at: '.mk-pile', text: '+3', seat: 0 }], score: taken(won), tone: 'good' },
      { say: 'Asha has more coins: 10 against 8. That does not matter. Only the last coin counts.', scene: won, score: taken(won) },
      { say: 'This game has no points and no draw. Someone always takes the last coin.', scene: won, score: taken(won) },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: '12 coins are left and you may take up to 8. You want many coins, so you pick 4.', scene: { ...greedy, pick: 4 } },
      { say: 'Now Asha may take up to 8. And just 8 coins are left!', scene: { ...gift, can: true }, tap: at('go'), sum: '4 × 2 = 8', tone: 'bad' },
      { say: 'Asha takes all 8. The last coin is Asha’s, so you lose.', scene: take(gift, 8), tone: 'bad' },
    ],
  },
  {
    id: 'safe',
    icon: '🧮',
    title: 'Count before you take',
    group: GROUPS.points,
    steps: [
      { say: '11 coins are left and you may take up to 6. Which take is safe?', scene: { ...count, can: true } },
      { say: 'Take 4? Then 7 stay and Asha may take up to 8. Asha takes all 7 and wins.', scene: { ...count, pick: 4 }, sum: '4 × 2 = 8', tone: 'bad' },
      { say: 'Take 3? Then 8 stay and Asha may take only 6. Asha can’t take them all.', scene: { ...count, pick: 3 }, tap: at('minus'), sum: '3 × 2 = 6', tone: 'good' },
      { say: 'So count first: what stays must be more than twice your take.', scene: take(count, 3), tap: at('go'), sum: '8 is more than 6' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick: leave 3 coins',
    group: GROUPS.points,
    steps: [
      { say: '4 coins are left and you may take 1 or 2. Take 1 and leave 3 for Asha.', scene: { ...small, pick: 1 } },
      { say: 'Now Asha may take only 1 or 2, never all 3.', scene: { ...leave3, can: true }, tap: at('go'), sum: '1 × 2 = 2', tone: 'good' },
      { say: 'Asha takes 1? Then 2 are left and you may take both. You win.', scene: { ...take(leave3, 1), can: true }, tone: 'good' },
      { say: 'Asha takes 2? Then 1 is left and you take it. You win.', scene: { ...take(leave3, 2), can: true }, tone: 'good' },
      { say: '5, 8 and 13 are good too: leave that many, if Asha may not take them all at once.', scene: take(count, 3) },
    ],
  },
];

const special: LearnCase<FibnimScene>[] = [
  {
    id: 'three',
    icon: '👥',
    title: 'With 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi plays too. You go round the table: you, Asha, Ravi, then you again.', scene: trio },
      { say: 'The player just before you sets your number. Ravi took 2, so you may take up to 4.', scene: { ...trio4, pick: 4 }, sum: '2 × 2 = 4' },
      { say: 'You take the last coin: you win round 1. That is first place, and you are done.', scene: { ...take(trio4, 4), notes: { 0: '🥇' } }, tap: at('go'), tone: 'good' },
      { say: 'Asha and Ravi play on with a new pile. Asha comes after you, so Asha goes first.', scene: round2 },
      { say: 'Asha takes the last coin: second place. Ravi is last. With 4 players there is 1 round more.', scene: { ...take(round2, 2, 2, 4), notes: { 0: '🥇', 1: '🥈', 2: '🥉' } } },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are the blue team. Asha and Meera are the orange team.', scene: pair },
      { say: 'The turns go round: you, Asha, Ravi, Meera. It is Ravi’s turn, and Ravi may take 4.', scene: { ...take(pair, 1, 2), can: true }, sum: '2 × 2 = 4' },
      { say: 'Ravi takes the last coin. Your team wins: you and Ravi together!', scene: take(pair, 1, 2, 4), tone: 'good' },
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
      { say: 'Time is up? The game takes coins for you. Here it takes 2.', scene: take(mine, 2) },
      { say: 'Miss 2 turns in a row and you get only 8 seconds, until you play yourself again.', scene: { ...take(mine, 2, 1), clock: 8 } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'With 2 players: Asha leaves. You win at once, even with many coins on the table.', scene: { ...mine, over: true, out: [1], notes: { 0: '🏆', 1: '👋' } }, tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: { ...mine, over: true, out: [1], notes: { 1: '🚫' } } },
      { say: 'With 3 or 4 players the others play on with the same pile. Whoever left is last.', scene: { ...take(trio, 2, 2), out: [2], notes: { 2: '👋' } } },
    ],
  },
  {
    id: 'room',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'A normal game has 25 to 40 coins. Here are 32, in towers of 20.', scene: deal(32, { cap: 20 }) },
      { say: 'The host can choose Few: 15 to 25 coins. That is a short game.', scene: deal(18, { cap: 20 }) },
      { say: 'Or Many: 40 to 60 coins. That is a long game.', scene: deal(48, { cap: 20 }) },
    ],
  },
];

const game: LearnGame<FibnimScene> = {
  kind: 'fibnim',
  goal: 'Take the last coin. Each take is at most twice the one before.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases: [...basics, ...winning, ...special],
  Board: FibnimScenes,
};
export default game;
