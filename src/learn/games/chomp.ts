// Chomp, case by case. Every board follows the server's rules (bluff-backend/src/games/chomp)
import { bar, bite, ChompScenes, COLORS, EAT, NAMES, over, player, poison, square, whole, type ChompScene } from '../boards/chomp';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const ENDS = 'Win or lose';
/** a square of a bar with 5 in a row, the bar of most cases */
const sq = (row: number, col: number) => square(5, row, col);

const cases: LearnCase<ChompScene>[] = [];

// ---------- How to play ----------
{
  const lone = bar(5, [1, 0, 0, 0], { turn: 1, key: 'goal3' });
  cases.push({
    id: 'goal',
    icon: '☠️',
    title: 'Who wins',
    group: GROUPS.basic,
    steps: [
      { say: 'This is a chocolate bar. The square with the skull, at the top left, is poison.', scene: whole(4, 5, { key: 'goal' }), glow: [sq(0, 0)] },
      { say: 'All players eat from it in turn. So the bar gets smaller and smaller.', scene: bar(5, [5, 3, 2, 0], { key: 'goal2' }) },
      { say: 'At last only the poison is left. Here it is Asha’s turn, so she must eat it.', scene: lone, glow: [player(1)] },
      { say: 'Asha ate the poison, so she loses. You win!', scene: poison(lone), tone: 'good' },
    ],
  });
}
{
  const s0 = whole(4, 5, { key: 'turn' });
  const s1 = { ...s0, pick: [2, 3] as [number, number] };
  const s2 = bite(s0, 2, 3);
  cases.push({
    id: 'turn',
    icon: '✋',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn: pick any square that is still there, but not the poison.', scene: s0 },
      { say: 'Tap a square. The red stripes show what you will eat: here 4 squares.', scene: s1, tap: sq(2, 3) },
      { say: 'Press Eat and they are gone. A dashed mark shows where you took your bite.', scene: s2, tap: EAT, glow: [sq(2, 3)] },
      { say: 'Then it is Asha’s turn. She eats 2 squares. Nobody may skip a turn.', scene: bite(s2, 3, 1), glow: [sq(3, 1)] },
    ],
  });
}
{
  const full = whole(4, 5, { key: 'bite' });
  cases.push({
    id: 'bite',
    icon: '🍫',
    title: 'Which squares go',
    group: GROUPS.basic,
    steps: [
      { say: 'A bite takes the square you tap and everything to the right of it and below.', scene: { ...full, shade: [1, 2] }, glow: [sq(1, 2)], runs: [{ path: [sq(1, 2), sq(1, 4)], icon: '➡️', color: '#ffe082' }, { path: [sq(1, 2), sq(3, 2)], icon: '⬇️', color: '#ffe082' }], sum: '3 × 3 = 9 squares' },
      { say: 'The square in the bottom right corner takes only itself.', scene: { ...full, shade: [3, 4] }, glow: [sq(3, 4)], sum: '1 × 1 = 1 square' },
      { say: 'A square in the top row takes its whole column and all columns right of it.', scene: { ...full, shade: [0, 3] }, glow: [sq(0, 3)], sum: '4 × 2 = 8 squares' },
      { say: 'A square at the left edge takes its whole row and all rows below it.', scene: { ...full, shade: [2, 0] }, glow: [sq(2, 0)], sum: '2 × 5 = 10 squares' },
      { say: 'Some squares are gone already? Then you eat only the ones that are left.', scene: bar(5, [5, 3, 3, 1], { shade: [1, 1], key: 'bite2' }), glow: [sq(1, 1)], sum: '2 + 2 = 4 squares' },
    ],
  });
}
{
  const s0 = bite(whole(4, 5, { turn: 1, key: 'game' }), 1, 1);
  const s1 = bite(s0, 0, 4);
  const s2 = bite(s1, 0, 1);
  const s3 = bite(s2, 1, 0);
  cases.push({
    id: 'game',
    icon: '🎬',
    title: 'A whole small game',
    group: GROUPS.basic,
    steps: [
      { say: 'The smallest bar. Asha starts and bites here: 12 squares are gone.', scene: s0, glow: [sq(1, 1)], sum: '3 × 4 = 12 squares' },
      { say: 'You eat only the last square of the top row.', scene: s1, tap: sq(0, 4) },
      { say: 'Asha eats the 3 squares to the right of the poison.', scene: s2 },
      { say: 'You eat the 3 squares below it. Now only the poison is left!', scene: s3, tap: sq(1, 0) },
      { say: 'It is Asha’s turn, so she must eat it. She loses and you win!', scene: poison(s3), tone: 'good' },
    ],
  });
}

// ---------- Win or lose ----------
{
  const s0 = bar(5, [2, 1, 0, 0], { key: 'lose' });
  const s1 = bite(s0, 0, 1);
  const s2 = bite(s1, 1, 0);
  cases.push({
    id: 'lose',
    icon: '😵',
    title: 'How you lose',
    group: ENDS,
    steps: [
      { say: 'Only 2 squares and the poison are left, and it is your turn.', scene: s0 },
      { say: 'You must eat one of the 2 squares. You take the one on the right.', scene: s1, tap: sq(0, 1) },
      { say: 'Asha eats the other one. Now only the poison is left for you!', scene: s2 },
      { say: 'You must eat the poison, so you lose. Asha wins.', scene: poison(s2), tone: 'bad' },
    ],
  });
}
{
  const s0 = bar(5, [1, 1, 0, 0], { turn: 1, key: 'many' });
  const s1 = bite(s0, 1, 0);
  cases.push({
    id: 'many',
    icon: '⚖️',
    title: 'Eating a lot does not help',
    group: ENDS,
    count: 'Squares eaten',
    steps: [
      { say: 'You have eaten 16 squares, Asha only 2. That looks good for you.', scene: s0, score: [16, 2] },
      { say: 'Asha eats the last square. Now the poison is yours.', scene: s1, score: [16, 3], pops: [{ at: sq(1, 0), text: '+1', seat: 1 }] },
      { say: 'You lose, even with 16 squares. Only the poison counts.', scene: poison(s1), score: [16, 3], tone: 'bad' },
    ],
  });
}
{
  const s0 = bar(5, [4, 1, 1, 0], { key: 'trick' });
  const s1 = bite(s0, 0, 3);
  const s2 = bite(s1, 0, 2);
  const s3 = bite(s2, 2, 0);
  cases.push({
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: ENDS,
    steps: [
      { say: '2 players, and only one row and one column are left? Count them: here 3 and 2.', scene: s0, glow: [sq(0, 1), sq(0, 2), sq(0, 3), sq(1, 0), sq(2, 0)] },
      { say: 'Make both sides the same. You take 1 on the right: now it is 2 and 2.', scene: s1, tap: sq(0, 3), sum: '3 − 1 = 2' },
      { say: 'Asha takes 1 on the right. What do you do now?', scene: s2 },
      { say: 'You copy her: she took 1, so you take 1 on the other side.', scene: s3, tap: sq(2, 0) },
      { say: 'Go on like this. The last square is yours, and only the poison is left for Asha.', scene: bite(bite(s3, 1, 0), 0, 1), tone: 'good' },
    ],
  });
}

// ---------- Special cases ----------
{
  const s0 = bar(5, [3, 2, 0, 0], { key: 'last' });
  cases.push({
    id: 'last',
    icon: '🚫',
    title: 'The poison goes last',
    group: GROUPS.special,
    steps: [
      { say: 'It is your turn. May you eat the poison now, and end the game?', scene: s0 },
      { say: 'No. Nobody can eat the poison while other squares are left.', scene: { ...s0 }, tap: sq(0, 0), pops: [{ at: sq(0, 0), text: '🚫', tone: 'bad' }] },
      { say: 'Is only the poison left? You need not tap. The game eats it for you.', scene: bar(5, [1, 0, 0, 0], { key: 'last2' }), glow: [sq(0, 0)] },
    ],
  });
}
{
  const s0 = whole(4, 5, { players: 4, key: 'players' });
  const s1 = bar(5, [1, 1, 1, 0], { players: 4, key: 'players3' });
  cases.push({
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2, 3 or 4 players can play. Everyone plays alone, there are no teams.', scene: s0 },
      { say: 'The turn goes round: you, Asha, Ravi, Meera, then you again.', scene: s0, runs: [{ path: [0, 1, 2, 3].map(over), icon: '🍫', color: '#ffe082' }] },
      { say: 'The poison eater loses. All the others win and share the first place.', scene: poison(bar(5, [1, 0, 0, 0], { players: 4, turn: 3, key: 'players2' })), glow: [0, 1, 2].map(player) },
      { say: 'So look who comes after you. Here it is Asha.', scene: s1, glow: [player(1)] },
      { say: 'Leave only the poison, and the next player must eat it.', scene: bite(s1, 1, 0), tap: sq(1, 0), tone: 'good' },
    ],
  });
}
{
  const ended = poison(bar(5, [1, 0, 0, 0], { key: 'start2' }));
  cases.push({
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game the computer picks who starts. Here it is Asha.', scene: whole(4, 5, { turn: 1, key: 'start' }), glow: [player(1)] },
      { say: 'Press Play again after a game: the player who ate the poison starts the new one.', scene: ended, glow: [player(0)] },
      { say: 'You ate the poison, so now you start.', scene: whole(4, 5, { key: 'start3' }), glow: [player(0)] },
    ],
  });
}
{
  const s0 = whole(4, 5, { key: 'time' });
  const s1 = bite(s0, 2, 2);
  cases.push({
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'With the turn timer on you have 30 seconds for a turn. Some rooms give 15 or 45.', scene: s0, pops: [{ at: sq(0, 4), text: '⏰ 30' }] },
      { say: 'No bite in time? Then the game bites for you.', scene: { ...s1, last: { ...s1.last!, auto: true } }, glow: [sq(2, 2)], pops: [{ at: sq(0, 4), text: '⏰ 0', tone: 'bad' }] },
      { say: 'Late 2 times in a row? Then you get only 8 seconds, until you bite yourself.', scene: bite(s1, 1, 3), pops: [{ at: sq(0, 4), text: '⏰ 8', tone: 'bad' }] },
    ],
  });
}
{
  const s0 = bar(5, [5, 5, 3, 3], { players: 3, key: 'leave' });
  cases.push({
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves the game. The bar stays as it is. You and Asha play on.', scene: { ...s0, out: [2] }, glow: [player(2)] },
      { say: 'At the end Ravi is last, even behind Asha who ate the poison.', scene: poison(bar(5, [1, 0, 0, 0], { players: 3, turn: 1, out: [2], key: 'leave2' })), glow: [player(2)] },
      { say: 'All others left? The game ends at once and you win.', scene: bar(5, [5, 5, 3, 3], { out: [1], over: true, key: 'leave3' }), tone: 'good' },
      { say: 'The host removes a player and only one is left? Then the game stops and nobody wins.', scene: bar(5, [5, 5, 3, 3], { out: [1], removed: true, key: 'leave4' }) },
    ],
  });
}
cases.push({
  id: 'settings',
  icon: '⚙️',
  title: 'Settings of the room',
  group: GROUPS.special,
  steps: [
    { say: 'The bar has 4 sizes. The smallest has 4 rows with 5 squares.', scene: whole(4, 5, { key: 'size1' }), sum: '4 × 5 = 20 squares' },
    { say: 'The usual bar has 5 rows with 6 squares.', scene: whole(5, 6, { key: 'size2' }), sum: '5 × 6 = 30 squares' },
    { say: 'The next one has 6 rows with 7 squares.', scene: whole(6, 7, { key: 'size3' }), sum: '6 × 7 = 42 squares' },
    { say: 'The biggest has 7 rows with 8 squares. This game takes the longest.', scene: whole(7, 8, { key: 'size4' }), sum: '7 × 8 = 56 squares' },
  ],
});

const game: LearnGame<ChompScene> = {
  kind: 'chomp',
  goal: 'Eat the chocolate bar. Whoever must eat the poison loses.',
  seats: NAMES.map((name, i) => ({ name, color: COLORS[i] })),
  cases,
  Board: ChompScenes,
};

export default game;
