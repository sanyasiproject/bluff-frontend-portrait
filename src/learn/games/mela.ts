// Mela Maidan, case by case. Open and closed plots and every coin come from the game's own rules (boards/mela.tsx)
import { melaColor } from '../../games/mela/geom';
import { gameOpt, MELA_BONUS_MAX, MELA_SHAPE, TURN_SECONDS, TURN_TIMER, type MelaRule } from '../../types';
import { fair, KEY, line, MelaScenes, NAMES, near, open, plot, points, signs, skip, small, swapped, type MelaScene } from '../boards/mela';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const COINS = 'Coins under the stalls';
const RULES = 'Other rules the host can pick';

/** the fair as it is now, with everyone's coins */
const show = (scene: MelaScene, more?: Partial<MelaScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** the fair after a move: its coins fly to the points */
const play = (scene: MelaScene, more?: Partial<MelaScene>) => ({ scene: { ...scene, ...more }, pops: signs(scene), score: points(scene) });
/** the fair without anyone's points */
const look = (scene: MelaScene, more?: Partial<MelaScene>) => ({ scene: { ...scene, ...more } });
/** your picked plot */
const pick = (scene: MelaScene, name: string) => ({ ...show(scene, { pick: name, fresh: undefined }), tap: near(name, 'tap') });
/** a line of turns: "0 A1" is you on A1, "1 C2" Asha on C2 */
const game2 = (from: MelaScene, ...turns: string[]): MelaScene => turns.reduce((s, t) => open(s, Number(t[0]), t.slice(2)), from);

// 2 players, one whole game: 10 to 7
const empty = small([0, 0], { turn: 0 });
const first = game2(empty, '0 A1');
const early = game2(first, '1 C2');
const four = open(early, 0, 'D1');
const even = open(four, 1, 'A3');
const wise = open(even, 0, 'D3');
const wise1 = open(wise, 1, 'B3');
const last = open(wise1, 0, 'B1');
// the same place, but with the 3 coins first: 9 to 10
const greedy = game2(even, '0 B1', '1 C3');
const greedy1 = skip(greedy, 0);
const greedy2 = open(greedy1, 1, 'B3');
const greedy3 = open(skip(greedy2, 0), 1, 'D3');

const AROUND_C2 = ['C2-C1', 'C2-B2', 'C2-D2', 'C2-C3'];

// a first stall that touches 8 plots
const strong = open(empty, 0, 'B2');
const strong1 = open(strong, 1, 'D1');
const hers = open({ ...empty, turn: 1 }, 1, 'B2');
const mine = swapped(hers, 0);
const mine1 = open(mine, 1, 'D1');

const draw = game2(empty, '0 A2', '1 B1', '0 C2', '1 D1', '0 A3', '1 D3', '0 B3');

// 3 players: start coins 0, 1 and 2
const three = small([0, 0, 0], { turn: 0 });
const paid = small([0, 1, MELA_BONUS_MAX], { turn: 0 });
const three1 = open(paid, 0, 'D1');
const three3 = game2(three1, '1 A3', '2 B1');
const gone: MelaScene = { ...three3, play: [0, 1], fresh: undefined };
const gone1 = open(gone, 0, 'D2');

// the other two rules
const apart = game2(small([0, 0], { rule: 'col', turn: 0 }), '0 D1');
const apart1 = open(apart, 1, 'D2');
const none = game2(small([0, 0], { rule: 'ekrang', turn: 0 }), '0 D1');
const none1 = open(none, 1, 'A3');
const none2 = open(none1, 0, 'B1');
const none3 = open(none2, 1, 'C2');
const none4 = open(none3, 0, 'D3');

// 2 vs 2: the start coins are 0, 1, 2 and 2
const team = game2(small([0, 1, 2, 2], { team: true, turn: 0 }), '0 D1', '1 A3', '2 B1', '3 C3');
const team1 = open(team, 0, 'C1');

/** "16 plots" */
const size = (players: number) => `🎪 ${MELA_SHAPE[players][0] * MELA_SHAPE[players][1] - MELA_SHAPE[players][2]} plots`;

const cases: LearnCase<MelaScene>[] = [
  {
    id: 'goal',
    icon: '🎪',
    title: 'The most coins wins',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'This is a fair. Every circle is a plot. Its number says how many coins are there.', ...show(empty, { turn: undefined, note: '🎪 12 plots' }) },
      { say: 'You open a stall on a plot. Now its 4 coins are yours. Every coin is 1 point.', ...play(open(empty, 0, 'D1')), tap: near('D1', 'tap'), sum: '4 coins = 4 points', tone: 'good' },
      { say: 'Asha opens a stall too. A plot can have only 1 stall.', ...play(game2(empty, '0 D1', '1 A3')) },
      { say: 'At the end the coins under your stalls are added. The most coins wins. Here that is you.', ...show(last, { fresh: undefined }), sum: '4 + 2 + 3 + 1 = 10', tone: 'good' },
    ],
  },
  {
    id: 'touch',
    icon: '🔗',
    title: 'Plots that touch',
    group: GROUPS.basic,
    steps: [
      { say: 'The lines are paths. Two plots touch when a path joins them. This plot touches 2 others.', ...look(empty, { turn: undefined, note: 'Touches 2 plots', lit: ['D1-C1', 'D1-D2'] }), glow: [plot('D1')] },
      { say: 'This one has 8 paths, so it touches 8 plots.', ...look(empty, { turn: undefined, note: 'Touches 8 plots', lit: ['A1', 'B1', 'C1', 'A2', 'C2', 'A3', 'B3', 'C3'].map((n) => `B2-${n}`) }), glow: [plot('B2')] },
      { say: 'These two are close, but no path joins them. So they do not touch.', ...look(empty, { turn: undefined, note: 'No path' }), glow: [plot('B1'), plot('A2')] },
    ],
  },
  {
    id: 'closed',
    icon: '🚫',
    title: 'Never next to a rival’s stall',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'The main rule: you may not open a stall on a plot that touches a rival’s stall.', ...show(early, { fresh: undefined, lit: AROUND_C2 }), glow: [plot('C2')] },
      { say: 'So the 4 plots with ✕ are closed for you. The plots with a gold ring are open.', ...show(early, { fresh: undefined, lit: AROUND_C2, shut: ['C1', 'B2', 'D2', 'C3'] }) },
      { say: 'Your own stalls may touch each other. You get the coins, but nothing extra for touching.', ...play(open(early, 0, 'B1')), tap: near('B1', 'tap'), sum: '2 + 3 = 5', tone: 'good' },
      { say: 'It is the same for Asha: plots that touch your stalls are closed for her.', ...show(open(early, 0, 'B1'), { fresh: undefined }), glow: [plot('A2'), plot('B2'), plot('C1')] },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: COINS,
    steps: [
      { say: 'It is your turn: you must open one stall. The plots with a gold ring are open for you.', ...show(early, { fresh: undefined }) },
      { say: 'Tap one. Below you see its coins. ✕ marks the plots it closes for Asha.', ...pick(early, 'B3') },
      { say: 'You may tap other plots too, to compare. This one has 4 coins: better!', ...pick(early, 'D1') },
      { say: 'Press “Open stall”, or tap the plot again. The 4 coins are yours.', ...play(four), tap: KEY, sum: '2 + 4 = 6', tone: 'good' },
      { say: 'Then Asha opens one. Everyone opens 1 stall in a turn, and stalls never move.', ...play(even) },
    ],
  },
  {
    id: 'coins',
    icon: '🪙',
    title: 'What gives you points',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'Only coins give points. You open a stall on 2 coins.', ...play(first), sum: '0 + 2 = 2', tone: 'good' },
      { say: 'Asha opens one on 3 coins: 3 points for her.', ...play(early), sum: 'Asha: 0 + 3 = 3' },
      { say: 'Your next stall has 4 coins. The coins of all your stalls are added.', ...play(four), sum: '2 + 4 = 6', tone: 'good' },
      { say: 'Empty plots give points to nobody. So look for many coins, and for many stalls.', ...show(four, { fresh: undefined }) },
    ],
  },
  {
    id: 'close',
    icon: '🔒',
    title: 'Close plots for your rival',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'This plot has only 2 coins, but it touches 8 plots. It closes all 8 for Asha.', ...show(empty, { pick: 'B2' }) },
      { say: 'You open a stall there. Now Asha can open one only on these 3 plots.', ...play(strong), tap: KEY, glow: [plot('D1'), plot('D2'), plot('D3')], tone: 'good' },
      { say: 'Asha takes the 4 coins.', ...play(strong1) },
      { say: 'These 5 plots are safe. Asha can never open there, and they wait for you with 10 coins.', ...show(strong1, { fresh: undefined }), glow: ['A1', 'B1', 'A2', 'A3', 'B3'].map(plot), sum: '2 + 3 + 1 + 3 + 1 = 10', tone: 'good' },
    ],
  },
  {
    id: 'swap',
    icon: '🔁',
    title: '2 players: the swap',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'With 2 players the first stall can be too good. Asha starts, and hers closes 8 plots for you.', ...show(hers, { swap: true }) },
      { say: 'Only now, in your first turn, you may press “Swap”. Asha’s stall and coins are yours!', ...play(mine), tap: KEY, sum: 'Asha: 2 − 2 = 0', tone: 'good' },
      { say: 'That was your turn. Now Asha opens a new stall. There is no second swap.', ...play(mine1) },
      { say: 'If you start, Asha may swap too. That is the only way to lose coins.', ...look(swapped(strong, 1)), pops: signs(swapped(strong, 1)), sum: '2 − 2 = 0', tone: 'bad' },
      { say: 'So start with a plot that is not too good. Then Asha will not want to swap.', ...look(first) },
    ],
  },
  {
    id: 'best',
    icon: '⚖️',
    title: 'Which plot is the best?',
    group: GROUPS.points,
    count: COINS,
    steps: [
      { say: 'You have 6 coins each. You can take 3 here, or only 1 there. What is better?', ...show(even, { fresh: undefined }), glow: [plot('B1'), plot('D3')] },
      { say: 'With the 3 first, Asha still gets 2, 1 and 1. You get nothing more and lose 9 to 10.', ...look(greedy3, { fresh: undefined }), sum: 'Asha: 6 + 2 + 1 + 1 = 10', tone: 'bad' },
      { say: 'So take the 1 first. It touches the plot with 2 coins: now that one is closed for Asha.', ...play(wise), glow: [plot('C3')], tone: 'good' },
      { say: 'The 3 coins can wait. They touch your stall, so Asha can’t take them.', ...play(wise1), glow: [plot('B1')] },
      { say: 'Now you take the 3, and you win 10 to 7.', ...play(last), tap: near('B1', 'tap'), sum: '7 + 3 = 10', tone: 'good' },
    ],
  },
  {
    id: 'bonus',
    icon: '🎟️',
    title: '3 or more players: start coins',
    group: GROUPS.points,
    count: 'Coins',
    steps: [
      { say: 'With 3 or more players there is no swap. The one who starts can pick the best plot.', ...show(three) },
      { say: 'So the others get coins at the start: 1 for the second player, 2 for the third.', ...show(paid, { note: '🪙 Start coins' }), pops: [{ at: line(1), text: '+1', seat: 1 }, { at: line(2), text: '+2', seat: 2 }] },
      { say: 'These coins count until the end. You start and open a stall on 4 coins.', ...play(three1), tap: near('D1', 'tap'), sum: '0 + 4 = 4', tone: 'good' },
      { say: 'Asha and Ravi take 3 coins each. Their start coins are added.', ...show(three3), pops: [{ at: near('A3', 'over'), text: '+3', seat: 1 }, { at: near('B1', 'over'), text: '+3', seat: 2 }], sum: 'Ravi: 2 + 3 = 5' },
      { say: 'With 4 or 5 players and in 2 vs 2: 1 coin for the second, 2 for everyone after.', ...look(paid, { turn: undefined, note: '🪙 0, 1, 2, 2, 2' }) },
    ],
  },
  {
    id: 'skip',
    icon: '⏭️',
    title: 'No open plot for you',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: 'Your turn, but every empty plot touches a stall of Asha. No plot is open for you.', ...show(greedy, { fresh: undefined, note: '⏭️ No open plot for you' }) },
      { say: 'Then your turn is skipped. Asha opens one more stall.', ...play(greedy2, { note: '⏭️ No open plot for you' }) },
      { say: 'You are skipped again. Stalls never go away, so a closed plot never opens again.', ...play(greedy3), sum: 'Asha: 8 + 1 + 1 = 10', tone: 'bad' },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: 'This plot touches your stall and Asha’s stall. It is closed for both, so it is dark.', ...show(wise1, { fresh: undefined }), glow: [plot('A2')] },
      { say: 'You take the last open plot.', ...play(last), tap: near('B1', 'tap'), sum: '7 + 3 = 10', tone: 'good' },
      { say: 'Now nobody can open a stall: the game ends. Dark plots count for nobody. You win 10 to 7.', ...show(last, { fresh: undefined }), tone: 'good' },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: COINS,
    steps: [{ say: 'The game is over and you both have 8 coins. Then you both win and share the first place.', ...show(draw, { fresh: undefined }) }],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: COINS,
    steps: [
      { say: `The room can have a clock for every turn: ${TURN_SECONDS.join(', ').replace(/, (\d+)$/, ' or $1')} seconds.`, ...show(early, { fresh: undefined, note: '⏱️ 1 second left' }) },
      { say: 'You did not open a stall in time. Then the game opens one for you, here on 4 coins.', ...play(four), sum: '2 + 4 = 6' },
      { say: `Late ${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you play again.`, ...show(four, { fresh: undefined }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: 'Coins',
    steps: [
      { say: '3 people play. Ravi has the most coins, but now he leaves.', ...show(three3, { fresh: undefined }) },
      { say: 'Ravi’s stall stays and still closes plots. But he opens no more and ends behind all who stay.', ...show(gone, { note: '👋 Ravi left' }), glow: [plot('B1')] },
      { say: 'You and Asha play on.', ...play(gone1), tap: near('D2', 'tap'), sum: '4 + 2 = 6', tone: 'good' },
      { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', ...show(gone1, { fresh: undefined }) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: 'Every game has a new fair. With 2 players it has 16 plots.', ...look(fair('3 2 1 3 . | 2 1 2 1 . | 2 . 1 1 3 | 2 2 . 2 3', 'v / / v | v v / v | v v v v', [0, 0]), { note: size(2) }) },
      { say: 'With 3 players it is bigger: 21 plots. Now the stalls of 2 rivals close plots for you.', ...look(fair('4 1 2 4 3 4 | 3 2 2 . 2 4 | 2 2 . 2 1 . | 1 4 1 3 2 4', '/ v v v v | v / v v v | v v / / v', [0, 1, 2]), { note: size(3) }) },
      { say: 'With 4 players it has 28 plots.', ...look(fair('4 1 1 1 . 4 1 | . . 2 . 1 1 3 | 1 2 1 1 4 2 . | . 1 2 1 3 2 1 | 1 3 4 2 . 2 1', 'v v v v / / | v / v v / / | v v / v v v | v / / / v v', [0, 1, 2, 2]), { note: size(4) }) },
      { say: 'With 5 players it has 35 plots. You play one after the other, round and round.', ...look(fair('1 2 2 3 3 . 1 1 | 4 3 1 3 3 3 2 . | 3 . 2 1 4 2 . 3 | 2 2 1 . 4 1 4 1 | 1 2 1 4 2 2 2 1', 'v / v v v v / | v v / v v v v | v / / v / v / | / / v / / v v', [0, 1, 2, 2, 2]), { note: size(5) }) },
      { say: 'Luck picks who starts. If you play again, the one who was last starts.', ...look(empty) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    count: 'Own coins',
    steps: [
      { say: 'You and Ravi are a team, Asha and Meera the other. A team’s coins are added, start coins too.', ...show(team, { fresh: undefined }), sum: 'You and Ravi: 4 + 5 = 9' },
      { say: 'Ravi’s stall never closes a plot for you. You open one right beside his.', ...play(team1, { lit: ['B1-C1'] }), tap: near('C1', 'tap'), sum: 'You and Ravi: 5 + 5 = 10', tone: 'good' },
      { say: 'In the game both partners have one colour. Your own stalls have a white dot.', ...look(team1, { fresh: undefined, paint: true }) },
      { say: 'The team with more coins wins. With equal coins both teams share the first place.', ...show(team1, { fresh: undefined }), sum: 'Asha and Meera: 4 + 4 = 8' },
      { say: 'If Ravi leaves, you play on alone and his stalls stay. If you leave too, your team loses.', ...show(team1, { fresh: undefined }) },
    ],
  },
  {
    id: 'bikhre',
    icon: '↔️',
    title: 'Bikhre: your own stalls apart',
    group: RULES,
    count: COINS,
    steps: [
      { say: 'The rule of the room can be Bikhre. Then your own stalls may not touch each other.', ...show(apart, { note: '🎪 Bikhre', lit: ['D1-C1', 'D1-D2'], shut: ['C1', 'D2'], fresh: undefined }) },
      { say: 'But stalls of two players may touch. Asha opens one right beside yours.', ...play(apart1, { lit: ['D1-D2'] }) },
      { say: 'So your stall closes plots only for you. The red ✕ marks them: here 7. Not good!', ...pick(apart1, 'B2'), tone: 'bad' },
      { say: 'Better take a plot that touches few others. This one has 3 coins and closes only 2.', ...play(open(apart1, 0, 'B1')), tap: near('B1', 'tap'), sum: '4 + 3 = 7', tone: 'good' },
    ],
  },
  {
    id: 'ekrang',
    icon: '⛔',
    title: 'Ek Rang: no stalls touch',
    group: RULES,
    count: COINS,
    steps: [
      { say: 'With the rule Ek Rang no two stalls may touch, not even your own.', ...play(none, { note: '🎪 Ek Rang' }) },
      { say: 'Every stall closes all plots round it, for everyone. They are dark at once.', ...play(none1), glow: [plot('A2'), plot('B2'), plot('B3')] },
      { say: 'You take 3 coins, then Asha takes 3 too.', ...show(none3), pops: [{ at: near('B1', 'over'), text: '+3', seat: 0 }, { at: near('C2', 'over'), text: '+3', seat: 1 }] },
      { say: 'You take the last open plot. All others are dark: the end. You win 8 to 6.', ...play(none4), tap: near('D3', 'tap'), sum: '4 + 3 + 1 = 8', tone: 'good' },
    ],
  },
];

/** the room's rule opens its own case */
const FIRST: Partial<Record<MelaRule, string>> = { col: 'bikhre', ekrang: 'ekrang' };

const game: LearnGame<MelaScene> = {
  kind: 'mela',
  goal: 'Open stalls on plots with coins. The most coins under your stalls wins.',
  seats: NAMES.map((name, i) => ({ name, color: melaColor(i) })),
  cases,
  first: (config) => FIRST[gameOpt<MelaRule>(config, 'rule')],
  Board: MelaScenes,
};

export default game;
