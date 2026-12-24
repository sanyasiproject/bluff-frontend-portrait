// Ludo, case by case. Moves, cuts and points come from the rules in boards/ludo.tsx
import { gameOpt, LUDO_COLOR_HEX, LUDO_COLORS, LUDO_POINTS, LUDO_QUICK_HOME, LUDO_SAFE_RING, TURN_TIMER, type LudoMode } from '../../types';
import { base, by, bySpot, die, flies, homes, LudoScenes, NAME, play, press, roll, same, spot, sq, wait, walk, type LudoScene } from '../boards/ludo';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const WAY = 'Safe squares, home, extra rolls';
const TIMED = 'Timed mode: points';
const MODES = 'Other modes and settings';
const HOMES = 'Gotis home';
const TRACK = '#ff8a80';

/** one more roll */
const more: LearnPop = { at: die(), text: '+1 🎲' };
const hit = (progress: number): LearnPop => ({ at: by('red', progress), text: '💥' });
const homePop: LearnPop = { at: by('red', 56), text: '+1', seat: 0 };
/** how far Asha's or Ravi's goti has gone when it stands on the square you reach after so many squares */
const asha = (yours: number) => same('green', 'red', yours);
const ravi = (yours: number) => same('yellow', 'red', yours);
const OUT = [-1, -1, -1, -1];

const fresh: LudoScene = { gotis: { red: OUT, green: OUT, yellow: OUT, blue: OUT }, turn: 'red', dice: [null] };
const last = roll({ gotis: { red: [50, 56, 56, 56], green: [56, 56, 31, 12], yellow: [56, 22, 44, -1], blue: [56, 56, 3, 35] }, full: true, turn: 'red', dice: [null] }, 6);
const won = play(last, 'red-0');

const start: LudoScene = { gotis: { red: [2, 12, -1, -1], green: [asha(17), 24, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] };
const got4 = roll(start, 4);
const only = roll({ gotis: { red: [5, -1, -1, -1], green: [asha(17), 24, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] }, 3);

const no6 = roll(fresh, 3);
const six = play(roll(wait(no6, 'red'), 6), 'red-0');
const pick6 = roll({ ...fresh, gotis: { ...fresh.gotis, red: [9, -1, -1, -1] } }, 6);

// Asha's goti is 4 squares in front of yours
const hunt: LudoScene = { gotis: { red: [3, 24, -1, -1], green: [asha(7), 20, 30, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] };
const cut = play(roll(hunt, 4), 'red-0');
const past = play(roll(hunt, 5), 'red-0');

// your goti is 4 squares in front of hers; then on a star, then on your start square
const risk = roll({ gotis: { red: [10, -1, -1, -1], green: [asha(6), 20, -1, -1], yellow: [], blue: [] }, turn: 'green', dice: [null] }, 4);
const star = roll({ gotis: { red: [8, -1, -1, -1], green: [asha(4), 20, -1, -1], yellow: [], blue: [] }, turn: 'green', dice: [null] }, 4);
const door = roll({ gotis: { red: [-1, -1, -1, -1], green: [asha(0), 20, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] }, 6);

const lane: LudoScene = { gotis: { red: [53, 56, 48, -1], green: [asha(16), 20, 56, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] };
const five = play(roll(lane, 5), 'red-2');
const three = play(roll(wait(five, 'red'), 3), 'red-0');

const sixes: LudoScene = { gotis: { red: [2, 56, 56, 53], green: [asha(16), 20, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null] };
const once = play(roll(sixes, 6), 'red-0');
const twice = play(roll(wait(once, 'red', 'more'), 6), 'red-0');
const lost = roll(wait(twice, 'red', 'more'), 6);

const pair = roll({ gotis: { red: [7, 7, -1, -1], green: [asha(5), 20, -1, -1], yellow: [], blue: [] }, turn: 'green', dice: [null] }, 2);
const both = play(pair, 'green-0');

// Timed: 1 a square, 20 a cut, 15 a goti home
const t0: LudoScene = { gotis: { red: [0, 20, 51, -1], green: [asha(7), 14, -1, -1], yellow: [17, 14, -1, -1] }, turn: 'red', dice: [null], points: [71, 60, 51], clock: '4:10' };
const t1 = play(roll(t0, 4), 'red-0');
const t2 = play(roll(wait(t1, 'red'), 3), 'red-0');
const t3 = play(roll(wait(t2, 'red', 'more'), 5), 'red-2');
const you = (s: LudoScene) => s.points![0];
const { step: STEP, kill: CUT, home: IN } = LUDO_POINTS;

const far = roll({ gotis: { red: [48, 7, 12, -1], green: [asha(45), 20, -1, -1], yellow: [17, 3, -1, -1] }, turn: 'green', dice: [null], points: [87, 52, 40], clock: '2:35' }, 3);
const farCut = play(far, 'green-0');
const again = play(roll(wait({ ...farCut, clock: '2:10' }, 'red'), 6), 'red-0');

const bell: LudoScene = { gotis: { red: [30, 38, 8, -1], green: [44, 34, 10, -1], yellow: [17, 14, -1, -1] }, points: [96, 88, 51], clock: '0:00' };
const tie: LudoScene = { ...bell, gotis: { ...bell.gotis, green: [44, 34, 18, -1] }, points: [96, 96, 51] };
const early = roll({ gotis: { red: [56, 56, 56, 45], green: [56, 56, 53, 56], yellow: [17, 41, 5, -1] }, turn: 'green', dice: [null], points: [318, 266, 103], clock: '1:20' }, 3);
const done = play(early, 'green-2');

const quick = roll({ gotis: { red: [0, 0, 0, 0], green: [0, 0, 0, 0], yellow: [0, 0, 0, 0] }, turn: 'red', dice: [null] }, 3);
const quickLast = roll({ gotis: { red: [53, 56, 20, 27], green: [56, 41, 18, 30], yellow: [22, 40, 11, 0] }, turn: 'red', dice: [null] }, 3);
const quickWon = play(quickLast, 'red-0');

const shut = roll({ gotis: { red: [50, 3, -1, -1], green: [asha(7), 20, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null], shut: ['red', 'green', 'yellow', 'blue'] }, 4);
const opened = play(shut, 'red-1');
const inside = play(roll(wait(opened, 'red', 'more'), 4), 'red-0');

const joda = roll({ gotis: { red: [6, 6, -1, -1], green: [asha(4), 20, -1, -1], yellow: [], blue: [] }, turn: 'green', dice: [null], joda: true }, 2);
const stays = play(joda, 'green-0');
const split = play(roll(wait(stays, 'red'), 3), 'red-0');

const two: LudoScene = { gotis: { red: [1, 10, -1, -1], green: [asha(17), 20, -1, -1], yellow: [], blue: [] }, turn: 'red', dice: [null, null] };
const got35 = roll(two, 3, 5);
const by5 = play(got35, 'red-1', 1);
const by3 = play(by5, 'red-0', 0);

const dbl = roll({ ...two, gotis: { ...two.gotis, red: [2, 14, -1, -1] } }, 4, 4);
const dbl2 = play(play(dbl, 'red-0', 0), 'red-0', 1);
const out6 = play(play(roll({ ...two, gotis: { ...two.gotis, red: [8, 56, 56, -1] } }, 6, 2), 'red-3', 0), 'red-0', 1);
const skip = roll({ ...two, gotis: { ...two.gotis, red: [53, 56, 56, -1] } }, 5, 2);
const third: LudoScene = { ...roll(two, 5, 5), before: [[2, 2], [4, 4]] };

const end1: LudoScene = { gotis: { red: [56, 56, 56, 56], green: [56, 56, 56, 53], yellow: [56, 56, 56, 50], blue: [56, 31, 8, -1] }, full: true, turn: 'green', dice: [null] };
const end2 = play(roll(end1, 3), 'green-3');
const end3 = play(roll(wait(end2, 'yellow'), 6), 'yellow-3');

const clock: LudoScene = { ...start, clock: '0:30' };
const four: LudoScene = { gotis: { red: [20, 56, 7, -1], green: [56, 33, 3, -1], yellow: [56, 12, 40, 30], blue: [9, 24, -1, -1] }, full: true };
const without = { ...four, gotis: { ...four.gotis, yellow: undefined } };
const alone = { ...four, gotis: { red: four.gotis.red } };

const team: LudoScene = { gotis: { red: [3, 24, -1, -1], green: [20, 30, -1, -1], yellow: [ravi(7), 5, -1, -1], blue: [] }, turn: 'red', dice: [null], teams: true };
const share = play(roll(team, 4), 'red-0');
const help = play(roll({ ...team, gotis: { ...team.gotis, red: [56, 56, 56, 56], yellow: [ravi(3), 56, 56, -1] }, plays: 'yellow' }, 5), 'yellow-0');
const teamWon: LudoScene = { gotis: { red: [56, 56, 56, 56], green: [56, 56, 31, 12], yellow: [56, 56, 56, 56], blue: [56, 14, 3, -1] }, full: true, teams: true };

const cases: LearnCase<LudoScene>[] = [
  {
    id: 'goal',
    icon: '🏠',
    title: 'How you win',
    group: GROUPS.basic,
    count: HOMES,
    steps: [
      { say: 'You are red. These 4 red pieces are your gotis. They start in your base.', scene: { ...fresh, full: true }, glow: [base('red')] },
      { say: 'A goti comes out here and goes round the board, the way a clock goes.', scene: { ...fresh, full: true }, glow: [sq('red', 0)], runs: [{ path: walk('red', 0, 50), color: TRACK }] },
      { say: 'Then it goes up your red lane and gets home, in the middle.', scene: last, glow: [sq('red', 56)], runs: [{ path: walk('red', 50, 56), color: TRACK }], score: homes(last) },
      { say: 'Bring all 4 gotis home before the others. Then you win!', scene: won, pops: [homePop], score: homes(won), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '🎲',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. Tap the dice.', scene: start, glow: [die()] },
      { say: 'You got 4. One goti may go 4 squares. The gotis that can move glow.', scene: { ...got4, choose: true }, tap: press() },
      { say: 'Tap the one you want. It goes 4 squares: 1, 2, 3, 4.', scene: { ...play(got4, 'red-0'), trail: true }, tap: sq('red', 2) },
      { say: 'Now Asha rolls, then Ravi, then Meera, the way a clock goes. Then you again.', scene: wait(play(got4, 'red-0'), 'green'), glow: [die()] },
      { say: 'If only one goti can move, it goes by itself. You do not tap it.', scene: play(only, 'red-0') },
    ],
  },
  {
    id: 'six',
    icon: '🚪',
    title: 'A 6 brings a goti out',
    group: GROUPS.basic,
    steps: [
      { say: 'At the start all your gotis are in the base. Only a 6 opens the door.', scene: fresh, glow: [base('red')] },
      { say: 'You got 3. No goti can move, so your turn is over.', scene: no6, tap: press(), tone: 'bad' },
      { say: 'Next turn: a 6! One goti comes out on your start square.', scene: six, tap: press(), glow: [sq('red', 0)], tone: 'good' },
      { say: 'A 6 also gives you one more roll.', scene: wait(six, 'red', 'more'), pops: [more], tone: 'good' },
      { say: 'Later you choose with a 6: a new goti comes out, or a goti outside goes 6 squares.', scene: { ...pick6, choose: true } },
    ],
  },
  {
    id: 'cut',
    icon: '💥',
    title: 'Cut the others’ gotis',
    group: GROUPS.basic,
    steps: [
      { say: 'You got 4. Asha’s green goti is exactly 4 squares in front of yours.', scene: { ...roll(hunt, 4), way: ['red-0', 4] } },
      { say: 'Tap your goti. It lands on hers and cuts it: hers goes back to the base.', scene: cut, tap: sq('red', 3), pops: [hit(7)], glow: [spot('green-0')], tone: 'good' },
      { say: 'All its way is lost. It needs a 6 to come out again.', scene: { ...cut, moved: undefined }, glow: [spot('green-0')] },
      { say: 'A cut also gives you one more roll.', scene: wait(cut, 'red', 'more'), pops: [more], tone: 'good' },
      { say: 'Only the last square counts. With a 5 you go past her goti and nothing happens.', scene: past },
    ],
  },
  {
    id: 'safe',
    icon: '⭐',
    title: 'Safe squares: nobody is cut',
    group: WAY,
    steps: [
      { say: 'The others can cut you too. Asha got 4 and your goti is 4 squares in front.', scene: { ...risk, way: ['green-0', 4] } },
      { say: 'She cuts it. It goes back to your base, and Asha rolls once more.', scene: play(risk, 'green-0'), pops: [hit(10)], tone: 'bad' },
      { say: 'But nobody is cut on a star. Asha lands here and both gotis stay.', scene: play(star, 'green-0'), glow: [sq('red', 8)], tone: 'good' },
      { say: 'The 4 coloured start squares are safe too. You come out and Asha’s goti stays.', scene: play(door, 'red-0'), glow: [sq('red', 0)] },
      { say: 'So 8 squares are safe: 4 stars and 4 start squares.', scene: { gotis: { red: [], green: [], yellow: [], blue: [] }, full: true }, glow: LUDO_SAFE_RING.map((r) => sq('red', r)) },
    ],
  },
  {
    id: 'home',
    icon: '🎯',
    title: 'Home needs the exact number',
    group: WAY,
    count: HOMES,
    steps: [
      { say: 'Only red gotis may go into your red lane. Nobody can cut you there.', scene: lane, glow: walk('red', 51, 55), score: homes(lane) },
      { say: 'This goti is 3 squares from home. It needs exactly a 3.', scene: { ...lane, way: ['red-0', 3] }, score: homes(lane) },
      { say: 'You got 5. That is too much for it, so your other goti goes 5 squares.', scene: five, tap: press(), score: homes(five) },
      { say: 'Next turn: a 3! It is home.', scene: three, tap: press(), pops: [homePop], score: homes(three), tone: 'good' },
      { say: 'A goti that gets home also gives you one more roll.', scene: wait(three, 'red', 'more'), pops: [more], score: homes(three), tone: 'good' },
    ],
  },
  {
    id: 'three',
    icon: '😵',
    title: 'One more roll, or turn lost',
    group: WAY,
    steps: [
      { say: '3 things give you one more roll: a 6, a cut, and a goti that gets home.', scene: sixes, pops: [{ at: die(), text: '6' }, { at: sq('red', 9), text: '💥' }, { at: by('red', 56), text: '🏠' }] },
      { say: 'A 6: go 6 squares and roll again. Even if no goti can move, a 6 rolls again.', scene: once, tap: press(), tone: 'good' },
      { say: 'A second 6! You go 6 squares and roll again.', scene: twice, tap: press(), tone: 'good' },
      { say: 'A third 6 in a row does not count. Nothing moves and your turn is lost.', scene: lost, tap: press(), pops: [{ at: base('red'), text: '😵' }], tone: 'bad' },
      { say: 'What you moved before stays. Now Asha rolls.', scene: wait(lost, 'green'), glow: [sq('red', 14)] },
    ],
  },
  {
    id: 'together',
    icon: '👯',
    title: 'Two gotis on one square',
    group: WAY,
    steps: [
      { say: 'Your gotis may stand together. But on a plain square that does not save them.', scene: pair, glow: [sq('red', 7)] },
      { say: 'Asha got 2 and lands there. She cuts both of them!', scene: both, pops: [hit(7)], glow: [spot('red-0'), spot('red-1')], tone: 'bad' },
      { say: 'Two are cut, but she gets only one more roll.', scene: wait(both, 'green', 'more'), pops: [more] },
    ],
  },
  {
    id: 'timed',
    icon: '⏱️',
    title: 'Timed: points go up',
    group: TIMED,
    count: 'Points',
    steps: [
      { say: 'In Timed mode the points win. The clock runs for 5 or 10 minutes.', scene: t0, score: t0.points },
      { say: `Every square you move gives ${STEP} point.`, scene: t1, tap: sq('red', 0), pops: [flies(t0, t1, 'red', by('red', 4))], score: t1.points, sum: `4 squares × ${STEP} = 4`, tone: 'good' },
      { say: `Every goti you cut gives ${CUT} more. Here you go 3 squares and cut Asha’s goti.`, scene: t2, tap: sq('red', 4), pops: [flies(t1, t2, 'red', by('red', 7))], score: [you(t2), ...t1.points!.slice(1)], sum: `3 + ${CUT} = ${3 + CUT}`, tone: 'good' },
      { say: 'Her goti had gone 46 squares. So Asha loses 46 points.', scene: { ...t2, moved: undefined }, glow: [spot('green-0')], pops: [flies(t1, t2, 'green', bySpot('green-0'))], score: t2.points, sum: '60 − 46 = 14' },
      { say: `A goti that gets home gives ${IN} more. It needs a 5 and you got it!`, scene: t3, tap: sq('red', 51), pops: [flies(t2, t3, 'red', by('red', 56))], score: t3.points, sum: `5 + ${IN} = ${5 + IN}`, tone: 'good' },
    ],
  },
  {
    id: 'timedLoss',
    icon: '📉',
    title: 'Timed: you lose points',
    group: TIMED,
    count: 'Points',
    steps: [
      { say: 'This goti has gone 48 squares. So 48 of your points come from it.', scene: far, glow: [sq('red', 48)], score: far.points!.slice(0, 2), sum: '48 squares × 1 = 48' },
      { say: `Asha cuts it. You lose the 48. She gets 3 for her squares and ${CUT} for the cut.`, scene: farCut, pops: [flies(far, farCut, 'red', bySpot('red-0')), flies(far, farCut, 'green', by('red', 48))], score: farCut.points!.slice(0, 2), sum: '87 − 48 = 39', tone: 'bad' },
      { say: 'The rest stays yours: cuts, gotis home and the squares of your other gotis.', scene: { ...farCut, moved: undefined }, glow: [sq('red', 7), sq('red', 12)], score: farCut.points!.slice(0, 2) },
      { say: 'It comes out again with a 6. Coming out gives 0 points, it counts from here.', scene: again, tap: press(), score: again.points!.slice(0, 2), sum: '39 + 0 = 39' },
    ],
  },
  {
    id: 'timedEnd',
    icon: '🔔',
    title: 'Timed: who wins',
    group: TIMED,
    count: 'Points',
    steps: [
      { say: 'The clock is at 0:00. The game is over and the most points wins: you!', scene: bell, score: bell.points, tone: 'good' },
      { say: 'Do you and Asha both have 96? Then you two share the first place.', scene: tie, sum: '96 = 96' },
      { say: 'In 2 vs 2 the points of both partners are added.', scene: bell, sum: 'You 96 + Ravi 51 = 147' },
    ],
  },
  {
    id: 'timedHome',
    icon: '🏠',
    title: 'Timed: all 4 gotis home',
    group: TIMED,
    count: 'Points',
    steps: [
      { say: 'The clock still runs. Asha got 3, just what her last goti needs.', scene: early, glow: [sq('green', 53)], score: early.points },
      { say: 'All her 4 gotis are home. Now the game ends at once.', scene: done, pops: [flies(early, done, 'green', by('green', 56))], score: done.points, sum: `3 + ${IN} = ${3 + IN}` },
      { say: 'But the points still decide. You have more than Asha, so you win!', scene: { ...done, moved: undefined }, score: done.points, sum: '318 > 284', tone: 'good' },
    ],
  },
  {
    id: 'quick',
    icon: '⚡',
    title: 'Quick: only 2 gotis home',
    group: MODES,
    count: HOMES,
    steps: [
      { say: 'In Quick all your gotis stand on the start square already. You need no 6.', scene: wait(quick, 'red'), glow: [sq('red', 0)] },
      { say: 'You got 3: one goti goes 3 squares.', scene: play(quick, 'red-0'), tap: press() },
      { say: `Get ${LUDO_QUICK_HOME} gotis home first and you win. The game ends at once.`, scene: quickWon, pops: [homePop], score: homes(quickWon), tone: 'good' },
      { say: 'For 2nd and 3rd place the game counts how many squares your gotis have gone.', scene: { ...quickWon, moved: undefined, full: true }, score: homes(quickWon) },
    ],
  },
  {
    id: 'master',
    icon: '🔒',
    title: 'Master: the lane is closed',
    group: MODES,
    steps: [
      { say: 'In Master your lane is closed until you cut a goti. This one must wait here.', scene: shut, glow: [sq('red', 50)] },
      { say: 'So cut first! With this 4 your other goti cuts Asha’s goti.', scene: { ...opened, shut: shut.shut }, pops: [hit(7)], tone: 'good' },
      { say: 'One cut is enough. Your lane is open now, for all your gotis.', scene: { ...opened, moved: undefined }, glow: walk('red', 51, 55), tone: 'good' },
      { say: 'You got a 4 again: now it may go in.', scene: inside, tap: press() },
      { say: 'If closed lanes stop everyone for 3 rounds, all lanes open.', scene: { ...inside, moved: undefined, shut: undefined, full: true } },
    ],
  },
  {
    id: 'joda',
    icon: '🔗',
    title: 'Joda: two together are safe',
    group: MODES,
    steps: [
      { say: 'The host can put Joda on. Then 2 gotis of one colour on one square are a joda.', scene: joda, glow: [sq('red', 6)] },
      { say: 'Asha got 2 and lands there. She cannot cut a joda, so all stay.', scene: stays, glow: [sq('red', 6)], tone: 'good' },
      { say: 'It was no cut, so Asha gets no extra roll. The next player rolls.', scene: wait(stays, 'yellow'), glow: [die()] },
      { say: 'One goti goes away: the joda is over. The other one can be cut again.', scene: split, glow: [sq('red', 6)], tone: 'bad' },
      { say: 'Everyone may go past a joda. In 2 vs 2 your goti and your partner’s make no joda.', scene: { ...joda, turn: undefined, dice: undefined } },
    ],
  },
  {
    id: 'two',
    icon: '🎲',
    title: 'Two dice: two moves',
    group: MODES,
    steps: [
      { say: 'From Friday to Sunday the host can pick 2 dice. You roll both together.', scene: two, glow: [die(0), die(1)] },
      { say: 'You got 3 and 5. Each number moves one goti. Tap the 5 to use it first.', scene: { ...got35, choose: true, hold: 1 }, tap: press(1) },
      { say: 'Now tap a goti. It goes 5 squares and the 5 is used up.', scene: { ...by5, choose: true, trail: true }, tap: sq('red', 10) },
      { say: 'Then the 3: with another goti, or with the same one again.', scene: { ...by3, trail: true }, tap: sq('red', 1) },
      { say: 'Can no goti use a number? Then it is left out, like this 5. You only move the 2.', scene: { ...skip, choose: true }, glow: [die(0)] },
    ],
  },
  {
    id: 'double',
    icon: '🎯',
    title: 'Two dice: double and 6',
    group: MODES,
    steps: [
      { say: 'Both dice show 4. The same number on both is a double.', scene: { ...dbl, choose: true }, glow: [die(0), die(1)] },
      { say: 'You move 4 and then 4 again, with one goti or with two.', scene: dbl2 },
      { say: 'A double gives you one more roll. So do a cut and a goti that gets home.', scene: wait(dbl2, 'red', 'more'), pops: [more], tone: 'good' },
      { say: 'One 6 brings a goti out here too, but it gives no extra roll.', scene: out6, glow: [sq('red', 0)] },
      { say: '3 doubles in a row: the third does not count and your turn is lost.', scene: third, pops: [{ at: base('red'), text: '😵' }], tone: 'bad' },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: HOMES,
    steps: [
      { say: 'You are the first with all 4 home: 1st place, you win. The others play on.', scene: end1, score: homes(end1), tone: 'good' },
      { say: 'Asha gets her 4th goti home. She is 2nd.', scene: end2, pops: [{ at: by('green', 56), text: '+1', seat: 1 }], score: homes(end2) },
      { say: 'Ravi is 3rd. Only Meera is left now, so the game ends and she is last.', scene: end3, pops: [{ at: by('yellow', 56), text: '+1', seat: 2 }], score: homes(end3) },
      { say: 'Are only computer players still playing? Then the game ends at once.', scene: { ...end1, turn: undefined, dice: undefined, bots: ['green', 'yellow', 'blue'] }, glow: [base('green'), base('yellow'), base('blue')] },
    ],
  },
  {
    id: 'time',
    icon: '⏰',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can put a turn clock on, for example ${TURN_TIMER.turnSec} seconds.`, scene: clock, glow: [die()] },
      { say: 'Too slow? Then the game rolls and moves for you.', scene: { ...play(got4, 'red-0'), clock: '0:00' } },
      { say: `If that happens ${TURN_TIMER.missesToAway} times, you only get ${TURN_TIMER.awaySec} seconds, until you play again yourself.`, scene: { ...start, clock: `0:0${TURN_TIMER.awaySec}` }, tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '👋',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'You are 4 players. Ravi leaves the game.', scene: four, glow: [base('yellow')] },
      { say: 'He loses and his gotis go away. The others play on without him.', scene: without },
      { say: 'If all the others leave and only you are left, you win at once.', scene: alone, tone: 'good' },
      { say: 'But if the host removes the last other player, nobody wins.', scene: alone },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: '2 players: red and yellow. They sit opposite each other.', scene: { gotis: { red: OUT, yellow: OUT }, full: true }, glow: [base('red'), base('yellow')] },
      { say: '3 players: red, green and yellow.', scene: { gotis: { red: OUT, green: OUT, yellow: OUT }, full: true }, glow: [base('red'), base('green'), base('yellow')] },
      { say: '4 players: all 4 colours. The game picks who starts.', scene: { ...fresh, full: true }, glow: LUDO_COLORS.map(base) },
      { say: 'Every player sees their own base at the bottom left.', scene: { ...fresh, full: true }, glow: [base('red')] },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    count: HOMES,
    steps: [
      { say: '4 players, 2 teams. You and Ravi sit opposite and play together.', scene: { ...fresh, full: true }, glow: [base('red'), base('yellow')] },
      { say: 'Partners never cut each other. You land on Ravi’s goti and both stay.', scene: share, glow: [sq('red', 7)], tone: 'good' },
      { say: 'All your 4 are home? Then you roll and move for Ravi.', scene: help, glow: [sq('red', 8)] },
      { say: 'When both of you have all 4 home, your team wins.', scene: teamWon, score: homes(teamWon), tone: 'good' },
      { say: 'If one player of a team leaves, the other team wins at once.', scene: { ...four, gotis: { ...four.gotis, blue: undefined }, teams: true }, glow: [base('red'), base('yellow')] },
    ],
  },
];

const game: LearnGame<LudoScene> = {
  kind: 'ludo',
  goal: 'Bring all 4 of your gotis home first.',
  seats: LUDO_COLORS.map((c) => ({ name: NAME[c], color: LUDO_COLOR_HEX[c] })),
  cases,
  // the room's mode first, then its two dice or Joda
  first: (config) => {
    const mode = gameOpt<LudoMode>(config, 'mode');
    if (mode !== 'classic') return mode;
    return gameOpt<boolean>(config, 'twoDice') ? 'two' : gameOpt<boolean>(config, 'joda') ? 'joda' : undefined;
  },
  Board: LudoScenes,
};
export default game;
