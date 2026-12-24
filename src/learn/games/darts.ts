// Darts, case by case. What every dart takes comes from the game's own dartScore (boards/darts.tsx)
import { PARTY_COLORS_8, TURN_SECONDS, TURN_TIMER } from '../../types';
import { AGAIN, CLOCK, DartsScenes, HAND, mm, NAMES, part, points, rowOf, sign, TAP, type DartsScene, type Spot } from '../boards/darts';
import { stepMs } from '../player';
import { GROUPS, type LearnGame, type LearnPop, type LearnStep } from '../types';

/** the numbers beside the names: fewer is better */
const LEFT = { count: 'Points left', fewer: true } as const;
const NEAR_ZERO = 'The last points';
const EMPTY: DartsScene = { darts: [] };

type Darts = DartsScene['darts'];

/** one dart of a seat: what is left, the sign and the sum; `before`: this turn's darts so far */
const hit = (left: number[], seat: number, spot: Spot, before: Darts = []) => {
  const p = points(spot);
  const score = left.map((v, i) => (i === seat ? v - p : v));
  const scene: DartsScene = { darts: [...before, { ...spot, seat }], fresh: true };
  const pops: LearnPop[] = p ? [{ at: sign(before.length), text: `−${p}`, seat, tone: 'good' }] : [{ at: sign(before.length), text: '0', tone: 'bad' }];
  return { scene, score, pops, sum: `${left[seat]} − ${p} = ${score[seat]}` };
};

/** below 0: the turn's darts are undone, back to what was left before the turn */
const bust = (start: number, spot: Spot, before: Darts = []) => {
  const now = start - before.reduce((sum, d) => sum + points(d), 0);
  const back = start - now;
  const scene: DartsScene = { darts: [...before, { ...spot, seat: 0 }], fresh: true, bust: true };
  const pops: LearnPop[] | undefined = back ? [{ at: sign(before.length), text: `+${back}`, seat: 0, tone: 'bad' }] : undefined;
  return { scene, score: [start], pops, sum: `${now} − ${points(spot)} = −${points(spot) - now}`, tone: 'bad' as const };
};

/** a line moves until the finger stops it in the next step */
const line = (say: string, y: number, x?: number): LearnStep<DartsScene> => {
  const tap = x === undefined ? undefined : TAP;
  return { say, tap, scene: { darts: [], aim: { y, x, run: stepMs({ say, tap, scene: 0 }) + (tap ? -300 : 700) } } };
};

/* ---------- how to play ---------- */
const goal1 = hit([301, 301], 0, part(20));
const goal2 = hit(goal1.score, 1, part(5));

const top = part(20);
const late: Spot = { x: 0.24, y: top.y };
const aimed = hit([301], 0, top);
const missed = hit(aimed.score, 0, late);

const go1 = hit([301, 301, 301], 0, part(18));
const go2 = hit(go1.score, 1, part(19));
const go3 = hit(go2.score, 2, part(20));

const out = hit([18, 25], 0, part(18));
const short = hit(out.score, 1, part(5));

/* ---------- what the parts of the board take ---------- */
const wide = hit([301], 0, part(20));
const inner = hit(wide.score, 0, part(20, 'single', true));
const beside = hit(inner.score, 0, { x: -1.07, y: 0.17 });

const double = hit([301], 0, part(16, 'double'));
const triple = hit(double.score, 0, part(20, 'treble'));

const green = hit([301], 0, { x: -0.085, y: 0.08 });
const red = hit(green.score, 0, part(20, 'bull'));

const t1 = hit([301], 0, part(20));
const t2 = hit(t1.score, 0, part(20, 'treble'), t1.scene.darts);
const t3 = hit(t2.score, 0, part(5), t2.scene.darts);
const best: Darts = [-0.055, 0.055, 0].map((x) => ({ x, y: 0.59 - Math.abs(x) / 4, seat: 0 }));
const all = best.reduce((sum, d) => sum + points(d), 0);

/* ---------- the last points ---------- */
const seven = hit([7], 0, part(7));
const plan1 = hit([47], 0, part(7));
const plan2 = hit(plan1.score, 0, part(20, 'double'));

const over = bust(7, part(19));
const b1 = hit([40], 0, part(20));
const b2 = bust(40, { x: 0.09, y: 0.07 }, b1.scene.darts);

const also = hit([0, 16], 1, part(16));
const same: Darts = [
  { x: 0.06, y: 0.056, seat: 0 },
  { x: -0.056, y: -0.06, seat: 1 },
];
const apart: Darts = [
  { x: 0.04, y: 0.035, seat: 0 },
  { x: -0.09, y: -0.095, seat: 1 },
];

const second = hit([32, 50, 0], 0, part(16, 'double'));

/* ---------- special cases ---------- */
const stand = hit([118], 0, part(12));
const waste = bust(8, part(11));
const retry = hit([8], 0, part(8));

const game: LearnGame<DartsScene> = {
  kind: 'darts',
  goal: 'Count down from 301. Be the first to get to exactly 0.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  cases: [
    {
      id: 'goal',
      icon: '🎯',
      title: 'First to exactly 0 wins',
      group: GROUPS.basic,
      ...LEFT,
      steps: [
        { say: 'Everyone starts with 301 points. Every dart takes points away. First to exactly 0 wins.', scene: EMPTY, score: [301, 301] },
        { say: 'Your dart hits the 20. It takes 20 points away: 281 left.', ...goal1, tone: 'good' },
        { say: 'Asha’s dart hits the 5: 296 left. You have fewer points, so you are ahead.', ...goal2 },
      ],
    },
    {
      id: 'aim',
      icon: '👆',
      title: 'How you throw: two taps',
      group: GROUPS.basic,
      ...LEFT,
      steps: [
        { ...line('A line goes up and down. Tap when it is as high as you want.', top.y), score: [301] },
        { ...line('Now it stands still. A second line goes left and right.', top.y, top.x), score: [301] },
        { say: 'Tap again: the dart flies to where the two lines meet. That is the 20.', ...aimed, scene: { ...aimed.scene, aim: { ...top } }, tap: TAP, tone: 'good' },
        { say: 'In the next round you tap a little too late. The dart lands beside it, in the 1.', ...missed, scene: { ...missed.scene, aim: { ...late } }, tone: 'bad' },
      ],
    },
    {
      id: 'round',
      icon: '🔄',
      title: 'How a round goes',
      group: GROUPS.basic,
      ...LEFT,
      steps: [
        { say: 'Chance picks who starts. Here it is you. In a turn you throw one dart.', scene: EMPTY, score: [301, 301, 301] },
        { say: 'You hit the 18.', ...go1, tone: 'good' },
        { say: 'Your dart comes off the board. Now Asha throws: the 19.', ...go2 },
        { say: 'Then Ravi: the 20. Now everyone had one turn. The round is over.', ...go3 },
        { say: 'The next round starts with you again. So everyone gets the same number of turns.', scene: EMPTY, score: go3.score },
      ],
    },
    {
      id: 'win',
      icon: '🏆',
      title: 'Who wins',
      group: GROUPS.basic,
      ...LEFT,
      steps: [
        { say: 'You have 18 left, Asha has 25. You need exactly 18.', scene: { darts: [], lit: { numbers: [18], rings: ['single'] } }, score: [18, 25] },
        { say: 'You hit the 18: exactly 0! But the round goes on. Asha still has her turn.', ...out, tone: 'good' },
        { say: 'Asha hits the 5: 20 left. The round is over and only you are at 0. You win!', ...short, tone: 'good' },
      ],
    },
    {
      id: 'single',
      icon: '⚫',
      title: 'Big fields: the number once',
      group: GROUPS.points,
      ...LEFT,
      steps: [
        { say: 'The number at the edge says what a field takes. The big fields take it once.', scene: { darts: [], lit: { rings: ['single'] } }, score: [301] },
        { say: 'This is the outer field of the 20. It takes 20.', ...wide, tone: 'good' },
        { say: 'This is the inner field of the 20. It also takes 20.', ...inner, tone: 'good' },
        { say: 'Beside the rings, on the black edge, a dart takes nothing.', ...beside, tone: 'bad' },
      ],
    },
    {
      id: 'rings',
      icon: '⭕',
      title: 'Thin rings: × 2 and × 3',
      group: GROUPS.points,
      ...LEFT,
      steps: [
        { say: 'The thin ring outside takes the number two times.', scene: { darts: [], lit: { rings: ['double'] } }, score: [301] },
        { say: 'Here it is the 16. So this dart takes 32.', ...double, sum: '2 × 16 = 32', tone: 'good' },
        { say: 'The thin ring inside takes the number three times.', scene: { darts: [], lit: { rings: ['treble'] } }, score: double.score },
        { say: 'Here it is the 20. This dart takes 60. No other place takes so much.', ...triple, sum: '3 × 20 = 60', tone: 'good' },
        {
          say: 'The game writes D16 for 2 × 16 and T20 for 3 × 20.',
          scene: { darts: [...double.scene.darts, ...triple.scene.darts] },
          pops: [
            { at: sign(0), text: 'D16' },
            { at: sign(1), text: 'T20' },
          ],
          score: triple.score,
        },
      ],
    },
    {
      id: 'bull',
      icon: '🔴',
      title: 'The middle: 25 and 50',
      group: GROUPS.points,
      ...LEFT,
      steps: [
        { say: 'In the middle are two circles: a green one and a small red one.', scene: { darts: [], lit: { rings: ['outerBull', 'bull'] } }, score: [301] },
        { say: 'The green circle takes 25.', ...green, tone: 'good' },
        { say: 'The small red one is the bull. It takes 50.', ...red, tone: 'good' },
      ],
    },
    {
      id: 'three',
      icon: '3️⃣',
      title: 'A room with 3 darts a turn',
      group: GROUPS.points,
      ...LEFT,
      steps: [
        { say: 'Here you throw 3 darts in your turn, one after the other.', scene: { darts: [], hand: 3 }, glow: [HAND], score: [301] },
        { say: 'The first dart takes 20.', ...t1, scene: { ...t1.scene, hand: 2 }, tone: 'good' },
        { say: 'The second one takes 3 × 20 = 60.', ...t2, scene: { ...t2.scene, hand: 1 }, tone: 'good' },
        { say: 'The third one takes 5. All three together take 85.', ...t3, sum: '20 + 60 + 5 = 85', tone: 'good' },
        {
          say: 'The best turn: all 3 darts in 3 × 20. That takes 180!',
          scene: { darts: best, fresh: true },
          pops: [{ at: sign(0), text: `−${all}`, seat: 0, tone: 'good' }],
          score: [t3.score[0] - all],
          sum: `60 + 60 + 60 = ${all}`,
          tone: 'good',
        },
      ],
    },
    {
      id: 'last',
      icon: '🏁',
      title: 'The last dart: any field',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'You have 7 left. The 7 takes you to exactly 0.', scene: { darts: [], lit: { numbers: [7], rings: ['single'] } }, score: [7] },
        { say: 'There it is: 0! The last dart may hit any field. It need not be a double.', ...seven, tone: 'good' },
      ],
    },
    {
      id: 'plan',
      icon: '🧮',
      title: 'Plan your last darts',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'You have 47 left. No field takes 47, so you need two darts. First the 7.', scene: { darts: [], lit: { numbers: [7], rings: ['single'] } }, score: [47] },
        { say: 'The 7: now you have 40 left. One dart can take 40: 2 × 20.', ...plan1, tone: 'good' },
        { say: 'In your next turn you hit the outer ring of the 20. Exactly 0!', ...plan2, sum: '2 × 20 = 40', tone: 'good' },
      ],
    },
    {
      id: 'bust',
      icon: '💥',
      title: 'Too much: BUST',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'You have 7 left. Only the yellow fields are safe now: they take 7 or less.', scene: { darts: [], lit: { upTo: 7 } }, score: [7] },
        { say: 'You hit the 19 beside the 7. That goes below 0: BUST! The dart does not count, still 7 left.', ...over },
      ],
    },
    {
      id: 'bust3',
      icon: '↩️',
      title: 'BUST with 3 darts a turn',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'You have 40 left and 3 darts in your turn.', scene: { darts: [], hand: 3 }, score: [40] },
        { say: 'The first dart hits the 20: 20 left.', ...b1, scene: { ...b1.scene, hand: 2 }, tone: 'good' },
        { say: 'The second takes 25: BUST! The whole turn does not count, so back to 40. No third dart.', ...b2 },
      ],
    },
    {
      id: 'bulloff',
      icon: '⚖️',
      title: 'Two at 0 in the same round',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'You are at 0. But Asha still has her turn, with 16 left.', scene: { darts: [], lit: { numbers: [16], rings: ['single'] } }, score: [0, 16] },
        { say: 'She hits the 16: also 0, in the same round! So now there is a bull-off.', ...also },
        { say: 'Bull-off: one dart each at the middle. Both exactly 14 mm away? Then both throw again.', scene: { darts: same, close: true, fresh: true }, score: also.score },
        { say: 'Now you are 9 mm away and Asha 22 mm. The nearest dart wins: you!', scene: { darts: apart, close: true, fresh: true }, score: also.score, sum: `${mm(apart[0])} mm < ${mm(apart[1])} mm`, tone: 'good' },
      ],
    },
    {
      id: 'places',
      icon: '🥈',
      title: 'The others play on',
      group: NEAR_ZERO,
      ...LEFT,
      steps: [
        { say: 'Ravi is at 0 and wins. You and Asha play on for 2nd place.', scene: EMPTY, score: [32, 50, 0] },
        { say: 'You hit 2 × 16: 0. Asha does not get to 0 in this round, so no bull-off for 2nd place.', ...second, sum: '2 × 16 = 32', tone: 'good' },
        {
          say: 'So you are 2nd and Asha is 3rd. Only the first one wins the game.',
          scene: {
            darts: [],
            rows: [
              { icon: '🏆', seat: 2 },
              { icon: '🥈', seat: 0 },
              { icon: '🥉', seat: 1 },
            ],
          },
          score: second.score,
        },
      ],
    },
    {
      id: 'trick',
      icon: '💡',
      title: 'A good trick',
      group: GROUPS.special,
      steps: [
        { say: 'Beside the 20 are the 5 and the 1. A dart a little beside it takes very little.', scene: { darts: [], lit: { numbers: [5, 20, 1] } } },
        { say: 'Beside the 14 are the 11 and the 9. Here a dart a little beside it still takes a lot.', scene: { darts: [], lit: { numbers: [11, 14, 9] } }, tone: 'good' },
      ],
    },
    {
      id: 'time',
      icon: '⏰',
      title: 'If the time runs out',
      group: GROUPS.special,
      ...LEFT,
      steps: [
        { say: `A room can have a clock: ${TURN_SECONDS.slice(0, -1).join(', ')} or ${TURN_SECONDS[TURN_SECONDS.length - 1]} seconds for every dart. Coin tables always have one.`, scene: { darts: [], clock: 15 }, glow: [CLOCK], score: [118] },
        { say: 'Time is up? The game throws this dart for you.', ...stand, scene: { ...stand.scene, clock: 0 } },
        { say: `Too late ${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you throw yourself.`, scene: { darts: [], clock: TURN_TIMER.awaySec }, glow: [CLOCK], score: stand.score, tone: 'bad' },
      ],
    },
    {
      id: 'leave',
      icon: '🚪',
      title: 'If someone leaves',
      group: GROUPS.special,
      steps: [
        {
          say: 'Ravi leaves the game. He has lost. You and Asha play on.',
          scene: {
            darts: [],
            rows: [
              { icon: '🎯', seat: 0, text: '120' },
              { icon: '🎯', seat: 1, text: '96' },
              { icon: '🚪', seat: 2, text: 'left the game' },
            ],
          },
          glow: [rowOf(2)],
        },
        {
          say: 'Asha leaves, too. Only you are left: you win at once.',
          scene: {
            darts: [],
            rows: [
              { icon: '🏆', seat: 0, text: '120' },
              { icon: '🚪', seat: 1, text: 'left the game' },
              { icon: '🚪', seat: 2, text: 'left the game' },
            ],
          },
          glow: [rowOf(0)],
          tone: 'good',
        },
        {
          say: 'But if the host removes Asha and only you are left, the game stops. Nobody wins.',
          scene: {
            darts: [],
            rows: [
              { icon: '🎯', seat: 0, text: '120' },
              { icon: '🚪', seat: 1, text: 'removed by the host' },
              { icon: '🚪', seat: 2, text: 'left the game' },
            ],
          },
          glow: [rowOf(1)],
        },
      ],
    },
    {
      id: 'again',
      icon: '🪙',
      title: 'Throw a bad dart again',
      group: GROUPS.special,
      ...LEFT,
      steps: [
        { say: 'You have 8 left and hit the 11: BUST. For a few seconds a button shows.', ...waste, scene: { ...waste.scene, again: 'offer' } },
        { say: 'You pay coins. The bad dart is taken back and you throw it again.', scene: { darts: [], again: 'used' }, tap: AGAIN, score: [8] },
        { say: 'This time you hit the 8: exactly 0!', ...retry, tone: 'good' },
        { say: 'You can do this once a game. Not in cups and not in games with a stake.', scene: { ...retry.scene, fresh: false }, score: retry.score },
      ],
    },
    {
      id: 'room',
      icon: '⚙️',
      title: 'Settings of the room',
      group: GROUPS.special,
      ...LEFT,
      steps: [
        { say: 'You start with 301 points or with 501. With 501 the game takes longer.', scene: EMPTY, score: [501, 501, 501] },
        { say: 'In a turn you throw 1, 2 or 3 darts. Here it is 2.', scene: { darts: [], hand: 2 }, glow: [HAND], score: [501, 501, 501] },
        {
          say: '2 to 8 players can play. Everyone plays alone, there are no teams.',
          scene: { darts: [], rows: NAMES.map((_, seat) => ({ icon: '🎯', seat, text: '501' })) },
        },
      ],
    },
  ],
  Board: DartsScenes,
};

export default game;
