// Sadak Sprint, case by case. Every speed, place and tank comes from the game's own steps (boards/sprint.tsx)
import { gameOpt, PARTY_COLORS, SPRINT_CRUISE, SPRINT_FUEL_CAN, SPRINT_GAS, SPRINT_GRACE_MS, SPRINT_HIT, SPRINT_LENGTHS, type SprintMode } from '../../types';
import { BESIDE, car, carAt, drive, ENDS, free, GAS, grid, HALF, item, kmh, metres, NAMES, NITRO, PATH, POWER, press, road, row, side, speeds, SprintScenes, still, thing, type Controls, type SprintScene } from '../boards/sprint';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const SPEED = 'Speed in km/h';
const YOUR_SPEED = 'Faster and slower';
const POWERS = 'The other race: Super powers';
const gas: Controls = { gas: true };

/** a road as it is now, with everyone's speed */
const now = (scene: SprintScene) => ({ scene, score: speeds(scene) });
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
/** what a drive did to my speed: the sign flies to it */
const change = (from: SprintScene, to: SprintScene) => {
  const was = speeds(from);
  const is = speeds(to);
  const d = is[0] - was[0];
  const pops: LearnPop[] = [{ at: BESIDE, text: signed(d), seat: 0 }];
  return { scene: to, score: is, pops, sum: d ? `${was[0]} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${is[0]}` : undefined };
};

// the start with three players, and the first two seconds
const start = grid(3, { count: 3 });
const off = { ...drive(grid(3), 34, [gas, {}, {}]), count: 0 };
const mid = road([carAt(0, 1), carAt(2300, 2), carAt(-900, 0)]);
const END = SPRINT_LENGTHS.normal - HALF;
const line = road([carAt(END - 1500, 1, true), carAt(END - 2500, 0, true), carAt(END - 5400, 2)]);
// everyone spread over the whole race
const spread = road([carAt(0, 1), carAt(34_000, 2), carAt(-42_000, 0)]);
const won = drive(line, 9, [gas, gas, {}]);

// changing lanes
const cone = road([carAt(0, 1)], [thing('cone', 1950, 1), thing('cone', 5000, 0), thing('pit', 5000, 1)]);
const dodged = drive(cone, 13, [{ lane: 0 }]);
const twice = drive(dodged, 13, [{ lane: 2 }]);
const rows = road([carAt(0, 1)], [thing('cone', 1300, 0), thing('oil', 1300, 2), thing('pit', 3600, 1)]);

// Gas
const calm = road([carAt(0, 1), carAt(2600, 0)]);
const fast = drive(calm, 40, [gas]);
const over = drive(fast, 20, [gas]);
const eased = drive(over, 20, []);

// what lies on the road, always at full Gas beside Asha
const ride = (...items: Parameters<typeof thing>[]) => road([carAt(0, 1, true), carAt(0, 0, true)], items.map((i) => thing(...i)), { on: gas });
const atCone = ride(['cone', 2400, 1]);
const hitCone = drive(atCone, 'meet', [gas, gas]);
const backCone = drive(hitCone, 62, [gas, gas]);
const atPit = ride(['pit', 2400, 1]);
const hitPit = drive(atPit, 'meet', [gas, gas]);
const backPit = drive(hitPit, 68, [gas, gas]);
const both = road([carAt(0, 0, true)], [thing('pit', 1100, 0), thing('cone', 1100, 1)], { on: gas });
const tookCone = drive(both, 'meet', [{ gas: true, lane: 1 }]);
const atOil = ride(['oil', 1900, 1], ['cone', 3950, 1]);
const hitOil = drive(atOil, 'meet', [gas, gas]);
const stuck = drive(hitOil, 9, [{ gas: true, lane: 0 }, gas]);
const hitTwo = drive(stuck, 'meet', [{ gas: true, lane: 0 }, gas]);

// special cases
const near = road([carAt(0, 1, true)], [thing('cone', 420, 1)], { on: gas });
const late = drive(near, 'meet', [{ gas: true, lane: 0 }]);
const far = road([carAt(0, 1, true)], [thing('cone', 3400, 1)], { on: gas });
const early = drive(far, 11, [{ gas: true, lane: 0 }]);
const behind = road([carAt(0, 1, true), carAt(2700, 1)], [], { on: gas });
const inside = drive(behind, 32, [gas, {}]);
const through = drive(inside, 34, [gas, {}]);

// the end of a race: four cars near the line, Asha just over it
const finish = (cm: number, lane: number, step: number) => carAt(END + cm, lane, false, { tick: step, finish: cm < 0 ? null : step });
const over15 = { ends: undefined, list: true };
const home = road([finish(-2600, 1, 1240), finish(120, 0, 1240), finish(-59_500, 2, 1240), finish(-69_000, 1, 1240)], [], { ends: 15 });
const second = still(drive(home, 18), { ends: 14 });
const stopped = still(drive(home, 320), over15);
const onlyBots = still(second, { ...over15, bots: [2, 3] });
const tie = road([finish(60, 1, 1262), finish(60, 0, 1262), finish(-3300, 2, 1262)]);
const tieList = still(drive(tie, 24), { list: true });
const evenList = still(drive(road([finish(-2600, 1, 1240), finish(120, 0, 1240), finish(-62_000, 2, 1240), finish(-62_000, 1, 1240)]), 320), over15);

// someone leaves
const four = road([carAt(0, 1), carAt(2300, 0), carAt(2900, 2), carAt(-1000, 0)]);
const ravi = still(drive({ ...four, left: [2] }, 12), { left: [2] });
const meera = still(drive({ ...ravi, left: [2, 3] }, 12), { left: [2, 3], list: true });
const alone = still(meera, { left: [2, 3, 1], list: true });
const removed = still(alone, { list: undefined });

// Super powers
const inTank = (fuel: number, more = {}) => carAt(0, 1, true, { fuel, ...more });
const cans = road([carAt(0, 1, false, { fuel: 30 })], [thing('nitro', 1900, 0), thing('shield', 1900, 2), thing('turbo', 3700, 0), thing('jump', 3700, 1)], { powers: true });
const took = drive(cans, 'meet', [{ lane: 2 }]);
const tank = road([inTank(30)], [thing('nitro', 1500, 1), thing('nitro', 3900, 1)], { powers: true, on: gas });
const tank70 = drive(tank, 'meet', [gas]);
const tank100 = drive(tank70, 'meet', [gas]);
const burn = drive(tank100, 20, [{ nitro: true }]);
const empty = drive(burn, 60, [{ nitro: true }]);
const guard = road([inTank(30, { power: 'shield' })], [thing('cone', 3700, 1)], { powers: true, on: gas });
const guarded = drive(guard, 7, [{ gas: true, use: true }]);
const saved = drive(guarded, 'meet', [gas]);
const wasted = drive(road([inTank(30, { power: 'shield' })], [thing('cone', 21_900, 1)], { powers: true, on: gas }), 84, [{ gas: true, use: true }]);
const hop = road([inTank(30, { power: 'jump' })], [thing('pit', 1300, 1), thing('turbo', 3700, 1)], { powers: true, on: gas });
const flying = drive(hop, 8, [{ gas: true, use: true }]);
const above = drive(flying, 7, [gas]);
const rocket = road([carAt(0, 1, false, { fuel: 30, power: 'turbo' }), carAt(1600, 0)], [], { powers: true });
const boosted = drive(rocket, 32, [{ use: true }]);
const swap = road([inTank(30, { power: 'shield' })], [thing('jump', 1700, 1), thing('nitro', 3900, 1)], { powers: true, on: gas });
const better = drive(swap, 3, [{ gas: true, use: true }]);
const swapped = drive(swap, 'meet', [gas]);
const kept = drive(swapped, 'meet', [gas]);

const busy = road([carAt(0, 1)], [thing('cone', 900, 0), thing('oil', 2500, 1), thing('pit', 4150, 2), thing('cone', 4150, 0)]);
/** the metres of the two who did not get home */
const distances = (s: SprintScene) => `${Math.floor(s.cars[2].d / 100)} m > ${Math.floor(s.cars[3].d / 100)} m`;
/** Nitro in my tank, and what a drive did to it */
const fuel = (s: SprintScene) => s.cars[0].fuel;
const filled = (from: SprintScene, to: SprintScene) => {
  const d = fuel(to) - fuel(from);
  return { scene: to, score: [fuel(to)], pops: [{ at: BESIDE, text: signed(d), seat: 0 }], sum: `${fuel(from)} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${fuel(to)}` };
};

const cases: LearnCase<SprintScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'First over the line wins',
    group: GROUPS.basic,
    steps: [
      { say: 'You drive the red car. All cars start together after 3, 2, 1.', scene: start, glow: [car(0)] },
      { say: 'All drive on the same road at the same time. Nobody waits for a turn.', scene: off },
      { say: 'The number on a car is its place right now. Here you are 2nd.', scene: mid, glow: [car(0), car(1), car(2)] },
      { say: 'This line is the whole race, from the start to 🏁. The gold ring is you.', scene: spread, glow: [PATH] },
      { say: 'The first car over the line wins. You win!', scene: won, pops: [{ at: BESIDE, text: '🏆' }], tone: 'good' },
    ],
  },
  {
    id: 'lane',
    icon: '↔️',
    title: 'Change your lane',
    group: GROUPS.basic,
    steps: [
      { say: 'The road has 3 lanes. A cone stands in your lane. Get out of its way!', scene: cone, glow: [item(0)] },
      { say: 'Tap the side of the road where you want to go. Your car moves 1 lane.', scene: dodged, tap: side(0), tone: 'good' },
      { say: 'To move 2 lanes, tap 2 times.', scene: twice, tap: side(2), tone: 'good' },
      { say: 'In every row at least 1 lane is free. Look ahead and go there early.', scene: rows, glow: [free(0), free(1)] },
    ],
  },
  {
    id: 'gas',
    icon: '⏩',
    title: 'Hold Gas to go faster',
    group: GROUPS.basic,
    count: SPEED,
    steps: [
      { say: 'Your car drives by itself at 115 km/h. You do not have to press anything.', ...now(calm), glow: ['[data-kmh]'] },
      { say: 'Hold Gas: it goes faster and faster. After 2 seconds you drive 173.', ...change(calm, fast), tap: press(GAS), tone: 'good' },
      { say: 'In 1 second you now drive 48 metres and Asha only 32. So you pass her.', ...now(over), sum: `${(SPRINT_GAS * 20) / 100} − ${(SPRINT_CRUISE * 20) / 100} = 16 metres`, tone: 'good' },
      { say: 'Let go of Gas: after 1 second you are back at 115.', ...change(over, eased) },
    ],
  },
  {
    id: 'cone',
    icon: '🚧',
    title: 'You hit a cone',
    group: YOUR_SPEED,
    count: SPEED,
    steps: [
      { say: 'You and Asha drive 173. A cone stands in your lane.', ...now(atCone), glow: [item(0)] },
      { say: `You hit it. Of every 10 km/h only ${SPRINT_HIT.cone.keep} stay.`, ...change(atCone, hitCone), tone: 'bad' },
      { say: `Hold Gas: after 3 seconds you drive 173 again. But now Asha is ${metres(backCone)} metres ahead.`, ...change(hitCone, backCone), glow: [car(1)] },
    ],
  },
  {
    id: 'pit',
    icon: '🕳️',
    title: 'A hole is worse than a cone',
    group: YOUR_SPEED,
    count: SPEED,
    steps: [
      { say: 'This is a hole in the road.', ...now(atPit), glow: [item(0)] },
      { say: `You drive into it. Of every 10 km/h only ${SPRINT_HIT.pit.keep} stay.`, ...change(atPit, hitPit), tone: 'bad' },
      { say: `Back at 173, Asha is ${metres(backPit)} metres ahead. A cone costs you only ${metres(backCone)}.`, ...change(hitPit, backPit), glow: [car(1)] },
      { say: 'A hole in front of you, and the free lane is too far away. What now?', ...now(both), glow: [free(0)] },
      { say: 'Take the cone. You lose less speed than in the hole.', ...change(both, tookCone), tap: side(2) },
    ],
  },
  {
    id: 'oil',
    icon: '🛢️',
    title: 'Oil: your car spins',
    group: YOUR_SPEED,
    count: SPEED,
    steps: [
      { say: 'Oil in your lane, and a cone behind it.', ...now(atOil), glow: [item(0), item(1)] },
      { say: `Of every 10 km/h ${SPRINT_HIT.oil.keep} stay. But your car spins for 1 second.`, ...change(atOil, hitOil), tone: 'bad' },
      { say: 'You tap, but the car stays in its lane. Gas does nothing too. It only gets faster by itself.', ...change(hitOil, stuck), tap: side(0), tone: 'bad' },
      { say: 'So you hit the cone too. Oil is bad when more things come after it.', ...change(stuck, hitTwo), tone: 'bad' },
    ],
  },
  {
    id: 'late',
    icon: '⏰',
    title: 'Move early, not too late',
    group: GROUPS.special,
    count: SPEED,
    steps: [
      { say: 'The cone is still far away. Move now.', ...now(far), glow: [item(0)] },
      { say: 'You tap early. You pass the cone and lose nothing.', ...now(early), tap: side(0), tone: 'good' },
      { say: 'Here the cone is right in front of you, and you tap only now.', ...now(near), glow: [item(0)] },
      { say: 'A lane change takes a moment. Half of your car is still in the old lane: hit!', ...change(near, late), tap: side(0), tone: 'bad' },
    ],
  },
  {
    id: 'ghost',
    icon: '👻',
    title: 'Cars never hit each other',
    group: GROUPS.special,
    count: SPEED,
    steps: [
      { say: 'Asha drives in front of you, in your lane. You are faster.', ...now(behind), glow: [car(1)] },
      { say: 'You drive right through her car. Nobody can push you or block you.', ...now(inside) },
      { say: 'Nobody loses speed. Only cones, holes and oil slow you down.', ...now(through), tone: 'good' },
    ],
  },
  {
    id: 'start',
    icon: '🚥',
    title: 'With 2, 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: '2 players: one starts at each side of the road.', scene: grid(2, { count: 2 }), glow: [car(0), car(1)] },
      { say: '3 players: one car in every lane.', scene: grid(3, { count: 2 }), glow: [car(0), car(1), car(2)] },
      { say: '4 players: two cars share the middle lane. That is fine, cars cannot hit each other.', scene: grid(4, { count: 2 }), glow: [car(2), car(3)] },
      { say: 'All stand at the same line. Nobody can start too early.', scene: grid(4, { count: 0 }) },
    ],
  },
  {
    id: 'end',
    icon: '⏳',
    title: 'After the first car: 15 seconds',
    group: GROUPS.special,
    steps: [
      { say: `Asha is home first: she wins. Now all others have ${SPRINT_GRACE_MS / 1000} seconds.`, scene: home, glow: [ENDS] },
      { say: 'You get over the line in time. You are 2nd.', scene: second, tone: 'good' },
      { say: 'Once you are over the line you may leave. You keep your place.', scene: second, glow: [car(0)] },
      { say: 'The 15 seconds are over. Ravi and Meera are not home: who got further is better.', scene: stopped, glow: [row(2), row(3)], sum: distances(stopped) },
      { say: 'Are only computer players still driving? Then the race ends at once.', scene: onlyBots, glow: [row(2), row(3)] },
    ],
  },
  {
    id: 'tie',
    icon: '🤝',
    title: 'Two cars at the same moment',
    group: GROUPS.special,
    steps: [
      { say: 'You and Asha cross the line at the same moment.', scene: tie, glow: [car(0), car(1)] },
      { say: 'The same time is the same place: both are 1st and both win.', scene: tieList, glow: [row(0), row(1)], tone: 'good' },
      { say: 'Ravi comes next. He is 3rd, because 2 cars were faster.', scene: tieList, glow: [row(2)], sum: '2 cars + 1 = 3rd place' },
      { say: 'Not home when the time is over? There too, the same metres are the same place.', scene: evenList, glow: [row(2), row(3)] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves the race. His car stops there. All others drive on.', scene: ravi, glow: [car(2)] },
      { say: 'Who leaves comes last. Meera left later than Ravi, so she is above him.', scene: meera, glow: [row(3), row(2)] },
      { say: 'All others left? Then the race ends at once and you win.', scene: alone, glow: [row(0)], tone: 'good' },
      { say: 'But if the host removes the last other player, nobody wins.', scene: removed, glow: [car(1)] },
      { say: 'No internet? Your car drives by itself until you are back. After 90 seconds (60 if you play for coins) you are out.', scene: road([carAt(0, 1), carAt(2300, 0), carAt(-1000, 0)]), pops: [{ at: BESIDE, text: '📵' }] },
    ],
  },
  {
    id: 'room',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'Length: a Short race takes about 45 seconds, Normal 1 minute, Long 90 seconds.', scene: road([carAt(0, 1)], [], { lengths: true }) },
      { say: 'Road: on a Busy road the rows are closer together. You have less time to move.', scene: busy },
      { say: 'Race: Normal, or Super powers. There cans lie on the road and you get more buttons.', scene: cans, glow: [NITRO, POWER] },
    ],
  },
  {
    id: 'cans',
    icon: '🥫',
    title: 'Drive over a can',
    group: POWERS,
    steps: [
      { say: 'In this race cans lie on the road too. In a Normal race there are none.', scene: cans, glow: [item(0), item(1), item(2), item(3)] },
      { say: 'Drive over a can and it is yours. This Shield goes to your power button.', scene: took, tap: side(2), pops: [{ at: BESIDE, text: '🛡️' }], tone: 'good' },
      { say: '🛡️ Shield, 🦘 Jump and 🚀 Turbo wait on the power button. ⛽ Nitro goes into your tank.', scene: still(took), glow: [POWER, NITRO] },
    ],
  },
  {
    id: 'nitro',
    icon: '⛽',
    title: 'Nitro: the top speed',
    group: POWERS,
    count: 'Nitro in your tank',
    steps: [
      { say: 'You start with 30 in the tank. The blue line shows it.', scene: tank, score: [fuel(tank)], glow: [NITRO] },
      { say: `Every Nitro can gives you ${SPRINT_FUEL_CAN} more.`, ...filled(tank, tank70) },
      { say: 'One more can: only 30 fit in. The tank holds 100, not more.', ...filled(tank70, tank100) },
      { say: `Hold Nitro: you drive ${kmh(burn.cars[0].speed)} km/h, the top speed. 1 second takes 40 from the tank.`, ...filled(tank100, burn), tap: press(NITRO) },
      { say: 'The tank is empty: Nitro does nothing and you are back at 115. Look for the next can.', ...filled(burn, empty), tone: 'bad' },
    ],
  },
  {
    id: 'shield',
    icon: '🛡️',
    title: 'Shield: one hit costs nothing',
    group: POWERS,
    count: SPEED,
    steps: [
      { say: 'You have a Shield. A cone is coming.', ...now(guard), glow: [POWER, item(0)] },
      { say: 'Tap the power button: the Shield is on for 4 seconds.', ...now(guarded), tap: press(POWER) },
      { say: 'You hit the cone and lose nothing. Now the Shield is used up.', ...now(saved), pops: [{ at: BESIDE, text: '🛡️' }], sum: '173 − 0 = 173', tone: 'good' },
      { say: 'You hit nothing in 4 seconds? Then the Shield is gone too. So do not tap too early.', ...now(wasted), glow: [POWER], tone: 'bad' },
    ],
  },
  {
    id: 'jump',
    icon: '🦘',
    title: 'Jump: fly over everything',
    group: POWERS,
    count: SPEED,
    steps: [
      { say: 'A hole is very near and you have a Jump.', ...now(hop), glow: [POWER, item(0)] },
      { say: 'Tap the power button: your car flies for 1 second. Cones, holes and oil do nothing.', ...now(flying), tap: press(POWER), tone: 'good' },
      { say: 'But you fly over cans too: you do not get this Turbo.', ...now(above), glow: [item(1)], tone: 'bad' },
    ],
  },
  {
    id: 'turbo',
    icon: '🚀',
    title: 'Turbo: top speed for free',
    group: POWERS,
    count: SPEED,
    steps: [
      { say: 'You have a Turbo. Your road should be free now.', ...now(rocket), glow: [POWER] },
      { say: 'Tap the power button: top speed for 2 seconds. Your tank stays as it is.', ...change(rocket, boosted), sum: undefined, tap: press(POWER), tone: 'good' },
    ],
  },
  {
    id: 'swap',
    icon: '🔄',
    title: 'Only one power at a time',
    group: POWERS,
    steps: [
      { say: 'You have a Shield. A Jump lies in front of you.', scene: swap, glow: [POWER, item(0)] },
      { say: 'You take it: now you have the Jump and the Shield is gone. The new one always stays.', scene: swapped, glow: [POWER] },
      { say: 'Nitro is different: it goes into the tank and your Jump stays.', scene: kept, glow: [POWER, NITRO] },
      { say: 'A good trick: use the Shield first, then take the Jump. So you get both.', scene: better, glow: [POWER, item(0)], tone: 'good' },
    ],
  },
];

const game: LearnGame<SprintScene> = {
  kind: 'sprint',
  goal: 'Be the first car over the line. Do not hit anything on the road.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases,
  first: (config) => (gameOpt<SprintMode>(config, 'mode') === 'powers' ? 'cans' : undefined),
  Board: SprintScenes,
};

export default game;
