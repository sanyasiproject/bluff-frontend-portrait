// Khota Sikka, case by case. What the balance shows and every point come from the game's own rules (boards/khotasikka.tsx)
import { KS_COLORS } from '../../games/khotasikka/logic';
import { KHOTA_CATCH, KHOTA_CLAIM_MS, KHOTA_COINS, KHOTA_FORGE_MS, KHOTA_HIDDEN, KHOTA_WEIGHINGS } from '../../types';
import { coin, key, KhotasikkaScenes, NAMES, over, pan, settle, tap, type Answer, type Fake, type KhotasikkaScene } from '../boards/khotasikka';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const FIND = 'How to find a fake';
const TOTAL = 'Total points';

// your fake is 6 (heavy), Asha's 9 (light); Ravi's 4 (heavy)
const SIX: Fake = { coin: 6, dir: 1, seat: 0 };
const NINE: Fake = { coin: 9, dir: -1, seat: 1 };
const FOUR: Fake = { coin: 4, dir: 1, seat: 2 };

type More = Partial<KhotasikkaScene>;
const table = (more: More = {}): KhotasikkaScene => ({ coins: 12, fakes: [SIX, NINE], dealt: [2, 6, 11], star: true, pans: [[], []], ...more });
/** coins on the pans, not weighed yet */
const load = (left: number[], right: number[], more: More = {}) => table({ pans: [left, right], ...more });
/** the same pans weighed */
const weighed = (left: number[], right: number[], more: More = {}) => load(left, right, { weighed: true, ...more });
/** marks as in the game's Notes: real, maybe heavy, maybe light */
const marks = (ok: number[], up: number[] = [], down: number[] = []): More['notes'] =>
  Object.fromEntries([...ok.map((c) => [c, 'ok']), ...up.map((c) => [c, 'up']), ...down.map((c) => [c, 'down'])]);
const names = (seat: number, c: number, dir: 1 | -1): Fake => ({ seat, coin: c, dir });
/** the points of answers fly from their coins to the players */
const fly = (answers: Answer[]): LearnPop[] =>
  answers.map((a, i) => {
    const two = answers.filter((x) => x.coin === a.coin).length > 1;
    return { at: over(a.coin, two ? (i ? 'r' : 'l') : ''), text: a.points! > 0 ? `+${a.points}` : `−${-a.points!}`, seat: a.seat };
  });
/** a hidden fake pays its owner at the end */
const hidden = (c: number, seat: number): LearnPop => ({ at: over(c), text: `+${KHOTA_HIDDEN}`, seat });

const nine = settle([SIX, NINE], [names(0, 9, -1)]);
const seven = KHOTA_CATCH + KHOTA_HIDDEN;

// the coins that can hide Asha's fake: 9 of them, then 3
const six = [1, 3, 4, 5, 7, 8];
const last3 = table({ notes: marks(six, [], [9, 10, 12]) });
const last3With = (dirOf: Fake, more: More = {}) => ({ ...last3, fakes: [SIX, dirOf], pans: [[9], [10]], ...more });
const isNine = last3With(NINE, { weighed: true, notes: marks([...six, 10, 12], [], [9]) });

const cases: LearnCase<KhotasikkaScene>[] = [
  {
    id: 'goal',
    icon: '🪙',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'Each player hides 1 fake coin among these coins. A fake is too heavy or too light.', scene: table({ dealt: [], star: false }) },
      { say: 'Find Asha’s fake with the balance, and say if it is heavy or light: 3 points.', scene: weighed([9], [10], { dealt: [], star: false, open: [9], answers: nine }), pops: fly(nine), score: [KHOTA_CATCH, 0], tone: 'good' },
      { say: 'Your own fake is 6. Nobody finds it until the end? Then you get 4 points.', scene: table({ dealt: [], open: [9, 6] }), pops: [hidden(6, 0)], score: [seven, 0], sum: '3 + 4 = 7', tone: 'good' },
      { say: 'Each wrong answer costs 1 point. At the end the most points wins.', scene: table({ dealt: [], open: [9, 6] }), score: [seven - 1, 0], sum: '3 + 4 − 1 = 6' },
    ],
  },
  {
    id: 'forge',
    icon: '🤫',
    title: 'First: make your fake coin',
    group: GROUPS.basic,
    steps: [
      { say: '3 coins are yours: they have a blue ring. Nobody else knows which ones.', scene: table({ star: false }), glow: [2, 6, 11].map(coin) },
      { say: 'Tap one of your 3 coins. It will be your fake.', scene: table({ star: false, sel: 6, keys: ['heavy', 'light', 'lock'], on: ['heavy'] }), tap: tap(6) },
      { say: 'Should it be too heavy or too light? Here you take Heavy.', scene: table({ star: false, sel: 6, keys: ['heavy', 'light', 'lock'], on: ['heavy'] }), glow: [key('heavy')] },
      { say: 'Press Lock in. The ★ shows your fake. Your coins 2 and 11 stay real.', scene: table({ keys: ['heavy', 'light', 'lock'], on: ['heavy'], done: true }), tap: key('lock') },
      { say: 'At the same time Asha makes one of her coins fake. You cannot see which one.', scene: table() },
    ],
  },
  {
    id: 'turn',
    icon: '⚖️',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn: put coins on the 2 pans. Both pans need the same number, 1 to 4.', scene: table({ keys: ['weigh'] }), glow: [pan(0), pan(1)] },
      { say: 'Tap a coin: it goes to the left pan. Tap it again: right pan. Once more: off.', scene: load([9], [], { keys: ['weigh'] }), tap: tap(9) },
      { say: 'Here 1 and 9 are on the left, 4 and 5 on the right. Now press Weigh.', scene: load([1, 9], [4, 5], { keys: ['weigh'] }), glow: [key('weigh')] },
      { say: 'All players see it. The right side is heavier: 1 or 9 is too light, or 4 or 5 too heavy.', scene: weighed([1, 9], [4, 5], { keys: ['weigh'], done: true }), tap: key('weigh') },
      { say: `Now everyone has ${KHOTA_CLAIM_MS / 1000} seconds to name a fake, or to press Pass. Then Asha weighs.`, scene: weighed([1, 9], [4, 5], { keys: ['heavy', 'light', 'pass', 'claim'], on: ['heavy'], clock: KHOTA_CLAIM_MS / 1000 }) },
    ],
  },
  {
    id: 'one',
    icon: '🔍',
    title: '1 weighing finds the fake',
    group: GROUPS.basic,
    steps: [
      { say: 'You know already: Asha’s fake is 9, 10 or 12, and it is light. Which one is it?', scene: last3 },
      { say: 'Weigh 9 against 10. Leave 12 out. There are only 3 results.', scene: last3With(NINE) },
      { say: 'The left pan goes up? Then 9 is lighter. 9 is the fake!', scene: { ...isNine, sel: 9 }, tone: 'good' },
      { say: 'The right pan goes up? Then 10 is the fake.', scene: last3With({ ...NINE, coin: 10 }, { weighed: true, notes: marks([...six, 9, 12], [], [10]), sel: 10 }), tone: 'good' },
      { say: 'It stays straight? Then 9 and 10 weigh the same: both are real. So it is 12.', scene: last3With({ ...NINE, coin: 12 }, { weighed: true, notes: marks([...six, 9, 10], [], [12]), sel: 12 }), tone: 'good' },
    ],
  },
];

// one fake of Asha's on the left: coin 3, heavy or light
const HEAVY3: Fake = { coin: 3, dir: 1, seat: 1 };
const see = (f: Fake, more: More = {}) => weighed([1, 3], [5, 7], { fakes: [SIX, f], seen: true, ...more });
const tilted = { fakes: [SIX, HEAVY3], notes: marks([], [1, 3], [5, 7]) };

// three weighings in the book, newest on top; only 9 fits all of them
const LINES = [
  { by: 0, pans: [[3, 9], [7, 8]] },
  { by: 1, pans: [[3, 7], [8, 12]] },
  { by: 0, pans: [[1, 9], [4, 5]] },
];
const book = (hot?: number, more: More = {}) => table({ book: LINES, hot, ...more });

// Ravi plays too: two fakes to find
const trio = { fakes: [SIX, NINE, FOUR], seen: true };

cases.push(
  {
    id: 'read',
    icon: '👀',
    title: 'What the balance tells you',
    group: FIND,
    steps: [
      { say: 'All coins here are real. They weigh the same, so the balance stays straight.', scene: weighed([1, 3], [5, 7], { fakes: [SIX, NINE] }) },
      { say: 'Here 3 is a heavy fake. It pulls its pan down.', scene: see(HEAVY3) },
      { say: 'Here 3 is a light fake. Its pan goes up, so the other pan is down.', scene: see({ ...HEAVY3, dir: -1 }) },
      { say: 'In the game you see only this. So 1 or 3 is heavy ▲, or 5 or 7 is light ▼.', scene: weighed([1, 3], [5, 7], tilted) },
      { say: 'Only Asha’s fake moves it here, so it is on a pan. The other coins, except your 6, are real ✓.', scene: weighed([1, 3], [5, 7], { ...tilted, notes: marks([4, 8, 9, 10, 12], [1, 3], [5, 7]) }) },
    ],
  },
  {
    id: 'less',
    icon: '🔎',
    title: 'From 9 coins to 1',
    group: FIND,
    count: TOTAL,
    steps: [
      { say: 'Your 3 coins are not Asha’s. So her fake is one of the other 9 coins.', scene: table(), glow: [2, 6, 11].map(coin), sum: '12 − 3 = 9 coins' },
      { say: 'Weigh 3 against 3. It is straight, so these 6 coins are real.', scene: weighed([1, 3, 4], [5, 7, 8], { notes: marks(six) }), sum: '9 − 6 = 3 coins' },
      { say: 'Next turn: 9 and 10 against your real 2 and 11. The left goes up: 9 or 10 is light.', scene: weighed([9, 10], [2, 11], { notes: marks([...six, 12], [], [9, 10]) }), sum: '3 − 1 = 2 coins' },
      { say: 'Then 9 against 10. The left goes up again: 9 is the light fake.', scene: weighed([9], [10], { notes: marks([...six, 10, 12], [], [9]), sel: 9 }), score: [0, 0], sum: '2 − 1 = 1 coin' },
      { say: 'Name coin 9 as light: 3 points. Your own real coins helped you here.', scene: weighed([9], [10], { open: [9], answers: nine }), pops: fly(nine), score: [KHOTA_CATCH, 0], tone: 'good' },
    ],
  },
  {
    id: 'book',
    icon: '📓',
    title: 'The notebook helps you think',
    group: FIND,
    steps: [
      { say: 'The game writes down every weighing, the newest on top. Everyone can read it.', scene: book() },
      { say: 'This line says: 1 and 9 were on the left, 4 and 5 on the right. The right pan went down.', scene: book(2) },
      { say: 'So 1 or 9 is light ▼, or 4 or 5 is heavy ▲.', scene: book(2, { notes: marks([], [4, 5], [1, 9]) }) },
      { say: 'Later the left went up again. Only 9 was on that side both times. It is 9!', scene: book(0, { notes: marks([1, 4, 5], [], [9]), sel: 9 }), tone: 'good' },
      { say: 'Press Notes and tap a coin to mark it: ✓ real, ▲ heavy, ▼ light. Only you see the marks.', scene: book(undefined, { notes: marks([1, 3, 4, 5, 7, 8, 12], [], [9]) }) },
    ],
  },
  {
    id: 'two',
    icon: '🎭',
    title: '2 fakes on the pans',
    group: FIND,
    steps: [
      { say: 'Ravi plays too, so there are 3 fakes. Here his heavy 4 and Asha’s light 9 are on the pans.', scene: load([1, 4], [7, 9], trio) },
      { say: 'Both make the left side heavier. So the left pan is down by 2: there are 2 fakes.', scene: weighed([1, 4], [7, 9], trio), sum: '1 + 1 = 2' },
      { say: 'Now both are on the left: one pulls down, one goes up. It is straight, with 2 fakes on it!', scene: weighed([4, 9], [1, 7], trio), sum: '1 − 1 = 0' },
      { say: 'So with 3 or more players a straight balance is not always safe. Mix the coins and weigh again.', scene: weighed([4, 9], [1, 7], { ...trio, seen: false }) },
      { say: 'Your own fake moves the pans too. Here your heavy 6 pulls the left pan down. Only you know why.', scene: weighed([1, 6], [2, 7], { ...trio }) },
    ],
  },
);

const both = settle([SIX, NINE, FOUR], [names(0, 9, -1), names(2, 9, -1)]);
const each = settle([SIX, NINE, FOUR], [names(0, 9, -1), names(2, 6, 1)]);
const wrongCoin = settle([SIX, NINE], [names(0, 10, 1)]);
const wrongWay = settle([SIX, NINE], [names(0, 9, 1)]);
const hers = settle([SIX, NINE], [names(1, 6, 1)]);
const clock = KHOTA_CLAIM_MS / 1000;
/** the window for answers after a weighing */
const ask = (more: More = {}) => weighed([9], [10], { keys: ['heavy', 'light', 'pass', 'claim'], on: ['heavy'], clock, ...more });

cases.push(
  {
    id: 'catch',
    icon: '🎯',
    title: 'Right answer: +3',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'After each weighing everyone may name 1 coin, but not their own fake. You are sure: 9 is light.', scene: ask(), score: [0, 0] },
      { say: 'Tap coin 9.', scene: ask({ sel: 9 }), tap: tap(9), score: [0, 0] },
      { say: 'It is too light, so tap Light. Then press Lock in claim.', scene: ask({ sel: 9, on: ['light'] }), tap: key('light'), score: [0, 0] },
      { say: 'Right! 9 turns over in Asha’s colour. You get 3 points, Asha loses none.', scene: ask({ open: [9], on: ['light'], done: true }), tap: key('claim'), pops: fly(nine), score: [KHOTA_CATCH, 0], tone: 'good' },
      { say: 'An open coin is out: it may not go on a pan, and nobody can name it again.', scene: table({ open: [9] }), glow: [coin(9)], score: [KHOTA_CATCH, 0] },
    ],
  },
  {
    id: 'shared',
    icon: '👯',
    title: '2 name the same fake: +2 each',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'Ravi plays too. After the same weighing you and Ravi both name 9 as light. All answers open together.', scene: weighed([9], [10], { fakes: [SIX, NINE, FOUR], answers: [names(0, 9, -1), names(2, 9, -1)] }), score: [0, 0, 0] },
      { say: 'Both are right. When 2 or more are right, each gets only 2 points, not 3.', scene: weighed([9], [10], { fakes: [SIX, NINE, FOUR], open: [9], answers: both }), pops: fly(both), score: [2, 0, 2] },
      { say: 'So do not wait when you are sure. After the next weighing others may know it too.', scene: ask({ fakes: [SIX, NINE, FOUR], sel: 9, on: ['light'] }) },
      { say: 'Two different fakes at the same time? Each right answer alone gets 3 points.', scene: weighed([9], [10], { fakes: [SIX, NINE, FOUR], open: [9, 6], answers: each }), pops: fly(each), score: [3, 0, 3] },
    ],
  },
  {
    id: 'wrong',
    icon: '❌',
    title: 'Wrong answer: −1',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'You name 10 as heavy. But 10 is a real coin: 1 point less.', scene: weighed([9], [10], { answers: wrongCoin }), pops: fly(wrongCoin), score: [-1, 0], sum: '0 − 1 = −1', tone: 'bad' },
      { say: '9 is fake, but light. You say heavy: also wrong. Coin and weight must both be right.', scene: weighed([9], [10], { answers: wrongWay }), pops: fly(wrongWay), score: [-2, 0], sum: '−1 − 1 = −2', tone: 'bad' },
      { say: 'Not sure? Press Pass. It costs nothing, and you can answer after the next weighing.', scene: ask({ answers: [] }), glow: [key('pass')], score: [-2, 0] },
    ],
  },
  {
    id: 'hide',
    icon: '🙈',
    title: 'Your fake stays hidden: +4',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'All weighings are done. Nobody has named your fake, coin 6.', scene: table({ open: [9] }), glow: [coin(6)], score: [3, 0] },
      { say: 'Now it is shown, and you get 4 points for it.', scene: table({ open: [9, 6] }), pops: [hidden(6, 0)], score: [seven, 0], sum: '3 + 4 = 7', tone: 'good' },
      { say: 'But if Asha finds your 6, she gets 3 points and you do not get these 4.', scene: table({ open: [9, 6], answers: hers }), pops: fly(hers), score: [3, 3], tone: 'bad' },
      { say: 'A trick: weigh your fake sometimes. If you never touch it, the others notice.', scene: load([1, 6], [3, 8]), glow: [coin(6)] },
    ],
  },
);

// how the game looks with 3, 4 and 5 players: every fake shown
const FAKES: Fake[] = [SIX, NINE, FOUR, { coin: 13, dir: -1, seat: 3 }, { coin: 2, dir: 1, seat: 4 }];
const full = (players: number) => table({ coins: KHOTA_COINS[players], fakes: FAKES.slice(0, players), dealt: [], open: FAKES.slice(0, players).map((f) => f.coin) });
const plural = (players: number) => `${players} players: ${KHOTA_COINS[players]} coins, ${players} fakes. Everyone weighs ${KHOTA_WEIGHINGS[players]} times.`;
const gone = { fakes: [SIX, NINE, FOUR] };
const four = settle([SIX, NINE, FOUR], [names(0, 4, 1)]);

cases.push(
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: `With 2 players each one weighs ${KHOTA_WEIGHINGS[2]} times. After the last answers the game ends.`, scene: weighed([1, 3], [4, 5]), score: [0, 0], sum: `2 × ${KHOTA_WEIGHINGS[2]} = ${2 * KHOTA_WEIGHINGS[2]} weighings` },
      { say: 'All fakes are found earlier? Then the game ends at once.', scene: table({ open: [9, 6], answers: settle([SIX, NINE], [names(0, 9, -1), names(1, 6, 1)]) }), pops: fly(settle([SIX, NINE], [names(0, 9, -1), names(1, 6, 1)])), score: [3, 3] },
      { say: 'Both have 3 points here. Equal points: you share the first place.', scene: table({ open: [9, 6] }), score: [3, 3] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${KHOTA_FORGE_MS / 1000} seconds to make your fake. Too late? The game takes one of your 3 coins.`, scene: table({ star: false, keys: ['heavy', 'light', 'lock'], on: ['heavy'], clock: 0 }), glow: [2, 6, 11].map(coin) },
      { say: `You have ${clock} seconds to answer. No answer in time is the same as Pass.`, scene: ask({ clock: 0, on: ['pass'] }) },
      { say: 'A room can also have a turn clock. If you are too slow then, the game weighs for you.', scene: weighed([1, 5], [8, 12]) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'Ravi leaves the game. But his fake stays among the coins.', scene: weighed([1, 4], [3, 5], gone), score: [0, 0, 0] },
      { say: 'You can still find it: 3 points. Here it is 4, heavy.', scene: weighed([4], [1], { ...gone, open: [4], answers: four }), pops: fly(four), score: [3, 0, 0], tone: 'good' },
      { say: 'If nobody finds it, Ravi gets no 4 points. He ends below all who stayed.', scene: table(gone), score: [3, 0, 0] },
      { say: 'Only you are left? Then the game ends at once and you win.', scene: table(gone) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: plural(2), scene: full(2) },
      { say: plural(3), scene: full(3) },
      { say: plural(4), scene: full(4) },
      { say: plural(5), scene: full(5) },
      { say: 'The game picks who weighs first. If you play again, the last one of the old game starts.', scene: table() },
    ],
  },
);

// 2 vs 2: you and Ravi against Asha and Meera; points by team
const duo = (blue: number, orange: number, more: More = {}) => ({ coins: KHOTA_COINS[4], fakes: FAKES.slice(0, 4), teams: true, bank: [blue, orange] as [number, number], ...more });
const pair = settle(FAKES.slice(0, 4), [names(0, 9, -1), names(2, 9, -1)]);
/** a sign that stays on its coin: the teams' points stand on the board */
const stay = (c: number): LearnPop => ({ at: over(c), text: `+${KHOTA_HIDDEN}` });

// Jugaad: your heavy 6 looks light once
const lie = settle([SIX, NINE], [names(1, 6, -1)]);
// three pans with all 9 coins that can hide Asha's fake
const pans3 = [[1, 3, 4], [5, 7, 8], [9, 10, 12]];
const ask3 = (more: More = {}) => table({ pans: pans3, ask: 'heaviest', weighed: true, ...more });

cases.push(
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are a team. You see his fake too: the ☆. Nobody else sees it.', scene: table(duo(0, 0)), glow: [coin(4)] },
      { say: 'Look for the fakes of Asha and Meera. You both name 9 as light, and it is right.', scene: weighed([9], [10], duo(0, 0, { answers: [names(0, 9, -1), names(2, 9, -1)] })) },
      { say: '2 points for each of you. A team’s points are added, and the most points wins.', scene: weighed([9], [10], duo(4, 0, { open: [9], answers: pair })), sum: '2 + 2 = 4', tone: 'good' },
      { say: 'The end: your fake and Ravi’s fake stayed hidden, +4 each. Meera’s stayed hidden too: +4 for her team.', scene: table(duo(12, 4, { open: [9, 4, 6, 13] })), pops: [stay(6), stay(4), stay(13)], sum: '4 + 4 + 4 = 12', tone: 'good' },
      { say: 'If Ravi leaves, you play on alone and keep his points. A team with nobody left loses.', scene: table(duo(4, 0, { open: [9] })) },
    ],
  },
  {
    id: 'jugaad',
    icon: '🪄',
    title: 'Jugaad: your fake lies once',
    group: 'Settings of the room',
    count: TOTAL,
    steps: [
      { say: 'If Jugaad is on in this room, everyone has it 1 time. Your fake 6 is heavy.', scene: load([1, 6], [3, 8], { keys: ['jugaad', 'weigh'] }), glow: [key('jugaad')] },
      { say: 'Press Arm Jugaad. It works in the next weighing that has your fake on a pan.', scene: load([1, 6], [3, 8], { keys: ['armed', 'weigh'] }), tap: key('jugaad') },
      { say: 'Your 6 is on the left. It is heavy, but now it looks light: the left pan goes up.', scene: weighed([1, 6], [3, 8], { flip: 6, seen: true, keys: ['armed', 'weigh'], done: true }), tap: key('weigh') },
      { say: 'Asha believes it and names 6 as light. Wrong! Only the true weight counts: heavy.', scene: weighed([1, 6], [3, 8], { flip: 6, answers: lie }), pops: fly(lie), score: [0, -1], tone: 'good' },
      { say: 'The others see your Jugaad only at the end. Is your fake found before you use it? Then it is lost.', scene: table() },
    ],
  },
  {
    id: 'three',
    icon: '⚖️',
    title: 'Three pans instead of two',
    group: 'Settings of the room',
    steps: [
      { say: 'If it is on in this room, you may load 3 pans, 2 times in a game. Each uses up 1 weighing.', scene: table({ pans: pans3, ask: 'heaviest', keys: ['heaviest', 'middle', 'weigh'], on: ['heaviest'] }) },
      { say: 'You ask: which pan is the heaviest? Only A? Then a heavy fake is on A.', scene: ask3({ fakes: [SIX, HEAVY3], notes: marks([5, 7, 8, 9, 10, 12], [1, 3, 4]) }) },
      { say: 'A and B? They weigh the same, so C is lighter: a light fake is on C.', scene: ask3({ notes: marks(six, [], [9, 10, 12]) }), glow: [pan(2)] },
      { say: 'All three the same? Then all coins on the pans are real.', scene: ask3({ pans: [[1, 3], [4, 5], [7, 8]], notes: marks(six) }) },
      { say: 'Or ask for the middle pan. Only B? Then A and C differ: one is heavier, one is lighter.', scene: ask3({ ask: 'middle', fakes: [SIX, NINE, FOUR], seen: true }) },
    ],
  },
);

const game: LearnGame<KhotasikkaScene> = {
  kind: 'khotasikka',
  goal: 'Find the others’ fake coins. Keep your own fake hidden.',
  seats: NAMES.map((name, i) => ({ name, color: KS_COLORS[i] })),
  cases,
  Board: KhotasikkaScenes,
};

export default game;
