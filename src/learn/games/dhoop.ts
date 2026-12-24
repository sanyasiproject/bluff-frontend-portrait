// Dhoop Chhaon, case by case: every phase is played by the board's own small copy of the server's rules, so the numbers are the game's
import { seatColor } from '../../games/dhoop/logic';
import { NAMES, DhoopScenes, act, bar, bonus, earnedSigns, later, paidSigns, park, play, points, shine, soldSigns, sq, start, type DhoopScene } from '../boards/dhoop';
import { DHOOP_LOCK_MS } from '../../types';
import { GROUPS, type LearnGame } from '../types';

type Look = Partial<DhoopScene>;
/** a park with points, or with sunshine, beside the names */
const show = (s: DhoopScene, more: Look = {}) => ({ scene: { ...s, ...more } });
const pts = (s: DhoopScene, more: Look = {}) => ({ scene: { ...s, ...more }, score: points(s) });
const sun = (s: DhoopScene, more: Look = {}) => ({ scene: { ...s, ...more }, score: s.sun });

const PHASES: Look = { bar: ['phases'] };
const TARIFF: Look = { bar: ['phases', 'tariff'] };
const MONEY: Look = { bar: ['phases', 'tariff', 'sun'] };
const LOCK: Look = { bar: ['phases', 'sun', 'lock'] };
const SECONDS = DHOOP_LOCK_MS / 1000;

// what gives points
const goal = park(`
  .  a2 .  .  .
  .  .  .  a3 .
  .  .  .  .  .
  .  y3 .  y1 .
  .  .  y0 .  .
`, [6, 6], { phase: 6 });
const goal1 = act(goal, 'y sell B4');
const goal2 = act(later(shine(goal1)), 'a sell D2');

// from pole to tower
const grow = park(`
  .  .  .  .  .
  .  a2 .  .  .
  .  .  .  .  .
  .  .  .  y0 .
  .  y1 .  .  .
`, [14, 4]);
const grow1 = act(grow, 'y grow D4');
const grow2 = act(later(shine(grow1)), 'y grow D4');
const grow3 = act(later(shine(grow2)), 'y grow D4');

// a phase
const turn = park(`
  .  .  .  .  a0
  .  .  .  a2 .
  .  .  .  .  .
  y2 .  .  .  .
  .  y0 .  .  .
`, [4, 4]);
const mine = ['y grow B5', 'y plant C4'];
const turn1 = act(turn, ...mine, 'a grow E1');
const turn2 = shine(turn1);

// the shadow, on the real size for 2 players
const wide = park(`
  .  .  .  .  .  .  .
  .  .  .  .  .  .  .
  .  .  .  a1 .  .  .
  .  .  .  .  .  .  .
  .  a2 .  y3 .  a2 .
  .  .  .  .  .  .  .
  .  y1 .  .  .  .  .
`, [4, 4]);

// dark pieces
const dark = park(`
  .  .  .  .  .
  .  .  .  .  .
  .  a2 .  .  y3
  .  .  .  .  .
  a1 .  .  y2 .
`, [2, 2]);
const dark1 = shine(dark);
const dark2 = later(dark1);
const dark3 = shine(dark2);

// selling
const sell = park(`
  .  .  .  .  .
  .  a2 .  .  .
  .  .  y3 .  .
  .  .  .  .  .
  y2 .  .  .  y3
`, [9, 5], { phase: 6 });
const sell1 = act(sell, 'y sell E5');
const sell2 = later(shine(sell1));
const sell3 = act(sell2, 'y sell C3');

// the tariff
const three = park(`
  .  .  .  a3 .
  .  a1 .  .  .
  y3 .  .  .  .
  .  .  .  .  r3
  .  .  y1 .  .
`, [5, 5, 5], { phase: 6 });
const three1 = act(three, 'y sell A3', 'a sell D1');
const three2 = later(shine(three1));
const three3 = act(three2, 'r sell E4');

// what growing costs
const price = park(`
  .  .  .  .  .
  .  y2 .  .  a2
  .  .  .  y1 .
  .  y2 .  .  .
  .  .  y0 .  y0
`, [9, 4]);
const price1 = act(price, 'y grow D3');
const price2 = shine(price1);
const price3 = act(later(price2), 'y grow C5', 'y grow E5');

// planting
const plant = park(`
  .  .  .  .  a2
  .  .  .  .  .
  .  y2 .  .  .
  .  .  .  .  .
  .  .  .  .  .
`, [3, 3]);
const plant1 = act(plant, 'y plant D4');
const plant2 = shine(plant1);
const plant3 = act(later(plant2), 'y plant D2', 'y plant B5');

// the last evening
const last = park(`
  .  .  .  .  .
  .  a3 .  .  .
  .  .  .  .  .
  .  .  .  y2 .
  .  .  y1 .  .
`, [8, 2], { phase: 11, scores: [41, 39] });
const lastBonus = bonus(last);
const last1 = { ...last, scores: last.scores.map((n, seat) => n + lastBonus[seat]) };

// who darkens whom
const tall = park(`
  .  a3 .  y2 .
  .  .  .  .  .
  .  .  a2 y2 .
  .  .  .  .  .
  y1 .  .  y3 .
`, [2, 2]);
const tall1 = shine(tall);

// the same square
const clash = park(`
  .  .  .  .  .
  .  y2 .  .  .
  .  y0 .  a0 .
  .  .  .  a2 .
  .  .  .  .  .
`, [4, 4]);
const both = ['y plant C3', 'a plant C3'];
const clash1 = act(clash, ...both);

// make rivals dark
const trick = park(`
  .  .  .  .  .
  .  .  .  .  .
  .  y1 .  a2 .
  .  .  .  .  .
  .  y2 .  .  .
`, [4, 3], { phase: 2 });
const trick1 = act(trick, 'y grow B3');
const trick2 = shine(trick1);

// time over: a random simple move, not the tapped one
const late = later(shine(act(turn, 'a plant E3', 'y plant B3')));
const late1 = play(late, 'y plant C2', 'a grow E1');

// someone leaves
const leave = park(`
  .  .  .  .  .
  .  a2 .  .  .
  .  .  .  .  .
  .  y2 .  r3 .
  .  .  y1 .  .
`, [5, 5, 5], { phase: 6, scores: [20, 18, 21] });
const gone = { ...leave, out: [2] };

// equal points
const end = park(`
  .  .  .  .  .
  .  .  .  a1 .
  .  .  .  .  .
  .  y2 .  .  .
  .  .  .  .  .
`, [6, 1], { phase: 11, scores: [42, 44] });
const endBonus = bonus(end);
const end1 = { ...end, scores: end.scores.map((n, seat) => n + endBonus[seat]) };

// two against two
const team = park(`
  .  .  .  .  .
  .  m1 .  .  .
  .  a2 r2 .  y3
  .  .  .  .  .
  .  .  y1 .  .
`, [5, 5, 5, 5], { phase: 6, teams: true, scores: [20, 19, 18, 0] });

const ofOne = (n: number) => `${n} − 1 = ${n - 1}`;

const game: LearnGame<DhoopScene> = {
  kind: 'dhoop',
  goal: 'Let your pieces grow to towers and sell them. The most points wins.',
  seats: NAMES.map((name, seat) => ({ name, color: seatColor(seat) })),
  cases: [
    {
      id: 'goal', icon: '🏆', title: 'What gives you points', group: GROUPS.basic,
      steps: [
        { say: 'The red pieces are yours. The number is the height. A piece with 3 is a tower.', ...pts(goal, TARIFF), glow: [sq('B4')] },
        { say: 'You sell your tower: 20 points. The tower goes away.', ...pts(goal1, TARIFF), tap: sq('B4'), pops: soldSigns(goal1), sum: `0 + ${goal1.scores[0]} = ${goal1.scores[0]}`, tone: 'good' },
        { say: 'After a sale the next one gives 1 point less. Asha sells now and gets 19.', ...pts(goal2, TARIFF), pops: soldSigns(goal2), sum: ofOne(goal.tariff) },
        { say: 'The game lasts 4 days. At the end the most points wins.', ...pts(goal2, TARIFF) },
      ],
    },
    {
      id: 'grow', icon: '🗼', title: 'From pole to tower', group: GROUPS.basic,
      steps: [
        { say: 'This is a pole, height 0. You want to make a tower out of it.', ...show(grow, PHASES), glow: [sq('D4')] },
        { say: 'You pay sunshine ☀️ and it grows 1 step. Now it is a panel, height 1.', ...show(grow1, PHASES), tap: sq('D4') },
        { say: 'In the next phase it grows again. Now it is an array, height 2.', ...show(grow2, PHASES), tap: sq('D4') },
        { say: 'Then it is a tower, height 3. Only a tower can be sold for points.', ...show(grow3, PHASES), tap: sq('D4'), tone: 'good' },
        { say: 'A piece grows only 1 step in a phase. So start early!', ...show(grow3, PHASES), glow: [bar('Morning'), bar('Noon'), bar('Evening')] },
      ],
    },
    {
      id: 'turn', icon: '🔒', title: 'What you do in a phase', group: GROUPS.basic,
      steps: [
        { say: 'A day has 3 phases: morning, noon and evening. In each one you may do 2 things.', ...show(turn, PHASES), glow: [bar('Morning'), bar('Noon'), bar('Evening')] },
        { say: 'First: tap your pole. It will grow, and you pay 1 ☀️ for it.', ...show(turn, { ...LOCK, plan: mine.slice(0, 1) }), tap: sq('B5') },
        { say: 'Second: tap an empty square near your pieces to plant a pole. Tap it again to take it back.', ...show(turn, { ...LOCK, plan: mine }), tap: sq('C4') },
        { say: 'Press “Lock in”. Asha chooses too. Nobody sees what the others have chosen.', ...show(turn, { ...LOCK, plan: mine, locked: true }), tap: bar('lock') },
        { say: 'When all have locked in, everything happens at once. Then the next phase starts.', ...show(later(turn2), { bar: ['phases', 'sun'] }), glow: [bar('Noon')], tone: 'good' },
      ],
    },
    {
      id: 'income', icon: '☀️', title: 'How you get sunshine', group: GROUPS.basic, count: 'Sunshine',
      steps: [
        { say: 'After the actions the sun shines. Each piece gives as much ☀️ as it is high.', ...sun(turn1, PHASES) },
        { say: 'Your 1 gives 1 ☀️ and your 2 gives 2 ☀️. Asha gets 3 too.', ...sun(turn2, PHASES), pops: earnedSigns(turn2), sum: '1 + 2 = 3', tone: 'good' },
        { say: 'A pole is 0 high, so it gives nothing yet.', ...sun(turn2, PHASES), glow: [sq('C4')] },
        { say: 'You pay with ☀️ to plant, to grow and to sell. Everyone starts with 4 ☀️.', ...sun(turn2, PHASES) },
      ],
    },
    {
      id: 'shade', icon: '🌗', title: 'How the shadow moves', group: GROUPS.basic,
      steps: [
        { say: 'Morning: the sun is on the right, so all shadows fall to the left.', ...show(wide, { ...PHASES, arrows: ['D5'] }), glow: [bar('Morning')] },
        { say: 'A shadow is as long as the piece is high. A 3 darkens 3 squares, a 1 only 1.', ...show(wide, { ...PHASES, arrows: ['D5', 'B7'] }) },
        { say: 'Noon: the sun is below, so the shadows fall up.', ...show(later(wide), { ...PHASES, arrows: ['D5', 'B7'] }), glow: [bar('Noon')] },
        { say: 'Evening: the sun is on the left, so the shadows fall to the right.', ...show(later(later(wide)), { ...PHASES, arrows: ['D5', 'B7'] }), glow: [bar('Evening')] },
        { say: 'Then the next morning comes. The game has 4 days, so 12 phases.', ...show({ ...wide, phase: 3 }, { bar: ['day'] }), glow: [bar('day')] },
      ],
    },
    {
      id: 'dark', icon: '🌥️', title: 'No sunshine in the shade', group: GROUPS.points, count: 'Sunshine',
      steps: [
        { say: 'Morning: your tower darkens 3 squares to the left. Asha’s 2 stands there.', ...sun(dark, { ...PHASES, arrows: ['E3'] }), glow: [sq('B3')] },
        { say: 'A dark piece gives 0 ☀️. Asha gets only 1, you get 3 + 2.', ...sun(dark1, PHASES), pops: earnedSigns(dark1), sum: '3 + 2 = 5', tone: 'good' },
        { say: 'Noon: the shadows fall up. Now no piece is dark.', ...sun(dark2, { ...PHASES, arrows: ['E3', 'D5'] }), glow: [bar('Noon')] },
        { say: 'Now Asha’s 2 gives ☀️ again. So look where the shadows go next.', ...sun(dark3, PHASES), pops: earnedSigns(dark3), sum: 'Asha: 2 + 1 = 3' },
      ],
    },
    {
      id: 'price', icon: '⬆️', title: 'What growing costs', group: GROUPS.points, count: 'Sunshine',
      steps: [
        { say: 'Growing to height 1 costs 1 ☀️, to height 2 it is 3 ☀️, to height 3 it is 7 ☀️.', ...sun(price, PHASES) },
        { say: 'Plus 1 ☀️ for each piece you already have of that height. You have two 2s.', ...sun(price, PHASES), glow: [sq('B2'), sq('B4')] },
        { say: 'So your next piece of height 2 costs 5 ☀️.', ...sun(price1, PHASES), tap: sq('D3'), pops: paidSigns(price1), sum: '3 + 2 = 5' },
        { say: 'Then the sun shines. All your three 2s give ☀️.', ...sun(price2, PHASES), pops: earnedSigns(price2), sum: '3 × 2 = 6', tone: 'good' },
        { say: 'Two poles grow in one phase: the first one costs 1 ☀️, the second one 2 ☀️.', ...sun(price3, PHASES), pops: paidSigns(price3), sum: '1 + 2 = 3' },
      ],
    },
    {
      id: 'plant', icon: '🌱', title: 'Planting a new pole', group: GROUPS.points, count: 'Sunshine',
      steps: [
        { say: 'You can plant up to 2 steps away from your pieces, also from corner to corner.', ...sun(plant, { ...PHASES, reach: true }) },
        { say: 'A new pole costs 1 ☀️ for each pole you already have. You have none, so it is free.', ...sun(plant1, PHASES), tap: sq('D4'), sum: '0 poles × 1 = 0' },
        { say: 'The sun shines. Your 2 gives 2 ☀️, the pole gives nothing yet.', ...sun(plant2, PHASES), pops: earnedSigns(plant2), tone: 'good' },
        { say: 'Next phase you plant 2 more: the first one costs 1 ☀️, the second one 2 ☀️.', ...sun(plant3, PHASES), pops: paidSigns(plant3), sum: '1 + 2 = 3' },
      ],
    },
    {
      id: 'sell', icon: '💰', title: 'Selling a tower', group: GROUPS.points,
      steps: [
        { say: 'You have 2 towers and 9 ☀️. To sell a tower you pay 4 ☀️.', ...pts(sell, MONEY), glow: [bar('sun')] },
        { say: 'You get the tariff: 20 points. The tower goes away and 5 ☀️ are left.', ...pts(sell1, MONEY), tap: sq('E5'), pops: soldSigns(sell1), sum: `0 + ${sell1.scores[0]} = ${sell1.scores[0]}`, tone: 'good' },
        { say: 'In the middle is a gold line. A tower on such a square gives 2 points more.', ...pts(sell2, MONEY), glow: [sq('C3')] },
        { say: 'Now the tariff is 19. You sell this tower and get 19 plus 2.', ...pts(sell3, MONEY), tap: sq('C3'), pops: soldSigns(sell3), sum: `${sell2.tariff} + 2 = ${sell2.tariff + 2}`, tone: 'good' },
        { say: 'A sold tower gives no ☀️ and makes no shadow any more. So do not sell too early.', ...pts(sell3, MONEY) },
      ],
    },
    {
      id: 'tariff', icon: '📉', title: 'The tariff falls', group: GROUPS.points,
      steps: [
        { say: 'The tariff is the price of a tower, the same for everyone. It starts at 20.', ...pts(three, TARIFF), glow: [bar('tariff')] },
        { say: 'You and Asha sell in the same phase. Both get the full 20.', ...pts(three1, { ...TARIFF, tariff: three.tariff }), pops: soldSigns(three1), tone: 'good' },
        { say: 'Then it falls by 1 for each sale. Two sales: now it is 18.', ...pts(three2, TARIFF), glow: [bar('tariff')], sum: `${three.tariff} − 2 = ${three2.tariff}` },
        { say: 'Ravi sells one phase later and gets only 18.', ...pts(three3, TARIFF), pops: soldSigns(three3) },
        { say: 'It never goes up again. Who sells late gets less.', ...pts(three3, TARIFF), glow: [bar('tariff')] },
      ],
    },
    {
      id: 'left', icon: '🌇', title: 'Sunshine at the end', group: GROUPS.points,
      steps: [
        { say: 'The last evening is over. You have 8 ☀️ left.', ...pts(last, { bar: ['day', 'sun'] }), glow: [bar('sun')] },
        { say: 'Every 3 ☀️ give 1 point. So you get 2 points, and the last 2 ☀️ are lost.', ...pts(last1, { bar: ['day', 'sun'] }), pops: [{ at: bar('sun'), text: `+${lastBonus[0]}`, seat: 0 }], sum: '2 × 3 ☀️ = 6 ☀️', tone: 'good' },
        { say: 'Asha has only 2 ☀️ left: that is no point.', ...pts(last1, { bar: ['day'] }) },
        { say: 'And Asha’s tower still stands. A tower that is not sold gives nothing!', ...pts(last1, { bar: ['day'] }), glow: [sq('B2')], tone: 'bad' },
      ],
    },
    {
      id: 'tall', icon: '📏', title: 'Who darkens whom', group: GROUPS.special, count: 'Sunshine',
      steps: [
        { say: 'A shadow does not reach a taller piece. Asha’s 3 stays in the sun behind your 2.', ...sun(tall, { ...PHASES, arrows: ['D1'] }), glow: [sq('B1')] },
        { say: 'The same height is enough: your 2 darkens Asha’s 2.', ...sun(tall, { ...PHASES, arrows: ['D3'] }), glow: [sq('C3')] },
        { say: 'Your own pieces darken each other too. Your 1 is dark now.', ...sun(tall, { ...PHASES, arrows: ['D5'] }), glow: [sq('A5')], tone: 'bad' },
        { say: 'So your 1 and Asha’s 2 give nothing in this phase.', ...sun(tall1, PHASES), pops: earnedSigns(tall1), sum: '2 + 2 + 3 = 7' },
      ],
    },
    {
      id: 'trick', icon: '💡', title: 'A good trick', group: GROUPS.special, count: 'Sunshine',
      steps: [
        { say: 'Evening: Asha’s 2 is 2 squares away. The shadow of your 1 is too short.', ...sun(trick, { ...PHASES, arrows: ['B3'] }), glow: [sq('D3')] },
        { say: 'Let your piece grow to 2. Now the shadow is long enough: Asha’s 2 is dark.', ...sun(trick1, { ...PHASES, arrows: ['B3'] }), tap: sq('B3'), pops: paidSigns(trick1), sum: '3 + 1 = 4' },
        { say: 'You get 4 ☀️ and Asha gets nothing.', ...sun(trick2, PHASES), pops: earnedSigns(trick2), sum: '2 + 2 = 4', tone: 'good' },
      ],
    },
    {
      id: 'clash', icon: '⚔️', title: 'Two want the same square', group: GROUPS.special, count: 'Sunshine',
      steps: [
        { say: 'You and Asha both plant on this square in the same phase.', ...sun(clash, { ...PHASES, plan: both }) },
        { say: 'Nobody gets it. The square stays empty and both keep the ☀️ for it.', ...sun(clash1, PHASES), glow: [sq('C3')], tone: 'bad' },
      ],
    },
    {
      id: 'time', icon: '⏱️', title: 'If the time runs out', group: GROUPS.special,
      steps: [
        { say: `You have ${SECONDS} seconds in each phase.`, ...show(late, { bar: ['phases', 'clock'], clock: SECONDS }), glow: [bar('clock')] },
        { say: 'You tap your pole but forget “Lock in”. The time is over.', ...show(late, { bar: ['clock', 'sun', 'lock'], plan: ['y grow B5'] }), tap: sq('B5'), glow: [bar('clock'), bar('lock')] },
        { say: 'Your taps do not count. The game makes a simple move for you.', ...show(late1, PHASES), glow: [sq('C2')], tone: 'bad' },
        { say: 'Have all locked in? Then it goes on at once. Nobody waits for the clock.', ...show(late1, { ...LOCK, plan: ['y grow B5'], locked: true }), glow: [bar('lock')] },
        { say: 'Too little ☀️? Tap nothing and press “Lock in a wait”. So you save your ☀️.', ...show(late1, { bar: ['sun', 'lock'] }), glow: [bar('lock')] },
      ],
    },
    {
      id: 'leave', icon: '🚪', title: 'If someone leaves', group: GROUPS.special,
      steps: [
        { say: 'Ravi has 21 points, the most. Now Ravi leaves the game.', ...pts(leave, PHASES), glow: [sq('D4')] },
        { say: 'Ravi keeps the points, but ends below all who stay.', ...pts(gone, PHASES) },
        { say: 'Ravi’s pieces stay too. They earn nothing, but they still darken yours.', ...pts(gone, { ...PHASES, arrows: ['D4'] }), glow: [sq('B4')], tone: 'bad' },
        { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', ...pts(gone, PHASES) },
      ],
    },
    {
      id: 'players', icon: '👥', title: 'With 2, 3 or more players', group: GROUPS.special,
      steps: [
        { say: '2 players: 7 × 7 squares. Everyone starts with a 2, a pole and 4 ☀️.', ...show(start(2)), glow: [sq('B6'), sq('B5')] },
        { say: '3 players: the same 7 × 7 squares.', ...show(start(3)) },
        { say: '4 players: 8 × 8 squares. The middle with the gold line is bigger too.', ...show(start(4)) },
        { say: '5 players: 8 × 8 squares too. It is always 4 days, so 12 phases.', ...show(start(5)) },
      ],
    },
    {
      id: 'end', icon: '🏁', title: 'When the game ends', group: GROUPS.special,
      steps: [
        { say: 'Day 4, evening: the game is over. You have 6 ☀️ left, Asha has 1 ☀️.', ...pts(end, { bar: ['day', 'sun'] }), glow: [bar('sun')] },
        { say: 'Your 6 ☀️ give you 2 points more.', ...pts(end1, { bar: ['day', 'sun'] }), pops: [{ at: bar('sun'), text: `+${endBonus[0]}`, seat: 0 }], sum: `${end.scores[0]} + ${endBonus[0]} = ${end1.scores[0]}`, tone: 'good' },
        { say: 'The most points wins. Here both have 44: you share the first place.', ...pts(end1, { bar: ['day'] }) },
      ],
    },
    {
      id: 'team', icon: '🤝', title: '2 vs 2: play as a team', group: GROUPS.special, count: 'Points of each team',
      steps: [
        { say: 'You and Ravi are a team with one colour. Asha and Meera play against you.', ...pts(team, PHASES), glow: [sq('E3'), sq('C5'), sq('C3')] },
        { say: 'Your points are added. The most points wins. With equal points both teams win.', ...pts(team, PHASES), sum: `You ${team.scores[0]} + Ravi ${team.scores[2]} = ${points(team)[0]}` },
        { say: 'Your shadow does not darken Ravi’s 2. It goes on and darkens Asha’s 2.', ...pts(team, { ...PHASES, arrows: ['E3'] }), glow: [sq('C3'), sq('B3')] },
        { say: 'But everyone has their own ☀️ and pieces. You cannot grow Ravi’s 2 or use Ravi’s ☀️.', ...pts(team, PHASES), glow: [sq('C3')] },
        { say: 'If Ravi leaves, you play on alone and Ravi’s points still count. If you leave too, your team loses.', ...pts(team, PHASES) },
      ],
    },
  ],
  Board: DhoopScenes,
};

// a number never parts from its ☀️ at a line end
for (const c of game.cases) for (const s of c.steps) s.say = s.say.replace(/(\d) ☀️/g, '$1\u00a0☀️');

export default game;
