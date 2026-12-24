// Saanp Seedhi, case by case. Every move, slide and bite is worked out in boards/snakes.tsx
import { gameOpt, SNAKES_BITE_BACK, SNAKES_COLORS, TURN_TIMER } from '../../types';
import { by, die, HEX, land, NAMES, press, roll, slide, SnakesScenes, sq, wait, walk, type SnakesScene } from '../boards/snakes';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const RULES = 'Sixes, 100 and bites';
const SETTINGS = 'Settings of the room';
const SQUARE = 'Square now';
const BACK = SNAKES_BITE_BACK;
const up = '#7dffb0';
const down = '#ff8a80';
const on = (s: SnakesScene) => s.at.map((p) => p ?? 0);

const start: SnakesScene = { at: [0, 0], turn: 0, dice: null };
const got3 = roll(start, 3);
const in6 = roll(wait(got3, 0), 6);
const got5 = roll(wait(in6, 0, 'more'), 5);

const low = (you: number, asha: number, rules?: SnakesScene['rules']): SnakesScene => ({ at: [you, asha], turn: 0, dice: null, rules });
const high = (you: number, asha: number, rules?: SnakesScene['rules']): SnakesScene => ({ ...low(you, asha, rules), part: 'top' });

const one6 = roll(low(14, 36), 6);
const two6 = roll(wait(one6, 0, 'more'), 6);
const three6 = roll(wait(two6, 0, 'more'), 6);

const near = high(97, 83);
const over6 = roll(near, 6);
const over5 = wait(over6, 0, 'more');
const bite = slide(low(20, 24), 4);
const bitten = roll(wait(bite, 1), 5);

const first: SnakesScene = { at: [100, 97, 83, 61], part: 'top', turn: 1, dice: null };
const table: SnakesScene = { at: [16, 24, 37] };

const cases: LearnCase<SnakesScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'How you win',
    group: GROUPS.basic,
    steps: [
      { say: 'You are the red goti. Go from square 1 up to square 100.', scene: { at: [1], part: 'all' }, glow: [sq(1), sq(100)] },
      { say: 'Just follow the numbers: to the right, up one row, to the left, up again.', scene: { at: [1], part: 'all' }, runs: [{ path: walk(1, 100), color: '#fff', off: 0.2 }] },
      { say: 'A ladder takes you up, a snake brings you down.', scene: { at: [1], part: 'all' }, runs: [{ path: [sq(28), sq(84)], color: up }, { path: [sq(87), sq(36)], color: down }] },
      { say: 'The first player on square 100 wins!', scene: { at: [100, 73, 45], part: 'all' }, glow: [sq(100)], tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '🎲',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: SQUARE,
    steps: [
      { say: 'Your goti waits beside the board. It needs a 6 to come in. Tap the dice.', scene: start, glow: [die()], score: on(start) },
      { say: 'You got 3. That is not a 6, so your goti stays and your turn is over.', scene: got3, tap: press(), score: on(got3), tone: 'bad' },
      { say: 'Next turn: a 6! Your goti comes to square 1.', scene: in6, tap: press(), glow: [sq(1)], score: on(in6), tone: 'good' },
      { say: 'A 6 also gives one more roll. You got 5: your goti walks 5 squares by itself.', scene: got5, tap: press(), score: on(got5), sum: '1 + 5 = 6', tone: 'good' },
      { say: 'So you only roll, the game moves your goti. Now it is Asha’s turn.', scene: wait(got5, 1), glow: [die()], score: on(got5) },
    ],
  },
  {
    id: 'ladder',
    icon: '🪜',
    title: 'Ladders take you up',
    group: GROUPS.basic,
    count: SQUARE,
    steps: [
      { say: 'You were on 1 and got 3. You land on 4, at the foot of a ladder.', scene: land(low(1, 16), 3), glow: [sq(4)], score: [4, 16], sum: '1 + 3 = 4' },
      { say: 'So you climb up to 14 at once. That is 10 squares for free!', scene: slide(low(1, 16), 3), glow: [sq(14)], score: [14, 16], sum: '4 + 10 = 14', tone: 'good' },
      { say: 'You must land on the foot. If you walk past it or stand on the top, nothing happens.', scene: { ...roll(low(3, 16), 2), way: [4] } },
    ],
  },
  {
    id: 'snake',
    icon: '🐍',
    title: 'Snakes bring you down',
    group: GROUPS.basic,
    count: SQUARE,
    steps: [
      { say: 'You were on 14 and got 3. You land on 17, on the head of a snake.', scene: land(low(14, 20), 3), glow: [sq(17)], score: [17, 20], sum: '14 + 3 = 17' },
      { say: 'So you slide down to its tail, on 7. You lose 10 squares.', scene: slide(low(14, 20), 3), glow: [sq(7)], score: [7, 20], sum: '17 − 10 = 7', tone: 'bad' },
      { say: 'Only the head is bad. If you walk past it or stand on the tail, nothing happens.', scene: { ...roll(low(14, 20), 4), way: [15, 16, 17] } },
    ],
  },
  {
    id: 'six',
    icon: '😵',
    title: 'A 6 rolls again, but not 3 times',
    group: RULES,
    count: SQUARE,
    steps: [
      { say: 'You got a 6. You go 6 squares and roll again.', scene: one6, score: on(one6), sum: '14 + 6 = 20', tone: 'good' },
      { say: 'A second 6! Again 6 squares, and you roll again.', scene: two6, tap: press(), score: on(two6), sum: '20 + 6 = 26', tone: 'good' },
      { say: 'A third 6 in the same turn does not count. Your goti stays and your turn is over.', scene: three6, tap: press(), pops: [{ at: by(26), text: '😵' }], score: on(three6), tone: 'bad' },
      { say: 'What you walked before stays: you are still on 26. Now Asha rolls.', scene: wait(three6, 1), glow: [sq(26)], score: on(three6) },
    ],
  },
  {
    id: 'exact',
    icon: '🎯',
    title: '100 needs the exact number',
    group: RULES,
    count: SQUARE,
    steps: [
      { say: 'You are on 97. Only 3 squares are left, so you need a 3.', scene: { ...near, way: [98, 99, 100] }, score: on(near) },
      { say: 'You got 6: 3 too many. You go up to 100 and then 3 back. You are on 97 again.', scene: over6, tap: press(), glow: [sq(97)], score: on(over6), sum: '100 − 3 = 97' },
      { say: 'After a 6 you roll again: a 5. That is 2 too many, so you go back to 98.', scene: land(over5, 5), tap: press(), glow: [sq(98)], score: [98, 83], sum: '100 − 2 = 98' },
      { say: 'On 98 is a snake. It counts here too: you slide down to 79!', scene: slide(over5, 5), glow: [sq(79)], score: on(slide(over5, 5)), sum: '98 − 19 = 79', tone: 'bad' },
      { say: 'With a 3 on 97 you are exactly on 100, and you win!', scene: roll(near, 3), glow: [sq(100)], sum: '97 + 3 = 100', tone: 'good' },
    ],
  },
  {
    id: 'bite',
    icon: '😬',
    title: `Bite: send them back ${BACK}`,
    group: RULES,
    count: SQUARE,
    steps: [
      { say: 'You were on 20 and got 4. You land on 24, and Asha is standing there.', scene: land(low(20, 24), 4), glow: [sq(24)], score: [24, 24], sum: '20 + 4 = 24' },
      { say: `You bite her! Asha must go back ${BACK} squares, to 19.`, scene: bite, pops: [{ at: by(19), text: `−${BACK}`, seat: 1 }], score: on(bite), sum: `24 − ${BACK} = 19`, tone: 'good' },
      { say: `Now Asha got 5 and lands on your square. She bites you: you go back ${BACK}.`, scene: bitten, pops: [{ at: by(19), text: `−${BACK}`, seat: 0 }, { at: by(24), text: '+5', seat: 1 }], score: on(bitten), sum: `24 − ${BACK} = 19`, tone: 'bad' },
    ],
  },
  {
    id: 'biteMore',
    icon: '💡',
    title: 'Bite: 4 things to know',
    group: RULES,
    steps: [
      { say: 'It works after a ladder too. You climb up to 42, and Asha goes back to 37.', scene: roll(low(18, 42), 3), glow: [sq(42), sq(37)], sum: `42 − ${BACK} = 37`, tone: 'good' },
      { say: `If two players stand there, both go back ${BACK}.`, scene: roll({ at: [20, 24, 24], turn: 0, dice: null }, 4), glow: [sq(19)], sum: `24 − ${BACK} = 19` },
      { say: 'Nobody goes back below square 1. Asha was on 3, now she is on 1.', scene: roll(low(1, 3), 2), glow: [sq(1)] },
      { say: 'Asha goes back from 22 to 17. The snake there does nothing: only her own roll counts.', scene: roll(low(18, 22), 4), glow: [sq(17)], sum: `22 − ${BACK} = 17` },
    ],
  },
  {
    id: 'straight',
    icon: '🚀',
    title: 'Go straight: no 6 to start',
    group: SETTINGS,
    steps: [
      { say: 'The host picks the settings. With “Go straight” you need no 6 to start.', scene: low(0, 0, { six: false }), glow: [die()] },
      { say: 'You got 5. Your goti goes to square 5 at once.', scene: roll(low(0, 0, { six: false }), 5), tap: press(), sum: '0 + 5 = 5', tone: 'good' },
    ],
  },
  {
    id: 'any',
    icon: '🏁',
    title: 'Any roll: past 100 is fine',
    group: SETTINGS,
    steps: [
      { say: 'With “Any roll” you do not need the exact number. 3 or more is enough here.', scene: { ...high(97, 83, { exact: false }), way: [98, 99, 100] } },
      { say: 'You got 5. You stop on 100 and win!', scene: roll(high(97, 83, { exact: false }), 5), tap: press(), glow: [sq(100)], tone: 'good' },
    ],
  },
  {
    id: 'one',
    icon: '1️⃣',
    title: 'One roll: a 6 is not special',
    group: SETTINGS,
    steps: [
      { say: 'With “One roll” everyone rolls only once in a turn, even with a 6.', scene: low(14, 36, { bonus: false }), glow: [die()] },
      { say: 'You got a 6 and go 6 squares. That was your turn.', scene: roll(low(14, 36, { bonus: false }), 6), tap: press(), sum: '14 + 6 = 20' },
      { say: 'Now Asha rolls.', scene: wait(roll(low(14, 36, { bonus: false }), 6), 1), glow: [die()] },
    ],
  },
  {
    id: 'share',
    icon: '🤝',
    title: 'Bite off: share a square',
    group: SETTINGS,
    steps: [
      { say: 'If “Bite” is off, nobody is sent back. Asha stands on 24.', scene: low(20, 24, { bite: false }), glow: [sq(24)] },
      { say: 'You got 4 and land on 24 too. You both stay there.', scene: roll(low(20, 24, { bite: false }), 4), tap: press(), glow: [sq(24)], sum: '20 + 4 = 24' },
    ],
  },
  {
    id: 'end',
    icon: '🏆',
    title: 'When the game ends',
    group: GROUPS.special,
    steps: [
      { say: 'You are the first on 100: you win! The others play on for the next places.', scene: first, glow: [sq(100)], tone: 'good' },
      { say: 'Asha got 3 and is on 100 too. She is 2nd.', scene: roll(first, 3), glow: [sq(100)], sum: '97 + 3 = 100' },
      { say: 'Ravi is 3rd. Only Meera is left now, so the game ends and she is last.', scene: { at: [100, 100, 100, 76], part: 'top' }, glow: [sq(76)] },
      { say: 'With 2 players the game ends as soon as one is on 100.', scene: { at: [100, 83], part: 'top' }, glow: [sq(100)] },
    ],
  },
  {
    id: 'time',
    icon: '⏰',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can put a turn clock on, for example ${TURN_TIMER.turnSec} seconds.`, scene: { ...low(22, 36), clock: `0:${TURN_TIMER.turnSec}` }, glow: [die()] },
      { say: 'Too slow? Then the game rolls the dice for you.', scene: { ...roll(low(22, 36), 3), clock: '0:00' }, sum: '22 + 3 = 25' },
      { say: `Too slow ${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you roll yourself again.`, scene: { ...low(25, 36), clock: `0:0${TURN_TIMER.awaySec}` }, tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '👋',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'There are 3 players. Ravi leaves the game.', scene: table, glow: [sq(37)] },
      { say: 'He loses and his goti goes away. The others play on.', scene: { at: [16, 24, null] } },
      { say: 'If all the others leave and only you are left, you win at once.', scene: { at: [16, null, null] }, glow: [sq(16)], tone: 'good' },
      { say: 'But if the host removes the last other player, nobody wins.', scene: { at: [16, null, null] } },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2 to 8 players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 people can play. Everyone has one goti in their own colour.', scene: { at: [3, 12, 26, 33, 48, 55, 66, 71], part: 'all' }, glow: [3, 12, 26, 33, 48, 55, 66, 71].map(sq) },
      { say: 'The game picks who starts. Then you roll one after the other. There are no teams.', scene: { at: [3, 12, 26, 33, 48, 55, 66, 71], part: 'all' } },
    ],
  },
];

/** the case that shows a setting when it is off */
const OFF = { six: 'straight', exact: 'any', bonus: 'one', bite: 'share' } as const;

const game: LearnGame<SnakesScene> = {
  kind: 'snakes',
  goal: 'Be the first on square 100.',
  seats: NAMES.map((name, i) => ({ name, color: HEX[SNAKES_COLORS[i]] })),
  cases,
  first: (config) => (Object.keys(OFF) as (keyof typeof OFF)[]).filter((id) => gameOpt<boolean>(config, id) === false).map((id) => OFF[id])[0],
  Board: SnakesScenes,
};

export default game;
