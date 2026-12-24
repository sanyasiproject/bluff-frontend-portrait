// Sikka Line, case by case. Every coin falls by the game's own rule and every line is counted by it (boards/sikka.tsx)
import { gameOpt, PARTY_COLORS_8, TURN_SECONDS, TURN_TIMER } from '../../types';
import { drop, hole, longest, NAMES, realStand, SikkaScenes, slot, stand, type SikkaScene } from '../boards/sikka';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const LINE = 'Longest line';
const YOU = 0;
const ASHA = 1;
/** numbers on coins, one after the other */
const count = (...holes: string[]) => ({ tags: Object.fromEntries(holes.map((h, i) => [h, String(i + 1)])) });
const holes = (list: string) => list.split(' ').map((h) => hole(Number(h.split('-')[0]), Number(h.split('-')[1])));

const empty = stand('..... ..... ..... .....');
const three = stand('..... ..... a.a.. yyy.a');

const early = stand('..... ..... ..... ay.ay');
const fell = drop(early, YOU, 3);
const above = drop(fell, ASHA, 3);
const full = drop(drop(above, YOU, 3), ASHA, 3);

const across = drop(stand('..... ..... .a..a ay.yy'), YOU, 3);
const up = drop(stand('..... .y.a. .y.a. .y.a.'), YOU, 2);
const right = drop(stand('..... ..ya. .yaa. yayya'), YOU, 4);
const left = drop(stand('..... .ay.. .aay. ayyay'), YOU, 2);
const five = drop(stand('..... ..... aa.aa yy.yy'), YOU, 3);

const attack = stand('..... ..... .y.y. .aaay');
const stopped = drop(attack, YOU, 1);

const gap = stand('..... ..... .a.a. yy.ya');
const filled = drop(gap, ASHA, 3);
const corner = drop(filled, YOU, 1);
const higher = drop(drop(corner, ASHA, 5), YOU, 1);

const trap = stand('..... ..... aaa.. yya.y');
const under = drop(trap, YOU, 4);
const lost = drop(under, ASHA, 4);

const last = stand('a.yay yaaya ayyaa aayyy');
const crowd = stand('aaary ryary rryar aayyy');

const race = stand('..... y.... y.a.a yarrr');
const won = drop(race, YOU, 1);

const pair = stand('..... ..... .aa.. .yy..');
const open = drop(pair, YOU, 4);
const half = drop(open, ASHA, 5);

const trio = stand('..... ..... y.a.. ryar.');
const long = stand('...... ...... aa.a.. yyyy.a', { line: 5 });
const duo = stand('..... ..... mmy.a ryr.a', { teams: true });

const basics: LearnCase<SikkaScene>[] = [
  {
    id: 'goal',
    icon: '🪙',
    title: '4 coins in a line win',
    group: GROUPS.basic,
    steps: [
      { say: 'You are red, Asha is blue. In turns, each of you drops 1 coin into the stand.', scene: three },
      { say: 'You have 3 red coins in a line. One more here and you win.', scene: { ...three, wish: [YOU, '4-1'] }, glow: holes('1-1 2-1 3-1') },
      { say: 'Your coin falls in: 4 in a line. You win at once!', scene: drop(three, YOU, 4), tap: slot(4), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. You only choose a column. The red slots can take your coin.', scene: { ...early, live: true } },
      { say: 'Tap a column. Your coin falls to the lowest free hole. Here that is the bottom.', scene: fell, tap: slot(3) },
      { say: 'Asha picks the same column. Her coin stays on top of yours.', scene: above },
      { say: 'Coins never move again. The next coin here lands one hole higher.', scene: { ...above, last: undefined, hold: [YOU, 3] } },
      { say: 'Now this column is full. Its slot is dark, so pick another one.', scene: { ...full, last: undefined, live: true }, glow: [slot(3)], tone: 'bad' },
    ],
  },
  {
    id: 'lines',
    icon: '📏',
    title: '4 ways a line can go',
    group: GROUPS.basic,
    steps: [
      { say: 'Across: 4 coins side by side.', scene: across },
      { say: 'Up: 4 coins on top of each other.', scene: up },
      { say: 'Slanted, like stairs that go up to the right.', scene: right },
      { say: 'Slanted to the left. It counts just the same.', scene: left },
      { say: 'You need at least 4. So 5 in a line wins too.', scene: five, sum: '2 + 1 + 2 = 5' },
    ],
  },
  {
    id: 'block',
    icon: '🛡️',
    title: 'Stop Asha’s line',
    group: GROUPS.basic,
    steps: [
      { say: 'Asha has 3 in a line. The orange ring shows where her next coin would win.', scene: { ...attack, danger: ASHA }, tone: 'bad' },
      { say: 'It is your turn: put your coin there first. Her line is stopped.', scene: stopped, tap: slot(1), tone: 'good' },
      { say: 'In every turn: can you win now? If not, look for an orange ring and put your coin there.', scene: stopped },
    ],
  },
];

const points: LearnCase<SikkaScene>[] = [
  {
    id: 'count',
    icon: '🔢',
    title: 'How a line is counted',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'The number is your longest line. 2 coins, a gap, then 1 coin: that counts only 2.', scene: { ...gap, tags: { '1-1': '1', '2-1': '2', '4-1': '1' } }, score: longest(gap) },
      { say: 'Asha’s coin falls into the gap. This line can never grow now. It stays 2.', scene: filled, score: longest(filled) },
      { say: 'These 3 coins touch, but round a corner. A line must be straight: still 2.', scene: corner, tap: slot(1), glow: holes('1-2 1-1 2-1'), score: longest(corner) },
      { say: 'Asha drops on the right, then you drop on top: 3 coins in one straight line.', scene: { ...higher, ...count('1-1', '1-2', '1-3') }, pops: [{ at: hole(1, 4), text: '+1', seat: YOU }], score: longest(higher), sum: '2 + 1 = 3', tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '🪤',
    title: 'How you lose',
    group: GROUPS.points,
    steps: [
      { say: 'Asha needs this hole for 4 in a line. But the hole under it is free, so she cannot reach it yet.', scene: { ...trap, wish: [ASHA, '4-2'] } },
      { say: 'You drop your coin right under it. A mistake: now Asha can reach it!', scene: { ...under, danger: ASHA }, tap: slot(4), tone: 'bad' },
      { say: 'Her coin lands on top of yours: 4 in a line. Asha wins and you lose.', scene: lost, tone: 'bad' },
      { say: 'So leave such a column alone. If Asha drops there first, you can stop her line.', scene: { ...trap, wish: [ASHA, '4-2'] }, glow: [slot(4)] },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'Full board: a draw',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: '2 players. Only one hole is left and nobody has 4 in a line.', scene: { ...last, wish: [YOU, '2-4'] }, score: longest(last) },
      { say: 'The board is full: a draw. Nobody wins, even if one line is longer.', scene: drop(last, YOU, 2), tap: slot(2), score: longest(drop(last, YOU, 2)) },
    ],
  },
  {
    id: 'longest',
    icon: '🏆',
    title: 'Full board, 3 or more players',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'Ravi plays too, in green. The board is full and nobody has 4 in a line.', scene: crowd, score: longest(crowd, 3) },
      { say: 'With 3 or more players this is no draw: the longest line wins.', scene: { ...crowd, tags: { ...count('3-1', '4-1', '5-1').tags, ...count('1-4', '2-4', '3-4').tags } }, score: longest(crowd, 3) },
      { say: 'You and Asha both have 3. Then the one who played first wins. You started, so you win!', scene: { ...crowd, ...count('3-1', '4-1', '5-1') }, score: longest(crowd, 3), glow: holes('3-1 4-1 5-1'), tone: 'good' },
    ],
  },
  {
    id: 'places',
    icon: '🥈',
    title: 'Who comes 2nd and 3rd',
    group: GROUPS.points,
    count: LINE,
    steps: [
      { say: 'You make 4 in a line and win. The game ends for all.', scene: won, score: longest(won, 3), tone: 'good' },
      { say: 'The others are placed by their longest line. Ravi has 3: 2nd. Asha has 2: 3rd.', scene: { ...won, tags: { ...count('3-1', '4-1', '5-1').tags, ...count('2-1', '3-2').tags } }, score: longest(won, 3) },
      { say: 'If their lines are equal, the one whose turn comes sooner after the winner is ahead.', scene: won, score: longest(won, 3) },
    ],
  },
];

/** "9 columns and 7 rows": a real board's size */
const size = ({ cols, rows }: SikkaScene) => `${cols} columns and ${rows} rows`;
const [two, big] = [realStand(2, { line: 5 }), realStand(2, { line: 5, big: true })];

const special: LearnCase<SikkaScene>[] = [
  {
    id: 'trick',
    icon: '🧠',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'You have 2 in a line, and there is room on both sides.', scene: pair, glow: holes('1-1 4-1 5-1') },
      { say: 'Add a third coin. Now you can win on the left and on the right.', scene: { ...open, wish: [YOU, '1-1', '5-1'] }, tap: slot(4), tone: 'good' },
      { say: 'Asha can stop only one side.', scene: { ...half, wish: [YOU, '1-1'] } },
      { say: 'You take the other side: 4 in a line. You win!', scene: drop(half, YOU, 1), tap: slot(1), tone: 'good' },
    ],
  },
  {
    id: 'start',
    icon: '🎬',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'In the first game the app picks who starts. It is only luck. Here it is Asha.', scene: { ...empty, hold: [ASHA, 3] } },
      { say: 'Play again: the player who came last starts. With 2 players that is the loser.', scene: { ...empty, hold: [YOU, 3] } },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `A room can have a clock: ${TURN_SECONDS.slice(0, -1).join(', ')} or ${TURN_SECONDS[TURN_SECONDS.length - 1]} seconds for each turn.`, scene: { ...attack, live: true, danger: ASHA } },
      { say: 'Time over? The game drops a good coin for you. Here it stops Asha’s line.', scene: stopped },
      { say: `Miss ${TURN_TIMER.missesToAway} turns in a row and you get only ${TURN_TIMER.awaySec} seconds, until you play again yourself.`, scene: stopped, tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves the game. His green coins stay. You and Asha play on.', scene: trio, glow: holes('1-1 4-1') },
      { say: 'If Asha leaves too, you are the last one: you win at once.', scene: trio, tone: 'good' },
      { say: 'But if the host removes the last other player, the game stops and nobody wins.', scene: trio },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `The real board is bigger. 2 players: ${size(realStand(2))}.`, scene: realStand(2) },
      { say: `3 players: ${size(realStand(3))}. Each player gets a colour.`, scene: realStand(3) },
      { say: `4 players: ${size(realStand(4))}. In 2 vs 2 it stays as small as for 2 players.`, scene: realStand(4) },
      { say: `5 players: ${size(realStand(5))}. 6, 7 or 8 players: ${size(realStand(8))}.`, scene: realStand(8) },
    ],
  },
  {
    id: 'five',
    icon: '⚙️',
    title: 'The setting: 5 in a row',
    group: GROUPS.special,
    steps: [
      { say: 'A room can be set to 5 in a row. Then 4 in a line is not enough.', scene: { ...long, ...count('1-1', '2-1', '3-1', '4-1') } },
      { say: 'One more: 5 in a line. Now you win!', scene: drop(long, YOU, 5), tap: slot(5), sum: '4 + 1 = 5', tone: 'good' },
      { say: `The board is one size bigger then. 2 players: ${size(two)}.`, scene: two },
      { say: `With the setting “Bigger” it grows one more size: ${size(big)}.`, scene: big },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are a team: both red. Asha and Meera are blue. The real coins have no names.', scene: duo },
      { say: 'The turns go: you, Asha, Ravi, Meera. All red coins count together in a line.', scene: duo, glow: holes('1-1 2-1 3-1') },
      { say: 'You add the 4th red coin. You and Ravi both win!', scene: drop(duo, YOU, 4), tap: slot(4), tone: 'good' },
      { say: 'A full board is a draw. If a player leaves, the other team wins at once.', scene: duo },
    ],
  },
];

const game: LearnGame<SikkaScene> = {
  kind: 'sikka',
  goal: 'Be the first with 4 of your coins in a line.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  cases: [...basics, ...points, ...special],
  first: (config) => (Number(gameOpt<number>(config, 'line')) === 5 ? 'five' : undefined),
  Board: SikkaScenes,
};
export default game;
