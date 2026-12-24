// Raat Bazaar, case by case. Every walk, opening and point is played by the game's own rules (boards/raatbazaar.tsx)
import { raatColor } from '../../games/raatbazaar/logic';
import { RAAT_LOCK_MS, RAAT_MINUTES } from '../../types';
import { chip, chipTap, CLOCK, DONE, market, NAMES, opened, pass, pay, place, points, RaatbazaarScenes, runner, send, sign, signs, stallsOf, stand, type RaatScene } from '../boards/raatbazaar';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const SO_FAR = 'Points so far';
const SETUP = 'Setup stalls';

/** a picture with everyone's points */
const show = (scene: RaatScene, more?: Partial<RaatScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** the picture after some minutes: the points of the new stalls fly to their owners */
const play = (from: RaatScene, to: RaatScene, more?: Partial<RaatScene>) => ({ scene: { ...to, ...more }, pops: signs(from, to), score: points(to) });
/** a sign that stays beside a stall */
const note = (name: string, text: string | number): LearnPop => ({ at: sign(name), text: String(text), tone: 'good' });
/** minutes of work done at a ×2 stall */
const half: LearnPop = { at: sign('6', '^'), text: '⚙️ 1/2', tone: 'good' };
const later = (s: RaatScene, minute: number): RaatScene => ({ ...s, minute });

const start = market();
const all = ['3', '7', '6', '7a', '3a'].map(place);

// the first market: your runners go to the 7 and the 6
const one = send(start, 0, '7');
const two = send(one, 0, undefined, '6');
const min1 = pass(two);
const min2 = pass(min1);
const min3 = pass(min2);
const here = stand(later(start, 2), ['7', 'Y', 'A', 'A']);
const goal = pass(send(here, 0, '7'));

// Asha plays too: her 7 and her 3; one stall is left
const busy = pass(send(two, 1, '7a', '3a'), 3);
const last = pass(send(busy, 0, '3'));
const full = pass(last);

/** the 7 opened in this minute, your runner beside it */
const sevenAt = (m: number) => opened(stand(later(start, m), ['7', '', '', '']), '7', m, 0);
const early = (m: number) => ({ scene: sevenAt(m), glow: [place('7')], sum: `7 × ${RAAT_MINUTES - m} = ${pay('7', m)}` });

// 1 lane to the 3, 1 lane to the 7
const fork = stand(opened(opened(opened(later(start, 5), '7', 3, 0), '6', 3, 0), '3a', 2, 1), ['low', '', '', '']);

// the 3 lies on the way to the 7
const walk1 = pass(send(stand(start, ['Y', '', '', '']), 0, '7'));
const stop = pass(send(walk1, 0, '3'));
const after = pass(send(stop, 0, '7'), 2);

// both want the 6
const want = send(send(start, 0, '6'), 1, '6');
const meet = pass(want, 2);
const three = pass([0, 1, 2].reduce((s, seat) => send(s, seat, '6'), market(3)), 3);
const odd = opened(stand(later(start, 5), ['7', '', '7', '']), '7', 5, 0, 1);

// Asha's 7: 3 lanes for you, 2 for her
const race = send(send(start, 0, '7a'), 1, '7a');
const race2 = pass(race, 2);
const race3 = pass(race2);

const pair = pass(send(start, 0, '7', '7'), 2);
const once = pass(pair);

const way = pass(two);
const turned = send(way, 0, undefined, '7a');
const halt = send(turned, 0, undefined, '');
const dot = send(halt, 0, undefined, 'low');

const closing = opened(opened(opened(opened(stand(later(start, 20), ['6', '7', '7a', 'A']), '7', 3, 0), '6', 8, 0), '7a', 3, 1), '3a', 9, 1);

const trio = opened(opened(opened(stand(later(market(3), 4), ['6', '7', '3a', '3a', '7a', '7a']), '6', 3, 0), '3a', 2, 1), '7a', 2, 2);
const over = opened(opened(stand({ ...trio, minute: 9 }, ['3', '7', '3a', 'top', '7a', 'low']), '7', 5, 0), '3', 9, 0);
const gone = { ...trio, runners: trio.runners.filter((r) => r.seat !== 2) };

// 2 vs 2: Ravi's gate is low, Meera's is top
const duo = opened(opened(stand(later({ ...market(4), teams: true }, 2), ['6', '3', '3a', 'A', '6', '7a', '7', 'top']), '7a', 2, 2), '7', 2, 3);
const mates = pass(send(send(duo, 0, '6'), 2, '6'));
const rivals0 = stand(duo, ['6', '3', '6', 'A', 'low', '7a', '7', 'top']);
const rivals = pass(send(send(rivals0, 0, '6'), 1, '6'));

// a ×2 stall
const twice = market(2, ['6']);
const there = stand(later(twice, 2), ['6', 'Y', 'A', 'A']);
const work1 = pass(send(there, 0, '6'));
const work2 = pass(work1);
const away = pass(send(work1, 0, '3'));
const back = pass(send(away, 0, '6'));
const back2 = pass(back, 2);
const rival1 = stand(work1, ['6', 'Y', '6', 'A']);
const rival2 = pass(send(rival1, 1, '6'));
const even = pass(send(send(stand(later(twice, 2), ['6', 'Y', '6', 'A']), 0, '6'), 1, '6'), 2);

const cases: LearnCase<RaatScene>[] = [
  {
    id: 'goal',
    icon: '🏮',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: SO_FAR,
    steps: [
      { say: 'This is a night market. Every gold box is a stall, and it is still closed.', scene: start, glow: all },
      { say: 'You are red. Your 2 runners Y1 and Y2 start at your gate. Asha is blue.', scene: start, glow: [runner(start, 0, 0), runner(start, 0, 1)] },
      { say: `A market lasts ${RAAT_MINUTES} minutes. The clock on top shows how many are left.`, ...show(here), glow: [CLOCK] },
      { say: 'Your runner opens this 7 in minute 3. It pays 7 points for every minute left.', ...play(here, goal), sum: `7 × 17 minutes = ${pay('7', 3)}`, tone: 'good' },
      { say: 'All these points come at once. The stall is yours. The most points at the end wins.', ...show(goal), glow: [place('7')] },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Tell your 2 runners where to go. Runner 1 is first: its line below is gold.', scene: { ...start, panel: true, steer: 0 }, glow: [chip(0)] },
      { say: 'Tap a stall. You see the shortest way, and below when it opens and what it pays.', scene: { ...one, panel: true, steer: 1 }, tap: place('7'), glow: [chip(0)] },
      { say: 'Now runner 2: tap another stall. Both have an order, so you are ready.', scene: { ...two, panel: true, steer: 1 }, tap: place('6'), glow: [chip(1)] },
      { say: 'Asha does the same with her runners. Nobody sees the other’s orders.', scene: { ...two, panel: true, steer: 1 }, glow: [runner(two, 1, 0), runner(two, 1, 1)] },
      { say: 'When all are ready, 1 minute is played: all runners walk at the same moment.', scene: { ...min1, panel: true, steer: 1 } },
    ],
  },
  {
    id: 'walk',
    icon: '👣',
    title: 'Walk first, then open',
    group: GROUPS.basic,
    count: SO_FAR,
    steps: [
      { say: 'Count the lanes to the 7: there are 2. A runner walks 1 lane in every minute.', ...show(two, { ways: [[0, 'Y', '3', '7']] }) },
      { say: 'Minute 1: they walk 1 lane. They go on by themselves, you need not tap again.', ...show(min1) },
      { say: 'Minute 2: they are there. But the stalls are still closed.', ...show(min2) },
      { say: 'Minute 3: they open them. Opening takes 1 minute too.', ...play(min2, min3), sum: '119 + 102 = 221', tone: 'good' },
      { say: 'So count the lanes and add 1. A stall 2 lanes away opens in minute 3.', ...show(min3), sum: '2 lanes + 1 = minute 3' },
    ],
  },
  {
    id: 'round',
    icon: '🗺️',
    title: 'How a market goes',
    group: GROUPS.basic,
    count: SO_FAR,
    steps: [
      { say: 'You opened the 7 and the 6, Asha the other 7 and a 3. Only this 3 is still closed.', ...show(last) },
      { say: 'You open it too. Now all stalls are open, so this market is over.', ...play(last, full), sum: '3 × 15 = 45', tone: 'good' },
      { say: 'If a stall stays closed, the market goes on until minute 20.', ...show(full), glow: [CLOCK] },
      { say: 'Then a new market starts with a new map. You keep your points.', scene: { ...start, real: 2 }, score: points(full) },
      { say: 'After 3 markets the game is over. Add the points of all 3: the most points wins.', scene: { ...start, real: 2 }, score: [811, 774], sum: '266 + 240 + 305 = 811', tone: 'good' },
    ],
  },
  {
    id: 'early',
    icon: '⏳',
    title: 'Early pays more',
    group: GROUPS.points,
    steps: [
      { say: 'You open this 7 in minute 3. 17 minutes are left, so it pays 119.', ...early(3) },
      { say: 'Open it 1 minute later: it pays 7 less.', ...early(4), tone: 'bad' },
      { say: 'In minute 10 only 10 minutes are left.', ...early(10), tone: 'bad' },
      { say: 'In minute 19 it pays for only 1 minute.', ...early(19), tone: 'bad' },
      { say: 'In minute 20 no minute is left. It opens, but it pays nothing.', ...early(20), tone: 'bad' },
    ],
  },
  {
    id: 'big',
    icon: '⚖️',
    title: 'The big number first',
    group: GROUPS.points,
    steps: [
      { say: 'Runner 1 is 1 lane from the 3 and 1 lane from the 7. Which one first?', scene: { ...fork, ways: [[0, 'low', '3'], [0, 'low', '7a']] } },
      { say: 'First the 3 in minute 7. Then the way to the 7 is long: it opens in minute 10.', scene: fork, pops: [note('3', pay('3', 7)), note('7a', pay('7a', 10))], sum: `${pay('3', 7)} + ${pay('7a', 10)} = ${pay('3', 7) + pay('7a', 10)}`, tone: 'bad' },
      { say: 'Or first the 7 in minute 7, then the 3 in minute 10. That is more.', scene: fork, pops: [note('7a', pay('7a', 7)), note('3', pay('3', 10))], sum: `${pay('7a', 7)} + ${pay('3', 10)} = ${pay('7a', 7) + pay('3', 10)}`, tone: 'good' },
      { say: 'Why? Every minute you wait, the 7 pays 7 less, but the 3 only 3 less.', scene: fork, glow: [place('7a')] },
    ],
  },
  {
    id: 'way',
    icon: '🛍️',
    title: 'A small stall on the way',
    group: GROUPS.points,
    count: SO_FAR,
    steps: [
      { say: 'Your runner is on its way to the 7. Now it is at this 3, but it will not open it.', ...show(walk1) },
      { say: 'A runner opens only the stall you sent it to. So you get only the 7.', ...show(walk1), sum: `7 × 17 = ${pay('7', 3)}` },
      { say: 'Tap this 3 first. Your runner is there already, so it opens in the next minute.', ...play(walk1, stop), tap: place('3'), sum: '3 × 18 = 54', tone: 'good' },
      { say: 'Then go on to the 7. It opens 1 minute later and pays only 7 less.', ...play(stop, after), tap: place('7'), sum: '54 + 112 = 166', tone: 'good' },
    ],
  },
  {
    id: 'split',
    icon: '🤝',
    title: 'Same stall, same minute',
    group: GROUPS.points,
    count: SO_FAR,
    steps: [
      { say: 'You and Asha both go to this 6. It is 2 lanes away for both of you.', ...show(want, { ways: [[0, 'Y', '3', '6'], [1, 'A', '3a', '6']] }) },
      { say: 'Both come in minute 2. So both open it in minute 3.', ...show(meet) },
      { say: 'It pays 102 points. You share them: 51 for each.', ...play(meet, pass(meet)), sum: '102 ÷ 2 = 51' },
      { say: 'If Ravi comes in the same minute too, 3 players share it.', scene: { ...three, film: undefined }, pops: signs(market(3), three), sum: '102 ÷ 3 = 34' },
      { say: 'This 7 pays 105. That cannot be shared evenly: 52 for each, 1 point is lost.', scene: odd, pops: signs(start, odd), sum: '52 + 52 + 1 = 105' },
    ],
  },
  {
    id: 'late',
    icon: '🏃',
    title: 'Asha is faster',
    group: GROUPS.points,
    count: SO_FAR,
    steps: [
      { say: 'Both want this 7. For you it is 3 lanes, for Asha only 2.', ...show(race, { ways: [[0, 'Y', '3', 'low', '7a'], [1, 'A', '3a', '7a']] }) },
      { say: 'Minute 2: Asha is there. Your runner is still 1 lane away.', ...show(race2) },
      { say: 'Minute 3: she opens it and gets all the points. You come too late and get nothing.', ...play(race2, race3), sum: '7 × 17 = 119', tone: 'bad' },
      { say: 'A stall opens only once. You never lose points you have, only time. Send your runner on.', ...show(race3) },
    ],
  },
  {
    id: 'twice',
    icon: '👯',
    title: 'Both your runners at one stall',
    group: GROUPS.points,
    count: SO_FAR,
    steps: [
      { say: 'You sent both runners to this 7. Runners never block each other.', ...show({ ...pair, film: undefined }) },
      { say: 'They open it together, but it pays only once.', ...play(pair, once), sum: '7 × 17 = 119', tone: 'bad' },
      { say: 'Better: send them 2 ways, one to the 7 and one to the 6.', scene: min3, pops: signs(min2, min3), sum: '119 + 102 = 221', tone: 'good' },
    ],
  },
  {
    id: 'change',
    icon: '✋',
    title: 'Change an order',
    group: GROUPS.special,
    steps: [
      { say: 'Your runners are on their way. In every minute you may send them somewhere else.', scene: { ...way, panel: true, steer: 0 } },
      { say: 'Tap the runner’s line below: now you send runner 2.', scene: { ...way, panel: true, steer: 1 }, tap: chipTap(1) },
      { say: 'Tap another stall. From here it walks to the other 7.', scene: { ...turned, panel: true, steer: 1 }, tap: place('7a'), glow: [chip(1)] },
      { say: 'Tap the same stall again, or Stop: the order is gone and the runner waits.', scene: { ...halt, panel: true, steer: 1 }, tap: place('7a'), glow: [chip(1)] },
      { say: 'You can also send it to a small dot. There is no stall, it just waits there.', scene: { ...dot, panel: true, steer: 1 }, tap: place('low') },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `For every minute you have ${RAAT_LOCK_MS / 1000} seconds. When all are ready, it goes on at once.`, scene: { ...one, panel: true, steer: 1, secs: 4, done: false }, glow: ['.lxrb-secs'] },
      { say: 'You want runner 2 to wait? Press Done. Without an order it stays where it is.', scene: { ...one, panel: true, steer: 1, secs: 2, done: true }, tap: DONE },
      { say: 'No order and no Done in time? Then the game sends runner 2 to a stall.', scene: { ...send(one, 0, undefined, '7'), panel: true, secs: 0, done: true }, glow: [chip(1)] },
      { say: 'It may even send both to the same stall, as here. So choose yourself.', scene: { ...send(one, 0, undefined, '7'), panel: true, secs: 0, done: true }, glow: [place('7')], tone: 'bad' },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: SO_FAR,
    steps: [
      { say: 'After minute 20 the market closes. The 3 is still closed, so nobody gets points for it.', ...show(closing), glow: [place('3')] },
      { say: 'A game has 3 markets. The room can also choose only 1.', scene: { ...start, real: 2 }, score: points(closing) },
    ],
  },
  {
    id: 'equal',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: 'Points at the end',
    steps: [
      { say: 'You and Asha both have 640 points. You share the first place: you both win.', scene: over, score: [640, 640, 512], tone: 'good' },
      { say: 'Ravi has fewer points. He is third, there is no second place.', scene: over, score: [640, 640, 512] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: SO_FAR,
    steps: [
      { say: 'Ravi plays too, he is green. He opened a 7. Now he leaves the game.', ...show(trio) },
      { say: 'His 2 runners go away. His open stall stays open.', ...show(gone) },
      { say: 'He keeps his points, but at the end he is below all who stayed.', ...show(gone) },
      { say: 'If Asha leaves too, the game ends at once and you win.', ...show({ ...gone, runners: gone.runners.filter((r) => r.seat === 0) }), tone: 'good' },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `2 players: ${stallsOf(2)} stalls. The map is fair: the ways from every gate are the same.`, scene: { ...start, real: 2 } },
      { say: `3 players: ${stallsOf(3)} stalls. Everyone has 2 runners and a gate.`, scene: { ...start, real: 3 } },
      { say: `4 players: ${stallsOf(4)} stalls, so there are fewer for each.`, scene: { ...start, real: 4 } },
      { say: `5 players: also ${stallsOf(5)} stalls. Big numbers are gone fast.`, scene: { ...start, real: 5 } },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are partners with one colour. The points of both are added.', scene: duo, glow: ['.lxrb-teams > :first-child'] },
      { say: 'You and Ravi open a stall together: your team gets all its points, but only once.', scene: mates, pops: signs(duo, mates), sum: '126 + 102 = 228', tone: 'good' },
      { say: 'If you and Asha open it together, the 2 teams share it.', scene: rivals, pops: signs(rivals0, rivals), sum: '102 ÷ 2 = 51' },
      { say: 'You cannot see Ravi’s orders. So do not run to the same stall.', scene: duo },
      { say: 'If Ravi leaves, you play on alone. His points stay with your team.', scene: { ...duo, runners: duo.runners.filter((r) => r.seat !== 2) } },
    ],
  },
  {
    id: 'setup',
    icon: '⚙️',
    title: '×2 stalls pay double',
    group: SETUP,
    count: SO_FAR,
    steps: [
      { say: 'The room can switch on Setup stalls. Then about 1 of 3 stalls has a ×2.', ...show(twice), glow: ['.rb-x2'] },
      { say: 'A ×2 stall needs 2 minutes of work, not 1. Your runner has worked 1 minute.', ...show(work1), pops: [half] },
      { say: 'After the second minute it opens and pays double.', ...play(work1, work2), sum: `6 × 2 × 16 = ${pay('6', 4, true)}`, tone: 'good' },
    ],
  },
  {
    id: 'away',
    icon: '🔧',
    title: 'Do not stop the work',
    group: SETUP,
    count: SO_FAR,
    steps: [
      { say: 'Your runner has worked 1 minute at the ×2 stall. 1 more is needed.', ...show(work1), pops: [half] },
      { say: 'Now you send it to the 3. The work is lost.', ...show(away), tap: place('3'), tone: 'bad' },
      { say: 'It comes back and must work 2 minutes again.', ...show(back), pops: [{ ...half, text: '⚙️ 0/2' }], tap: place('6') },
      { say: `The stall opens only in minute 7: ${pay('6', 7, true)} points, not ${pay('6', 4, true)}.`, ...play(back, { ...back2, film: undefined }), sum: `6 × 2 × 13 = ${pay('6', 7, true)}` },
    ],
  },
  {
    id: 'race',
    icon: '⚔️',
    title: 'Two players at one ×2 stall',
    group: SETUP,
    count: SO_FAR,
    steps: [
      { say: 'You have worked 1 minute here. Now Asha comes too and starts to work.', ...show(rival1), pops: [half] },
      { say: 'You are ready first, so you get all the points. Asha’s work is lost.', ...play(rival1, rival2), sum: `6 × 2 × 16 = ${pay('6', 4, true)}`, tone: 'good' },
      { say: 'If both start in the same minute, you are ready together and share it.', scene: { ...even, film: undefined }, pops: signs(rival1, even), sum: '192 ÷ 2 = 96' },
    ],
  },
];

const game: LearnGame<RaatScene> = {
  kind: 'raatbazaar',
  goal: 'Open stalls early: each pays its number for every minute left.',
  seats: NAMES.map((name, i) => ({ name, color: raatColor(i) })),
  // a new case starts with its runners in place
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  Board: RaatbazaarScenes,
};

export default game;
