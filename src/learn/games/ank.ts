// Ank Nishana, case by case. Every sum, distance and point comes from the game's own rules (boards/ank.tsx)
import { ANK_LARGE, ANK_ROUNDS, gameInfo } from '../../types';
import { answers, AnkScenes, at, button, given, hold, made, make, NAMES, num, pick, pts, sign, slate, table, totals, wrong, type AnkScene, type Answer } from '../boards/ank';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const NUMS = [100, 8, 4, 5, 2, 3];
const SIGNS = [sign('+'), sign('-'), sign('*'), sign('/')];

const start = slate(NUMS, 312);
const one = make(start, '100*3');
const near = make(one, '300+8');
const exact = make(near, '308+4');
/** one sum too many: the last number is the 3 now */
const extra = make(near, '5-2');
const sec = (s: AnkScene, left: number, more?: Partial<AnkScene>): AnkScene => ({ ...s, sec: left, ...more });

/** the end of a round: everyone's answers; `paid` whose points are written down */
const round = (list: Answer[], paid: number[] = [], more?: Partial<AnkScene>) => answers(start, list, { paid, ...more });
/** everyone's points once these seats are paid */
const score = (s: AnkScene) => s.answers!.map((a, i) => (s.paid?.includes(i) ? pts(s, a) : 0));
/** the points of these seats fly to their names */
const fly = (s: AnkScene, ...seats: number[]): LearnPop[] => seats.map((i) => ({ at: at('pts', i), text: `+${pts(s, s.answers![i])}`, seat: i }));

const nearAll: Answer[] = [{ value: 307 }, { value: 302 }, { value: 323 }];
const bothExact: Answer[] = [{ value: given(exact), first: true }, { value: 312 }];
const alike: Answer[] = [{ value: 308 }, { value: 316 }, { value: 308 }];
const nobody: Answer[] = [{ value: 308 }, { value: 303 }];
const first: Answer[] = [...nobody, { value: 324 }];
const late: Answer[] = [null, { value: 308 }];

/** five rounds: how far away each time, "!" the first exact one */
const five = ['0! 4 20 8 0!', '3 0! 5 30 2'];
const until = (rows: string[], n: number) => rows.map((r) => r.split(' ').map((c, i) => (i < n ? c : '.')).join(' '));
const rounds = (n: number, more?: Partial<AnkScene>, rows = five) => table(until(rows, n), more);

/** answers with these seats paid, and the points flying to them (only `who`: the others have theirs already) */
const paid = (list: Answer[], seats: number[], who?: number) => {
  const scene = round(list, seats);
  return { scene, score: score(scene), pops: fly(scene, ...(who === undefined ? seats : [who])) };
};
/** the table after this many rounds; the points of the last `fresh` rounds fly to the totals */
const sum = (n: number, fresh = 1) => {
  const scene = rounds(n, { places: n === ANK_ROUNDS });
  const pops = five.flatMap((_, seat) =>
    Array.from({ length: fresh }, (_, k) => n - k).flatMap((r) => {
      const got = totals(rounds(r))[seat] - totals(rounds(r - 1))[seat];
      return got ? [{ at: at('cell', `${seat}-${r}`), text: `+${got}`, seat }] : [];
    }),
  );
  return { scene, score: totals(scene), pops };
};

const cases: LearnCase<AnkScene>[] = [
  {
    id: 'goal',
    icon: '🎯',
    title: 'Get near the target',
    group: GROUPS.basic,
    steps: [
      { say: 'Everyone gets the same 6 numbers and the same target. Here the target is 312.', scene: start, glow: [at('target')] },
      { say: 'With + − × ÷ you make new numbers. Try to get as near to 312 as you can.', scene: start, glow: SIGNS },
      { say: 'Here you made 308. That is only 4 away from the target.', scene: sec(near, 41), glow: [made(308)], sum: '312 − 308 = 4' },
      { say: 'The nearer you are, the more points you get. Exact gives the most.', scene: round([{ value: 308 }], [], { key: true }), glow: [`${at('key', 7)} b`] },
    ],
  },
  {
    id: 'build',
    icon: '✏️',
    title: 'How you make a number',
    group: GROUPS.basic,
    steps: [
      { say: 'Tap a number, then a sign, then a number.', scene: sec(start, 58) },
      { say: 'First tap the 100.', scene: sec(pick(start, 100), 57), tap: num(100) },
      { say: 'Then tap the sign: ×.', scene: sec(pick(start, 100, '*'), 56), tap: sign('*') },
      { say: 'Then tap the 3. Now you have a new number: 300.', scene: sec(one, 55), tap: num(3), sum: '100 × 3 = 300', tone: 'good' },
      { say: 'Use the 300 in your next sum. The 100 and the 3 are used up.', scene: sec(one, 53), glow: [made(300)] },
    ],
  },
  {
    id: 'round',
    icon: '🔄',
    title: 'How a round goes',
    group: GROUPS.basic,
    steps: [
      { say: 'First 3, 2, 1. The numbers are still hidden, so nobody can start early.', scene: { ...start, count: 3 } },
      { say: 'Then all play at the same time. You have 60 seconds: here 32 are left.', scene: sec(near, 32), glow: [at('sec')] },
      { say: 'You like your 308? Press Lock answer. After that you cannot change it.', scene: sec(near, 31, { locked: true, who: [true, true, false] }), tap: button('lock') },
      { say: 'When all have locked, everyone sees all answers and gets points.', scene: round(first, [0, 1, 2]), pops: fly(round(first), 0, 1), score: score(round(first, [0, 1, 2])) },
      { say: `Then new numbers come. There are ${ANK_ROUNDS} rounds.`, scene: slate([50, 7, 2, 9, 6, 1], 415, { round: 2 }) },
    ],
  },
  {
    id: 'not',
    icon: '🚫',
    title: 'What is not allowed',
    group: GROUPS.basic,
    steps: [
      { say: 'A new number can never be below zero. You try 2 − 3 …', scene: sec(pick(start, 2, '-'), 50) },
      { say: 'That does not work. But 3 − 2 = 1 is fine.', scene: sec(wrong(start, '2-3'), 49), tap: num(3), tone: 'bad' },
      { say: '÷ must come out whole. 8 ÷ 3 does not work. But 8 ÷ 4 = 2 is fine.', scene: sec(wrong(start, '8/3'), 45), tone: 'bad' },
      { say: 'Every number works only once. Used ones are crossed out.', scene: sec(near, 40), glow: [num(100), num(3), num(8), made(300)] },
      { say: 'You do not have to use all 6 numbers.', scene: sec(near, 38), glow: [num(4), num(5), num(2)] },
    ],
  },
  {
    id: 'exact',
    icon: '🥇',
    title: 'Exact: 10 points, the first 11',
    group: GROUPS.points,
    steps: [
      { say: 'You and Asha both made exactly 312. But you locked it first.', scene: round([{ value: 312 }, { value: 312 }]), score: [0, 0] },
      { say: 'Exact gives 10 points to both of you.', ...paid([{ value: 312 }, { value: 312 }], [0, 1]), tone: 'good' },
      { say: 'The first exact answer gets 1 more point. So it is good to be fast.', scene: round(bothExact, [0, 1]), pops: [{ at: at('first', 0), text: '+1', seat: 0 }], score: score(round(bothExact, [0, 1])), sum: '10 + 1 = 11', tone: 'good' },
    ],
  },
  {
    id: 'near',
    icon: '📏',
    title: 'Near: 7 or 5 points',
    group: GROUPS.points,
    steps: [
      { say: 'How far are you from the target? 1 to 5 away gives 7 points, 6 to 10 away gives 5.', scene: round([], [], { key: true }), glow: [`${at('key', 7)} b`, `${at('key', 5)} b`], score: [0, 0, 0] },
      { say: 'You have 307. That is 5 away, so you still get 7 points.', ...paid(nearAll, [0]), sum: '312 − 307 = 5', tone: 'good' },
      { say: 'Asha has 302. That is 10 away, so she still gets 5 points.', ...paid(nearAll, [0, 1], 1), sum: '312 − 302 = 10' },
      { say: 'Ravi has 323. That is 11 away: no points for him.', scene: round(nearAll, [0, 1, 2]), score: score(round(nearAll, [0, 1, 2])), pops: [{ at: at('pts', 2), text: '0', tone: 'bad' }], sum: '323 − 312 = 11' },
    ],
  },
  {
    id: 'alike',
    icon: '👯',
    title: 'Just as near: the same points',
    group: GROUPS.points,
    steps: [
      { say: 'You have 308 and Asha has 316. One is too low, the other is too high.', scene: round(alike.slice(0, 2)), score: [0, 0], glow: [at('pin', 0), at('pin', 1)] },
      { say: 'Both are 4 away, so both get 7 points. Too high is just as good as too low.', ...paid(alike.slice(0, 2), [0, 1]), sum: '316 − 312 = 4', tone: 'good' },
      { say: 'Ravi made 308 too. The same number as you is no problem: both get the full 7.', ...paid(alike, [0, 1, 2], 2) },
    ],
  },
  {
    id: 'add',
    icon: '➕',
    title: 'Points add up every round',
    group: GROUPS.points,
    count: 'Total points',
    steps: [
      { say: 'Round 1: you are exact and first. Asha is 3 away.', ...sum(1), tone: 'good' },
      { say: 'Round 2: you get 7 more. All your points are added up.', ...sum(2), sum: '11 + 7 = 18' },
      { say: 'Round 3: you are too far away, so 0 points. But you never lose points.', ...sum(3), sum: '18 + 0 = 18' },
      { say: `After round ${ANK_ROUNDS} the game ends. The most points wins: here that is you.`, ...sum(5, 2), sum: '11 + 7 + 0 + 5 + 11 = 34', tone: 'good' },
    ],
  },
];

/** Ravi has the most points after round 3 and leaves */
const trio = ['0! 4 20 8 4', '3 20 8 30 2', '0 0! 0! - -'];
const final = (scene: AnkScene) => ({ scene, score: totals(scene) });
const big = slate([75, 6, 9, 1, 4, 2], 456);
/** what the host can pick for this option */
const choices = (id: string) => gameInfo('ank').options.find((o) => o.id === id)!.choices.map((c) => c.value);

const special: LearnCase<AnkScene>[] = [
  {
    id: 'nobody',
    icon: '🤷',
    title: 'Nobody is exact',
    group: GROUPS.special,
    steps: [
      { say: 'Nobody made 312. Then nobody gets the 1 point extra.', scene: round(nobody), score: [0, 0] },
      { say: 'But near is still good: 7 points for you and 5 for Asha.', ...paid(nobody, [0, 1]), tone: 'good' },
      { say: 'The game shows how 312 was possible. Every target can be made exactly.', scene: round(nobody, [0, 1], { best: make(start, '4+100', '104*3').steps }), score: [7, 5] },
    ],
  },
  {
    id: 'give',
    icon: '👆',
    title: 'Give another number',
    group: GROUPS.special,
    steps: [
      { say: 'Lock gives the last number you made. Here that is the 3, not the 308!', scene: sec(extra, 30), glow: [made(3)] },
      { say: 'Hold your finger on the 308 until it has a gold ring. Now Lock gives the 308.', scene: sec(hold(extra, 308), 27), tap: made(308), tone: 'good' },
      { say: 'You can also give one of the 6 numbers as it is. Here the 100 is only 8 away.', scene: sec(hold(slate(NUMS, 108), 100), 50), sum: '108 − 100 = 8' },
    ],
  },
  {
    id: 'undo',
    icon: '↩️',
    title: 'A wrong sum? Take it back',
    group: GROUPS.special,
    steps: [
      { say: 'You wanted 300 + 8. But by mistake you made 300 × 8.', scene: sec(make(one, '300*8'), 44), glow: [made(2400)] },
      { say: 'Undo takes back the last sum. The 300 and the 8 are free again.', scene: sec(one, 42), tap: button('undo') },
      { say: 'Clear takes back everything. You start again with your 6 numbers.', scene: sec(start, 40), tap: button('clear') },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'You have 312! But you did not press Lock answer, and only 2 seconds are left.', scene: sec(exact, 2), glow: [at('sec')] },
      { say: 'The time is up. An answer that is not locked does not count: 0 points for you.', ...paid(late, [0, 1], 1), tone: 'bad' },
      { say: 'So lock in time. A number that is only near is better than nothing.', scene: sec(near, 9), glow: [button('lock')] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: 'Total points',
    steps: [
      { say: 'Ravi has the most points. But now he leaves the game.', ...final(rounds(3, {}, trio)), glow: [`${at('seat', 2)} th`] },
      { say: 'You and Asha play on. At the end Ravi is below both of you, even with 32 points.', ...final(rounds(5, { left: [2], places: true }, trio)), tone: 'good' },
      { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', scene: rounds(3, { left: [1, 2], places: true }, trio) },
    ],
  },
  {
    id: 'tie',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: 'Total points',
    steps: [
      { say: 'Both have 34 points. Then more exact answers wins: you have 2, Asha has 1.', ...final(table(['0! 0! 3 8 20', '0 3 3 8 8'], { places: true })), glow: [at('exact', 0)], tone: 'good' },
      { say: 'Here the exact answers are equal too. Then less time in all rounds wins: Asha.', ...final(table(['0! 3 0! 8 20', '3 0! 8 0! 20'], { places: true, times: [190, 171] })), glow: [at('time', 1)] },
      { say: 'So lock as soon as you are happy. A round without an answer counts as the full time.', scene: sec(exact, 47), glow: [button('lock')] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 people can play. There are no turns: all play at the same time.', scene: sec(one, 52, { who: [false, false, false, false, false] }), glow: [`${at('who')} i`] },
      { say: 'When all have locked, the round ends at once. Nobody waits for the clock.', scene: sec(near, 34, { locked: true, who: [true, true, true, true, true] }), glow: [`${at('who')} i`] },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: `The host picks the time of a round: ${choices('time').join(', ').replace(/, (\d+)$/, ' or $1')} seconds.`, scene: slate(NUMS, 312, { time: 90 }), glow: [at('sec')] },
      { say: `Big numbers are ${ANK_LARGE.join(', ').replace(/, (\d+)$/, ' and $1')}. The host picks how many come: 1, 2 or a mix.`, scene: slate([75, 25, 6, 3, 9, 4], 640), glow: [num(75), num(25)] },
      { say: 'The other numbers are 1 to 10. The same number can come twice.', scene: slate([100, 6, 9, 6, 1, 10], 745), glow: [num(6)] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'Start with the big number. Which × brings it near to 456?', scene: big, glow: [num(75), num(6)] },
      { say: '75 × 6 = 450. Now you are only 6 away.', scene: sec(make(big, '75*6'), 49), glow: [made(450)], sum: '456 − 450 = 6' },
      { say: 'Then use small numbers to come nearer: first the 4, then the 2. Exact!', scene: sec(make(big, '75*6', '450+4', '454+2'), 38), glow: [made(456)], sum: '450 + 4 + 2 = 456', tone: 'good' },
      { say: 'Lock it at once. If you are the first exact one, you get 11 points.', scene: sec(make(big, '75*6', '450+4', '454+2'), 36, { locked: true, who: [true, false] }), tap: button('lock'), sum: '10 + 1 = 11', tone: 'good' },
    ],
  },
];

const game: LearnGame<AnkScene> = {
  kind: 'ank',
  goal: 'Make a number as near to the target as you can. Most points after 5 rounds wins.',
  // the colours of the table: gold for you, chalk for everyone else
  seats: NAMES.map((name, i) => ({ name, color: i ? '#8fd8c4' : '#ffd166' })),
  cases: [...cases, ...special],
  Board: AnkScenes,
};

export default game;
