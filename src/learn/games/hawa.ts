// Hawa, case by case. Every flight, ring and point comes from the game's own rules (boards/hawa.tsx)
import { HAWA_COLORS } from '../../games/hawa/logic';
import { HAWA_LOCK_MS, HAWA_ROUNDS, HAWA_SHIFT_ROUND } from '../../types';
import { asha, BOX, button, drift, fly, gain, HawaScenes, LOCK, meera, pays, ravi, sq, village, wholeMap, you, type HawaScene } from '../boards/hawa';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const TOTAL = 'Total points';
const EACH = 'Points in this round';
const [LOW, MID, HIGH] = [0, 1, 2];
const [UP, HOLD, DOWN] = [1, 0, -1];
const SECS = HAWA_LOCK_MS / 1000;
const A = village('A');
/** everyone's points after these rounds */
const total = (...rounds: HawaScene[]): number[] => rounds.map(gain).reduce((sum, g) => sum.map((n, i) => n + g[i]));
const mine = (...rounds: HawaScene[]): number[] => total(...rounds).slice(0, 1);
/** the signs without flying to a player */
const signs = (s: HawaScene) => pays(s).map(({ at, text }) => ({ at, text }));

// one balloon: from home to the village with 3, then on
const home: HawaScene = { balloons: [you(2, 1)] };
const there = fly(home, [[UP]]);
const later = fly(there, [[DOWN]]);
const near3: HawaScene = { ...there, came: undefined, bare: true };
// two balloons, one choice each
const two: HawaScene = { balloons: [you(2, 1), you(4, 6, MID, 1)], pick: [HOLD, HOLD], sel: 0, lock: 'open' };
const twoFly = fly(two, [[UP, DOWN]]);
// three rounds against Asha
const r0: HawaScene = { balloons: [you(2, 2), asha(1, 7)], log: [] };
const r1 = fly(r0, [[UP], [HOLD]]);
const r2 = fly(r1, [[HOLD], [DOWN]]);
const r3 = fly(r2, [[HOLD], [HOLD]]);
const log = [r1, r2, r3].map(gain);
// more villages, more balloons
const both: HawaScene = { balloons: [you(1, 6, LOW)], bare: true };
const apart: HawaScene = { balloons: [you(2, 3, HIGH), you(3, 2, MID, 1)], bare: true };
const same: HawaScene = { balloons: [you(2, 3, HIGH), you(3, 4, MID, 1)], bare: true };
// round and round in the low wind
const s0: HawaScene = { balloons: [you(3, 4)], villages: 'A', pick: [HOLD] };
const s1 = fly(s0, [[DOWN]]);
const s2 = fly(s1, [[HOLD]]);
const s3 = fly(s2, [[HOLD]]);
// who is nearer
const n1: HawaScene = { balloons: [you(2, 4, LOW), asha(2, 7, LOW)], villages: 'A', near: 'A' };
const n2 = fly(n1, [[HOLD], [HOLD]]);
const jam = fly({ balloons: [you(2, 1), asha(2, 8)], villages: 'A', near: 'A' }, [[UP], [DOWN]]);
const jam3: HawaScene = { balloons: [...jam.balloons, ravi(4, 4)], villages: 'A', near: 'A' };
const by: HawaScene = { balloons: [you(2, 6, HIGH)], villages: 'A', near: 'A' };
const past = fly(by, [[HOLD]]);
// the number on a button
const g0: HawaScene = { balloons: [you(2, 1), asha(1, 7)], pick: [HOLD], gains: true, lock: 'open' };
const g1 = fly(g0, [[UP], [DOWN]]);
// special cases
const h0: HawaScene = { balloons: [you(2, 1)], villages: 'A', pick: [HOLD] };
const e0: HawaScene = { balloons: [you(0, 6)], villages: 'AC', pick: [HOLD] };
const e1 = fly(e0, [[HOLD]]);
const e2 = fly(e1, [[UP]]);
const o0: HawaScene = { balloons: [you(2, 8)], ring: true, pick: [UP] };
const o1 = fly(o0, [[UP]]);
const turn: HawaScene = { balloons: [you(2, 4)], villages: 'A', round: HAWA_SHIFT_ROUND - 1, layer: HIGH, turn: true };
const clock: HawaScene = { ...home, pick: [UP], lock: 'open', secs: 0 };
const team: HawaScene = { balloons: [you(2, 3, HIGH), asha(3, 1), ravi(0, 8), meera(4, 8)], teams: true, sides: 'names' };
const team2: HawaScene = { balloons: [you(2, 3, HIGH), asha(3, 1), ravi(2, 7, LOW), meera(4, 8)], teams: true, villages: 'A', near: 'A' };
const over: HawaScene = { balloons: [you(2, 6, HIGH), asha(1, 7, LOW), ravi(3, 2)], round: HAWA_ROUNDS };
const gone = (...seats: number[]): HawaScene => ({ ...over, balloons: over.balloons.filter((b) => !seats.includes(b.seat)), end: [31, 36, 24], left: seats });

const cases: LearnCase<HawaScene>[] = [
  {
    id: 'goal',
    icon: '🏘️',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'These circles are villages. The number is how many points a village gives.', scene: { balloons: [], bare: true }, glow: ['A', 'B', 'C'].map(village), score: [0] },
      { say: 'The red balloon is yours. The dashed box shows how far it reaches: 2 squares to every side.', scene: near3, glow: [BOX], score: [0] },
      { say: 'This village is in your box and nobody is nearer. Its ring turns red: you get 3 points.', scene: near3, pops: pays(near3), score: mine(near3), tone: 'good' },
      { say: 'Points come after every round. You flew on, but you are still near: 3 more.', scene: { ...later, bare: true }, pops: pays(later), score: mine(near3, later), sum: '3 + 3 = 6', tone: 'good' },
    ],
  },
  {
    id: 'winds',
    icon: '🌬️',
    title: 'Each height has its own wind',
    group: GROUPS.basic,
    steps: [
      { say: 'You cannot steer a balloon. The wind carries it. There are 3 heights, each with its own wind.', scene: home },
      { say: 'High is the fast wind. It blows to the right: 1 or 2 squares. A long arrow means 2.', scene: { balloons: [you(1, 1, HIGH)] }, runs: [{ ...drift(HIGH, 1, 1, 3), off: 0.36 }] },
      { say: 'Middle blows slanting: 1 square to the side and 1 square up or down.', scene: { balloons: [you(0, 1, MID), you(4, 8, MID, 1)] }, runs: [{ ...drift(MID, 0, 1, 4), off: 0.36 }, drift(MID, 3, 7, 3)] },
      { say: 'Low is slow: 1 square. It goes round and round a village, so you stay near it.', scene: { balloons: [you(2, 4, LOW)] }, runs: [drift(LOW, 1, 4, 6)] },
      { say: 'The letter on a balloon is its height: H is high, M is middle, L is low.', scene: { balloons: [you(1, 2, HIGH), you(3, 4, MID, 1), you(1, 6, LOW, 2)], villages: '' }, glow: [sq(1, 2), sq(3, 4), sq(1, 6)] },
    ],
  },
  {
    id: 'move',
    icon: '✋',
    title: 'What you do in a round',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'Your balloon is at middle height. In every round you choose: Up, Hold or Down.', scene: { ...home, pick: [HOLD], lock: 'open', plain: true }, score: [0] },
      { say: 'A new height means a new wind. The gold marks show where each choice takes you.', scene: { ...home, pick: [HOLD], lock: 'open' }, glow: [sq(2, 3), sq(3, 2), sq(2, 2)], score: [0] },
      { say: 'You tap Up: the high wind. The full gold mark shows where you will land.', scene: { ...home, pick: [UP], lock: 'open' }, tap: button(UP), score: [0] },
      { say: 'Tap Lock in. When all players are ready, all balloons fly at the same time.', scene: { ...there, lock: 'done' }, tap: LOCK, score: [0] },
      { say: `You are near the village: 3 points. After ${HAWA_ROUNDS} rounds the most points wins.`, scene: { ...there, lock: 'done' }, pops: pays(there), score: mine(there), tone: 'good' },
    ],
  },
  {
    id: 'balloons',
    icon: '🎈',
    title: 'Choose for every balloon',
    group: GROUPS.basic,
    count: EACH,
    steps: [
      { say: 'You have 2 or 3 balloons. You choose a height for each of them.', scene: { ...two, plain: true }, glow: [sq(2, 1), sq(4, 6)], score: [0] },
      { say: 'The white ring shows the balloon you choose for. This one goes Up.', scene: { ...two, pick: [UP, HOLD] }, tap: button(UP), score: [0] },
      { say: 'Now tap your other balloon. The buttons are for this one now.', scene: { ...two, pick: [UP, HOLD], sel: 1 }, tap: sq(4, 6), score: [0] },
      { say: 'This one goes Down: the low wind takes it nearer to the village with 2.', scene: { ...two, pick: [UP, DOWN], sel: 1 }, tap: button(DOWN), score: [0] },
      { say: 'Tap Lock in. Both balloons fly, and both villages pay you.', scene: { ...twoFly, lock: 'done' }, tap: LOCK, pops: pays(twoFly), score: gain(twoFly).slice(0, 1), sum: '3 + 2 = 5', tone: 'good' },
    ],
  },
  {
    id: 'total',
    icon: '🧮',
    title: 'Points add up every round',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'You and Asha start with 0 points. Watch 3 rounds.', scene: r0, score: [0, 0] },
      { say: 'Round 1: you land near the 3, Asha lands near the 2.', scene: { ...r1, log: log.slice(0, 1) }, pops: pays(r1), score: total(r1) },
      { say: 'Round 2: you both flew on, but you are near the same villages. The same points again.', scene: { ...r2, log: log.slice(0, 2) }, pops: pays(r2), score: total(r1, r2), sum: '3 + 3 = 6' },
      { say: 'Round 3: the wind carried you to the 2. Asha is near the 3 now.', scene: { ...r3, log }, pops: pays(r3), score: total(r1, r2, r3), sum: '3 + 3 + 2 = 8' },
      { say: `There are ${HAWA_ROUNDS} rounds. Then the most points wins.`, scene: { ...r3, log }, score: total(r1, r2, r3) },
    ],
  },
  {
    id: 'more',
    icon: '➕',
    title: 'More points in one round',
    group: GROUPS.points,
    steps: [
      { say: 'Two villages inside one box? Both pay you.', scene: both, pops: signs(both), sum: '3 + 2 = 5', tone: 'good' },
      { say: 'Or two balloons, each near its own village.', scene: apart, pops: signs(apart), sum: '3 + 1 = 4', tone: 'good' },
      { say: 'Two of your balloons near the same village? It pays only once.', scene: same, pops: signs(same), sum: '3, not 3 + 3' },
    ],
  },
  {
    id: 'stay',
    icon: '🔁',
    title: 'Low wind: stay and collect',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'You are near a good village. How do you stay there? Go Down to the low wind.', scene: s0, score: [0] },
      { say: 'The low wind is slow and goes round the village. You get 3 points.', scene: { ...s1, pick: [HOLD], plain: true }, tap: button(DOWN), pops: pays(s1), score: mine(s1), tone: 'good' },
      { say: 'Now just Hold. You go round with the wind and stay near: 3 more.', scene: { ...s2, pick: [HOLD], plain: true }, tap: button(HOLD), pops: pays(s2), score: mine(s1, s2), sum: '3 + 3 = 6', tone: 'good' },
      { say: 'And 3 again. So fly fast with the high wind, then stay with the low wind.', scene: { ...s3, pick: [HOLD], plain: true }, tap: button(HOLD), pops: pays(s3), score: mine(s1, s2, s3), sum: '3 + 3 + 3 = 9', tone: 'good' },
    ],
  },
  {
    id: 'near',
    icon: '📏',
    title: 'The nearest balloon gets it',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'You and Asha are both near this village. Only the nearest balloon gets its points.', scene: n1, glow: [A], score: [0, 0] },
      { say: 'You are 1 square away, Asha is 2. You are nearer, so you get the 3 points.', scene: n1, pops: pays(n1), score: total(n1), tone: 'good' },
      { say: 'Next round. Asha is 1 square away. You are 1 square away too, but slanting.', scene: n2, score: total(n1) },
      { say: 'Slanting is a little longer than straight. Asha is nearer: the ring turns blue, she gets 3.', scene: n2, pops: pays(n2), score: total(n1, n2), tone: 'bad' },
    ],
  },
  {
    id: 'jam',
    icon: '🚫',
    title: 'Equally near: nobody gets it',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'You are 2 squares away. Asha is 2 squares away too.', scene: jam, score: gain(jam) },
      { say: 'Equally near: the village is blocked. The ring turns white and nobody gets the 3 points.', scene: jam, pops: [{ at: A, text: '0', tone: 'bad' }], score: gain(jam), tone: 'bad' },
      { say: 'Ravi is near too, but farther away. He gets nothing either.', scene: jam3, pops: [{ at: A, text: '0', tone: 'bad' }], score: gain(jam3) },
      { say: 'You are both on the same square? That is equally near too: nobody gets it.', scene: { balloons: [you(2, 4, LOW), asha(2, 4, LOW)], villages: 'A', near: 'A' }, pops: [{ at: A, text: '0', tone: 'bad' }], score: [0, 0] },
      { say: 'A good trick: if you cannot be nearer than Asha, be equally near. Then she gets nothing.', scene: jam, score: gain(jam) },
    ],
  },
  {
    id: 'lose',
    icon: '📉',
    title: 'When you get nothing',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'You are high and 1 square from the village: 3 points.', scene: by, pops: pays(by), score: mine(by) },
      { say: 'You stay high. The fast wind blows you past it. 3 squares away is too far: 0 points.', scene: past, score: mine(by, past), sum: '3 + 0 = 3', tone: 'bad' },
      { say: 'Points you have are yours. You never lose them. You only miss new ones.', scene: past, score: mine(by, past), tone: 'good' },
    ],
  },
  {
    id: 'pick',
    icon: '🔢',
    title: 'The number on a button',
    group: GROUPS.points,
    count: EACH,
    steps: [
      { say: 'The number on a button is what you get in this round if the others hold.', scene: g0, glow: [button(UP), button(HOLD), button(DOWN)], score: [0, 0] },
      { say: 'Up shows +3. That is the most, so you tap Up and lock in.', scene: { ...g0, pick: [UP] }, tap: button(UP), score: [0, 0] },
      { say: 'All fly. But Asha did not hold: she went Down, and now she is nearer than you.', scene: { ...g1, lock: 'done' }, tap: LOCK, pops: pays(g1), score: gain(g1), tone: 'bad' },
      { say: 'Everyone chooses in secret. So the number is only a guess: others can come nearer.', scene: { ...g1, near: 'A' }, score: gain(g1) },
    ],
  },
  {
    id: 'hold',
    icon: '⏺️',
    title: 'Hold does not stop you',
    group: GROUPS.special,
    steps: [
      { say: 'Hold means: stay at this height. It does not mean: stand still.', scene: h0 },
      { say: 'The wind of your height carries you on. Here the middle wind: 1 square, slanting.', scene: { ...fly(h0, [[HOLD]]), pick: [HOLD], plain: true }, tap: button(HOLD) },
      { say: 'Already high? Then Up is the same as Hold. You cannot go higher.', scene: { ...h0, balloons: [you(2, 2, HIGH)] }, glow: [button(UP), button(HOLD)] },
      { say: 'Already low? Then Down is the same as Hold. You cannot go lower.', scene: { ...h0, balloons: [you(3, 3, LOW)] }, glow: [button(DOWN), button(HOLD)] },
    ],
  },
  {
    id: 'edge',
    icon: '💨',
    title: 'Blown off the map',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'You are at the top edge. The middle wind blows up here. A red ✕ means: off the map!', scene: e0, glow: [sq(-1, 7)], score: mine(e0) },
      { say: 'You hold, and the wind blows your balloon off the map. It gets no points in this round.', scene: { ...e1, pick: [HOLD], plain: true }, tap: button(HOLD), score: mine(e0, e1), sum: '3 + 0 = 3', tone: 'bad' },
      { say: 'Next round it is back at its start place, at middle height. What you choose does not count.', scene: e2, glow: [sq(2, 1)], score: mine(e0, e1) },
      { say: 'Near a village there? It pays at once. In the next round you choose again.', scene: { ...e2, pick: [HOLD] }, pops: pays(e2), score: mine(e0, e1, e2), sum: '3 + 0 + 1 = 4', tone: 'good' },
      { say: 'The bottom edge is the same. High and low winds never blow you off the map.', scene: { ...e2, pick: [HOLD] }, score: mine(e0, e1, e2) },
    ],
  },
  {
    id: 'ring',
    icon: '🔄',
    title: 'Left and right are joined',
    group: GROUPS.special,
    count: EACH,
    steps: [
      { say: 'The map is round, like a ring: its right side joins its left side.', scene: o0, glow: [sq(2, 1)], score: [0] },
      { say: 'You fly out on the right and come in on the left.', scene: o1, score: [0] },
      { say: 'Near also counts across the side. So the village with 2 is near you too.', scene: o1, pops: pays(o1), score: mine(o1), sum: '2 + 1 = 3', tone: 'good' },
    ],
  },
  {
    id: 'shift',
    icon: '🌀',
    title: `Round ${HAWA_SHIFT_ROUND}: the high wind turns`,
    group: GROUPS.special,
    steps: [
      { say: `Rounds 1 to ${HAWA_SHIFT_ROUND - 1}: the high wind blows to the right.`, scene: turn, runs: [drift(HIGH, 1, 0, 4), drift(HIGH, 3, 0, 4)] },
      { say: `From round ${HAWA_SHIFT_ROUND} to the end it blows to the left. The sign ⇐ shows it in the game.`, scene: { ...turn, round: HAWA_SHIFT_ROUND }, runs: [drift(HIGH, 1, 8, 4, HAWA_SHIFT_ROUND), drift(HIGH, 3, 8, 4, HAWA_SHIFT_ROUND)] },
      { say: 'So now Up takes you to the left. The middle and low winds stay the same.', scene: { ...turn, turn: false, round: HAWA_SHIFT_ROUND, pick: [UP], layer: undefined }, glow: [sq(2, 2)] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${SECS} seconds in every round. If all lock in earlier, all fly at once.`, scene: { ...clock, pick: [HOLD], plain: true, secs: SECS } },
      { say: 'You tapped Up but forgot Lock in? Up still counts.', scene: clock, glow: [button(UP)] },
      { say: 'You tapped nothing? Then a simple choice is made for you.', scene: { ...clock, pick: [HOLD], plain: true } },
      { say: 'After Lock in you cannot change your choice in this round.', scene: { ...clock, lock: 'done', secs: 8 } },
    ],
  },
  {
    id: 'players',
    icon: '🎨',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'The whole map with 2 players: 3 balloons each. Red line: your part. Blue line: Asha’s.', scene: wholeMap(2), glow: ['.hw-sector-tab'] },
      { say: 'Both parts have the same villages and winds. You may fly everywhere and take any village.', scene: wholeMap(2) },
      { say: 'With 3, 4 or 5 players everyone has 2 balloons. With 5 players the map is longer.', scene: wholeMap(5) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2',
    group: GROUPS.special,
    steps: [
      { say: 'With 4 players: 2 against 2. You and Ravi are blue, Asha and Meera are orange.', scene: team, glow: [sq(2, 3), sq(0, 8)] },
      { say: 'The points of both partners are added. The team with more points wins.', scene: { ...team, sides: 'points' }, pops: signs(team).slice(0, 2), tone: 'good' },
      { say: 'Partners never block each other. You are equally near: your team still gets the 3.', scene: team2, pops: signs(team2), tone: 'good' },
      { say: 'You cannot see what your partner chooses until all fly.', scene: team2 },
      { say: 'Ravi leaves? You play on alone, and his points stay with the team.', scene: { ...team2, balloons: team2.balloons.filter((b) => b.seat !== 2) } },
    ],
  },
  {
    id: 'end',
    icon: '🏆',
    title: 'Who wins',
    group: GROUPS.special,
    steps: [
      { say: `After round ${HAWA_ROUNDS} the most points wins.`, scene: { ...over, end: [41, 36, 24] }, tone: 'good' },
      { say: 'Equal points share the place. Here you and Asha both win.', scene: { ...over, end: [38, 38, 24] } },
      { say: 'Asha leaves? Her balloons are gone and her points stay, but she comes last.', scene: gone(1) },
      { say: 'Only you are left? Then the game ends and you win.', scene: gone(1, 2), tone: 'good' },
    ],
  },
];

const game: LearnGame<HawaScene> = {
  kind: 'hawa',
  goal: 'Fly near the villages. Every round they give you points.',
  seats: ['You', 'Asha', 'Ravi', 'Meera'].map((name, i) => ({ name, color: HAWA_COLORS[i] })),
  cases,
  Board: HawaScenes,
};
export default game;
