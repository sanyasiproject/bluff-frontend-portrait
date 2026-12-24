// Hissa, case by case. Every cut, piece and point is played by the game's own rules (boards/hissa.tsx)
import { gameOpt, HISSA_CUT_MS, HISSA_FIRST, HISSA_ROUNDS, HISSA_SECOND, HISSA_TILES, PARTY_COLORS_8 } from '../../types';
import { BUTTON, cell, cut, gap, heap, HissaScenes, letter, market, NAMES, pay, piece, points, row, signs, spot, take, tile, TOP, TURN, type HissaScene } from '../boards/hissa';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const NOW = 'Points now';
const END = 'Points at the end';
const FREE = 'Free split: piles, no knives';

/** a picture with everyone's points */
const show = (scene: HissaScene, more?: Partial<HissaScene>) => ({ scene: { ...scene, ...more }, score: points(scene) });
/** the next picture: every good whose points changed sends them to its player */
const play = (from: HissaScene, to: HissaScene, more?: Partial<HissaScene>) => ({ scene: { ...to, ...more }, pops: signs(from, to), score: points(to) });
/** only the baskets */
const count = (have: string[], more?: Partial<HissaScene>): HissaScene => market('m3 c1 o2 n1 b2', have, { only: 'baskets', turn: null, ...more });

// what gives points: the goods one after the other
const five = market('m3 c1 o2 n1 b2', ['', ''], { turn: null });
const both = ['m4 c1 o3', 'm2 c3'];
const total = count(both, { round: 4 });
const only = (paid: string) => ({ scene: { ...total, paid }, score: [0, 1].map((seat) => signs(count(['', '']), total, paid).filter((p) => p.seat === seat).reduce((a, p) => a + Number(p.text), 0)) });

// the first round: you cut, Asha chooses
const first = market('m2 c1 m1 o3 b2', ['', '']);
const knifed = { ...first, knives: [2] };
const done = cut(first, [2]);
const asha = take(done, 1);
const rest = take(asha, 0);

// the second round: Asha cuts, you choose
const second = cut(market('n2 o1 m1 b1 m1', ['m3 c1', 'o3 b2'], { cutter: 1, round: 2 }), [1]);
const mine = take(second, 0);
const hers = take(mine, 1);

const third = market('b2 c1 x n2 m1', ['m3 c1 o1 n2', 'm2 o3 b3'], { round: 3 });
const lastRound = count(['m5 c2 o3 n2 b1', 'm3 c4 o1 n1 b4'], { round: 6 });

const trio = (paid?: string) => count(['c3', 'c5', 'c1'], { paid, round: 3 });

// one basket of a new good against five of a good you lead
const small = cut(market('n1 m3 m2', ['m6 o2', 'c3 o3'], { cutter: 1, round: 2 }), [0]);
const onion = (you: number, her: number) => count([`o${you}`, `o${her}`], { round: 3 });
const equal2 = count(['b2', 'b2', 'b1'], { round: 2 });
const seconds = count(['b2', 'b4', 'b2'], { round: 3 });
const rotten = cut(market('n2 x m1 o1 m2', ['m3', 'o3 b2'], { cutter: 1, round: 2 }), [1]);
const eaten = take(rotten, 0);

// where to cut: 1 tile and 3, or 2 and 2
const four = market('m1 c2 o1 b3', ['', '']);
const uneven = take(take(cut(four, [0]), 1), 0);
const even = take(take(cut(four, [1]), 1), 0);

// 3 players
const six = market('m2 c1 o2 o1 n3 b1', ['', '', '']);
const three = cut(six, [1, 3]);
const three1 = take(three, 2);
const three2 = take(three1, 1);
const three3 = take(three2, 0);
const three4 = cut(market('c2 m1 b2 x n1 o1', ['m2 c1', 'n3 b1', 'o3'], { cutter: 1, round: 2 }), [1, 3]);

const slow = cut(market('c1 n2 b1 o2 m1', ['', '']), [2]);
const chance = market('o1 b3 m2 x c2 n1', ['', '', ''], { cutter: 1 });

// Ravi leaves
const stay = market('b1 n2 c1 m1 o1', ['o3 m2', 'c3 m1', 'o5 b2'], { round: 3 });
const goneRavi = { ...stay, out: [2] };
const his = market('m1 n2 c1 b2 o1 c1', ['o3 m2', 'c3 m1', 'o5 b2'], { round: 3, cutter: 2 });
const middle = cut({ ...his, cutter: 0, turn: 0 }, [1, 3]);
const spare = { ...take(middle, 0), out: [2], turn: 0 };
const nobody = { ...take(spare, 1), turn: null };

const tieEnd = count(['m5 c2 o4 n1', 'm3 c4 b4 n1', 'm1 o2 b1 n3'], { round: 6 });

// real strips
const REAL: Record<number, [strip: string, knives: number[]]> = {
  2: ['m2 c1 o3 x b2 n1 m1', [2]],
  3: ['c2 m1 n3 o1 b2 x m3 c1 o2', [2, 5]],
  4: ['b1 m2 c3 o2 n1 x m1 b3 c1 n2 o1 m3', [2, 5, 8]],
  5: ['o2 m1 n2 c1 b3 m2 x o1 c3 n1 b2 m3 x c2 o3', [2, 5, 8, 11]],
};
const real = (n: number) => ({ ...cut(market(REAL[n][0], Array(n).fill('')), REAL[n][1]), turn: null, only: 'strip' as const });

// 2 vs 2: you and Ravi, Asha and Meera
const four4 = ['m2 n2', 'm3', 'm2 c1', 'c3'];
const squad = count(four4, { teams: true, round: 2 });
const need = cut(market('m3 b1 n1 c1', four4, { teams: true, pooled: true, round: 2, cutter: 3 }), [0, 1, 2]);

// Free split
const loose = market('m2 c1 o3 b2 x', ['', ''], { free: true, piles: [-1, -1, -1, -1, -1], pile: 0 });
const pileA = { ...loose, piles: [0, -1, -1, 0, -1] };
const pileB = { ...loose, piles: [0, 1, 1, 0, 1], pile: 1 };
const heaps = cut(loose, '0 3|1 2 4');
const heaps1 = take(heaps, 0);
const heaps2 = take(heaps1, 1);

const cases: LearnCase<HissaScene>[] = [
  {
    id: 'goal',
    icon: '🧺',
    title: 'What gives you points',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'There are 5 goods: mango, chilli, onion, coconut, banana. This tile is 3 baskets of mango.', scene: five, glow: [tile(0)] },
      { say: 'You collect baskets. After some rounds you have 4 of mango, 1 of chilli and 3 of onion.', scene: { ...total, paid: '' }, glow: [row(0)], score: [0, 0] },
      { say: `Mango: you have the most baskets, so ${HISSA_FIRST} points. Asha is second: ${HISSA_SECOND} points.`, ...only('m'), pops: signs(count(['', '']), total, 'm') },
      { say: 'Chilli: Asha has the most, so 6 for her and 3 for you.', ...only('mc'), pops: signs(count(['', '']), total, 'c') },
      { say: 'Onion: only you have it. 6 for you, nothing for Asha.', ...only('mco'), pops: signs(count(['', '']), total, 'o'), sum: '6 + 3 + 6 = 15', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '🔪',
    title: 'You cut, Asha chooses',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'Every round has a new strip of tiles. This time you cut it. You have 1 knife.', ...show(first), glow: [TURN] },
      { say: 'Tap a gap between 2 tiles: the knife goes there. Tap it again to lift it.', ...show(knifed), tap: gap(2) },
      { say: 'Press Cut. Now there are 2 pieces, one for each of you.', ...show(done), tap: BUTTON, glow: [piece(0), piece(1)] },
      { say: 'Asha chooses first. She takes the right piece: onion and banana.', ...play(done, asha), sum: '6 + 6 = 12' },
      { say: 'The last piece goes to the one who cut. So mango and chilli are yours.', ...play(asha, rest), sum: '6 + 6 = 12', tone: 'good' },
    ],
  },
  {
    id: 'choose',
    icon: '👉',
    title: 'Asha cuts, you choose',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'Next round Asha cuts. So now you choose first.', ...show(second), glow: [piece(0), piece(1)] },
      { say: 'Tap a piece to see its points. Only 3, for banana: you have the most mango already.', ...show(second, { pick: 1 }), tap: gap(3), glow: ['.lxhs-gain'] },
      { say: 'The other one gives 9: 6 for coconut and 3 for onion.', ...show(second, { pick: 0 }), tap: gap(0), glow: ['.lxhs-gain'], sum: '6 + 3 = 9' },
      { say: 'Press Take. Now these baskets are yours.', ...play(second, mine), tap: BUTTON, tone: 'good' },
      { say: 'Asha cut, so she keeps the last piece. Now she is second in mango: 3 points.', ...play(mine, hers) },
    ],
  },
  {
    id: 'round',
    icon: '🔁',
    title: 'How the game goes',
    group: GROUPS.basic,
    count: NOW,
    steps: [
      { say: 'The one who cuts changes every round. Asha cut before, now you cut again.', ...show(third), glow: [TURN] },
      { say: 'All baskets stay. New ones are added, and the points are counted again after every piece.', ...show(third), glow: [row(0), row(1)] },
      { say: `2 players play ${HISSA_ROUNDS[2]} rounds. After the last one the most points wins.`, ...show(lastRound), glow: [TOP], tone: 'good' },
    ],
  },
  {
    id: 'three',
    icon: '🥇',
    title: '6 for the most, 3 for second',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: '3 players have chilli: Asha 5 baskets, you 3 and Ravi 1.', scene: trio(''), score: [0, 0, 0], glow: [0, 1, 2].map((s) => cell(s, 'c')) },
      { say: 'Asha has the most: 6 points. You are second: 3. Ravi is third and gets nothing.', ...play(count(['', '', '']), trio()) },
      { say: 'If you have 4, it is still 6 and 3. 1 basket more than the others is enough.', ...show(count(['c4', 'c5', 'c1'], { round: 3 })), glow: [cell(0, 'c'), cell(1, 'c')] },
    ],
  },
  {
    id: 'one',
    icon: '☝️',
    title: '1 basket can give 6 points',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'You choose. On the left is 1 basket of coconut, on the right 5 of mango.', ...show(small), glow: [piece(0), piece(1)] },
      { say: '5 baskets of mango look good. But you have the most mango already, so they give 0.', ...show(small, { pick: 1 }), tap: gap(1), glow: ['.lxhs-gain'], tone: 'bad' },
      { say: '1 basket of coconut gives 6: nobody else has any.', ...show(small, { pick: 0 }), tap: spot(0), glow: ['.lxhs-gain'] },
      { say: 'So look at the points the game shows you, not at the big numbers.', ...play(small, take(small, 0)), tap: BUTTON, tone: 'good' },
    ],
  },
  {
    id: 'pass',
    icon: '📈',
    title: 'Points go up and down',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Onion: Asha has 3 baskets and you 2. So 6 points for her and 3 for you.', ...show(onion(2, 3)), glow: [cell(0, 'o'), cell(1, 'o')] },
      { say: 'You take 2 more. Now you have the most: 3 points more for you, 3 less for Asha.', ...play(onion(2, 3), onion(4, 3)), tone: 'good' },
      { say: 'Then Asha takes 2 more: 5 against 4. Now you lose 3 points.', ...play(onion(4, 3), onion(4, 5)), tone: 'bad' },
      { say: 'You keep your baskets, but the points can change until the last round.', ...show(onion(4, 5)) },
    ],
  },
  {
    id: 'same',
    icon: '🤝',
    title: 'Equal baskets',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'You and Asha both have 2 baskets of banana. Both have the most: 6 for each.', ...show(equal2), glow: [cell(0, 'b'), cell(1, 'b')] },
      { say: 'Ravi has 1. He is next, so he still gets 3.', ...show(equal2), glow: [cell(2, 'b')] },
      { say: 'Asha takes 2 more, Ravi 1 more. Now you and Ravi are both second: 3 for each.', ...play(equal2, seconds), glow: [cell(0, 'b'), cell(2, 'b')] },
    ],
  },
  {
    id: 'spoiled',
    icon: '🤢',
    title: 'Spoiled tiles',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'This tile is spoiled. Every spoiled tile you take costs 2 points.', ...show(rotten), glow: [tile(1)] },
      { say: 'This piece is still the best: 6 for coconut, 2 less for the spoiled tile.', ...show(rotten, { pick: 0 }), tap: gap(0), glow: ['.lxhs-gain'], sum: '6 − 2 = 4' },
      { say: 'You take it. The spoiled tile stays with you until the end.', ...play(rotten, eaten), tap: BUTTON, sum: '6 + 6 − 2 = 10' },
      { say: '2 spoiled tiles cost 4. Your points can even be less than 0.', scene: count(['x2', 'o3 b2'], { round: 2 }), glow: [cell(0, 'x')], sum: '−2 − 2 = −4', tone: 'bad' },
    ],
  },
  {
    id: 'where',
    icon: '⚖️',
    title: 'Where to cut',
    group: GROUPS.points,
    count: NOW,
    steps: [
      { say: 'Nobody has a basket yet. So every good on this strip gives 6 points.', ...show(four), glow: [TURN] },
      { say: 'You put the knife here: 1 tile on the left, 3 tiles on the right.', ...show(four, { knives: [0] }), tap: gap(0) },
      { say: 'Asha chooses first, so she takes the big piece: 18 points. You get only 6.', ...play(four, uneven), tap: BUTTON, tone: 'bad' },
      { say: 'Better: cut so that both pieces are good.', scene: { ...four, knives: [1] }, glow: [tile(0), tile(1), tile(2), tile(3)] },
      { say: 'Whatever Asha takes now, 12 points are left for you.', ...play(four, even), tap: BUTTON, sum: '6 + 6 = 12', tone: 'good' },
    ],
  },
  {
    id: 'order',
    icon: '👥',
    title: 'Who chooses first',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: '3 players need 3 pieces, so there are 2 knives. This time you cut.', ...show(six, { knives: [1, 3] }) },
      { say: 'Asha comes after you, so she chooses first.', ...show(three), tap: BUTTON, glow: [TURN] },
      { say: 'Then Ravi chooses from the 2 pieces that are left.', ...play(three, three1), glow: [TURN] },
      { say: 'Ravi takes the middle one. The last piece is yours: you cut.', ...play(three1, three3), tone: 'good' },
      { say: 'Next round Asha cuts. Then Ravi chooses first, after him you, and Asha last.', ...show(three4), glow: [TURN] },
    ],
  },
  {
    id: 'start',
    icon: '🎲',
    title: 'Who starts',
    group: GROUPS.special,
    steps: [
      { say: 'The first one to cut is picked by chance. Here it is Asha. Then it goes round.', scene: chance, glow: [TURN] },
      { say: 'If you play again, the one who was last in the old game cuts first. Here it is Ravi.', scene: { ...chance, cutter: 2, turn: 2 }, glow: [TURN] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${HISSA_CUT_MS / 1000} seconds to cut.`, scene: { ...slow, pieces: null, taken: [], turn: 0 }, glow: [TURN] },
      { say: 'If they run out, the game cuts for you: pieces of about the same length.', scene: slow, glow: [piece(0), piece(1)] },
      { say: 'The room can have a timer for choosing too. When it runs out, the game takes a piece for you.', scene: take(small, 1) },
      { say: 'It looks for many baskets, not for points. This piece gives you 0. So better choose in time.', scene: take(take(small, 1), 0), tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'Ravi leaves the game. He takes no more pieces.', ...show(goneRavi, { only: 'baskets', turn: null }), glow: [row(2)] },
      { say: 'But his baskets still count: he has the most onion. So you stay second with 3 points.', ...show(goneRavi, { only: 'baskets', turn: null }), glow: [cell(0, 'o'), cell(2, 'o')] },
      { say: 'Now only 2 players are left. So you cut only 2 pieces, with 1 knife.', ...show(goneRavi, { knives: [2] }) },
      { say: 'At the end Ravi is below all who stayed, even with more points.', ...show(goneRavi, { only: 'baskets', turn: null, round: 6 }), glow: [row(2)] },
      { say: 'If Asha leaves too, the game ends at once and you win.', ...show(goneRavi, { only: 'baskets', turn: null, out: [1, 2] }), tone: 'good' },
    ],
  },
  {
    id: 'middle',
    icon: '🏃',
    title: 'Someone leaves in the middle',
    group: GROUPS.special,
    count: NOW,
    steps: [
      { say: 'It is Ravi’s turn to cut, but he leaves the game.', ...show(his), glow: [TURN] },
      { say: 'The next player cuts the same strip. That is you.', ...show(his, { out: [2], cutter: 0, turn: 0 }), glow: [TURN] },
      { say: 'Another time: you cut 3 pieces and Asha took one. Then Ravi leaves.', ...show(spare) },
      { say: 'You cut, so you may choose from the last 2 pieces.', ...show(spare, { pick: 1 }), tap: gap(2), glow: ['.lxhs-gain'] },
      { say: 'Nobody gets the piece that is left. It is the same if the cutter leaves.', ...play(spare, nobody), tap: BUTTON, glow: [piece(2)] },
    ],
  },
  {
    id: 'equal',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: END,
    steps: [
      { say: 'You and Asha both have 18 points. You share the first place: you both win.', ...show(tieEnd), glow: [row(0), row(1)], tone: 'good' },
      { say: 'Ravi has fewer points. He is third, there is no second place.', ...show(tieEnd), glow: [row(2)] },
    ],
  },
  {
    id: 'players',
    icon: '🔢',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `2 players: ${HISSA_TILES[2]} tiles, 1 knife, ${HISSA_ROUNDS[2]} rounds. Everyone cuts 3 times.`, scene: real(2) },
      { say: `3 players: ${HISSA_TILES[3]} tiles, 2 knives, ${HISSA_ROUNDS[3]} rounds. Everyone cuts 2 times.`, scene: real(3) },
      { say: `4 players: ${HISSA_TILES[4]} tiles, 3 knives, ${HISSA_ROUNDS[4]} rounds. Everyone cuts once.`, scene: real(4) },
      { say: `5 players: ${HISSA_TILES[5]} tiles, 4 knives, ${HISSA_ROUNDS[5]} rounds. Everyone cuts once.`, scene: real(5) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi are a team, Asha and Meera too. You have 2 baskets of mango, Ravi has 2.', scene: squad, glow: [cell(0, 'm'), cell(2, 'm')] },
      { say: 'The baskets of a team are counted together. Now you have the most mango: 4 against 3.', scene: { ...squad, pooled: true, paid: '' }, glow: [cell(0, 'm'), cell(1, 'm')], sum: '2 + 2 = 4' },
      { say: 'The points are for the team: 6 for mango, 3 for chilli, 6 for coconut.', scene: { ...squad, pooled: true }, glow: [pay(0, 'm'), pay(0, 'c'), pay(0, 'n')], sum: '6 + 3 + 6 = 15', tone: 'good' },
      { say: 'Your team has the most mango already. So take what the team does not have: banana.', scene: { ...need, pick: 1 }, glow: ['.lxhs-gain'] },
      { say: 'At the end the team with more points wins: 15 against 9. With equal points both teams win.', scene: { ...squad, pooled: true, round: HISSA_ROUNDS[4] }, glow: [row(0)], tone: 'good' },
      { say: 'If Ravi leaves, you play on alone. His baskets stay. If you leave too, your team loses.', scene: { ...squad, out: [2] }, glow: [row(2)] },
    ],
  },
  {
    id: 'free',
    icon: '🗂️',
    title: 'Make piles, no knives',
    group: FREE,
    count: NOW,
    steps: [
      { say: 'The room can choose Free split. Then you have no knife: you make piles A and B.', ...show(loose), glow: [letter(0), letter(1)] },
      { say: 'Pile A is on. Tap its tiles. They need not be side by side.', ...show(pileA), tap: spot(3) },
      { say: 'Tap B, then all other tiles. Every pile needs at least 1 tile.', ...show(pileB), tap: letter(1) },
      { say: 'Press Cut. Asha chooses first, as always.', ...show(heaps), tap: BUTTON, glow: [heap(0), heap(1)] },
      { say: 'She takes the left pile. The other is yours: 6 for chilli, 6 for onion, 2 less for the spoiled tile.', ...play(heaps, heaps2), sum: '6 + 6 − 2 = 10' },
    ],
  },
];

const game: LearnGame<HissaScene> = {
  kind: 'hissa',
  goal: 'Get the most baskets of a good: 6 points, second 3. The most points wins.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS_8[i] })),
  // the tiles come in again only for a new case
  cases: cases.map((c) => ({ ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, ...s.scene } })) })),
  first: (config) => (gameOpt<string>(config, 'split') === 'free' ? 'free' : undefined),
  Board: HissaScenes,
};

export default game;
