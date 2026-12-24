// Aaina Mahal, case by case. Every push, light and point comes from the game's own functions (boards/aaina.tsx)
import { PARTY_COLORS } from '../../types';
import { AainaScenes, add, arrow, attempt, button, calm, edge, flip, floor, gains, lamp, light, NAMES, play, signs, tile, type AainaScene } from '../boards/aaina';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const TOTAL = 'Total points';
const ROUNDS = 8;

/** a push that was played: what each light gives flies to its player */
const scored = (scene: AainaScene, before: number[]) => ({ scene, pops: signs(scene), score: add(before, gains(scene)) });
/** the floor without the tray and the arrows */
const bare = (s: AainaScene, more?: Partial<AainaScene>): AainaScene => ({ ...calm(s), spare: undefined, ...more });

const MURALS = { T2: 1, R4: 3, B0: 1, B3: 2, L4: 1 };
const start: AainaScene = {
  tiles: floor(String.raw`
    . . . . .
    . . . . .
    . . . . .
    . / . . .
    . . . / \ `),
  lamps: ['L0', 'R2'],
  murals: MURALS,
  spare: 1,
  turn: 0,
};
const turned = flip(start);
const first = play(turned, 'T3');
const second = play(first, 'B1');
const third = play(second, 'R1');
const lost = play(third, 'T3');
const spoilt = play(lost, 'T1');
const S1 = gains(first);
const S2 = add(S1, gains(second));
const S3 = add(S2, gains(third));
const S4 = add(S3, gains(lost));

// one mirror, seen big
const one = (mirror: string, lamps: string[]): AainaScene => ({ tiles: floor(`... .${mirror}. ...`), lamps, murals: {} });

// both ways give you 1 point; only one of them helps Asha
const choice: AainaScene = {
  tiles: floor(String.raw`
    . . . . .
    . / . / .
    . / . . .
    . . . . .
    . . . . . `),
  lamps: ['L0', 'R2'],
  murals: { T1: 1, T3: 1, B3: 3, R4: 2, L3: 1 },
  spare: 1,
  turn: 0,
};
const chosen = play(choice, 'B1');

// your light turns twice and ends on the 3
const best: AainaScene = {
  tiles: floor(String.raw`
    . . \ . .
    . . . . .
    . . . . .
    . . / . .
    . . . . . `),
  lamps: ['L0', 'R2'],
  murals: { L3: 3, B1: 1, B3: 2, T4: 1, R1: 2 },
  spare: 0,
  turn: 1,
};
const between = play(best, 'R3');
const onLamp: AainaScene = {
  ...best,
  tiles: floor(String.raw`
    . . \ . .
    . . . . .
    . . \ . .
    . . . . .
    . . . . . `),
  turn: 0,
};

const plain: AainaScene = {
  tiles: floor(String.raw`
    . . . . .
    . \ . . .
    . . . . .
    . . . . .
    . . . / . `),
  lamps: ['L0', 'R2'],
  murals: { B1: 3, T4: 1, R1: 2, L3: 1 },
  spare: 0,
  turn: 0,
};

const trio: AainaScene = { ...calm(first), lamps: ['L0', 'R2', 'T4'], turn: 0, spare: 0, shut: undefined };
const ravi = { ...trio, gone: [2] };
const after = play(ravi, 'R1');

// real floors, made by the server
const two: AainaScene = {
  tiles: floor(String.raw`
    ...//..
    .\../\.
    ./...//
    /\.././
    .../\\.
    ...\//\
    ./..//. `),
  lamps: ['L2', 'R4'],
  murals: { T1: 1, T2: 2, T4: 2, R0: 3, R1: 1, R6: 2, B3: 2, B6: 1, L4: 3, L5: 1 },
  arrows: true,
};
const four: AainaScene = {
  tiles: floor(String.raw`
    /..\.//
    ..\.../
    /\..../
    \/../\.
    .../..\
    ./.\..\
    ....... `),
  lamps: ['L2', 'T4', 'R4', 'B2'],
  murals: { T2: 1, T5: 1, R1: 3, R3: 1, R5: 2, R6: 2, B1: 2, B5: 3, B6: 2, L0: 1 },
  arrows: true,
};
const few: AainaScene = {
  tiles: floor(String.raw`
    .......
    .../.\.
    .......
    \...\\.
    .\.....
    ...\...
    \...../ `),
  lamps: ['L2', 'R4'],
  murals: { T2: 3, T3: 2, T5: 2, R0: 2, B0: 1, B1: 1, B4: 2, L3: 1, L4: 3, L5: 1 },
  arrows: true,
};
const many: AainaScene = {
  tiles: floor(String.raw`
    /.../\.
    .\..../
    .//.\/.
    /\\///\
    \\..\/.
    ..\\\/.
    .\../\/ `),
  lamps: ['L2', 'R4'],
  murals: { T0: 2, T2: 1, R0: 2, R3: 1, B2: 1, B5: 1, L0: 3, L4: 3, L5: 2, L6: 2 },
  arrows: true,
};

const cases: LearnCase<AainaScene>[] = [
  {
    id: 'goal',
    icon: '🖼️',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'This is your lamp. Its red light runs straight over the floor.', scene: bare(start, { lamps: ['L0'], murals: {} }), glow: [lamp(0)] },
      { say: 'The gold frames are murals, worth 1, 2 or 3 points. Your light ends on none: 0 points.', scene: bare(start, { lamps: ['L0'] }), score: [0, 0] },
      { say: 'Now a mirror turns your light down, and it ends on the 2: +2 points for you!', ...scored(bare(first, { lamps: ['L0'] }), [0]), score: [2, 0], tone: 'good' },
      { say: 'Asha has a lamp too. You both move the mirrors. The most points at the end win.', scene: bare(first), score: [2, 0], glow: [lamp(1)] },
    ],
  },
  {
    id: 'mirror',
    icon: '🪞',
    title: 'How a mirror turns the light',
    group: GROUPS.basic,
    steps: [
      { say: 'Light from the left comes to this mirror and goes up.', scene: one('/', ['L1']) },
      { say: 'The mirror is flipped now. The same light goes down.', scene: one('\\', ['L1']) },
      { say: 'A mirror works on both sides. Asha’s light comes from the right and goes up.', scene: one('\\', ['L1', 'R1']) },
      { say: 'A plain tile does nothing: light goes straight on. Lights may cross, that is fine.', scene: one('.', ['L1', 'T1']) },
    ],
  },
  {
    id: 'turn',
    icon: '👉',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: 'Your turn. You must push the spare tile into the floor. Here it is a mirror.', scene: start, score: [0, 0], glow: [button('spare')] },
      { say: 'First you may flip it: tap Flip. Now the mirror stands the other way.', scene: turned, score: [0, 0], tap: button('flip') },
      { say: 'Tap a gold arrow to try it. You see the new light and the points: +2 for you.', scene: attempt(turned, 'T3'), score: [0, 0], tap: arrow('T3') },
      { say: 'Tap Push. The tile goes in, the line moves 1 place and the last tile drops out.', ...scored(first, [0, 0]), tap: button('push'), tone: 'good' },
      { say: 'The tile that dropped out is the next spare. Asha has to push it in now.', scene: calm(first), score: S1, glow: [button('spare')] },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.basic,
    count: TOTAL,
    steps: [
      { say: `In a round each player pushes 1 time. The game has ${ROUNDS} rounds. This is the last one.`, scene: { ...calm(third), round: 'Round 8 of 8' }, score: [12, 10], sum: `2 × ${ROUNDS} = ${2 * ROUNDS} pushes` },
      { say: 'Asha makes the last push: +2 for you, +1 for Asha. You have the most points, you win!', ...scored({ ...play(third, 'R1'), round: 'Round 8 of 8' }, [12, 10]), tone: 'good' },
    ],
  },
  {
    id: 'every',
    icon: '✨',
    title: 'Points after every push',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'It is Asha’s turn. Your light is on the 2.', scene: calm(first), score: S1, glow: [edge('B3')] },
      { say: 'Asha pushes this line up. Her light ends on the 1: +1. Yours is still on the 2: +2!', ...scored(second, S1), tone: 'good' },
      { say: 'You push a plain tile into a line without mirrors. Nothing changes: +2 and +1 again.', ...scored(third, S2), tap: arrow('R1'), sum: '2 + 2 + 2 = 6', tone: 'good' },
      { say: 'So get on a mural and stay there. After each push all the lights count.', scene: calm(third), score: S3 },
    ],
  },
  {
    id: 'many',
    icon: '🔢',
    title: 'How many points?',
    group: GROUPS.points,
    steps: [
      { say: 'Your light turns 2 times and ends on the 3. That is the most 1 push can give you.', scene: calm(best), glow: [edge('L3')], tone: 'good' },
      { say: 'Only 1 light can end on a mural. The 3 is yours, so Asha cannot get it now.', scene: calm(best) },
      { say: 'Asha pushes your mirror away. Your light ends between 2 murals: 0 points.', scene: between, glow: [edge('B2')], tone: 'bad' },
      { say: 'It can also end on Asha’s lamp: 0 points. Then her light ends on yours: 0 too.', scene: onLamp, glow: [lamp(0), lamp(1)] },
    ],
  },
  {
    id: 'lost',
    icon: '🕯️',
    title: 'You can lose a mural',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'Your light is on the 2 because of this mirror.', scene: calm(third), score: S3, glow: [tile('03')] },
      { say: 'Asha pushes this line down. Your mirror moves away and your light goes straight on: 0!', ...scored(lost, S3), tone: 'bad' },
      { say: 'But you keep the points you have. Points never go down.', scene: calm(lost), score: S4 },
      { say: 'Do the same to Asha: push her mirror away. Now her light gives 0 too.', ...scored(spoilt, S4), tap: arrow('T1') },
    ],
  },
  {
    id: 'choice',
    icon: '⚖️',
    title: 'Try arrows before you push',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'Your turn. Which arrow is best? You can try them all: nothing is played yet.', scene: choice, score: [0, 0] },
      { say: 'This arrow gives +1 to you, but +3 to Asha. Not good!', scene: attempt(choice, 'T3'), score: [0, 0], tap: arrow('T3'), sum: '1 − 3 = −2', tone: 'bad' },
      { say: 'This one gives +1 to you and nothing to Asha. Much better!', scene: attempt(choice, 'B1'), score: [0, 0], tap: arrow('B1'), sum: '1 − 0 = 1', tone: 'good' },
      { say: 'The tile up there will drop out. It is Asha’s next spare, so look at it too.', scene: attempt(choice, 'B1'), score: [0, 0], glow: ['[data-k="out"]'] },
      { say: 'Sure? Then tap Push: +1 for you.', ...scored(chosen, [0, 0]), tap: button('push'), tone: 'good' },
    ],
  },
  {
    id: 'tie',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.points,
    count: TOTAL,
    steps: [
      { say: 'The game is over. You and Asha both have 12, the most points.', scene: bare(trio), score: [12, 12, 9] },
      { say: 'You share the 1st place and you both win. Ravi is 3rd.', scene: bare(trio), score: [12, 12, 9], tone: 'good' },
    ],
  },
  {
    id: 'back',
    icon: '🚫',
    title: 'You cannot push back',
    group: GROUPS.special,
    steps: [
      { say: 'Asha pushed this line up.', scene: second, glow: [arrow('B1')] },
      { say: 'Now the arrow at the other end is closed. A push there would undo Asha’s push.', scene: calm(second), glow: [arrow('T1')] },
      { say: 'All other arrows are open. You may even push where Asha pushed.', scene: calm(second), glow: [arrow('B1')] },
      { say: 'You push this line. Now its other end is closed, and the old arrow is open again.', scene: { ...third, arrows: true }, tap: arrow('R1'), glow: [arrow('L1'), arrow('T1')] },
    ],
  },
  {
    id: 'plain',
    icon: '🟪',
    title: 'The spare is a plain tile',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'This spare has no mirror. You cannot flip it.', scene: plain, score: [0, 0], glow: [button('spare')] },
      { say: 'But you have to push it in. The line moves up and a mirror comes into your light: +3!', ...scored(play(plain, 'B1'), [0, 0]), tap: arrow('B1'), tone: 'good' },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'If the room has a clock, each turn has 15, 30 or 45 seconds. The host picks it.', scene: start, score: [0, 0] },
      { say: 'Time is over? The game makes a push for you. It looks for a good one.', ...scored(first, [0, 0]) },
      { say: 'If you miss 2 turns in a row, you get only 8 seconds a turn, until you play again.', scene: calm(first), score: S1 },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: TOTAL,
    steps: [
      { say: 'Ravi’s light is on the 3. It gives him 3 points after each push.', scene: trio, score: [6, 3, 9], glow: [edge('R4')] },
      { say: 'Ravi leaves. His lamp still shines, but it gives no more points.', scene: ravi, score: [6, 3, 9], glow: [lamp(2)] },
      { say: 'You push: +2 for you, nothing for Ravi. He gets no more turns, so a round is shorter.', ...scored(after, [6, 3, 9]), tap: arrow('R1'), sum: '3 − 1 = 2 pushes' },
      { say: 'At the end Ravi has the most points, but he left. So he is last, and you win.', scene: calm(after, { spare: 0, round: 'Game over' }), score: [8, 3, 9], tone: 'good' },
      { say: 'If Asha leaves too, you win at once. But if the host removes her, the game stops and nobody wins.', scene: calm(after, { gone: [1, 2], turn: 0, round: 'Game over' }), score: [8, 3, 9] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'The real floor has 7 × 7 tiles and 10 murals. At the start no light is on a mural.', scene: two, sum: '7 × 7 = 49 tiles' },
      { say: 'With 2 players the lamps are on the left and on the right.', scene: two, glow: [lamp(0), lamp(1)] },
      { say: 'With 3 players one lamp is at the top, with 4 also one at the bottom. More players, more pushes.', scene: four, sum: `4 × ${ROUNDS} = ${4 * ROUNDS} pushes` },
      { say: 'Luck picks who starts the first game. After that, the last place of the old game starts.', scene: four },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host picks 6, 8 or 10 rounds. With 10 rounds you play longer.', scene: two, sum: '2 × 10 = 20 pushes' },
      { say: 'Fewer mirrors: light runs mostly straight.', scene: few },
      { say: `More mirrors: light turns many times. Here Asha’s light turns ${light(many.tiles, 'R4').turns.length} times!`, scene: many },
    ],
  },
];

const game: LearnGame<AainaScene> = {
  kind: 'aaina',
  goal: 'Bend your light onto the murals. The most points win.',
  seats: NAMES.slice(0, 3).map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases,
  Board: AainaScenes,
};

export default game;
