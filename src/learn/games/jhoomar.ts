// Jhoomar, case by case. What falls and every number come from the game's own rules (boards/jhoomar.tsx)
import { JHOOMAR_COLORS } from '../../games/jhoomar/logic';
import { gameOpt, JHOOMAR_GRID, JHOOMAR_SNIPS } from '../../types';
import { at, hangingPops, JhoomarScenes, points, preview, signs, sumOf, tapAt, type Cut, type JhoomarScene } from '../boards/jhoomar';
import { GROUPS, type LearnCase, type LearnGame, type LearnRun } from '../types';

const LAST_CUT = 'The other mode: Last cut';
const BOTH = 'Points: 🧺 + 📿';
const CUTS = 'Points: 1 for each cut';

/** the players cut one after the other, from `first` on */
const play = (first: number, threads: string, more: JhoomarScene = {}): JhoomarScene => ({
  ...more,
  cuts: threads.split(' ').map((t, i): Cut => [(first + i) % (more.teams ? 4 : more.three ? 3 : 2), t]),
});
/** a little bug's way along the threads: "A3 A2 A1 A0" (A0 is the ceiling) */
const bug = (way: string): LearnRun => ({ path: way.split(' ').map(at), icon: '🐞', color: '#9ff0c1' });
const all = (names: string) => names.split(' ').map(at);
const beadsAt = (players: number) => JHOOMAR_GRID[players][0] * JHOOMAR_GRID[players][1];

const start: JhoomarScene = {};
const turn: JhoomarScene = { mine: true };
const pickD: JhoomarScene = { mine: true, pick: 'D2-D3' };
const pickC: JhoomarScene = { mine: true, pick: 'C1-C2' };
const pickA: JhoomarScene = { mine: true, pick: 'A1-A2' };
// one game, cut by cut
const g1 = play(0, 'A1-A2');
const g2 = play(0, 'A1-A2 B1-B2');
const g3 = play(0, 'A1-A2 B1-B2 C1-C2');
const g4 = play(0, 'A1-A2 B1-B2 C1-C2 D1-D2');
const g5 = play(0, 'A1-A2 B1-B2 C1-C2 D1-D2 B1-C1');
const g6 = play(0, 'A1-A2 B1-B2 C1-C2 D1-D2 B1-C1 D0-D1');
// single cuts from the start
const blue = play(0, 'D2-D3');
const gold = play(0, 'C1-C2');
const above = play(0, 'A0-A1');
const raid = play(1, 'B1-B2');
const quiet = play(0, 'B1-C1');
const wrong = play(0, 'C0-C1');
const wrong2 = play(0, 'C0-C1 B1-C1');
const level = play(0, 'C1-C2 A2-A3 A1-A2 B1-B2');
// three players
const three: JhoomarScene = { three: true };
const both = play(0, 'A1-A2', three);
const lone = play(1, 'A2-A3 D1-D2 A1-A2', three);
const none = play(1, 'A2-A3 D1-D2 A1-A2 C1-C2', three);
// 2 vs 2
const teams: JhoomarScene = { teams: true };
const teams4 = play(0, 'A1-A2 B1-B2 C1-C2 D1-D2', teams);
// Last cut
const duel: JhoomarScene = { lastcut: true };
const d1 = play(0, 'A1-A2', duel);
const d2 = play(0, 'A1-A2 B1-B2', duel);
const d5 = play(0, 'A1-A2 D1-D2 C1-C2 B0-B1 B1-C1', duel);
const d6 = play(0, 'A1-A2 D1-D2 C1-C2 B0-B1 B1-C1 D0-D1', duel);
const d7 = play(0, 'A1-A2 D1-D2 C1-C2 B0-B1 B1-C1 D0-D1 A0-A1', duel);

const cases: LearnCase<JhoomarScene>[] = [
  {
    id: 'goal',
    icon: '📿',
    title: 'Two ways to get points',
    group: GROUPS.basic,
    steps: [
      { say: 'Beads hang from the ceiling on threads. Red ones are yours, blue ones Asha’s, gold ones nobody’s.', scene: start },
      { say: 'Way 1: each of your beads that still hangs is 1 point.', scene: start, pops: hangingPops(start), score: points(start), sum: '4 beads × 1 = 4' },
      { say: 'Way 2: you cut a thread, and other beads fall into your basket.', scene: pickA, tap: tapAt('A1-A2'), score: points(start) },
      { say: 'Blue bead: 1 point for you. Gold bead: 2 points. And Asha has one bead less.', scene: g1, pops: signs(g1), score: points(g1), sum: '4 + 1 + 2 = 7', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '✂️',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'On your turn you cut one thread. It must touch a bead of yours. These threads glow.', scene: turn },
      { say: 'These 3 threads touch no bead of yours. You can’t cut them.', scene: turn, glow: all('A2-A3 B0-B1 D0-D1') },
      { say: 'Tap a glowing thread. Beads with a dashed ring would fall.', scene: pickA, tap: tapAt('A1-A2'), score: points(start) },
      { say: 'Press ✂️ Snip, and they fall. Now it is Asha’s turn.', scene: g1, pops: signs(g1), score: points(g1) },
    ],
  },
  {
    id: 'held',
    icon: '🐞',
    title: 'When does a bead fall?',
    group: GROUPS.basic,
    steps: [
      { say: 'Think of a little bug. Can it walk on threads from the bead to the ceiling? Then the bead hangs.', scene: start, runs: [bug('A3 A2 A1 A0')], glow: all('A3') },
      { say: 'Cut here, and the bug has no way up any more. So everything below falls.', scene: { pick: 'A1-A2' }, tap: tapAt('A1-A2') },
      { say: 'Your bead here has 2 ways: straight up, and over Asha’s bead.', scene: start, runs: [bug('C1 C0'), bug('C1 B1 B0')], glow: all('C1') },
      { say: 'Cut one way, and the other still holds it. Nothing falls.', scene: wrong, tap: tapAt('C0-C1'), runs: [bug('C1 B1 B0')] },
    ],
  },
  {
    id: 'count',
    icon: '🧮',
    title: 'Counting points',
    group: GROUPS.basic,
    count: BOTH,
    steps: [
      { say: 'Your points: 🧺 your basket + 📿 your beads that still hang.', scene: start, score: points(start), sum: sumOf(start) },
      { say: 'You cut: 1 point and 2 points go into your basket.', scene: g1, pops: signs(g1), score: points(g1), sum: sumOf(g1), tone: 'good' },
      { say: 'Asha cuts: she drops your bead. Now only 3 of yours hang.', scene: g2, pops: signs(g2), score: points(g2), sum: sumOf(g2), tone: 'bad' },
      { say: 'You cut: a gold bead, 2 more points in your basket.', scene: g3, pops: signs(g3), score: points(g3), sum: sumOf(g3), tone: 'good' },
      { say: `Asha cuts again. After ${JHOOMAR_SNIPS[2]} cuts each the game ends. The most points wins.`, scene: g4, pops: signs(g4), score: points(g4), sum: sumOf(g4) },
    ],
  },
  {
    id: 'blue',
    icon: '🔵',
    title: 'Asha’s bead falls: +1',
    group: GROUPS.points,
    steps: [
      { say: 'Only a bead of Asha’s hangs below this thread.', scene: pickD, tap: tapAt('D2-D3'), score: points(start) },
      { say: 'It falls into your basket: +1 for you. Asha has one less: −1.', scene: blue, pops: signs(blue), score: points(blue), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'gold',
    icon: '🔶',
    title: 'A gold bead falls: +2',
    group: GROUPS.points,
    steps: [
      { say: 'Gold beads are nobody’s. Here only the gold one would fall.', scene: pickC, tap: tapAt('C1-C2'), score: points(start) },
      { say: 'Gold gives you 2 points. Asha loses nothing.', scene: gold, pops: signs(gold), score: points(gold), sum: '4 + 2 = 6', tone: 'good' },
    ],
  },
  {
    id: 'big',
    icon: '💥',
    title: 'A big fall: +3 at once',
    group: GROUPS.points,
    steps: [
      { say: 'Tap a thread to see what would fall. This one drops a blue bead: +1.', scene: pickD, tap: tapAt('D2-D3'), pops: preview(pickD) },
      { say: 'Tap another one. It drops a gold bead: +2.', scene: pickC, tap: tapAt('C1-C2'), pops: preview(pickC) },
      { say: 'This one drops a blue and a gold bead: +3. A big fall! Now press ✂️ Snip.', scene: pickA, tap: tapAt('A1-A2'), pops: preview(pickA), sum: '1 + 2 = 3', tone: 'good' },
    ],
  },
  {
    id: 'own',
    icon: '💔',
    title: 'Your own bead falls: −1',
    group: GROUPS.points,
    steps: [
      { say: 'Careful: your own bead hangs below this thread too.', scene: { mine: true, pick: 'A0-A1' }, tap: tapAt('A0-A1'), score: points(start) },
      { say: 'You get +1 and +2, but your own bead is lost: −1.', scene: above, pops: signs(above), score: points(above), sum: '4 + 1 + 2 − 1 = 6', tone: 'bad' },
      { say: 'Cut one thread lower, and your bead stays. That is 1 point more.', scene: pickA, glow: all('A1-A2'), sum: '4 + 1 + 2 = 7', tone: 'good' },
    ],
  },
  {
    id: 'raid',
    icon: '😈',
    title: 'Asha drops your bead: −1',
    group: GROUPS.points,
    steps: [
      { say: 'This bead of yours hangs on Asha’s bead. She can cut the thread between them.', scene: start, glow: all('B1-B2 B2'), score: points(start) },
      { say: 'It falls into her basket: −1 for you, +1 for Asha.', scene: raid, pops: signs(raid), score: points(raid), sum: '4 − 1 = 3', tone: 'bad' },
      { say: 'These 2 beads are safe: their threads to the ceiling touch no bead of Asha’s.', scene: raid, glow: all('A0-A1 A1 C0-C1 C1'), score: points(raid) },
    ],
  },
  {
    id: 'quiet',
    icon: '🤫',
    title: 'A quiet cut: nothing falls',
    group: GROUPS.points,
    steps: [
      { say: 'Your bead here hangs on 2 threads. You cut the one to Asha’s bead.', scene: { mine: true, pick: 'B1-C1' }, tap: tapAt('B1-C1'), score: points(start) },
      { say: 'Nothing falls. Nobody gets or loses a point. That is a quiet cut.', scene: quiet, pops: signs(quiet), score: points(quiet), sum: '4 + 0 = 4' },
      { say: 'And now Asha can’t reach your bead and the gold one. You can drop the gold later.', scene: quiet, glow: all('C1 C2'), score: points(quiet), tone: 'good' },
    ],
  },
  {
    id: 'wrong',
    icon: '😱',
    title: 'A quiet cut can go wrong',
    group: GROUPS.points,
    steps: [
      { say: 'The same bead, but now you cut the thread to the ceiling.', scene: { mine: true, pick: 'C0-C1' }, tap: tapAt('C0-C1'), score: points(start) },
      { say: 'Nothing falls. But 2 beads now hang only on this thread, and it touches Asha’s bead.', scene: wrong, glow: all('B1-C1'), score: points(wrong) },
      { say: 'Asha cuts it: a big fall for her, and your bead is gone.', scene: wrong2, pops: signs(wrong2), score: points(wrong2), sum: 'Asha: 4 + 1 + 2 = 7', tone: 'bad' },
    ],
  },
  {
    id: 'must',
    icon: '😬',
    title: 'You must cut, even if it hurts',
    group: GROUPS.special,
    steps: [
      { say: 'You can’t pass: on your turn you must cut. Here a quiet cut helps you: nothing falls.', scene: { ...g4, mine: true, pick: 'B1-C1' }, tap: tapAt('B1-C1'), score: points(g4) },
      { say: 'Asha must cut too. But each of her threads holds one of her own beads.', scene: g5, glow: all('B0-B1 D0-D1'), score: points(g5) },
      { say: 'So she drops her own bead: −1. Keep a quiet cut for such moments.', scene: g6, pops: signs(g6), score: points(g6), sum: 'Asha: 4 − 1 = 3', tone: 'good' },
    ],
  },
  {
    id: 'skip',
    icon: '⏭️',
    title: 'No bead left: you are skipped',
    group: GROUPS.special,
    steps: [
      { say: 'Asha has only one bead left. On her turn she must cut its thread.', scene: lone, glow: all('C2 C1-C2'), score: points(lone) },
      { say: 'Now she has no bead, so no thread to cut. From now on she is skipped.', scene: none, pops: signs(none), score: points(none) },
      { say: 'Her basket stays: 1 point. The others go on cutting.', scene: none, score: points(none) },
    ],
  },
  {
    id: 'cuts',
    icon: '🔢',
    title: 'Who starts, how many cuts',
    group: GROUPS.special,
    steps: [
      { say: 'The first turn is by chance. If you play again, the player who came last starts.', scene: turn },
      { say: `2 players: ${JHOOMAR_SNIPS[2]} cuts each. 3 players: ${JHOOMAR_SNIPS[3]} cuts. 4 or 5 players: ${JHOOMAR_SNIPS[4]} cuts.`, scene: start },
      { say: 'The number beside ✂️ shows how many cuts you have left.', scene: g1, pops: [signs(g1)[0]], sum: `✂️ ${JHOOMAR_SNIPS[2]} − 1 = ${JHOOMAR_SNIPS[2] - 1}` },
      { say: 'The game ends when all cuts are used, or when nobody has a thread to cut.', scene: g4 },
    ],
  },
  {
    id: 'level',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: BOTH,
    steps: [{ say: 'You both have 6 points? Then you are both first. Nobody cuts again.', scene: level, score: points(level), sum: sumOf(level) }],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'Your time runs out',
    group: GROUPS.special,
    steps: [{ say: 'Some tables have a clock for each turn. If your time is over, a cut is made for you.', scene: blue, pops: [signs(blue)[0]] }],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'A player leaves the game',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves. His green beads stay hanging.', scene: three, glow: all('A3 B1 D1'), score: points(three).slice(0, 2) },
      { say: 'They still count: here his bead and Asha’s give you 1 point each.', scene: both, pops: signs(both).filter((p) => p.seat !== 2), score: points(both).slice(0, 2), sum: '3 + 1 + 1 = 5', tone: 'good' },
      { say: 'Ravi comes last. With only 2 players the other one wins at once.', scene: both, score: points(both).slice(0, 2) },
    ],
  },
  {
    id: 'more',
    icon: '👥',
    title: 'With 3, 4 or 5 players',
    group: GROUPS.special,
    steps: [
      { say: 'With more players too: every bead that is not yours gives you points.', scene: { three: true, mine: true, pick: 'A1-A2' }, tap: tapAt('A1-A2'), score: points(three) },
      { say: '+1 for Asha’s bead and +1 for Ravi’s.', scene: both, pops: signs(both), score: points(both), sum: '3 + 1 + 1 = 5', tone: 'good' },
      { say: `The real game is bigger: ${beadsAt(2)} beads, and ${beadsAt(4)} with 4 or 5 players.`, scene: three },
    ],
  },
  {
    id: 'teams',
    icon: '👫',
    title: '2 vs 2: partners share beads',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are a team. All blue beads belong to both of you, orange to the other team.', scene: teams, glow: all('A1 B2 C1 D2') },
      { say: 'Both of you may cut at any blue bead. If one falls, your team loses 1 point, whoever cut.', scene: { teams: true, mine: true, pick: 'B1-B2' }, tap: tapAt('B1-B2') },
      { say: 'Team points: both baskets and all blue beads that still hang.', scene: teams4, glow: all('A1 C1'), sum: '🧺 3 + 🧺 2 + 📿 2 = 7' },
      { say: 'If your partner leaves, you play on. His basket still counts.', scene: teams4 },
    ],
  },
  {
    id: 'lastcut',
    icon: '⚔️',
    title: 'Every cut is 1 point',
    group: LAST_CUT,
    count: CUTS,
    steps: [
      { say: 'On your turn you cut one thread. It must touch a bead of yours. These threads glow.', scene: { ...duel, mine: true }, score: points(duel) },
      { say: 'Last cut is only for 2 players. You cut a thread at your bead: each cut is 1 point.', scene: { ...duel, mine: true, pick: 'A1-A2' }, tap: tapAt('A1-A2'), score: points(duel) },
      { say: '2 beads fall, but you get only 1 point, for the cut.', scene: d1, pops: signs(d1), score: points(d1), sum: '0 + 1 = 1' },
      { say: `Beads that hang give no points here, and there is no limit of ${JHOOMAR_SNIPS[2]} cuts.`, scene: d2, pops: signs(d2), score: points(d2) },
    ],
  },
  {
    id: 'lastwin',
    icon: '🏆',
    title: 'The last cut wins',
    group: LAST_CUT,
    count: CUTS,
    steps: [
      { say: 'Only 3 threads are left: 2 for you, 1 for Asha. It is her turn.', scene: d5, glow: all('D0-D1'), score: points(d5) },
      { say: 'She cuts her last thread.', scene: d6, pops: signs(d6), score: points(d6) },
      { say: 'You cut. Asha has no thread left. The last cut was yours: you win!', scene: d7, pops: signs(d7), score: points(d7), tone: 'good' },
      { say: 'The last cut decides, not the points. So drop her beads: that leaves her fewer threads.', scene: { ...duel, mine: true, pick: 'A1-A2' }, tap: tapAt('A1-A2') },
    ],
  },
];

const game: LearnGame<JhoomarScene> = {
  kind: 'jhoomar',
  goal: 'Cut threads: make other beads fall, keep your own hanging.',
  seats: [
    { name: 'You', color: JHOOMAR_COLORS[0] },
    { name: 'Asha', color: JHOOMAR_COLORS[1] },
    { name: 'Ravi', color: JHOOMAR_COLORS[2] },
  ],
  cases,
  first: (config) => (gameOpt<string>(config, 'duel') === 'lastcut' ? 'lastcut' : undefined),
  Board: JhoomarScenes,
};
export default game;
