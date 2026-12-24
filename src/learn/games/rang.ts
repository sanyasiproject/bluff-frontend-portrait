// Rang, case by case: every table is played by the server's rules in the board file, and checked against the server's own game
import { after, btn, cost, costs, DECK, HAND, left, mine, paint, RangScenes, rule, SEATS, sign, swapTo, table, TOP, who, type RangScene } from '../boards/rang';
import { GROUPS, type LearnGame } from '../types';

const POWER = 'Power cards';
const ANSWER = 'Answer a +2 or a +4';
const ROOM = 'Settings of the room';
/** the numbers beside the names: fewer is better */
const HELD = { count: 'Points left in hand', fewer: true } as const;

// how to play
const START = table('r5', ['r8 b5 g2 y7 rs', 'b1 b8 g3 y9 r4', 'r1 r2 g6 b3 yr']);
const END = table('b3 r8 g8', ['b8', 'b1 g3', 'r1 r2 g6'], { called: [0] });
const MATCH = table('r5', ['r9 b5 g2 ys W', 'b1 b7 g3', 'r1 r2 y4']);
const NONE = table('r5', ['b2 g7 y3', 'r9 b8 g3', 'r2 g4'], { deck: 'r1' });
const NONE2 = { ...NONE, deck: ['g4'] };
const LAST = table('r2', ['r7 b4', 'r1 g9 y6', 'b1 y1 g3'], { deck: 'g8 y2' });

// power cards
const SKIP = table('b3', ['bs r9 g1', 'b1 r4', 'rs g8 y2', 'y5 g6']);
const SKIP2 = table('g4', ['gs b6 y1', 'g9 r3 b2']);
const TURN = table('y6', ['yr b8 g2', 'r1 g5', 'b4 y1 g7', 'gr b9 r6']);
const TURN2 = table('r3', ['rr g8 b1', 'r9 y3 b2']);
const TWO = table('g4', ['gp r1 b6', 'r3 y9 b5', 'y2 r8 b1'], { deck: 'b9 y4' });
const HIT = table('b3', ['r1 b6 g7', 'r3 y9', 'bp y2 r8'], { turn: 2, deck: 'g5 y1' });
const WILD = table('b7', ['W r3 r6 g2', 'y1 b9', 'g4 y8 r5']);
const FOUR = table('g9', ['F y2 y8 b1', 'r1 b3 g7', 'y4 r6'], { deck: 'r2 b8 y5 g1' });

const basic: LearnGame<RangScene>['cases'] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'First with no cards wins',
    group: GROUPS.basic,
    steps: [
      { say: 'Everyone holds cards. Put yours down one by one. The first player with no cards wins!', scene: after(START), glow: [HAND] },
      { say: 'Later in the game: you have one card left, a blue 8. It fits on the green 8. Play it!', scene: after(END), glow: [mine('b8'), TOP] },
      { say: 'No cards left: you win, and the game is over at once!', scene: after(END, 'b8'), tap: mine('b8'), tone: 'good' },
    ],
  },
  {
    id: 'match',
    icon: '🎨',
    title: 'Which card fits?',
    group: GROUPS.basic,
    steps: [
      { say: 'On your turn you put one card on the top card. Here the top card is a red 5.', scene: after(MATCH), glow: [TOP] },
      { say: 'The same colour fits. Your red 9 is red too.', scene: after(MATCH), glow: [mine('r9'), TOP] },
      { say: 'The same number fits. Your blue 5 is a 5 too.', scene: after(MATCH), glow: [mine('b5'), TOP] },
      { say: 'A black card always fits. The green 2 and the yellow card do not fit now, so they are dark.', scene: after(MATCH), glow: [mine('W')] },
      { say: 'You play the blue 5. Now blue counts: Asha needs a blue card, a 5 or a black card.', scene: after(MATCH, 'b5'), tap: mine('b5') },
    ],
  },
  {
    id: 'pick',
    icon: '🃏',
    title: 'No card fits? Pick one',
    group: GROUPS.basic,
    steps: [
      { say: 'The top card is a red 5. You have no red card, no 5 and no black card.', scene: after(NONE), glow: [TOP, HAND] },
      { say: 'So one card is picked for you from the deck. It is a red 1, and it fits!', scene: after(NONE, 'auto'), glow: [mine('r1')], pops: [sign(0, '+1')] },
      { say: 'You may play it at once. Or tap “Pass” and keep it.', scene: after(NONE, 'auto', 'r1'), tap: mine('r1') },
      { say: 'And if the new card does not fit? Then you keep it, your turn is over and Asha plays.', scene: after(NONE2, 'auto', 'auto'), glow: [mine('g4')], pops: [sign(0, '+1')] },
    ],
  },
  {
    id: 'last',
    icon: '📢',
    title: '2 cards left? Say “Last card”',
    group: GROUPS.basic,
    steps: [
      { say: 'You have 2 cards and it is your turn. After this move only one is left.', scene: after(LAST), glow: [HAND] },
      { say: 'First tap “Last card”. It tells everybody: I am almost done!', scene: after(LAST, 'last'), tap: btn('last') },
      { say: 'Then play your card. Now you are safe.', scene: after(LAST, 'last', 'r7'), tap: mine('r7') },
      { say: 'Asha plays a red 1, Ravi a blue 1. Your blue 4 fits!', scene: after(LAST, 'last', 'r7', 'r1', 'b1'), glow: [mine('b4'), TOP] },
      { say: 'You win! But if you forget to say “Last card”, you can be caught and must pick 2 cards.', scene: after(LAST, 'last', 'r7', 'r1', 'b1', 'b4'), tap: mine('b4'), tone: 'good' },
    ],
  },
];

const power: LearnGame<RangScene>['cases'] = [
  {
    id: 'skip',
    icon: '🚫',
    title: 'Skip: the next player waits',
    group: POWER,
    steps: [
      { say: 'This sign is a Skip. It fits here because it is blue. Asha is next.', scene: after(SKIP), glow: [mine('bs'), who(1)] },
      { say: 'You play it. Asha misses a turn, and Ravi plays.', scene: after(SKIP, 'bs'), tap: mine('bs'), glow: [who(2)], pops: [sign(1, '🚫')] },
      { say: 'The same sign fits too: Ravi puts a red Skip on your blue one. Meera misses a turn.', scene: after(SKIP, 'bs', 'rs'), glow: [TOP], pops: [sign(3, '🚫')] },
      { say: 'Only 2 players? Then a Skip is even better.', scene: after(SKIP2), glow: [mine('gs')] },
      { say: 'Asha misses a turn, so you play again at once.', scene: after(SKIP2, 'gs'), tap: mine('gs'), pops: [sign(1, '🚫')] },
    ],
  },
  {
    id: 'reverse',
    icon: '🔄',
    title: 'Reverse: play turns round',
    group: POWER,
    steps: [
      { say: 'Play goes round the table. After you comes Asha, then Ravi, then Meera.', scene: { ...after(TURN), way: true }, glow: [mine('yr'), who(1)] },
      { say: 'You play the Reverse and it turns round. Now Meera is next, not Asha.', scene: { ...after(TURN, 'yr'), way: true }, tap: mine('yr'), glow: [who(3)] },
      { say: 'Meera plays a Reverse too. It turns again, and you play next.', scene: { ...after(TURN, 'yr', 'gr'), way: true }, glow: [HAND] },
      { say: 'With only 2 players a Reverse works like a Skip.', scene: after(TURN2), glow: [mine('rr')] },
      { say: 'Asha misses a turn and you play again.', scene: after(TURN2, 'rr'), tap: mine('rr'), pops: [sign(1, '🚫')] },
    ],
  },
  {
    id: 'plus2',
    icon: '✌️',
    title: '+2: the next player picks 2',
    group: POWER,
    steps: [
      { say: 'Your green +2 fits on green. It hits the next player: Asha.', scene: after(TWO), glow: [mine('gp'), who(1)] },
      { say: 'You play it. Now 2 cards wait for Asha.', scene: after(TWO, 'gp'), tap: mine('gp'), glow: [DECK] },
      { say: 'Asha picks 2 cards and misses a turn. Ravi plays.', scene: after(TWO, 'gp', 'pick'), sum: '3 + 2 = 5 cards', glow: [left(1), who(2)], pops: [sign(1, '+2')] },
      { say: 'Now Ravi plays a +2 on you, and you cannot answer. Tap “Pick 2”.', scene: after(HIT, 'bp'), glow: [btn('pick')] },
      { say: 'You pick 2 cards and miss a turn. Asha plays.', scene: after(HIT, 'bp', 'pick'), tap: btn('pick'), sum: '3 + 2 = 5 cards', pops: [sign(0, '+2')] },
    ],
  },
  {
    id: 'wild',
    icon: '🌈',
    title: 'Wild: you name the colour',
    group: POWER,
    steps: [
      { say: 'You have no blue card and no 7. But the black Wild fits on every card.', scene: after(WILD), glow: [mine('W')] },
      { say: 'Now choose the next colour. You hold two red cards, so red is good for you.', scene: { ...after(WILD), ask: 'color' }, tap: mine('W'), glow: [paint('r')] },
      { say: 'You choose red. Asha now needs a red card or a black one.', scene: after(WILD, 'W>r'), tap: paint('r'), glow: [TOP] },
    ],
  },
  {
    id: 'plus4',
    icon: '💥',
    title: '+4: the strongest card',
    group: POWER,
    steps: [
      { say: 'The black +4 does two things: you choose the colour, and the next player picks 4.', scene: after(FOUR), glow: [mine('F')] },
      { say: 'You play it and choose the colour. You hold two yellow cards.', scene: { ...after(FOUR), ask: 'color' }, tap: mine('F'), glow: [paint('y')] },
      { say: 'Yellow counts now, and 4 cards wait for Asha.', scene: after(FOUR, 'F>y'), tap: paint('y'), glow: [DECK, TOP] },
      { say: 'Asha picks 4 cards and misses a turn. Ravi plays.', scene: after(FOUR, 'F>y', 'pick'), sum: '3 + 4 = 7 cards', glow: [left(1), who(2)], pops: [sign(1, '+4')] },
      { say: 'Be careful: play a +4 only if you have no card of the colour in play. Else you can be caught.', scene: after(FOUR), glow: [TOP, HAND] },
    ],
  },
];

// answers to a +2 or a +4
const PAIR = table('r3', ['bp g4 y9', 'F r2 b6 g1', 'rp g5 y3'], { turn: 2, deck: 'b8 y7 r4 g9 b1 y2 r6 g3 b2' });
const FOURS = table('r6', ['bp F W', 'b5 y1', 'F r8 y3'], { turn: 2 });
const LIE = table('b6', ['r5 g6 y8', 'g3 r1 b9', 'F b2 r9 y4'], { turn: 2, deck: 'b1 g8 y7 r3 g2' });
const FAIR = table('g8', ['b5 r2 g4', 'g1 y3', 'F r3 y7 b1'], { turn: 2, deck: 'y2 r6 b9 g5 r8 y4 b3' });
const CHAIN = table('g8', ['b5 r2 g4', 'gp y1 b3', 'F r3 y7'], { turn: 1, deck: 'y2 r6 b9 g5 r8 y4 b2' });

const answer: LearnGame<RangScene>['cases'] = [
  {
    id: 'stack',
    icon: '➕',
    title: 'Put your +2 or +4 on top',
    group: ANSWER,
    steps: [
      { say: 'Ravi plays a +2 on you. You hold a +2 too, so you need not pick!', scene: after(PAIR, 'rp'), glow: [mine('bp')] },
      { say: 'You put your +2 on top, any colour will do. Now 4 cards wait for Asha.', scene: after(PAIR, 'rp', 'bp'), tap: mine('bp'), sum: '2 + 2 = 4', glow: [DECK] },
      { say: 'Asha puts a +4 on top and chooses green. Now 8 cards wait for Ravi.', scene: after(PAIR, 'rp', 'bp', 'F>g'), sum: '4 + 4 = 8', glow: [DECK] },
      { say: 'Ravi has no +4. So Ravi picks all 8 cards and misses a turn. You play.', scene: after(PAIR, 'rp', 'bp', 'F>g', 'pick'), sum: '2 + 8 = 10 cards', glow: [left(2)], pops: [sign(2, '+8')] },
      { say: 'On a +4 your +2 does not help, and a Wild does not help. Only your own +4 fits.', scene: after(FOURS, 'F>g'), glow: [TOP, mine('F')] },
    ],
  },
  {
    id: 'caught',
    icon: '⚖️',
    title: 'Challenge a +4: you are right',
    group: ANSWER,
    steps: [
      { say: 'Blue was in play. Ravi plays a +4 on you. That is fair only if Ravi has no blue card.', scene: after(LIE, 'F>r'), glow: [btn('doubt')] },
      { say: 'You tap “Challenge”. Ravi does have a blue card: caught!', scene: { ...after(LIE, 'F>r'), show: { 2: 'b2' } }, tap: btn('doubt'), tone: 'good' },
      { say: 'Ravi takes the +4 back and picks 4 more cards. You pick nothing.', scene: after(LIE, 'F>r', 'doubt'), sum: '3 + 1 + 4 = 8 cards', glow: [left(2)], pops: [sign(2, '+5')] },
      { say: 'It is your turn. The blue 6 is back on top, but Ravi’s red stays. So a red card or a 6 fits.', scene: after(LIE, 'F>r', 'doubt'), glow: [TOP, mine('r5'), mine('g6')] },
    ],
  },
  {
    id: 'fair',
    icon: '😬',
    title: 'Challenge a +4: you are wrong',
    group: ANSWER,
    steps: [
      { say: 'Green was in play. Ravi plays a +4 on you. You think: Ravi does have a green card!', scene: after(FAIR, 'F>b'), glow: [btn('doubt')] },
      { say: 'Wrong: Ravi has no green card. You pick 6 cards, not 4, and miss a turn.', scene: { ...after(FAIR, 'F>b', 'doubt'), show: { 2: '*' } }, tap: btn('doubt'), sum: '3 + 6 = 9 cards', pops: [sign(0, '+6')], tone: 'bad' },
      { say: 'Not sure? Then do not challenge. Tap “Pick 4” and you pick only 4.', scene: after(FAIR, 'F>b', 'pick'), sum: '3 + 4 = 7 cards', pops: [sign(0, '+4')] },
      { say: 'Here Ravi put the +4 on Asha’s +2. A +4 on top of a +2 or +4 cannot be challenged.', scene: after(CHAIN, 'gp', 'F>b'), glow: [btn('pick')] },
    ],
  },
];

// the points at the end
const OUT = table('r4', ['r7 b3 gs yp W', 'r6'], { turn: 1, called: [1] });
const DONE = table('r9', ['b4 g5', 'rp', 'gs y3', 'W r8'], { turn: 1, called: [1] });
const SAME = table('r9', ['b4 g5', 'rp', 'gs y3', 'bp b1 g2'], { turn: 1, called: [1] });
/** everyone's points when Asha has gone out */
const points = (t: typeof DONE) => t.hands.map((h, i) => (i === 1 ? 0 : cost(h)));

const count: LearnGame<RangScene>['cases'] = [
  {
    id: 'values',
    icon: '🔢',
    title: 'What your last cards cost',
    group: GROUPS.points,
    ...HELD,
    steps: [
      { say: 'Asha plays her last card and wins. Now the cards you still hold cost you points.', scene: after(OUT, 'r6'), score: [0, 0], glow: [HAND] },
      { say: 'A number card costs its number. The red 7 and the blue 3 cost 10.', scene: after(OUT, 'r6'), score: [cost('r7 b3'), 0], sum: '7 + 3 = 10', pops: costs('r7 b3') },
      { say: 'Skip, Reverse and +2 cost 20 each.', scene: after(OUT, 'r6'), score: [cost('r7 b3 gs yp'), 0], sum: '10 + 20 + 20 = 50', pops: costs('gs yp') },
      { say: 'Every black card costs 50! So play your black cards before the end.', scene: after(OUT, 'r6'), score: [cost('r7 b3 gs yp W'), 0], sum: '50 + 50 = 100', pops: costs('W') },
    ],
  },
  {
    id: 'places',
    icon: '🏆',
    title: 'Who wins',
    group: GROUPS.points,
    ...HELD,
    steps: [
      { say: 'Asha has one card left, a +2, and it fits. Will Ravi have to pick 2 cards?', scene: { ...after(DONE), show: { 1: 'rp' } }, glow: [who(1)] },
      { say: 'No. Asha has no cards left and wins at once. After that nobody picks any more.', scene: after(DONE, 'rp'), score: points(DONE), glow: [who(1)] },
      { say: 'The others are placed by their points. Few points are good: you are 2nd with 4 + 5 = 9.', scene: { ...after(DONE, 'rp'), places: true, show: { 2: '*', 3: '*' } }, score: points(DONE), sum: '9 < 23 < 58' },
      { say: 'Meera holds a Wild and a red 8. That is the most, so Meera is last and loses.', scene: { ...after(DONE, 'rp'), places: true, show: { 2: '*', 3: '*' } }, score: points(DONE), sum: '50 + 8 = 58', glow: [who(3)], tone: 'bad' },
      { say: 'Equal points share a place. Here Ravi and Meera both have 23: both are last.', scene: { ...after(SAME, 'rp'), places: true, show: { 2: '*', 3: '*' } }, sum: '20 + 3 = 20 + 1 + 2', glow: [who(2), who(3)] },
    ],
  },
];

// special cases
const LAST2 = table('r2', ['r7 b4', 'r1 g9 y6', 'rp y1 g3'], { deck: 'g8 y2 b9 r3 y5' });
const AGAIN = table('b1', ['b4', 'r9 y3', 'bp g6 r2'], { turn: 2, called: [0], deck: 'g8 y2 b9' });
const KEEP = table('r5', ['b2 r7 y3', 'r9 b8 g3', 'r2 y1'], { deck: 'g4 b9' });
const EMPTY = table('b1 g4 y4 y9 r9 r5', ['b2 g7 y3', 'r2 g6', 'r1 b8'], { deck: '' });
const STUCK = table('y8', ['b2 g5', 'r3', 'r1 b4 g2'], { deck: '' });
const EVEN = table('y8', ['b2 g5', 'r3 r9', 'r1 b4 g2'], { deck: '' });
const GOES = table('b3', ['r4 g2 b8', 'bp b5 r7', 'g9 y2', 'b6 y7 r1'], { turn: 1 });
const PAIR2 = table('b3', ['r4 g2 b8', 'b5 r7']);
const FULL = table('g6', ['g1 r3 b4 b9 y0 ys W', 'b1 r4 g2 y5 rs g8 bp', 'b7 g3 y2 r5 r6 gr y1', 'y3 g5 r8 b2 g7 F yp']);
const EIGHT = table('g6', ['g1 r3 b4 b9 y0 ys W', ...Array.from({ length: 7 }, () => 'b1 r4 g2 y5 rs g8 bp')], { turn: 3 });

const special: LearnGame<RangScene>['cases'] = [
  {
    id: 'forgot',
    icon: '🙊',
    title: 'You forget “Last card”',
    group: GROUPS.special,
    steps: [
      { say: 'You played with 2 cards left and forgot to say “Last card”. Quick, you can still tap it!', scene: after(LAST, 'r7'), glow: [btn('last')] },
      { say: 'Too late: Asha has played. Now you are caught.', scene: after(LAST, 'r7', 'r1'), glow: [who(1)], pops: [sign(0, '🙊')], tone: 'bad' },
      { say: 'On your next turn you pick 2 cards and cannot play.', scene: after(LAST, 'r7', 'r1', 'b1', 'auto'), sum: '1 + 2 = 3 cards', pops: [sign(0, '+2')], tone: 'bad' },
      { say: 'Does a +2 wait for you too? Then you pick both: 2 for that and 2 for forgetting.', scene: after(LAST2, 'r7', 'r1', 'rp', 'auto'), sum: '1 + 2 + 2 = 5 cards', pops: [sign(0, '+4')], tone: 'bad' },
      { say: 'You said it, but then a +2 hits you and you have 3 cards? Next time you must say it again.', scene: after(AGAIN, 'bp', 'pick'), sum: '1 + 2 = 3 cards', pops: [sign(0, '+2')] },
    ],
  },
  {
    id: 'choose',
    icon: '🤔',
    title: 'A card fits, but you keep it',
    group: GROUPS.special,
    steps: [
      { say: 'Your red 7 fits. But you may also pick a card and keep the 7 for later.', scene: after(KEEP), glow: [mine('r7'), DECK] },
      { say: 'You tap the deck and pick a green 4. You could still play the red 7 now.', scene: after(KEEP, 'pick'), tap: DECK, pops: [sign(0, '+1')] },
      { say: 'But you need not play. You tap “Pass”, and it is Asha’s turn.', scene: after(KEEP, 'pick', 'pass'), tap: btn('pass'), glow: [who(1)] },
    ],
  },
  {
    id: 'empty',
    icon: '♻️',
    title: 'The deck is empty',
    group: GROUPS.special,
    steps: [
      { say: 'You must pick a card, but the deck is empty. The pile has 6 cards.', scene: { ...after(EMPTY), counts: true }, glow: [DECK] },
      { say: 'The top card stays. The other 5 are shuffled and are the new deck. You pick one of them.', scene: { ...after(EMPTY, 'auto'), counts: true }, sum: '5 − 1 = 4 cards left', glow: [DECK], pops: [sign(0, '+1')] },
      { say: 'Here nothing is left to pick, and no card fits. Everybody passes.', scene: { ...after(STUCK), counts: true }, glow: [DECK, TOP] },
      { say: 'When everyone has passed, the game ends. The fewest cards win: Asha has only one.', scene: { ...after(STUCK, 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'), counts: true, show: { 1: '*' } }, glow: [who(1)] },
      { say: 'Two players with the fewest cards? Fewer points win: your 7 beats Asha’s 12.', scene: { ...after(EVEN, 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'), counts: true, show: { 1: '*' } }, sum: '2 + 5 < 3 + 9', tone: 'good' },
    ],
  },
  {
    id: 'slow',
    icon: '⏱',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: 'With a turn timer you have 15, 30 or 45 seconds for a move. Coin tables always have one.', scene: { ...after(MATCH), clock: '0:03' }, glow: ['[data-clock]'] },
      { say: 'Too slow? The game makes a move for you. It also says “Last card” for you.', scene: after(MATCH, 'r9'), glow: [TOP] },
      { say: 'Too slow 2 times in a row? Then you get only 8 seconds, until you play yourself again.', scene: { ...after(MATCH), clock: '0:08' }, glow: ['[data-clock]'], tone: 'bad' },
    ],
  },
  {
    id: 'leaves',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha plays a +2 on Ravi. But now Ravi leaves the game.', scene: after(GOES, 'bp'), glow: [who(2)] },
      { say: 'Ravi loses. The +2 is gone, Ravi’s cards go under the deck, and Meera plays next.', scene: after(GOES, 'bp', 'leave:2'), glow: [who(3)], pops: [{ at: who(2), text: '🚪' }] },
      { say: 'Only 2 players, and Asha leaves? Then you win.', scene: after(PAIR2, 'leave:1'), pops: [{ at: who(1), text: '🚪' }], tone: 'good' },
      { say: 'But if the host removes Asha and only you are left, the game stops. Nobody wins.', scene: after(PAIR2, 'kick:1'), pops: [{ at: who(1), text: '🚪' }] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 people can play. Everyone gets 7 cards. The rest are the deck.', scene: { ...after(FULL), counts: 79 }, sum: '108 − 4 × 7 − 1 = 79', glow: [DECK] },
      { say: 'The first card on the pile is always a number card. The game picks who starts, by luck.', scene: { ...after({ ...FULL, turn: 2 }), counts: 79 }, glow: [TOP, who(2)] },
      { say: 'With 6, 7 or 8 players there are two decks: 2 × 108 = 216 cards.', scene: { ...after(EIGHT), counts: 159 }, sum: '216 − 8 × 7 − 1 = 159', glow: [DECK] },
    ],
  },
];

// what the host can set
const MORE = table('r5', ['b2 g7', 'r9 b8 g3', 'r2 g4'], { rules: { picks: 3 }, deck: 'g1 b1 r8 y6' });
const SWAP = table('r3', ['r7 g2 b9 y5', 'g1 g4 b6', 'y2'], { rules: { swap: true } });
const ZERO = table('r3', ['r0 b1', 'g1 g4 b6 y8', 'y2 y5'], { rules: { swap: true } });
const DOUBLE = table('y4', ['r4 b4 g4 r9 y2', 'r1 y7 g3', 'b3 g9'], { rules: { doubles: true } });
const OTHER = table('r8', ['r4 b4 g4 y2', 'r1 y7 g3', 'b3 g9'], { rules: { doubles: true } });
const FORCE = table('r5', ['g2 g6 b1', 'r9 b8 g3', 'r2 g4'], { rules: { force: true }, deck: 'r8' });
const FORCE7 = { ...FORCE, deck: ['r7'], rules: { ...FORCE.rules, swap: true } };
const CLOCK = table('b5', ['r3 b9', 'gs', 'g5 y7']);
const ALIKE = table('b5', ['r3 b9', 'y8 r4', 'g5 y7']);
const NOSTACK = table('b3', ['gp r1 g7', 'r3 y9', 'bp y2 r8'], { turn: 2, rules: { stack: false }, deck: 'g5 y1 b8' });
const TEAM = table('g3', ['r5 b8 y1', 'g1 g7 r8', 'g9', 'b2 r6 y4'], { turn: 1, called: [2], rules: { teams: true } });
const LOBBY: NonNullable<RangScene['lobby']> = [
  ['🃏', 'Cards each', ['5', '7', '10'], 1],
  ['📢', 'Forgot “Last card”', ['1', '2', '4'], 1],
  ['➕', 'Stack +2 and +4', ['Off', 'On'], 1],
  ['⚔️', 'Challenge the +4', ['Off', 'On'], 1],
];
const NO_CHALLENGE = LOBBY.map((r, i) => (i === 3 ? [r[0], r[1], r[2], 0] : r)) as typeof LOBBY;

const room: LearnGame<RangScene>['cases'] = [
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: ROOM,
    ...HELD,
    steps: [
      { say: 'Ravi sits opposite you: you two are a team against Asha and Meera. You see Ravi’s cards.', scene: { ...after(TEAM), show: { 2: '*' } }, glow: [who(2)] },
      { say: 'Asha plays a green 1, Ravi the green 9. Ravi has no cards left, so you both win!', scene: after(TEAM, 'g1', 'g9'), glow: [who(2)], tone: 'good' },
      { say: 'Game time over? The points of both partners are added. Fewer win. Equal: both teams win.', scene: { ...after(TEAM, 'time'), show: { 1: '*', 2: '*', 3: '*' } }, score: TEAM.hands.map(cost), sum: '14 + 9 < 16 + 12', tone: 'good' },
      { say: 'If Asha leaves, your team wins at once. If the host removes Asha, nobody wins.', scene: after(TEAM, 'leave:1'), pops: [{ at: who(1), text: '🚪' }] },
    ],
  },
  {
    id: 'swap',
    icon: '🔁',
    title: '7 and 0 move whole hands',
    group: ROOM,
    steps: [
      { say: 'With “7-0 swap” on, a 7 makes you swap all cards with another player. Ravi has only one!', scene: after(SWAP), glow: [mine('r7'), left(2)] },
      { say: 'You play the 7 and choose Ravi.', scene: { ...after(SWAP), ask: 'swap' }, tap: mine('r7'), glow: [swapTo(2)] },
      { say: 'Ravi gets your 3 cards, you get Ravi’s only card. Is the 7 your last card? Then you just win.', scene: after(SWAP, 'r7@2'), tap: `${swapTo(2)} [data-tap]`, glow: [HAND, left(2)] },
      { say: 'With a 0 every hand moves on to the next player, the way play goes.', scene: { ...after(ZERO), way: true }, glow: [mine('r0')] },
      { say: 'Asha gets your 1 card, Ravi gets Asha’s 4 cards, and you get Ravi’s 2 cards.', scene: { ...after(ZERO, 'r0'), way: true }, tap: mine('r0'), glow: [left(1), left(2), HAND] },
    ],
  },
  {
    id: 'doubles',
    icon: '👯',
    title: 'Doubles: same numbers together',
    group: ROOM,
    steps: [
      { say: 'With “Doubles” on: a 4 is on top and you hold three 4s. Put them down in one move!', scene: after(DOUBLE), glow: [mine('r4'), mine('b4'), mine('g4')] },
      { say: 'Choose which colour goes on top. You also hold a red 9, so red is good.', scene: { ...after(DOUBLE), ask: 'doubles' }, tap: mine('r4'), glow: [btn('double')] },
      { say: 'Three cards are gone in one move. Red counts now. If only one is left, tap “Last card” at once.', scene: after(DOUBLE, 'b4+g4+r4'), tap: `${btn('double')} [data-tap]`, sum: '5 − 3 = 2 cards', tone: 'good' },
      { say: 'It works only with numbers and only on the same number. On a red 8 just one 4 goes.', scene: after(OTHER), glow: [TOP, mine('r4')] },
    ],
  },
  {
    id: 'picks',
    icon: '🖐️',
    title: 'More than one pick in a turn',
    group: ROOM,
    steps: [
      { say: 'The host can allow up to 7 picks in a turn, here 3. Your first card does not fit.', scene: after(MORE, 'auto'), glow: [DECK], pops: [sign(0, '+1')] },
      { say: 'So you tap the deck again. A blue 1: it does not fit.', scene: after(MORE, 'auto', 'pick'), tap: DECK, pops: [sign(0, '+1')] },
      { say: 'The third card is a red 8, and it fits. Play it, or tap “Pass”.', scene: after(MORE, 'auto', 'pick', 'pick'), tap: DECK, glow: [mine('r8')], pops: [sign(0, '+1')] },
      { say: 'And if the third card does not fit either? Then your turn is over.', scene: after({ ...MORE, deck: ['g1', 'b1', 'g8'] }, 'auto', 'pick', 'pick', 'auto'), glow: [who(1)] },
    ],
  },
  {
    id: 'force',
    icon: '⚡',
    title: 'Force play: no keeping a card',
    group: ROOM,
    steps: [
      { say: 'With “Force play” on, a card that you pick and that fits is played at once.', scene: after(FORCE), glow: [DECK] },
      { say: 'You pick a red 8. It fits, so it goes on the pile by itself. Asha plays.', scene: after(FORCE, 'auto'), glow: [TOP] },
      { say: 'A black card goes down too. It takes the colour you hold most: green.', scene: after({ ...FORCE, deck: ['W'] }, 'auto'), glow: [TOP] },
      { say: 'A 7 with “7-0 swap” on? Your cards are swapped with the player who has the fewest: Ravi.', scene: after(FORCE7, 'auto'), glow: [HAND, left(2)] },
    ],
  },
  {
    id: 'clock',
    icon: '⏳',
    title: 'Game time: 3 or 5 minutes',
    group: ROOM,
    ...HELD,
    steps: [
      { say: 'The host can set a game time. When it is over, the game stops at once.', scene: { ...after(CLOCK), clock: '0:01' }, glow: ['[data-clock]'] },
      { say: 'The fewest points win. You and Ravi both have 12, so both win. Asha has 20 and loses.', scene: { ...after(CLOCK, 'time'), clock: '0:00', places: true, show: { 1: '*', 2: '*' } }, score: CLOCK.hands.map(cost), sum: '3 + 9 = 5 + 7' },
      { say: 'Does everybody have the same points? Then all are 1st and nobody loses.', scene: { ...after(ALIKE, 'time'), clock: '0:00', places: true, show: { 1: '*', 2: '*' } }, sum: '3 + 9 = 8 + 4 = 5 + 7' },
    ],
  },
  {
    id: 'host',
    icon: '⚙️',
    title: 'More settings',
    group: ROOM,
    steps: [
      { say: 'The host also sets how many cards everyone gets at the start: 5, 7 or 10.', scene: { ...after(LAST), lobby: LOBBY }, glow: [rule(0)] },
      { say: 'And how many cards you pick when you forget to say “Last card”: 1, 2 or 4.', scene: { ...after(LAST), lobby: LOBBY }, glow: [rule(1)] },
      { say: '“Stack” off: you cannot answer with your own +2. You pick 2 cards at once.', scene: after(NOSTACK, 'bp', 'auto'), pops: [sign(0, '+2')], sum: '3 + 2 = 5 cards' },
      { say: '“Challenge” off: every +4 is allowed, and nobody can check it.', scene: { ...after(LAST), lobby: NO_CHALLENGE }, glow: [rule(3)] },
    ],
  },
];

const game: LearnGame<RangScene> = {
  kind: 'rang',
  goal: 'Get rid of all your cards before the others do.',
  seats: SEATS,
  cases: [...basic, ...power, ...answer, ...count, ...special, ...room],
  Board: RangScenes,
};

export default game;
