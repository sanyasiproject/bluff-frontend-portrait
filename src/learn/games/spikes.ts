// Spike Attack, case by case. Who is hit and what is safe comes from the board's rules, the same as the server's (boards/spikes.tsx)
import { PARTY_COLORS } from '../../types';
import { beside, hearts, NAMES, run, SpikesScenes, sq, strike, who, type Cell, type SpikesScene } from '../boards/spikes';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const HEARTS = 'Hearts and winning';
const LEFT = 'Hearts left';

/** the arena now, with everyone's hearts */
const show = (scene: SpikesScene, more?: Partial<SpikesScene>) => ({ scene: { ...scene, ...more }, score: scene.lives });
/** the spikes shoot out: a "−1" flies to everyone they hit */
const fire = (from: SpikesScene, more?: Partial<SpikesScene>) => {
  const to = strike(from);
  return { scene: { ...to, ...more }, score: to.lives, pops: to.hit!.map((seat) => ({ at: beside(seat), text: '−1', seat })) };
};
const still = { warn: undefined, path: undefined, out: undefined, hit: undefined };

const start: SpikesScene = { at: [[0, 0], [4, 4]], lives: [3, 3] };
const low: SpikesScene = { ...start, warn: { bottom: 1 } };

const free: SpikesScene = { at: [[0, 0], [1, 4]], lives: [3, 3] };
const right = run(free, { 0: [[3, 0]] }, { joy: [1, 0] });
const slow = run(right, { 0: [[3, 2]] }, { joy: [0, 0.4] });
const round = run({ ...slow, at: [[0, 1], [1, 3]] }, { 0: [[1, 1], [1, 3], [0, 3]] });

const top: SpikesScene = { ...start, warn: { top: 3 } };
const hide = run(top, { 0: [[1, 1], [1, 3], [0, 3]] }, { warn: { top: 1 } });
const next: SpikesScene = { ...strike(hide), ...still, warn: { left: 3 } };
const hide2 = run(next, { 0: [[1, 3], [1, 2]] }, { warn: { left: 1 } });

const late: SpikesScene = { at: [[1, 1], [4, 3]], lives: [3, 3], warn: { top: 1 } };
const half = run({ ...strike(late), ...still }, { 0: [[1, 2.5]], 1: [[4, 4]] }, { warn: { left: 1 } });
const well = run({ ...strike(half), ...still }, { 0: [[1, 3], [2, 3]] }, { warn: { top: 1 } });

const three: SpikesScene = { at: [[0, 3], [2, 3], [3, 1]], lives: [2, 3, 1], warn: { top: 1 } };

const last: SpikesScene = { at: [[3, 1], [1, 3]], lives: [1, 1], warn: { right: 2 } };
const chase = run(last, { 0: [[3, 2]], 1: [[0, 3]] }, { warn: { right: 1 } });

const both: SpikesScene = { at: [[3, 3], [1, 1]], lives: [3, 3], warn: { left: 3, top: 3 } };
const corner = run(both, { 0: [[4, 4]] }, { warn: { left: 1, top: 1 } });

const pair: SpikesScene = { at: [[1, 1], [3, 1]], lives: [1, 1], warn: { top: 1 } };
const trio: SpikesScene = { at: [[1, 1], [3, 1], [2, 3]], lives: [1, 1, 2], warn: { top: 1 } };

const end: SpikesScene = { at: [[1, 1], [3, 3]], lives: [2, 1] };

// 8 × 8: two moves of the crates as the server draws them
const A: Cell[] = [[3, 0], [2, 2], [7, 3], [4, 4], [0, 5], [2, 5], [5, 5], [7, 5], [2, 7], [5, 7]];
const B: Cell[] = [[3, 0], [3, 2], [7, 4], [5, 4], [1, 5], [2, 3], [3, 6], [5, 1], [2, 7], [0, 3]];
const C: Cell[] = [[4, 0], [3, 2], [7, 3], [5, 3], [0, 4], [3, 4], [2, 6], [7, 5], [3, 7], [0, 2]];
const big: SpikesScene = { size: 8, boxes: A, at: [[1, 1], [6, 6]], lives: [3, 3] };
const moved: SpikesScene = { ...big, boxes: B };
const T: Cell[] = [[6, 0], [3, 1], [5, 2], [0, 3], [2, 3], [4, 3], [5, 4], [7, 4], [9, 4], [1, 5], [0, 6], [2, 7], [7, 7], [7, 9]];

const party: SpikesScene = { at: [[0, 3], [3, 3], [4, 1]], lives: [2, 1, 3] };
const between: SpikesScene = { at: [[1, 2], [4, 4]], lives: [3, 3] };

const cases: LearnCase<SpikesScene>[] = [
  {
    id: 'goal',
    icon: '❤️',
    title: 'You have 3 hearts',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'You are the red one, Asha is blue. All run at the same time. Nobody waits for a turn.', scene: start, glow: [who(0), who(1)] },
      { say: 'Everyone has 3 hearts. You see them above the head.', ...show(start), glow: [hearts(0), hearts(1)] },
      { say: 'Spikes shoot out of the walls. Here they hit Asha: she loses 1 heart.', ...fire(low), sum: '3 − 1 = 2' },
      { say: '3 hits and she is out. You are the last one who still stands: you win!', ...show({ ...start, lives: [3, 0], won: [0] }), sum: '3 − 1 − 1 − 1 = 0', tone: 'good' },
    ],
  },
  {
    id: 'move',
    icon: '🕹️',
    title: 'How you run',
    group: GROUPS.basic,
    steps: [
      { say: 'This is you. You can run anywhere on the floor, to every side.', scene: free, glow: [who(0)] },
      { say: 'Put your thumb anywhere on the screen. A joystick comes up under it.', scene: { ...free, joy: [0, 0] }, tap: '[data-thumb]' },
      { say: 'Pull it right: you run right. Let go: you stop. On a computer use the arrow keys.', scene: right },
      { say: 'Pull it only a little: you walk slowly. Pull it far: you run fast.', scene: slow },
      { say: 'Crates stop you, so run around them. Players do not: you run through them.', scene: round, glow: ['[data-box="0,2"]'] },
    ],
  },
  {
    id: 'wall',
    icon: '🔺',
    title: 'How the spikes come',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'One whole side glows red and counts 3, 2, 1. At 0 spikes shoot out of it.', ...show(top), glow: ['[data-count="top"]'] },
      { say: 'They fly over all red squares. A crate stops them: behind it the squares are green.', ...show(top), glow: [sq(0, 3), sq(0, 4)] },
      { say: 'You stand in the red. Run to a green square before 0. The dots show your way.', ...show(hide) },
      { say: '0! The spikes stop at the crate in front of you. You keep all your hearts.', ...fire(hide), tone: 'good' },
      { say: 'About 2 seconds later another side glows. It goes on until only one player is left.', ...show(next) },
    ],
  },
  {
    id: 'again',
    icon: '🏃',
    title: 'A new side, a new place',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'Here you were safe from the top. Now the left side glows, and the same square is red.', ...show(next), glow: [who(0)] },
      { say: 'You need a crate between you and the glowing side. Run behind it.', ...show(hide2) },
      { say: '0! The crate stops the spikes. You are safe again.', ...fire(hide2), tone: 'good' },
      { say: 'No square is safe from all 4 sides. Here the top would hit you. So always keep moving.', ...show({ ...strike(hide2), ...still, warn: { top: 3 } }) },
    ],
  },
  {
    id: 'hit',
    icon: '💔',
    title: 'A hit costs 1 heart',
    group: HEARTS,
    count: LEFT,
    steps: [
      { say: 'Only 1 second is left and you still stand in the red.', ...show(late), glow: [who(0)] },
      { say: '0! The spikes hit you: 1 heart less. Asha is behind a crate and loses nothing.', ...fire(late), sum: '3 − 1 = 2', tone: 'bad' },
      { say: 'Then the left side glows. Half of you is on the green square, the other half is in the red.', ...show(half), glow: [who(0)] },
      { say: 'That is a hit too: 1 heart less.', ...fire(half), sum: '2 − 1 = 1', tone: 'bad' },
      { say: 'Lost hearts never come back. So go right into the middle of a green square.', ...show(well), glow: [who(0)] },
    ],
  },
  {
    id: 'out',
    icon: '👻',
    title: '0 hearts: you are out',
    group: HEARTS,
    count: LEFT,
    steps: [
      { say: 'Now 3 play. Ravi has only 1 heart left, and he stands in the red.', ...show(three), glow: [who(2)] },
      { say: '0! Ravi loses his last heart. He is out.', ...fire(three), sum: '1 − 1 = 0', tone: 'bad' },
      { say: 'He is a ghost now and can only watch. The first one out gets the last place: 3rd of 3.', ...show({ ...strike(three), ...still }), glow: [who(2)] },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'Who wins',
    group: HEARTS,
    count: LEFT,
    steps: [
      { say: 'You and Asha have 1 heart each. The right side glows, and you both stand in the red.', ...show(last) },
      { say: 'You run behind a crate. Asha runs to a red square.', ...show(chase) },
      { say: '0! Asha loses her last heart. You are the last one standing: you win!', ...fire(chase, { won: [0] }), sum: '1 − 1 = 0', tone: 'good' },
      { say: 'Your 1 heart is enough. It only counts who stands at the end.', ...show({ ...strike(chase), ...still, won: [0] }) },
    ],
  },
  {
    id: 'two',
    icon: '⚔️',
    title: '2 sides at the same time',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'After 45 seconds it gets harder: now 2 sides can glow at the same time.', ...show(both), glow: ['[data-count="left"]', '[data-count="top"]'] },
      { say: 'Only a square that is safe from both sides is green. There is always at least one.', ...show(both), glow: [sq(4, 4)] },
      { say: 'You run there. Asha stays where both sides can hit her.', ...show(corner) },
      { say: '0! Both sides hit Asha, but she loses only 1 heart. After a hit you are safe for 1 second.', ...fire(corner), sum: '3 − 1 = 2' },
    ],
  },
  {
    id: 'same',
    icon: '🤝',
    title: 'Out at the same moment',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'You and Asha have 1 heart each, and both of you stand in the red.', ...show(pair) },
      { say: '0! Both are out at the same moment. So you share the win: both are first.', ...fire(pair, { won: [0, 1] }), sum: '1 − 1 = 0' },
      { say: 'If Ravi still stands, it is different: he wins, and you two share 2nd place.', ...show({ ...strike(trio), won: [2] }) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'After 3 minutes',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'A game takes 3 minutes at most. Here 1 second is left and both still stand.', ...show(end, { clock: '⏱ 0:01' }) },
      { say: 'Time is up: now the most hearts win. You have 2, Asha has 1. You win!', ...show(end, { clock: '⏱ 0:00', won: [0] }), glow: [hearts(0)], tone: 'good' },
      { say: 'Do both have 2 hearts? Then you share the win.', scene: { ...end, lives: [2, 2], clock: '⏱ 0:00', won: [0, 1] }, glow: [hearts(0), hearts(1)] },
    ],
  },
  {
    id: 'faster',
    icon: '⏩',
    title: 'It gets faster and faster',
    group: GROUPS.special,
    steps: [
      { say: 'At the start you have 3 seconds to run.', scene: { ...top, at: [[1, 1], [4, 4]] } },
      { say: 'This time gets shorter and shorter. After 90 seconds you have only half of it.', scene: { ...top, at: [[1, 1], [4, 4]], warn: { top: 1.5 } }, sum: '3 ÷ 2 = 1.5 seconds' },
      { say: 'The break after the spikes gets shorter too: first about 2 seconds, later only 1.', scene: { ...strike({ ...top, at: [[2, 3], [4, 4]] }) } },
    ],
  },
  {
    id: 'crates',
    icon: '📦',
    title: 'The crates move',
    group: GROUPS.special,
    steps: [
      { say: 'On 8 × 8 and 10 × 10 squares the crates change their place every 40 seconds.', scene: big },
      { say: '2 seconds before, dashed boxes show where they go. No spikes come in this time.', scene: { ...big, next: B } },
      { say: 'Now they are there. Look again where you can hide.', scene: moved },
      { say: 'Does someone stand on a dashed box? Then the crates look for other squares.', scene: { ...moved, next: C, at: [[3, 4], [6, 6]] }, glow: [who(0)] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 players start in two far corners. After 3, 2, 1 you may run.', scene: { ...start, big: '3' }, glow: [who(0), who(1)] },
      { say: '3 or 4 players: one in every corner. All play alone, there are no teams.', scene: { at: [[0, 0], [4, 4], [4, 0], [0, 4]], lives: [3, 3, 3, 3], big: '3' }, glow: [who(2), who(3)] },
      { say: 'About 1 second after the start the first side glows.', scene: { at: [[0, 0], [4, 4], [4, 0], [0, 4]], lives: [3, 3, 3, 3], warn: { right: 3 } } },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host picks the arena. The smallest has 5 × 5 squares and 4 crates.', scene: start },
      { say: 'The usual one has 8 × 8 squares and 10 crates. There is also 6 × 6 with 6 crates.', scene: { ...big, at: [[0, 0], [7, 7]] } },
      { say: 'The biggest has 10 × 10 squares and 14 crates. There you get half a second more.', scene: { size: 10, boxes: T, at: [[0, 0], [9, 9]], lives: [3, 3] } },
      { say: 'Speed Fast: the count starts at 2, not at 3. And it gets hard sooner.', scene: { ...top, warn: { top: 2 } }, glow: ['[data-count="top"]'] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'Ravi leaves the game, so he has lost. You and Asha play on.', ...show(party, { gone: [2] }), glow: [who(2)] },
      { say: 'Asha leaves too. You are the only one left and win at once.', ...show(party, { gone: [1, 2], won: [0] }), tone: 'good' },
      { say: 'But if the host takes Asha out and only you are left, the game stops. Nobody wins.', ...show(party, { gone: [1, 2] }) },
      { say: 'No internet? You just stand there and can be hit. After 90 seconds (60 if you play for coins) you are out.', ...show(party, { warn: { top: 1 }, at: [[1, 1], [2, 3], [4, 3]] }), glow: [who(0)] },
      { say: 'Are only computer players left? Then the game ends at once: the most hearts win.', scene: { ...party, lives: [0, 1, 3], bots: [1, 2], won: [2] } },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'Stand between 2 crates. Here no spikes can reach you from the left or the right.', ...show(between), glow: ['[data-box="0,2"]', '[data-box="2,2"]'] },
      { say: 'The top glows? Go around the crate: it is only 2 steps to a green square.', ...show(run(between, { 0: [[1, 3], [2, 3]] }, { warn: { top: 2 } })) },
      { say: 'The side that would hit the most players often comes next. So do not stand in the open.', ...show({ ...between, at: [[1, 1], [3, 1]], warn: { top: 3 } }) },
    ],
  },
];

const game: LearnGame<SpikesScene> = {
  kind: 'spikes',
  goal: 'Do not get hit by the spikes. The last one who still has hearts wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  // a new case starts with everyone in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { ...s.scene, key: c.id } })) })),
  Board: SpikesScenes,
};
export default game;
