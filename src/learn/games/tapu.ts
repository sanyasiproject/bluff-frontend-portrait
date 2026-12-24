// Tapu, case by case. Every step, sink and number comes from the game's own rules (boards/tapu.tsx)
import { PARTY_COLORS_8, TURN_SECONDS, TURN_TIMER } from '../../types';
import { badge, free, goti, isle, NAMES, out, realIsle, sign, sink, step, TapuScenes, tile, under, type TapuScene } from '../boards/tapu';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const NOW = 'Free tiles around each goti';

/** an island with the number on every goti, and the same numbers beside the names */
const show = (scene: TapuScene, more?: Partial<TapuScene>) => ({ scene: { ...scene, count: true, ...more }, score: free(scene) });
/** a whole turn in one picture */
const turn = (s: TapuScene, seat: number, to: string, gone: string): TapuScene => {
  const moved = step(s, seat, to);
  return { ...sink(moved, seat, gone), trail: moved.trail };
};

const start = isle('o o y o o   o o o o o   o o o o o   o o o o o   o o a o o');
const smaller = isle('o o o . o   o y o o .   o . o o o   . o . a o   o o o . o');
const last = isle('o . o . .   . y o o .   o . o . o   . o . . .   o o . . a');
const stepped = step(start, 0, 'D2');

const middle = isle('o o o o o   o o o o o   o o y o o   o o o o o   o o o o a');
const near = isle('o o o o o   o o . o o   o o y o o   o . o a o   o o o o o');
const river = isle('o o o o o   o y o o o   . . . o o   o o o o o   o o o o a');
const gap = isle('o o o o o   o y . o o   o . o o o   o o o o o   o o o o a');

const left = step(isle('o o o o o   o . y o o   o o o . o   o o o o o   o o a o o'), 0, 'B3');

const corner = isle('y o o o o   o o o o o   o o o o o   o o o o o   o o a o o');
const centre = isle('o o o o o   o o o o o   o o y o o   o o o o o   o o a o o');
const danger = isle('o o o . .   o o . y .   o o o . a   o o o o o   . o o o o');

const open = isle('o o o o o   o y o o o   o o o o .   . o o a o   o o o o o');
const beside = step(open, 0, 'C3');
const less = sink(beside, 0, 'D5');

const one = isle('o o o . .   o o . o .   o . y o .   o o o . .   . o o o a');
const one1 = step(one, 0, 'C4');
const one0 = sink(one1, 0, 'D5');

const trap = isle('y . o o o   . o . a o   o o o o o   o o o o .   o . o o o');
const trapped = turn(trap, 1, 'C3', 'B2');

// Ravi stands on the last tile beside you
const behind = isle('y . . o o   . r . o o   . o . a o   o . o o o   o o o o o');
const behind1 = turn(behind, 1, 'D4', 'B3');
const behind2 = out(behind1, 2);

const three = isle('. . . . .   . y . . .   . . o . .   . . . a .   . . . . .');
const three1 = step(three, 0, 'C3');
const three0 = sink(three1, 0, 'B2');

const pair = isle('o o o o .   o y o . .   o . . . a   . . . o .   . . . . r');
const pair1 = step(pair, 0, 'C2');
const pair0 = sink(pair1, 0, 'D4');

const clock = isle('o o o o o   o y o . o   o o o o o   o . o a o   o o o o o');
const clock1 = step(clock, 0, 'C3');

const trio = isle('o o o . o   o y o o o   . r o o o   o o . a o   o o o o o');
const noRavi = out(trio, 2, false);
const alone = { ...out(noRavi, 1, false), gone: [{ seat: 1, at: noRavi.pieces[1] }] };

const round = isle('y o o o a   o o o o o   o o o o o   o o o o o   o o r o o');
const bridge = step(isle('o o o . o   o o o . o   o o o o o   y o . . a   o o o . o'), 0, 'B3');
const cut = sink(bridge, 0, 'D3');

const cases: LearnCase<TapuScene>[] = [
  {
    id: 'goal',
    icon: '🏝️',
    title: 'Be the last one who can step',
    group: GROUPS.basic,
    steps: [
      { say: 'This is an island in the sea. The red goti is yours, the blue one is Asha’s.', scene: start, glow: [goti(0), goti(1)] },
      { say: 'In every turn one tile sinks into the sea. The island gets smaller and smaller.', scene: smaller },
      { say: 'It is Asha’s turn, but she has no tile to step to. She is out.', scene: last, glow: [goti(1)] },
      { say: 'You can still step. The last one who can step wins the game!', scene: { ...out(last, 1), champ: 0 }, tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👣',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Your turn has 2 parts. Part 1 is a step: the footprints show where you can go.', scene: { ...start, foot: 0 } },
      { say: 'Tap a tile with footprints. Your goti goes there.', scene: stepped, tap: tile('D2') },
      { say: 'Part 2: sink a tile. Every empty tile with a blue edge can sink.', scene: { ...stepped, sink: true } },
      { say: 'Tap one. It sinks and never comes back. Now it is Asha’s turn.', scene: sink(stepped, 0, 'C4'), tap: tile('C4') },
      { say: 'You must do both parts in every turn. You cannot skip.', scene: sink(stepped, 0, 'C4') },
    ],
  },
  {
    id: 'where',
    icon: '🧭',
    title: 'Where you can step',
    group: GROUPS.basic,
    steps: [
      { say: 'Always 1 tile: ahead, back, to the side or cornerwise. Here you can go to 8 tiles.', scene: { ...middle, nums: 0 } },
      { say: 'Not onto water and not onto another goti. Here only 5 tiles are left.', scene: { ...near, nums: 0, no: ['C2', 'B4', 'D4'] }, sum: '8 − 2 water − 1 goti = 5' },
      { say: 'You cannot jump over the water to the other side.', scene: { ...river, foot: 0, no: ['A4', 'B4', 'C4'] } },
      { say: 'But you can go cornerwise between two water tiles.', scene: { ...gap, foot: 0 }, glow: [tile('C3')] },
      { say: 'Tap this tile and your goti goes there.', scene: step(gap, 0, 'C3'), tap: tile('C3') },
    ],
  },
  {
    id: 'sink',
    icon: '🌊',
    title: 'Which tile you can sink',
    group: GROUPS.basic,
    steps: [
      { say: 'Any empty tile: near you, near Asha or far away.', scene: { ...left, sink: true } },
      { say: 'Not a tile with a goti on it.', scene: { ...left, sink: true, no: ['B3', 'C5'] } },
      { say: 'The tile you just left is empty now. You can sink it too.', scene: sink(left, 0, 'C2'), tap: tile('C2') },
    ],
  },
  {
    id: 'number',
    icon: '🔢',
    title: 'The number on a goti',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'It shows how many tiles this goti can step to now. At the edge you have 5.', ...show(start, { nums: 0 }), glow: [badge(0)] },
      { say: 'In a corner you have only 3.', ...show(corner, { nums: 0 }), tone: 'bad' },
      { say: 'In the middle you have 8. Stay in the middle as long as you can.', ...show(centre, { nums: 0 }), tone: 'good' },
      { say: 'Water and gotis make it smaller. With 2 or less it turns red: danger!', ...show(danger, { nums: 0 }), sum: '8 − 5 water − 1 goti = 2', tone: 'bad' },
    ],
  },
  {
    id: 'less',
    icon: '📉',
    title: 'Make Asha’s number smaller',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'It is your turn. Asha can step to 7 tiles. In one turn you can take 2 of them away.', ...show(open), glow: [badge(1)] },
      { say: 'Step beside her. She cannot go onto your tile: 1 less for her.', ...show(beside), tap: tile('C3'), sum: '7 − 1 = 6', tone: 'good' },
      { say: 'Then sink a tile beside her: 1 less again.', ...show(less), tap: tile('D5'), pops: [{ at: sign('D5'), text: '−1', seat: 1 }], sum: '7 − 1 − 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'It is your turn. Asha has only 1 tile left to step to.', ...show(one), glow: [tile('D5')] },
      { say: 'First you step, as in every turn.', ...show(one1), tap: tile('C4') },
      { say: 'Then you sink her last tile. Now she has 0.', ...show(one0), tap: tile('D5'), pops: [{ at: sign('D5'), text: '−1', seat: 1 }], sum: '1 − 1 = 0', tone: 'good' },
      { say: 'Asha’s turn starts and she cannot step. She is out and you win!', ...show(out(one0, 1), { champ: 0 }), tone: 'good' },
    ],
  },
  {
    id: 'lose',
    icon: '🪤',
    title: 'How you lose',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'You went into a corner. Only 1 tile is left beside you, and it is Asha’s turn.', ...show(trap), glow: [tile('B2')] },
      { say: 'Asha steps, then she sinks this tile. Now you have 0.', ...show(trapped), pops: [{ at: sign('B2'), text: '−1', seat: 0 }], sum: '1 − 1 = 0', tone: 'bad' },
      { say: 'Your turn starts and you cannot step. You are out and Asha wins.', ...show(out(trapped, 0), { champ: 1 }), tone: 'bad' },
    ],
  },
  {
    id: 'wait',
    icon: '😮',
    title: '0 tiles, but not out yet',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'You have 0, because Ravi stands on the last tile beside you. But it is Asha’s turn.', ...show(behind), glow: [badge(0)] },
      { say: 'Asha steps and sinks the last tile beside Ravi. Now he has 0 too.', ...show(behind1) },
      { say: 'Ravi’s turn starts and he cannot step: he is out. But his tile stays.', ...show(behind2), glow: [tile('B2')] },
      { say: 'Now your turn starts, and you have 1 tile again. You are still in the game!', ...show({ ...behind2, gone: undefined }, { foot: 0 }), tone: 'good' },
    ],
  },
  {
    id: 'both',
    icon: '⚖️',
    title: 'Nobody can step: who wins?',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Only 3 tiles are left. It is your turn.', ...show(three) },
      { say: 'You must step, so you go to the middle.', ...show(three1), tap: tile('C3') },
      { say: 'You must sink a tile too. Only the one you left is empty.', ...show(three0), tap: tile('B2') },
      { say: 'Now nobody can step. But the next turn is Asha’s, so she is out first.', ...show(three0), glow: [badge(1)] },
      { say: 'You are the last one and you win. There is always one winner, never a draw.', scene: { ...out(three0, 1), champ: 0 }, tone: 'good' },
    ],
  },
  {
    id: 'double',
    icon: '💥',
    title: 'Two go out in one turn',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Asha and Ravi have 1 tile each, and it is the same one. It is your turn.', ...show(pair), glow: [tile('D4')] },
      { say: 'First you step, as in every turn.', ...show(pair1), tap: tile('C2') },
      { say: 'Then you sink that tile. Now both have 0.', ...show(pair0), tap: tile('D4'), pops: [1, 2].map((seat) => ({ at: under(seat), text: '−1', seat })), tone: 'good' },
      { say: 'Asha’s turn starts first: she is 3rd. Then Ravi is out: he is 2nd. You win!', ...show(out(out(pair0, 1), 2), { champ: 0 }), tone: 'good' },
      { say: 'Who goes out later gets the better place.', ...show(out(out(pair0, 1), 2), { champ: 0 }) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can switch on a clock: ${TURN_SECONDS[0]}, ${TURN_SECONDS[1]} or ${TURN_SECONDS[2]} seconds for a whole turn.`, scene: { ...clock, foot: 0 }, pops: [{ at: tile('C5'), text: `⏰ ${TURN_TIMER.turnSec}` }] },
      { say: 'No time left? Then the game steps and sinks for you.', scene: turn(clock, 0, 'C3', 'E5'), pops: [{ at: tile('C5'), text: '⏰ 0', tone: 'bad' }] },
      { say: 'If you stepped but did not sink, the game only sinks a tile for you.', scene: { ...sink(clock1, 0, 'D5'), key: 'stepped' }, pops: [{ at: tile('C5'), text: '⏰ 0', tone: 'bad' }] },
      { say: `${TURN_TIMER.missesToAway} missed turns in a row: you get only ${TURN_TIMER.awaySec} seconds, until you play again yourself.`, scene: { ...clock, foot: 0, key: 'away' }, pops: [{ at: tile('C5'), text: `⏰ ${TURN_TIMER.awaySec}`, tone: 'bad' }] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Ravi plays too. Now he leaves the game.', ...show(trio), glow: [badge(2)] },
      { say: 'His goti goes away, but his tile stays. You can step there now.', ...show(noRavi), sum: '6 + 1 = 7', tone: 'good' },
      { say: 'Ravi is out in 3rd place. You and Asha play on.', ...show({ ...noRavi, gone: undefined }) },
      { say: 'If Asha leaves too, you are the last one and you win.', ...show(alone, { champ: 0 }), tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', ...show(alone) },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'The game picks who starts. Then it goes round: you, Asha, Ravi, and you again.', scene: round, pops: [0, 1, 2].map((seat) => ({ at: under(seat), text: `${seat + 1}` })) },
      { say: 'If you play again, the one who came last starts. Here it is Asha.', scene: { ...round, foot: 1 }, glow: [goti(1)] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 players start in the middle of the top and the bottom. The island has 7\u00a0×\u00a07 tiles.', scene: realIsle(2) },
      { say: '3 players: two start in the top corners, one in the middle of the bottom.', scene: realIsle(3) },
      { say: '4 players: one starts in every corner.', scene: realIsle(4) },
      { say: '5 players start 1 tile away from the edge.', scene: realIsle(5) },
      { say: '6, 7 or 8 players get a bigger island: 9\u00a0×\u00a09 tiles. Everyone plays alone.', scene: realIsle(6), sum: '7 + 2 = 9' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The usual island is 7\u00a0×\u00a07: that is 49 tiles. The host can pick another one.', scene: realIsle(2), sum: '7 × 7 = 49' },
      { say: '8\u00a0×\u00a08 has 64 tiles, so the game is longer. With 6 or more players it is 10\u00a0×\u00a010.', scene: realIsle(2, 8), sum: '8 × 8 = 64' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'You have stepped. Now look: only 1 tile joins your side and Asha’s side.', scene: { ...bridge, sink: true }, glow: [tile('D3')] },
      { say: 'Sink it! The island is cut in two and nobody can cross the water.', scene: { ...cut, land: true }, tap: tile('D3'), tone: 'good' },
      { say: 'You have 13 tiles on your side, Asha has only 4. She will be stuck first.', scene: { ...cut, land: true }, sum: 'You 13, Asha 4', tone: 'good' },
    ],
  },
];

const game: LearnGame<TapuScene> = {
  kind: 'tapu',
  goal: 'Sink tiles around the others. The last one who can step wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  // a new case starts with its gotis in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { ...s.scene, key: `${c.id} ${s.scene.key}` } })) })),
  Board: TapuScenes,
};

export default game;
