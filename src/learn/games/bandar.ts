// Bandar Aaya!, case by case, in a small yard. Every round is played by the game's own rules (boards/bandar.tsx)
import { BANDAR_COLORS } from '../../games/bandar/bits';
import { BANDAR_GROW_EVERY, BANDAR_LOCK_MS, BANDAR_ROUNDS, bandarYard, type BandarKid, type BandarMonkey } from '../../types';
import { BandarScenes, cell, key, NAMES, over, play, type BandarScene, type Yard } from '../boards/bandar';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const APES = 'More about the monkeys';
const COUNT = 'Mangoes = points';
const SECS = BANDAR_LOCK_MS / 1000;

// the small yard: 5 × 5, squares counted from 0 at the top left; the monkeys' home is in the middle
const GATES = [22, 2, 10, 14];
const HOME = 12;
const flags = (n: number, on: number[]) => Array.from({ length: n }, (_, i) => on.includes(i));
const kid = (at: number, mangoes = 0): BandarKid => ({ cell: at, mangoes, banana: true });
const ape = (at: number, home = HOME): BandarMonkey => ({ cell: at, home, pinned: 0 });
const yard = (kids: BandarKid[], monkeys: BandarMonkey[], mangoes: number[] = [], more: Partial<Yard> = {}): Yard => ({
  size: 5,
  trees: flags(25, [6, 18]),
  gates: GATES.slice(0, kids.length),
  homes: [HOME],
  mangoes,
  kids,
  monkeys,
  ...more,
});
const points = (y: Yard) => y.kids.map((k) => k.mangoes);
const plus = (y: Yard, seat: number): LearnPop => ({ at: over(y.kids[seat].cell), text: '+1', seat });
/** what a caught kid loses, over the square where it happens */
const minus = (y: Yard, seat: number, n: number): LearnPop => ({ at: over(y.kids[seat].cell), text: `−${n}`, seat });

// what gives points: a mango, then a monkey
const g0 = yard([kid(21, 4), kid(3, 3)], [ape(12)], [16, 0, 24, 13, 5]);
const g1 = play(g0, [16, 9], { grow: [20] });
const g2 = play(g1.end, [16, 4], { drop: [15, 17, 11] });

// one round with its buttons
const t0 = yard([kid(17, 2), kid(2, 2)], [ape(15)], [13, 0, 24, 5]);
const t1 = play(t0, [13, 3], { grow: [23] });
const pick: Partial<BandarScene> = { can: true, sel: 13, next: true };

// one monkey, step by step
const m0 = yard([kid(22), kid(4)], [ape(12)]);
const m1 = play(m0, [22, 4]);
const m2 = play(m1.end, [23, 4]);

// a whole round
const r0 = yard([kid(21, 3), kid(3, 2)], [ape(12), ape(23)], [16, 9, 0, 24]);
const r1 = play(r0, [16, 9]);
const NEW = [5, 13];

const cases: LearnCase<BandarScene>[] = [
  {
    id: 'goal',
    icon: '🥭',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'You are the red kid Y, Asha is A. You have 4 mangoes: that is 4 points.', scene: g0, score: points(g0) },
      { say: 'Go onto a mango and it is yours: 1 more point.', scene: g1.end, pops: [plus(g1.moved, 0)], score: points(g1.end), sum: '4 + 1 = 5', tone: 'good' },
      { say: 'Oh no! A monkey catches you. You lose 3 mangoes.', scene: g2.met, pops: [minus(g2.met, 0, g2.lost[0])], score: points(g2.end), sum: '5 − 3 = 2', tone: 'bad' },
      { say: `After ${BANDAR_ROUNDS} rounds the most mangoes wins. Here Asha has more, so she wins.`, scene: g2.end, score: points(g2.end) },
    ],
  },
  {
    id: 'turn',
    icon: '👣',
    title: 'What you do in a round',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'In every round you go 1 square, in any direction, or you stay. You cannot go onto a tree.', scene: { ...t0, can: true, keys: { banana: 'ready' }, clock: SECS }, score: points(t0) },
      { say: 'Tap the square you want. Here you want the mango.', scene: { ...t0, ...pick, keys: { banana: 'ready' }, clock: SECS - 3 }, tap: cell(13), score: points(t0) },
      { say: 'The dashed ring shows where the monkey goes next, if Asha does not move. You are safe.', scene: { ...t0, ...pick, keys: { banana: 'ready' }, clock: SECS - 5 }, glow: [cell(16)], score: points(t0) },
      { say: 'Press Lock in. Now you cannot change it, and nobody else sees your square.', scene: { ...t0, ...pick, keys: { banana: 'ready', done: true }, clock: SECS - 6 }, tap: key('lock'), score: points(t0) },
      { say: 'All have locked in: now all kids move at once. You get the mango.', scene: { ...t1.end, keys: { banana: 'ready', done: true }, clock: SECS - 8 }, pops: [plus(t1.moved, 0)], score: points(t1.end), tone: 'good' },
    ],
  },
  {
    id: 'monkey',
    icon: '🐒',
    title: 'How a monkey moves',
    group: GROUPS.basic,
    steps: [
      { say: 'After the kids, each monkey goes 1 square too. But only ↑ ↓ ← →, never ↗.', scene: { ...m0, lines: [7, 11, 13, 17].map((to) => ({ from: 12, to, go: true })) } },
      { say: 'It runs to the nearest kid. The line to you is shorter than the line to Asha.', scene: { ...m0, lines: [{ from: 12, to: 22 }, { from: 12, to: 4, far: true }] } },
      { say: 'You stay. So it goes 1 square down and stands right beside you.', scene: m1.end },
      { say: 'Next round you go to its corner. It cannot go ↘ to you.', scene: { ...m2.moved, lines: [{ from: 17, to: 23, far: true }] } },
      { say: 'It needs 2 steps for that. So at its corner you are safe for this round.', scene: m2.end, tone: 'good' },
    ],
  },
  {
    id: 'round',
    icon: '🔁',
    title: 'How a round goes',
    group: GROUPS.basic,
    count: COUNT,
    steps: [
      { say: 'You and Asha have picked your squares in secret. Here you see both picks.', scene: { ...r0, lines: [{ from: 21, to: 16, go: true, color: BANDAR_COLORS[0] }, { from: 3, to: 9, go: true, color: BANDAR_COLORS[1] }] }, score: points(r0) },
      { say: '1. All kids move at the same moment.', scene: r1.moved, score: points(r0) },
      { say: '2. Then each monkey goes 1 square to its nearest kid. Here both run to you.', scene: r1.met, score: points(r0) },
      { say: '3. Nobody is caught. So you and Asha both get the mango on your square.', scene: r1.end, pops: [plus(r1.moved, 0), plus(r1.moved, 1)], score: points(r1.end), tone: 'good' },
      { say: '4. New mangoes come on free squares, and the next round starts.', scene: { ...r1.end, mangoes: [...r1.end.mangoes, ...NEW] }, glow: NEW.map(cell), score: points(r1.end) },
    ],
  },
];

// caught while staying; the mangoes fall close by and Asha takes one
const c0 = yard([kid(16, 5), kid(5, 2)], [ape(11)], [24, 8, 4]);
const c1 = play(c0, [16, 5], { drop: [10, 15, 17] });
const c2 = play(c1.end, [21, 10]);
// caught with 2 mangoes, later with none
const f0 = yard([kid(16, 2), kid(4, 4)], [ape(11)], [24, 8, 0]);
const f1 = play(f0, [16, 4], { drop: [15, 17] });
// walking onto a monkey, or past its corner
const w0 = yard([kid(22, 4), kid(4, 3)], [ape(17)], [0, 24, 15]);
const w1 = play(w0, [17, 4]);
// a mango that a monkey reaches too
const d0 = yard([kid(21, 4), kid(4, 3)], [ape(11)], [16, 24, 8]);
const d1 = play(d0, [16, 4]);
// two kids on one square: one mango, one monkey
const q0 = yard([kid(17, 2), kid(9, 2)], [ape(20)], [13, 0, 24]);
const q1 = play(q0, [13, 13]);
const q2 = play(q1.end, [13, 9]);
const b0 = yard([kid(13, 5), kid(13, 4)], [ape(12)], [0, 24, 20]);
const b1 = play(b0, [13, 13]);

cases.push(
  {
    id: 'caught',
    icon: '😱',
    title: 'Caught by a monkey: −3',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'A monkey is right beside you. If you stay, it comes onto you: red means danger.', scene: { ...c0, can: true, sel: 16, next: true }, score: points(c0) },
      { say: 'You stay. Caught! You lose 3 of your mangoes.', scene: c1.met, pops: [minus(c1.met, 0, c1.lost[0])], score: points(c1.end), sum: '5 − 3 = 2', tone: 'bad' },
      { say: 'They fall down close by. You start again at your gate, and the monkey goes home.', scene: c1.end, glow: [10, 15, 17].map(cell), score: points(c1.end) },
      { say: 'Now everyone may take them. Asha is near and gets 1.', scene: c2.end, pops: [plus(c2.moved, 1)], score: points(c2.end) },
    ],
  },
  {
    id: 'few',
    icon: '🤏',
    title: 'Caught with only 2 mangoes',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'This time you have only 2 mangoes, and the monkey is beside you.', scene: f0, score: points(f0) },
      { say: 'Caught! You lose just what you have: 2. It never goes below 0.', scene: f1.met, pops: [minus(f1.met, 0, f1.lost[0])], score: points(f1.end), sum: '2 − 2 = 0', tone: 'bad' },
      { say: 'Caught with 0 mangoes? You lose nothing, but you start again at your gate.', scene: f1.end, score: points(f1.end) },
    ],
  },
  {
    id: 'into',
    icon: '🚫',
    title: 'Never walk onto a monkey',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'The monkey is above you. You think: it will come down, so I go up.', scene: { ...w0, lines: [{ from: 22, to: 17, go: true, color: BANDAR_COLORS[0] }] }, score: points(w0) },
      { say: 'Wrong! Kids move first. You walk onto the monkey, so you are caught.', scene: w1.met, pops: [minus(w1.met, 0, w1.lost[0])], score: points(w1.end), sum: '4 − 3 = 1', tone: 'bad' },
      { say: 'Better: go to its corner. There it cannot catch you in this round.', scene: { ...w0, sel: 21, next: true, lines: [{ from: 22, to: 21, go: true, color: BANDAR_COLORS[0] }] }, tone: 'good' },
    ],
  },
  {
    id: 'beside',
    icon: '😬',
    title: 'A mango beside a monkey',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'This mango is right beside a monkey. The red square warns you: the monkey comes there.', scene: { ...d0, can: true, sel: 16, next: true }, score: points(d0) },
      { say: 'You go there anyway. Caught! You lose 3, and you do not get this mango.', scene: d1.met, pops: [minus(d1.met, 0, d1.lost[0])], score: points(d1.end), sum: '4 − 3 = 1', tone: 'bad' },
    ],
  },
  {
    id: 'two',
    icon: '👯',
    title: '2 kids on 1 mango',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'You and Asha both want this mango.', scene: { ...q0, lines: [{ from: 17, to: 13, go: true, color: BANDAR_COLORS[0] }, { from: 9, to: 13, go: true, color: BANDAR_COLORS[1] }] }, score: points(q0) },
      { say: 'Now both stand on it. Then nobody gets it, and the mango stays there.', scene: q1.end, score: points(q1.end) },
      { say: 'Next round Asha goes away and you stay. Now it is yours.', scene: q2.end, pops: [plus(q2.moved, 0)], score: points(q2.end), sum: '2 + 1 = 3', tone: 'good' },
    ],
  },
  {
    id: 'both',
    icon: '🙈',
    title: '1 monkey catches 2 kids',
    group: GROUPS.points,
    count: COUNT,
    steps: [
      { say: 'You and Asha are on the same square, and a monkey is right beside you.', scene: b0, score: points(b0) },
      { say: 'You both stay. It catches both of you: each one loses 3.', scene: b1.met, pops: [{ at: over(13, 'l'), text: '−3', seat: 0 }, { at: over(13, 'r'), text: '−3', seat: 1 }], score: points(b1.end), tone: 'bad' },
    ],
  },
);

// equally far: more mangoes, then the first seat
const n0 = yard([kid(22, 1), kid(2, 4)], [ape(12)], [0, 24, 10]);
const same = yard([kid(22, 4), kid(2, 4)], [ape(12)], [0, 24, 10]);
// a leader sends the monkey to Asha
const l0 = yard([kid(17, 5), kid(13, 4)], [ape(12)], [0, 24, 10]);
const l1 = play(l0, [21, 13]);
// a tree in the line
const s0 = yard([kid(17), kid(0)], [ape(19)], [21, 13, 4]);
const s1 = play(s0, [17, 5]);
// two monkeys want one square; Asha stands on a monkey's home
const DEN = 9;
const x0 = yard([kid(22), kid(4)], [ape(12), ape(16, DEN)], [0, 24, 10], { homes: [HOME, DEN] });
const x1 = play(x0, [22, 4]);
const x2 = play({ ...x0, kids: [kid(22), kid(DEN, 3)] }, [22, DEN]);

// the banana needs more room: 7 × 7
const wide = (kids: BandarKid[], monkeys: BandarMonkey[], mangoes: number[]): Yard => ({ size: 7, trees: flags(49, [8, 12, 24, 36, 40]), gates: [45, 3], homes: [17, 31, 23, 25], mangoes, kids, monkeys });
const a0 = wide([kid(21), kid(5)], [ape(15, 17), ape(29, 31), ape(20, 25)], [22, 33, 10, 43, 27]);
const a1 = play(a0, [22, 5], { banana: true });
const a2 = play(a1.end, [15, 5]);

cases.push(
  {
    id: 'near',
    icon: '⚖️',
    title: 'Which kid does it run to?',
    group: APES,
    count: COUNT,
    steps: [
      { say: 'A monkey runs to the nearest kid. But here you and Asha are equally far away.', scene: { ...n0, lines: [{ from: 12, to: 22 }, { from: 12, to: 2 }] }, score: points(n0) },
      { say: 'Then it runs to the kid with more mangoes. Asha has 4, so it goes up.', scene: { ...n0, next: true }, score: points(n0) },
      { say: 'Do both have 4? Then it runs to the player who sits first: here that is you.', scene: { ...same, next: true }, sum: '4 = 4' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: APES,
    count: COUNT,
    steps: [
      { say: 'A monkey is beside you and Asha. You have more mangoes, so it wants you.', scene: { ...l0, sel: 17, next: true }, score: points(l0) },
      { say: 'Run away! Now Asha is the nearest kid.', scene: { ...l1.moved, lines: [{ from: 12, to: 13 }, { from: 12, to: 21, far: true }] }, score: points(l0) },
      { say: 'So it catches Asha, not you: she loses 3 mangoes.', scene: l1.met, pops: [minus(l1.met, 1, l1.lost[1])], score: points(l1.end), tone: 'good' },
    ],
  },
  {
    id: 'tree',
    icon: '🌳',
    title: 'Trees block the way',
    group: APES,
    steps: [
      { say: 'Nobody can go onto a tree: no kid and no monkey.', scene: { ...s0, can: true }, glow: [cell(6), cell(18)] },
      { say: 'This monkey wants to come straight to you. But the tree is in the way, so it stays.', scene: { ...s0, lines: [{ from: 19, to: 17, far: true }] } },
      { say: 'It does not walk around the tree. Behind a tree, in one line, you are safe from it.', scene: s1.end, tone: 'good' },
    ],
  },
  {
    id: 'fight',
    icon: '💥',
    title: '2 monkeys on 1 square',
    group: APES,
    steps: [
      { say: 'Two monkeys run to you. Both want to go to the same square.', scene: { ...x0, lines: [{ from: 12, to: 17, go: true }, { from: 16, to: 17, go: true }] } },
      { say: 'They meet there and fight. Only one can stay.', scene: x1.met },
      { say: 'The other one goes back to its home, the dashed circle. So lead them together!', scene: x1.end, glow: [cell(DEN)], tone: 'good' },
      { say: 'Never stay on a dashed circle! Here a monkey comes home and catches Asha.', scene: x2.back, pops: [{ at: over(DEN), text: `−${x2.lost[1]}` }], tone: 'bad' },
    ],
  },
  {
    id: 'banana',
    icon: '🍌',
    title: 'Your banana: 1 time in a game',
    group: APES,
    steps: [
      { say: 'Every kid has 1 banana for the whole game. Here two monkeys are close to you.', scene: { ...a0, keys: { banana: 'ready' } } },
      { say: 'Press Banana, then pick your square. It reaches all yellow squares: up to 4 away.', scene: { ...a0, can: true, sel: 22, reach: true, keys: { banana: 'on' } }, tap: key('banana') },
      { say: 'Lock in! The 2 monkeys on yellow eat and sit still, this round and the next one.', scene: { ...a1.end, keys: { done: true } }, tap: key('lock'), tone: 'good' },
      { say: 'The other monkey was too far away. It goes on running.', scene: { ...a1.end, keys: { done: true } }, glow: [cell(a1.end.monkeys[2].cell)] },
      { say: 'Do not walk onto a monkey that eats: it still catches you.', scene: { ...a2.moved, keys: { done: true } }, tone: 'bad' },
    ],
  },
);

// the end, a slow player, somebody leaves
const e0 = yard([kid(21, 6), kid(7, 8), kid(15, 8)], [ape(12), ape(19)], [0, 24, 4]);
const h0 = yard([kid(22, 2), kid(3, 2)], [ape(12)], [16, 0, 24]);
const h1 = play(h0, [16, 4]);
const o0 = yard([kid(22, 4), kid(7, 7), kid(15, 3)], [ape(12), ape(9)], [0, 24, 20]);
const o1 = { ...o0, kids: [o0.kids[0], { ...o0.kids[1], cell: -1 }, o0.kids[2]] };

// the real yards: 2n + 5 mangoes, n + 1 monkeys, later up to 2n
const SPOTS: Record<number, number[]> = {
  2: [10, 16, 21, 28, 34, 47, 57, 66, 78],
  3: [10, 16, 21, 28, 34, 47, 57, 66, 78, 7, 54],
  4: [13, 20, 28, 37, 41, 52, 70, 79, 84, 97, 102, 111, 118],
  5: [13, 20, 28, 37, 41, 52, 70, 79, 84, 97, 102, 111, 118, 8, 45],
};
const real = (n: number): Yard => {
  const y = bandarYard(n);
  return { ...y, mangoes: SPOTS[n], kids: y.gates.map((g) => kid(g)), monkeys: y.homes.slice(0, n + 1).map((h) => ape(h, h)) };
};
// after round 4 with 5 players: all have moved, monkey 7 comes at the first home
const five = real(5);
const LATER = [27, 93, 58, 62, 36, 83];
const seven: Yard = { ...five, kids: [114, 6, 44, 76, 12].map((c) => kid(c)), monkeys: [...LATER.map((c, j) => ape(c, five.homes[j])), ape(five.homes[0], five.homes[0])] };
const told = (n: number) => `${n} players: ${bandarYard(n).size} × ${bandarYard(n).size} squares, ${2 * n + 5} mangoes. ${n + 1} monkeys at first, later up to ${2 * n}.`;
const GROW = Array.from({ length: BANDAR_ROUNDS / BANDAR_GROW_EVERY - 1 }, (_, i) => (i + 1) * BANDAR_GROW_EVERY);

// 2 vs 2: blue is you and Ravi
const squad = (cells: number[], held: number[]) => yard(cells.map((c, i) => kid(c, held[i])), [ape(12), ape(8)], [0, 24, 16]);
const u0 = squad([22, 2, 10, 14], [4, 3, 3, 2]);
const u1 = squad([16, 3, 16, 19], [4, 3, 3, 2]);
const u2 = squad([21, 7, 15, 9], [7, 5, 5, 4]);
const duo = (y: Yard, more: Partial<BandarScene> = {}): BandarScene => ({ ...y, teams: true, bank: [y.kids[0].mangoes + y.kids[2].mangoes, y.kids[1].mangoes + y.kids[3].mangoes], ...more });

cases.push(
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: `This was round ${BANDAR_ROUNDS}, the last one. The most mangoes wins.`, scene: e0, score: points(e0) },
      { say: 'Asha and Ravi both have 8. So both are first, and you are third.', scene: e0, glow: [cell(7), cell(15)], score: points(e0) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: `You have ${SECS} seconds in every round. No “Lock in” by then? The game moves for you.`, scene: { ...h0, can: true, keys: { banana: 'ready' }, clock: 0 }, score: points(h0) },
      { say: 'It mostly goes to a mango near you. With a monkey beside you it may throw your banana.', scene: { ...h1.end, keys: { banana: 'ready', done: true }, clock: 0 }, pops: [plus(h1.moved, 0)], score: points(h1.end) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: COUNT,
    steps: [
      { say: 'Asha is in front with 7 mangoes. Now she leaves the game.', scene: o0, score: points(o0) },
      { say: 'Her kid is gone. The monkeys run to the others now.', scene: { ...o1, next: true }, score: points(o0) },
      { say: 'She ends below all who stayed, even with more mangoes.', scene: o1, score: points(o0) },
      { say: 'Are you the only one left? Then the game ends at once and you win.', scene: { ...o1, kids: [o1.kids[0], ...o1.kids.slice(1).map((k) => ({ ...k, cell: -1 }))] } },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      ...[2, 3, 4, 5].map((n) => ({ say: told(n), scene: real(n) })),
      { say: `After rounds ${GROW.slice(0, -1).join(', ')} and ${GROW[GROW.length - 1]} one more monkey comes, until there are 2 for each player.`, scene: seven, glow: [cell(five.homes[0])] },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are a team, both blue. Your mangoes are added.', scene: duo(u0), sum: '4 + 3 = 7' },
      { say: 'Do not go onto the same mango. Two kids on it get nothing, partners too.', scene: duo(u1), tone: 'bad' },
      { say: `After ${BANDAR_ROUNDS} rounds the team with more mangoes wins. Equal? Then both are first.`, scene: duo(u2), sum: '7 + 5 = 12', tone: 'good' },
      { say: 'Ravi leaves? You play on alone, and his mangoes still count.', scene: duo({ ...u0, kids: u0.kids.map((k, i) => (i === 2 ? { ...k, cell: -1 } : k)) }) },
      { say: 'Is a whole team gone? Then the game ends at once and the other team wins.', scene: duo({ ...u0, kids: u0.kids.map((k, i) => (i % 2 ? { ...k, cell: -1 } : k)) }) },
    ],
  },
);

const game: LearnGame<BandarScene> = {
  kind: 'bandar',
  goal: `Pick up the most mangoes in ${BANDAR_ROUNDS} rounds. Keep away from the monkeys.`,
  seats: NAMES.map((name, i) => ({ name, color: BANDAR_COLORS[i] })),
  cases,
  Board: BandarScenes,
};

export default game;
