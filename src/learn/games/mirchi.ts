// Mirchi Maidan, case by case. Every number, basket and point comes from played rounds (boards/mirchi.tsx)
import { seatColor } from '../../games/mirchi/logic';
import { MIRCHI_LOCK_MS, MIRCHI_PLANT, MIRCHI_PLANT_MS, MIRCHI_ROUNDS, MIRCHI_SPARES } from '../../types';
import { btn, field, hiding, MirchiScenes, NAMES, pile, points, realField, round, signs, spot, sq, type MirchiScene } from '../boards/mirchi';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

/** a field as it is now, with everyone's points */
const show = (scene: MirchiScene, more?: Partial<MirchiScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** the field after a round: what it gave flies to the points */
const play = (scene: MirchiScene, more?: Partial<MirchiScene>) => ({ scene: { ...scene, ...more }, pops: signs(scene), score: points(scene) });
/** the same field without the ways of the last round */
const still = (s: MirchiScene): MirchiScene => ({ ...s, ways: undefined, news: undefined });

// your chilli is at D3, Asha's at B2, a wild one at A4
const LAND = '# # # G #  # a # # #  # . . y #  w . . . .  . . . . .';

const goal = field(LAND, { y1: 'E4', a1: 'C4' }, [0, 0]);
const goal1 = round(goal, 'y1 dig E3');
const goal2 = round(goal1, 'y1 walk E5');
const goal3 = round(goal2, 'a1 dig D3');

const MINE = ['B3', 'D3', 'E3', 'A6', 'G7'];
const two = { chillies: { y: MINE.join(' '), a: 'C2 G3 B5 A7 E7', w: 'F3 H3 B4' }, gold: 'B2 H4 B6 H6' };
const bare = realField(2, two.chillies, two.gold, true);
const bar = (n: number, more?: MirchiScene['bar']): MirchiScene['bar'] => ({ note: `${n} of ${MIRCHI_PLANT[2]} planted`, off: n < MIRCHI_PLANT[2], ...more });

const turn = field(LAND, { y1: 'B3', y2: 'E4 1', a1: 'C4' }, [2, 1]);
const turn1 = round(turn, 'y1 dig A3', 'y2 walk E5', 'a1 walk C3');

const legs = field('# # # G #  # a # # #  # . . Y #  w . . . .  . . . . .', { y1: 'A5', a1: 'C4' }, [0, 0]);
const legs1 = round(legs, 'y1 walk B3');
const legs2 = round(legs1, 'y1 dig A3');

const count = field('# # # G #  # a # # #  # . . a #  w . . . .  . . . . .', { y1: 'B3' }, [0, 0]);
const count1 = round(count, 'y1 dig A3');

const home = field('# # # # #  # # w # y  # # . . .  # a . . .  . . . . .', { y1: 'A5', y2: 'D3 3', a1: 'C4 1' }, [2, 1]);
const home1 = round(home, 'y2 walk D5');
const home2 = round(home1, 'y1 dig A4');

const GOLD = '# # # G w  # a . . #  . . . y #  . . . . .  . . . . .';
const gold = field(GOLD, { y1: 'D2' }, [0, 0]);
const gold1 = round(gold, 'y1 dig D1');
const gold2 = round(gold1, 'y1 dig E2');
const half = field(GOLD, { y1: 'D2 2' }, [0, 0]);

const burn = field(LAND, { y1: 'B3 2', a1: 'C4' }, [3, 1]);
const burn1 = round(burn, 'y1 dig B2');

const drop = field('# # # G #  # A # # #  # . . y #  w . . . .  . . . . .', { y1: 'A5', a1: 'C4 2' }, [3, 3], { dropped: pile('B3', 2) });
const drop1 = round(drop, 'a1 walk B3');
const drop2 = round(drop1, 'y1 walk B3', 'a1 walk B5');
const drop3 = round(drop2, 'y1 walk A5');

const whose = field('# # # # #  y # a # #  # . . y #  w . . . .  . . . . .', { y1: 'B3', y2: 'B4', a1: 'C4' }, [3, 2]);
const whose1 = round(whose, 'a1 dig D3');
const whose2 = round(whose1, 'y1 dig A2');
const whose3 = round(whose2, 'y2 dig A4');

const zero = field('# # # # G  # a # # #  . . # . #  . . w . y  . . . . .', { y1: 'D3' }, [0, 0]);
const zero1 = round(zero, 'y1 dig D2');
const opened = zero1.open.flatMap((n, i) => (n >= 0 && zero.open[i] < 0 ? [i] : [])).map((i) => sq(`${'ABCDE'[i % 5]}${Math.floor(i / 5) + 1}`));

const spare = field(LAND, { y1: 'B5', a1: 'C3' }, [3, 4]);
const spare1 = round(spare, 'y1 pickup');
const spare2 = round(spare1, 'y1 walk B4');
const spare3 = round(spare2, 'y1 plant A3');
const spare4 = round(round(spare3, 'y1 walk C5', 'a1 walk B3'), 'a1 dig A3');

const stuck = field(LAND, { y1: 'B4', a1: 'B3' }, [3, 4], { holding: [true, false] });
const stuck1 = round(stuck, 'y1 plant A4');
const stuck2 = round(stuck1, 'y1 plant A3', 'a1 dig A3');

const nose = field(LAND, { y1: 'B3' }, [0, 0]);
const nose1 = round(nose, 'y1 sniff');
const nose2 = round(nose1, 'y1 dig C2');

const same = field('# # # # #  # # r # #  # . . y #  w . . . .  . . . . .', { y1: 'B3', a1: 'C3' }, [2, 3, 1]);
const same1 = round(same, 'y1 dig B2', 'a1 dig B2');
const same2 = round(same1, 'y1 dig C2', 'a1 dig C2');

const late = field(LAND, { y1: 'B3', y2: 'E4 1', a1: 'C4' }, [2, 1]);
const late1 = round(late, 'y2 walk D4', 'a1 walk C3');

const trio = field('# # # # #  # # r # #  # . . y #  w . . . .  . . . . .', { y1: 'B3', a1: 'C4', r1: 'E4 2' }, [4, 3, 6]);
const gone: MirchiScene = { ...trio, out: [2] };
const gone1 = round(gone, 'y1 dig C2');

const last = field(GOLD, { y1: 'C2 3', a1: 'D4 2' }, [8, 7]);
const last1 = round(last, 'y1 walk C4', 'a1 walk D5');

const duo = field('# # # G #  # m # r #  # . . y #  w . . . .  . . . . .', { y1: 'C3', a1: 'B4', r1: 'E4 2', m1: 'C5' }, [3, 4, 4, 1], { teams: true });
const duo1 = round(duo, 'y1 dig D2');

const WAIT = { orders: ['wait', 'wait'] as MirchiKinds };
type MirchiKinds = NonNullable<NonNullable<MirchiScene['bar']>['orders']>;
const TOOLS = ['🧺 Pick up', '🌶️ Plant'];

const cases: LearnCase<MirchiScene>[] = [
  {
    id: 'goal',
    icon: '🧺',
    title: 'What gives you points',
    group: GROUPS.basic,
    steps: [
      { say: 'Crop is under the green squares. But some hide a chilli! Your red digger digs for crop.', ...show(goal), glow: [sq('E4')] },
      { say: 'You dig here. No chilli: your digger gets 1 basket of crop.', ...play(goal1), tap: sq('E3'), tone: 'good' },
      { say: 'Way 1: bring it home, to the bottom row. Each basket gives 1 point.', ...play(goal2), tap: sq('E5'), sum: '1 basket × 1 = 1', tone: 'good' },
      { say: 'Way 2: you hid a chilli here. Asha digs it and burns. You get 2 points.', ...play(goal3), sum: '1 + 2 = 3', tone: 'good' },
      { say: `After ${MIRCHI_ROUNDS} rounds the most points wins.`, ...show(still(goal3)) },
    ],
  },
  {
    id: 'hide',
    icon: '🤫',
    title: 'First, hide your chillies',
    group: GROUPS.basic,
    steps: [
      { say: `A new game: all squares are closed. First everyone hides chillies, you hide ${MIRCHI_PLANT[2]}.`, scene: { ...bare, hiding: true, bar: bar(0) } },
      { say: 'Tap green squares. The dark ones are not allowed: gold, the middle and the bottom row.', scene: { ...hiding(bare, MINE.slice(0, 1)), bar: bar(1) }, tap: sq('B3') },
      { say: `When you have ${MIRCHI_PLANT[2]}, press Plant. Nobody else sees where they are.`, scene: { ...hiding(bare, MINE), bar: bar(5) }, glow: [...MINE.map(sq), btn('Plant')] },
      { say: `Asha hides ${MIRCHI_PLANT[2]} too, and the game hides 3 wild ones. You do not see these 8.`, scene: { ...hiding(bare, MINE), see: 'rivals', bar: bar(5, { locked: true }) }, tap: btn('Plant') },
      { say: 'Then the bottom row and the middle open. Now the digging starts.', scene: { ...realField(2, two.chillies, two.gold), bar: { note: `Round 1 of ${MIRCHI_ROUNDS}` } } },
    ],
  },
  {
    id: 'round',
    icon: '🔒',
    title: 'What you do in a round',
    group: GROUPS.basic,
    steps: [
      { say: 'The red 1 and 2 are your diggers. In every round each one gets 1 order.', ...show(turn, { sel: 1, hot: 'all', bar: WAIT }), glow: [sq('B3'), sq('E4')] },
      { say: 'Digger 1: tap a gold-lined green square beside it. It will dig there.', ...show(turn, { sel: 2, hot: 'all', plan: ['y1 dig A3'], bar: { orders: ['dig', 'wait'] } }), tap: sq('A3') },
      { say: 'Digger 2: tap an open square with a dashed line. It will walk there.', ...show(turn, { sel: 2, plan: ['y1 dig A3', 'y2 walk E5'], bar: { orders: ['dig', 'walk'] } }), tap: sq('E5') },
      { say: 'Press Lock in. Asha gives orders too. Nobody sees the orders of others.', ...show(turn, { plan: ['y1 dig A3', 'y2 walk E5'], bar: { orders: ['dig', 'walk'], locked: true } }), tap: btn('Lock in') },
      { say: 'When all have locked in, all orders happen at once. Then the next round starts.', ...play(turn1, { bar: WAIT }), sum: '2 + 1 basket = 3', tone: 'good' },
    ],
  },
  {
    id: 'move',
    icon: '👣',
    title: 'Walk first, then dig',
    group: GROUPS.basic,
    steps: [
      { say: 'A digger walks 1 or 2 steps over open squares, also from corner to corner.', scene: { ...legs, sel: 1, hot: 'walk' } },
      { say: 'It walks here. That was its order for this round. It can dig in the next one.', scene: legs1, tap: sq('B3') },
      { say: 'It digs a green square that touches its own square, a corner is enough.', scene: { ...still(legs1), sel: 1, hot: 'dig' } },
      { say: 'You dig here. No chilli: the digger has 1 basket. The brown sign shows it.', scene: legs2, tap: sq('A3'), glow: [spot('B3', 'bag')], tone: 'good' },
      { say: 'Green squares and burnt chillies are walls. Other diggers are not: you can walk over them.', scene: { ...still(legs2), sel: 1, hot: 'walk' }, glow: [sq('D3'), sq('C2')] },
    ],
  },
  {
    id: 'number',
    icon: '🔢',
    title: 'What a number tells you',
    group: GROUPS.basic,
    steps: [
      { say: 'A number says how many chillies touch its square, corners too. This one says 2.', scene: count, glow: [sq('C3')] },
      { say: 'Look under the green: yes, 2 chillies touch it.', scene: { ...count, see: ['B2', 'D3'] }, glow: [sq('C3')] },
      { say: 'This 1 touches only 1 green square. So a chilli is right there!', scene: { ...count, see: ['A4'] }, glow: [sq('B5')] },
      { say: 'This 1 touches the same chilli and 1 more green square. So that one is safe: dig it!', scene: { ...count1, see: ['A4'] }, tap: sq('A3'), glow: [sq('B4')], tone: 'good' },
      { say: 'An open square without a number is 0: no chilli touches it.', scene: count1, glow: [sq('C5'), sq('D5')] },
    ],
  },
  {
    id: 'home',
    icon: '🏠',
    title: 'Bring the baskets home',
    group: GROUPS.points,
    steps: [
      { say: 'Your digger 2 carries 3 baskets. On the field they are not points yet.', ...show(home), glow: [sq('D3')] },
      { say: 'It walks home, to the bottom row. Now each basket gives 1 point.', ...play(home1), tap: sq('D5'), sum: '3 baskets × 1 = 3', tone: 'good' },
      { say: 'Digger 1 stands at home already. It can dig from there too.', ...show(still(home1)), glow: [sq('A5')] },
      { say: 'No chilli: the basket is home at once. 1 point!', ...play(home2), tap: sq('A4'), sum: '1 basket × 1 = 1', tone: 'good' },
    ],
  },
  {
    id: 'gold',
    icon: '🪙',
    title: 'Gold: 3 baskets at once',
    group: GROUPS.points,
    steps: [
      { say: 'A gold square gives 3 baskets. And it is safe: a chilli is never under gold.', scene: gold, glow: [sq('D1')] },
      { say: 'You dig it: 3 baskets. More than 3 a digger cannot carry.', scene: gold1, tap: sq('D1'), sum: '0 + 3 = 3', tone: 'good' },
      { say: 'It digs again. The square opens, but basket number 4 is lost.', scene: gold2, tap: sq('E2'), sum: '3 + 1: only 3 fit', tone: 'bad' },
      { say: 'Another time it has 2 baskets already. What does gold give now?', scene: half, glow: [sq('D2')] },
      { say: 'Only 1 basket more. So bring your baskets home before you dig gold.', scene: round(half, 'y1 dig D1'), tap: sq('D1'), sum: '2 + 3: only 3 fit', tone: 'bad' },
    ],
  },
  {
    id: 'burn',
    icon: '🔥',
    title: 'You dig a chilli',
    group: GROUPS.points,
    steps: [
      { say: 'Your digger has 2 baskets. It wants one more and digs here.', ...show(burn), glow: [sq('B2')] },
      { say: 'A chilli! Your digger burns. Asha hid it, so Asha gets 2 points.', ...play(burn1), tap: sq('B2'), sum: 'Asha: 1 + 2 = 3', tone: 'bad' },
      { say: 'It goes back to its start square. The 2 baskets fall down where it stood.', ...show(burn1), glow: [sq('A5'), sq('B3')], tone: 'bad' },
      { say: 'Nobody can walk on the burnt square. The numbers still count its chilli.', ...show(still(burn1)), glow: [sq('B2'), sq('C3')] },
    ],
  },
  {
    id: 'drop',
    icon: '🧺',
    title: 'Baskets on the ground',
    group: GROUPS.points,
    steps: [
      { say: 'A digger burnt and lost these 2 baskets. Now anyone may take them.', ...show(drop), glow: [sq('B3')] },
      { say: 'Asha walks there first. She has 2 and only 3 fit, so she takes 1.', ...play(drop1), sum: '2 + 1 = 3', tone: 'bad' },
      { say: 'You walk there and take the last one. Asha brings her 3 home.', ...play(drop2), tap: sq('B3'), sum: 'Asha: 3 + 3 = 6' },
      { say: 'You bring yours home too: 1 point.', ...play(drop3), tap: sq('A5'), sum: '1 basket × 1 = 1', tone: 'good' },
    ],
  },
  {
    id: 'whose',
    icon: '🌶️',
    title: 'Whose chilli was it?',
    group: GROUPS.points,
    steps: [
      { say: 'The dashed square is your own chilli. Only you see it. Asha is going to dig there!', ...show(whose, { plan: ['a1 dig D3'] }), glow: [sq('D3')] },
      { say: 'Asha burns on your chilli: 2 points for you.', ...play(whose1), sum: '3 + 2 = 5', tone: 'good' },
      { say: 'You dig your own chilli: you burn too. Nobody gets points.', ...play(whose2), tap: sq('A2'), tone: 'bad' },
      { say: 'This was a wild one, hidden by the game. You burn, and nobody gets points.', ...play(whose3), tap: sq('A4'), tone: 'bad' },
    ],
  },
  {
    id: 'zero',
    icon: '🌊',
    title: 'A 0 opens many squares',
    group: GROUPS.special,
    steps: [
      { say: 'Your digger digs here.', scene: zero, glow: [sq('D2')] },
      { say: 'It is 0: no chilli touches it. So the green squares round it open by themselves.', scene: zero1, tap: sq('D2'), glow: opened, tone: 'good' },
      { say: 'You dug only 1 square, so you get only 1 basket.', scene: zero1, glow: [sq('D3')] },
      { say: 'Gold never opens by itself. A digger has to dig it.', scene: zero1, glow: [sq('E1')] },
    ],
  },
  {
    id: 'spare',
    icon: '🎒',
    title: 'Hide a new chilli',
    group: GROUPS.special,
    steps: [
      { say: `You also have ${MIRCHI_SPARES} spare chillies in a game. A digger at home can pick one up.`, ...show(spare, { sel: 1, bar: { buttons: TOOLS } }), glow: [btn(TOOLS[0])] },
      { say: 'Now it holds a chilli. The others only see that it waits.', ...show(spare1, { bar: { buttons: TOOLS } }), tap: btn(TOOLS[0]), glow: [sq('B5')] },
      { say: 'Next round it walks up. Now you can press Plant.', ...show(still(spare2), { sel: 1, hot: 'plant', bar: { buttons: TOOLS, on: TOOLS[1] } }), tap: sq('B4') },
      { say: 'Hidden! Old numbers do not change: this 2 does not become 3.', ...show(spare3, { bar: { buttons: TOOLS } }), tap: sq('A3'), glow: [sq('B3')] },
      { say: 'Asha trusts the old numbers and digs it. She burns: 2 points for you.', ...play(spare4, { bar: { buttons: TOOLS } }), sum: '3 + 2 = 5', tone: 'good' },
    ],
  },
  {
    id: 'stuck',
    icon: '✋',
    title: 'The chilli stays in your hand',
    group: GROUPS.special,
    steps: [
      { say: 'Your digger holds a chilli. You want to hide it here.', scene: stuck, glow: [sq('A4')] },
      { say: 'It still holds it! So another chilli is already under this square.', scene: { ...stuck1, see: ['A4'] }, tap: sq('A4') },
      { say: 'Next round: you plant here, and Asha digs the same square.', scene: { ...stuck1, plan: ['y1 plant A3', 'a1 dig A3'] }, glow: [sq('A3')] },
      { say: 'The dig counts. Asha gets the basket and you keep your chilli.', scene: stuck2, glow: [sq('B4')] },
    ],
  },
  {
    id: 'sniff',
    icon: '👃',
    title: 'Sniff: once in a game',
    group: GROUPS.special,
    steps: [
      { say: 'Which squares are safe? Once in a game 1 digger of yours can sniff.', scene: { ...nose, sel: 1, bar: { buttons: ['👃 Sniff'] } }, glow: [btn('👃 Sniff')] },
      { say: 'Now you know all green squares round it: ! is a chilli and ✓ is safe.', scene: { ...nose1, bar: { buttons: ['👃 Sniff'] } }, tap: btn('👃 Sniff') },
      { say: 'Only you see the signs. The sniff was the order of this digger for the round.', scene: { ...nose1, bar: { buttons: ['👃 Sniff'] } }, glow: [sq('B3')] },
      { say: 'Next round it digs a safe one.', scene: { ...nose2, bar: { buttons: ['👃 Sniff'] } }, tap: sq('C2'), tone: 'good' },
    ],
  },
  {
    id: 'same',
    icon: '⚔️',
    title: 'Two dig the same square',
    group: GROUPS.special,
    steps: [
      { say: 'You and Asha dig the same square in one round.', ...show(same, { plan: ['y1 dig B2', 'a1 dig B2'] }), glow: [sq('B2')] },
      { say: 'It is safe: both get 1 basket. From gold both get 3.', ...play(same1), glow: [spot('B3', 'bag'), spot('C3', 'bag')], tone: 'good' },
      { say: 'Next round you both dig here. But Ravi hid a chilli there!', ...show(same1, { see: ['C2'] }), glow: [sq('C2')] },
      { say: 'Both burn. Ravi gets 2 points for each digger.', ...play(same2), sum: '2 diggers × 2 = 4', tone: 'bad' },
    ],
  },
  {
    id: 'clash',
    icon: '🔀',
    title: 'Two hide in one square',
    group: GROUPS.special,
    steps: [
      { say: 'At the start you and Asha both hide a chilli in this square. Nobody knew.', scene: hiding(field('# # # # #  # # # # #  # # # # #  # # # # #  # # # # #', {}, [0, 0]), ['A2', 'E2']), glow: [sq('E2')], pops: [{ at: spot('E2', 'low'), text: '×2' }] },
      { say: 'Then both chillies move. The game picks a new free square for each.', scene: { ...hiding(field('# # # a #  # # # # #  # # # # #  # # # # #  # # # # #', {}, [0, 0]), ['A2', 'E4']), see: 'rivals' }, glow: [sq('D1'), sq('E4')] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${MIRCHI_LOCK_MS / 1000} seconds in every round, and ${MIRCHI_PLANT_MS / 1000} to hide your chillies at the start.`, ...show(late, { sel: 1, hot: 'all', bar: WAIT }) },
      { say: 'You tap a square but forget Lock in. The time is over.', ...show(late, { plan: ['y1 dig A3'], bar: { orders: ['dig', 'wait'] } }), tap: sq('A3'), glow: [btn('Lock in')] },
      { say: 'Your taps do not count: the game gives your diggers orders. At the start it hides your chillies for you.', ...play(late1, { bar: WAIT }), tone: 'bad' },
      { say: 'Have all locked in? Then the round starts at once. Nobody waits for the clock.', ...show(still(late1), { bar: { ...WAIT, locked: true } }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi has 6 points, the most. Now he leaves the game.', ...show(trio), glow: [sq('E4')] },
      { say: 'He keeps his points, but he ends below all who stay. His digger stands still.', ...show(gone), glow: [sq('E4')] },
      { say: 'His chillies stay too. You burn on one, but it gives him no points.', ...play(gone1), tap: sq('C2'), tone: 'bad' },
      { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', ...show(still({ ...gone1, out: [1, 2] })) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 players: 8 × 8 squares. Each has 3 diggers and hides 5 chillies. 3 are wild.', scene: realField(2, two.chillies, two.gold) },
      { say: '3 players: 9 × 9 squares. Each has 2 diggers and hides 4 chillies. 4 are wild.', scene: realField(3, { a: 'A1 G1 F7 F8', w: 'C1 F3 A7 E7', y: 'D1 A5 C5 G5', r: 'B3 C3 G4 D7' }, 'B1 E2 H2 I4 H6') },
      { say: '4 players: 10 × 10 squares. Again 2 diggers and 4 chillies each, 4 wild ones.', scene: realField(4, { r: 'E1 F4 A5 C5', w: 'I1 G4 H4 H6', y: 'F2 B3 D3 D9', m: 'I3 D5 J5 H8', a: 'H5 D6 H7 F9' }, 'C1 F3 J3 C4 D7 F8') },
      { say: `5 players: 10 × 10 squares, 2 diggers and 3 chillies each, 5 wild. Always ${MIRCHI_ROUNDS} rounds.`, scene: realField(5, { k: 'A1 G2 E8', m: 'B1 J3 G8', w: 'H1 J2 B7 I8 D9', r: 'J1 A3 G9', y: 'B2 D4 H6', a: 'B4 A8 H8' }, 'E1 G1 C3 I4 B5 J7') },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    steps: [
      { say: `Round ${MIRCHI_ROUNDS} is the last one. You have 3 baskets, but home is 3 steps away.`, ...show(last), glow: [sq('C2')] },
      { say: 'You walk 2 steps and the game is over. Baskets on the field give nothing.', ...play(last1), tap: sq('C4'), sum: 'You: 8 + 0 = 8', tone: 'bad' },
      { say: 'Asha was home in time with 2 baskets. She has the most points and wins.', ...show(still(last1)), sum: 'Asha: 7 + 2 = 9' },
      { say: 'And with 1 point more? Then you both have 9 and share the first place.', scene: still(last1), score: [9, 9] },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    count: 'Points of each team',
    steps: [
      { say: 'You and Ravi are a team with one colour. Your own digger has a white ring.', ...show(duo), glow: [sq('C3'), sq('E4')] },
      { say: 'The points of both are added. The team with more points wins.', ...show(duo), sum: 'You 3 + Ravi 4 = 7' },
      { say: 'You see where Ravi hid his chillies: the light ones. He sees yours too.', ...show(duo), glow: [sq('D2')] },
      { say: 'Do not dig them: you burn. But the other team gets no points for it.', ...play(duo1), tap: sq('D2'), tone: 'bad' },
      { say: 'If Ravi leaves, you play on and his points still count. If both leave, the other team wins.', ...show(still({ ...duo1, out: [2] })) },
    ],
  },
];

const game: LearnGame<MirchiScene> = {
  kind: 'mirchi',
  goal: 'Get the most points: bring baskets of crop home, and hide chillies that burn others.',
  seats: NAMES.map((name, i) => ({ name, color: seatColor(i) })),
  cases,
  Board: MirchiScenes,
};

export default game;
