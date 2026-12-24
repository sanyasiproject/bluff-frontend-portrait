// Coins in a Row, case by case. Every take and every point comes from boards/coinrow.tsx
import { TURN_TIMER } from '../../types';
import { box, coin, COLORS, CoinrowScenes, NAMES, points, row, signs, take, TAKE, type CoinrowScene } from '../boards/coinrow';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

/** the row as it lies now, with everyone's points */
const show = (scene: CoinrowScene) => ({ scene, score: points(scene) });
/** a take: the points of its coins fly to the player who took them */
const play = (scene: CoinrowScene) => ({ scene, pops: signs(scene), score: points(scene) });
const empty = (players: number): number[][] => Array.from({ length: players }, () => []);

const six = row([4, 7, 2, 9, 5, 8]);
const six4 = take(take(take(take(six, 'right'), 'left'), 'left'), 'left');
const sixEnd = take(take(six4, 'left'), 'left');

const ten = row([3, 5, 1, 7, 2, 9, 4, 6, 2, 8]);
const ten1 = take(ten, 'right');

const four = row([4, 9, 5, 8]);
const four1 = take(four, 'right');
const four2 = take(four1, 'left');
const four3 = take(four2, 'left');

const pair = row([4, 5, 7, 9, 2, 1, 3, 8], undefined, { two: true });
const pair1 = take(pair, 'right', 2);
const pair2 = take(pair1, 'left');
const pair4 = take(take(pair2, 'left', 2), 'left', 2);

const add = row([7, 2, 4, 9], [[8, 3], [6, 5]]);
const add1 = take(add, 'right');
const add2 = take(add1, 'left');

const look = row([5, 9, 2, 7, 1, 4]);
const look1 = take(look, 'left');
const look2 = take(look1, 'left');
const look3 = take(look2, 'right');

const half = row([6, 9, 2, 7, 1, 3]);
const half1 = take(half, 'right');
const half2 = take(half1, 'left');
const halfEnd = take(take(take(take(half2, 'left'), 'left'), 'left'), 'left');

const last = row([5], [[9, 3, 4], [7, 3, 1], [6, 4, 2]], { turn: 1 });
const both = take(last, 'left');

const table = row([3, 5, 1, 7, 2, 9, 4, 6, 2, 8], empty(4));
const table4 = take(take(take(take(table, 'right'), 'left'), 'left'), 'right');
const three = row([], [[8, 5, 4, 2], [6, 9, 3], [7, 2, 5]], { over: true });

const again = row([], [[7, 4, 2], [9, 5, 6]], { over: true });
const next = row([5, 2, 8, 1, 6, 3, 9, 4, 7, 2]);

const slow = row([6, 2, 7, 3, 1, 8], [[5, 9], [4, 7]]);
const slow1 = take(slow, 'right');
slow1.last!.auto = true;

const trio = row([2, 3], [[8, 3], [5, 4], [9, 6]]);
const gone = { ...trio, out: [2] };
const goneEnd = take(take(gone, 'right'), 'left');
const alone = row([7, 2, 4], [[5, 4], [8, 6]], { out: [1], over: true });

const usual = row([6, 2, 9, 4, 1, 7, 3, 8, 5, 2, 6, 9, 1, 4]);
const long = row([3, 8, 1, 6, 5, 9, 2, 4, 7, 1, 8, 3, 6, 2, 9, 5, 4, 7]);
const big = row([12, 4, 19, 7, 15, 2, 20, 9, 11, 6], undefined, { big: true });

const cases: LearnCase<CoinrowScene>[] = [
  {
    id: 'goal',
    icon: '🪙',
    title: 'What gives you points',
    group: GROUPS.basic,
    steps: [
      { say: 'The number on a coin is its points. The 9 gives 9 points, the 2 gives only 2.', scene: six, glow: [coin(3), coin(2)] },
      { say: 'The colour helps too: copper is small, silver is medium, gold is big.', scene: six },
      { say: 'The coins you take go into your box. Add them up: these are your points.', ...show({ ...six4, lit: [0] }), sum: '8 + 7 = 15' },
      { say: 'When no coin is left, the game ends. The most points wins. Here you win!', ...show(sixEnd), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '✋',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn: the two end coins glow. You may take one of them.', ...show(ten), glow: [coin(0), coin(9)] },
      { say: 'The coins between them are closed. You cannot take them yet.', ...show({ ...ten, dark: [1, 2, 3, 4, 5, 6, 7, 8] }) },
      { say: 'Tap an end coin, then press Take. The button shows the points you get.', ...show({ ...ten, pick: 9 }), tap: coin(9) },
      { say: 'The 8 is yours: 8 points. Now the 2 behind it is the new end.', ...play(ten1), tap: TAKE, glow: [coin(8)], tone: 'good' },
      { say: 'Then Asha takes 1 coin, and it is your turn again. Nobody may skip a turn.', ...play(take(ten1, 'left')) },
    ],
  },
  {
    id: 'game',
    icon: '🎬',
    title: 'A whole small game',
    group: GROUPS.basic,
    steps: [
      { say: 'A very short row, to show you a whole game. You start.', ...show(four) },
      { say: 'You take the 8. Now the 4 and the 5 are the ends.', ...play(four1), tap: coin(3), tone: 'good' },
      { say: 'Asha takes the 4. Now the 9 is at the end!', ...play(four2) },
      { say: 'You take the 9.', ...play(four3), tap: coin(1), sum: '8 + 9 = 17', tone: 'good' },
      { say: 'Asha takes the last coin, so the game ends. 17 is more than 9: you win!', ...play(take(four3, 'left')), sum: '4 + 5 = 9' },
    ],
  },
  {
    id: 'two',
    icon: '✌️',
    title: 'Rooms with 1 or 2 coins',
    group: GROUPS.basic,
    steps: [
      { say: 'In some rooms you may take 1 or 2 coins in a turn. Then 2 coins glow at each end.', ...show(pair), glow: [0, 1, 6, 7].map(coin) },
      { say: 'Tap the second coin to take both. Or take only the 8. You choose.', ...show({ ...pair, pick: 6 }), tap: coin(6) },
      { say: 'Both coins must come from the same end. One from each end is not allowed.', ...play(pair1), tap: TAKE, sum: '3 + 8 = 11', tone: 'good' },
      { say: 'Asha takes only 1 coin here. With 2 coins she would open the 7 and the 9 for you.', ...play(pair2), glow: [coin(2), coin(3)] },
      { say: 'At the end only 1 coin is left. Then you can take just this one.', ...show(pair4), glow: [coin(5)] },
    ],
  },
  {
    id: 'add',
    icon: '➕',
    title: 'Points only go up',
    group: GROUPS.points,
    steps: [
      { say: 'You have two coins so far, an 8 and a 3. That makes 11 points.', ...show({ ...add, lit: [0] }), sum: '8 + 3 = 11' },
      { say: 'You take the 9. It is added to your points.', ...play(add1), tap: coin(3), sum: '11 + 9 = 20', tone: 'good' },
      { say: 'Asha takes the 7. It is added to her points.', ...play(add2), sum: '11 + 7 = 18' },
      { say: 'Points never go down. Nobody can take a coin back from you.', ...show({ ...add2, lit: [0, 1] }) },
    ],
  },
  {
    id: 'open',
    icon: '😱',
    title: 'Look behind the coin',
    group: GROUPS.points,
    steps: [
      { say: 'The 5 is bigger than the 4. But look behind the 5: there is a 9!', ...show(look), glow: [coin(1)] },
      { say: 'You take the 5. Now the 9 is at the end.', ...play(look1), tap: coin(0) },
      { say: 'Asha takes the 9. You opened it for her!', ...play(look2), tone: 'bad' },
      { say: 'Now you look first: behind the 2 is a 7. So you take the 4.', ...play(look3), tap: coin(5), sum: '5 + 4 = 9', tone: 'good' },
      { say: 'Asha must take the 2 or the 1. Both open the 7 for you!', ...play(take(look3, 'left')), glow: [coin(3)], tone: 'good' },
    ],
  },
  {
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: GROUPS.points,
    steps: [
      { say: '2 players, 1 coin a turn, and you start? Then add up every second coin.', ...show({ ...half, dark: [0, 2, 4] }), sum: '9 + 7 + 3 = 19' },
      { say: 'Now add up the other half. It gives less, so you want the first half.', ...show({ ...half, dark: [1, 3, 5] }), sum: '6 + 2 + 1 = 9' },
      { say: 'Take the end coin of your half: the 3, not the 6.', ...play(half1), tap: coin(5), tone: 'good' },
      { say: 'Now both ends are from Asha’s half. She takes the 6 and opens your 9.', ...play(half2), glow: [coin(1)] },
      { say: 'Always take at the end where Asha took. So you get your whole half and win.', ...show(halfEnd), sum: '3 + 9 + 7 = 19', tone: 'good' },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    steps: [
      { say: 'You have 16 points, Asha 11 and Ravi 12. Asha takes the last coin now.', ...show(last), glow: [coin(0)] },
      { say: 'Both have 16 now. Equal points: you both win and share the first place.', ...play(both), sum: '11 + 5 = 16' },
      { say: 'Ravi is third, not second, because two players have more than he has.', ...show({ ...both, lit: [2] }) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2, 3 or 4 can play. Everyone plays alone. There are no teams in this game.', scene: table },
      { say: 'The turn goes round: you, Asha, Ravi, Meera, then you again.', scene: table, runs: [{ path: [0, 1, 2, 3].map(box), icon: '👇', color: '#ffd75e', off: 0.3 }] },
      { say: 'The 3 others all take a coin before your next turn. A big end coin will not wait.', scene: { ...table4, lit: [1, 2, 3] } },
      { say: '10 coins and 3 players: who starts gets 4 coins, the others get 3. That is normal.', scene: { ...three, lit: [0] } },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game the computer picks who starts. Here it is Asha.', scene: { ...next, turn: 1 } },
      { say: 'Press Play again after a game: who came last starts the next one.', scene: { ...again, lit: [0] } },
      { say: 'You came last, so now you start.', scene: next },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `With the turn timer on you have ${TURN_TIMER.turnSec} seconds for a turn. Some rooms give 15 or 45.`, ...show(slow) },
      { say: 'No coin taken in time? Then the game takes one for you. You get its points.', ...play(slow1) },
      { say: `Late 2 times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you take a coin yourself.`, ...show(take(slow1, 'left')) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi has the most points: 15. Now he leaves the game.', ...show({ ...trio, lit: [2] }) },
      { say: 'His coins do not go back into the row. You and Asha play on without him.', ...show(gone) },
      { say: 'Ravi comes last, even with 15 points. You have more than Asha: you win.', ...show(goneEnd), tone: 'good' },
      { say: 'All others left? The game ends at once. You win with 9, even if Asha had 14.', scene: alone },
      { say: 'The host removes a player and only one is left? Then the game stops and nobody wins.', scene: { ...alone, over: false, turn: -1 } },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'Coins: 10, 14 or 18 in the row. This is a row of 14.', scene: usual },
      { say: 'And this is a row of 18. The game takes longer.', scene: long },
      { say: 'Values: the coins go from 1 to 9, or from 1 to 20 like here.', scene: big, glow: [coin(6)] },
      { say: 'Take: 1 coin in a turn, or 1 or 2 coins from one end.', scene: pair, glow: [0, 1, 6, 7].map(coin) },
    ],
  },
];

const game: LearnGame<CoinrowScene> = {
  kind: 'coinrow',
  goal: 'Take coins from the ends of the row. The most points wins.',
  seats: NAMES.map((name, i) => ({ name, color: COLORS[i] })),
  // a new case starts with its own row
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { ...s.scene, key: c.id } })) })),
  Board: CoinrowScenes,
};
export default game;
