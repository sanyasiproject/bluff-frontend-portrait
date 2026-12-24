// Crazy 7, case by case. The positions are played with the moves of boards/crazy7.tsx, which follow the server's rules
import { CRAZY7_HAND_SIZES, CRAZY7_MAX_PICKS, handValue, SEVEN_PENALTY, TURN_SECONDS, TURN_TIMER } from '../../types';
import { btn, card, cardOf, codes, count, PEOPLE, plus, seat } from '../boards/bluff';
import { Crazy7Scenes, DECK, DIR, leave, MATCH, OUT, pass, pick, play, say, suitKey, table, TOP, type Crazy7Scene } from '../boards/crazy7';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const POWER = 'Power cards';

/** "+2" beside a player's cards: more is bad here */
const more = (i: number, n: number): LearnPop => ({ at: plus(i), text: `+${n}`, tone: 'bad' });
const less = (i: number, n: number): LearnPop => ({ at: plus(i), text: `−${n}`, tone: 'good' });
/** cards run from the deck to a player */
const toSeat = (i: number) => [{ path: [OUT, plus(i)], icon: '🎴', color: '#ffb3ae' }];

/** a real deal for 3 players: 7 cards each, 1 open, the rest is the deck */
const PACK = codes('AS 2S 3S 4S 5S 6S 7S 8S 9S 10S JS QS KS AH 2H 3H 4H 5H 6H 7H 8H 9H 10H JH QH KH AC 2C 3C 4C 5C 6C 7C 8C 9C 10C JC QC KC AD 2D 3D 4D 5D 6D 7D 8D 9D 10D JD QD KD');
const deal = PACK.map((_, k) => PACK[(k * 23 + 14) % 52]);
const each = CRAZY7_HAND_SIZES[1];
const full = table([0, 1, 2].map((p) => deal.slice(p * each, (p + 1) * each).join(' ')), deal[3 * each], '', { turn: undefined });

// matching: 5♥ lies open
const start = table(['2H 9H 5C KD', '9C 4S JD', '8C QS 3D 6S'], '5H');
const nine = play(start, 0, '9H');
const club = play(nine, 1, '9C');

// nothing fits on 9♠: the next card of the deck does, or it does not
const none = (deck: string) => table(['2H 5D KH', '4C JD 8S', '8C QS 3D'], '9S', deck);
const lucky = pick(none('4S'), 0, {}, true);
const unlucky = pick(none('6H'), 0, {}, true);

// two cards left
const two = table(['2H 9H', '9C 4S JH', '8C QS 3H'], '5H', '', { bar: 'last' });
const said = say(two, 0, { bar: 'last', off: true });
const single = play(said, 0, '9H');
const again = play(play(single, 1, 'JH'), 2, '3H');

// 7s
const seven = play(table(['2H 7H KC 4D', '9C 4S JD', '8C QS 3D 6S'], '5H', '10C 6D'), 0, '7H');
const hit = play(table(['2H 7C KC', '9C 4S JD', '8C QS 7H 3D'], '5H', '10C 6D AS 9D', { turn: 2 }), 2, '7H');
const back = play(hit, 0, '7C');
const noSeven = play(table(['2H 10S KC', '9C 4S JD', '8C QS 7H 3D'], '5H', '', { turn: 2 }), 2, '7H');
const third = play(play(play(table(['2H 7C KC', '9C 7S JD', '8C QS 7H 3D'], '5H', '', { turn: 2 }), 2, '7H'), 0, '7C'), 1, '7S');

// you forgot to say it
const forgot = play(table(['2H 9H', '9C 4S JD', '8C QS 7C 9D'], '5H', '6C AD 10S', { bar: 'last' }), 0, '9H', undefined, { bar: 'last' });
const late = play(forgot, 1, '9C');
const yours = play(late, 2, '8C');
const waiting = play(late, 2, '7C');
// said in time, but then a new card came
const anew = pick(table(['2H', '9C 4S JD', 'QS 3D'], '8C', '8S', { called: [0] }), 0, { bar: 'last' }, true);

/** the value of the cards somebody holds, as a sum: "2 + 5 + 13 = 20" */
const worth = (name: string, hand: string[]) => `${name}: ${hand.map((c) => handValue([cardOf(c)])).join(' + ')} = ${handValue(hand.map(cardOf))}`;
const values = (s: Crazy7Scene) => s.hands.map((h) => handValue(h.map(cardOf)));
const over = play(table(['9H', '2C 5S KD', 'JC QS'], '5H'), 0, '9H');
const tie = play(table(['9H', '2C 5S KD', 'JC 9S'], '5H'), 0, '9H', undefined, { open: [1, 2], ends: [1, 2, 2] });

// more picks in a turn, an empty deck
const picks = none('6H 10D 4S');
const first = pick(picks, 0, { bar: 'pass' }, true);
const second = pick(first, 0, { bar: 'pass' });
const empty = table(['2H 5D KH', '4C JD 8C', 'QS 3D'], '5C 10C 10H AH 9H 9S', '', { deck: [], turn: 1, heap: true });
const fresh: Crazy7Scene = { ...empty, deck: empty.pile.slice(0, -1), pile: empty.pile.slice(-1) };

// power cards
const jack = table(['JH 2D KD 6D', '4C AH 8S', '8C QS 3D'], '9S', '10H', { power: true });
const wish = play(jack, 0, 'JH', 'D');
const noJack = play(table(['JH KD 6D', '4C AH 8S', '8C 7S 3D'], '9S', '', { power: true, turn: 2 }), 2, '7S');
const eight = table(['2H 8H KC', '9C 4S JD', '8C QS 3H 6S'], '5H', '', { power: true });
const ace = table(['2H AH KC', '9C 4S JD', '8C QS 3H AS'], '5H', '', { power: true });
const turned = play(ace, 0, 'AH');
const pair = (hand: string) => table([hand, '9C 4S JD'], '5H', '', { power: true });
const deuce = play(table(['2H 7S KC', '9C 4S JD', '2C QS 3H 6S'], '5C', '10C 6D AD 9D', { power: true, turn: 2 }), 2, '2C');
const four = play(deuce, 0, '7S');

const cases: LearnCase<Crazy7Scene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'First with no cards wins',
    group: GROUPS.basic,
    steps: [
      { say: `Everyone gets ${each} cards. 1 card lies open. All the others are the deck, face down.`, scene: full, glow: [DECK, TOP] },
      { say: 'The number beside a name is how many cards that player still has.', scene: full, glow: [seat(0), seat(1), seat(2)] },
      { say: 'Play your cards one by one onto the open card. The first player with no cards wins!', scene: { ...full, hands: [[], ...full.hands.slice(1)], places: [0] }, tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '🃏',
    title: 'Same suit or same number',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. The open card is 5♥. You need a heart or another 5.', scene: start, glow: [TOP, MATCH] },
      { say: '2♥ and 9♥ have the same suit. 5♣ has the same number. K♦ is red too, but does not fit.', scene: start, glow: [card('2H'), card('9H'), card('5C')] },
      { say: 'Tap 9♥. It goes on top. You play 1 card in a turn.', scene: nine, tap: card('9H'), pops: [less(0, 1)], sum: '4 − 1 = 3 cards', tone: 'good' },
      { say: 'Now a heart or a 9 fits. Asha plays 9♣: the same number, another suit.', scene: club, glow: [TOP] },
      { say: 'So Ravi needs a club or a 9 now. It goes round like this.', scene: club, glow: [seat(2), MATCH] },
    ],
  },
  {
    id: 'none',
    icon: '🎴',
    title: 'No card fits: you get 1 more',
    group: GROUPS.basic,
    steps: [
      { say: 'The open card is 9♠. You have no spade and no 9. Nothing fits.', scene: none('4S'), glow: [TOP] },
      { say: 'So the game picks 1 card from the deck for you. It is 4♠.', scene: lucky, runs: toSeat(0), pops: [more(0, 1)], sum: '3 + 1 = 4 cards', tone: 'bad' },
      { say: 'It fits! Then you must play it now.', scene: play(lucky, 0, '4S'), tap: card('4S'), pops: [less(0, 1)], sum: '4 − 1 = 3 cards', tone: 'good' },
      { say: 'If the new card does not fit, you keep it and your turn is over.', scene: pass(unlucky, 0, { fresh: ['6H'] }, true), glow: [card('6H')], tone: 'bad' },
    ],
  },
  {
    id: 'last',
    icon: '📢',
    title: 'Say “Last card!” in time',
    group: GROUPS.basic,
    steps: [
      { say: 'You have 2 cards. After you play one, only 1 is left!', scene: two, glow: [count(0)] },
      { say: 'So first press Last card. Now all the others know it.', scene: said, tap: btn('last'), tone: 'good' },
      { say: 'Then play your card.', scene: single, tap: card('9H'), pops: [less(0, 1)], sum: '2 − 1 = 1 card' },
      { say: 'Asha and Ravi play hearts too. It is your turn, and your 2♥ fits!', scene: again, glow: [card('2H')] },
      { say: 'You play it. No cards left: you win!', scene: play(again, 0, '2H'), tap: card('2H'), sum: '1 − 1 = 0 cards', tone: 'good' },
    ],
  },
  {
    id: 'seven',
    icon: '7️⃣',
    title: 'A 7: the next player picks 2',
    group: GROUPS.points,
    steps: [
      { say: 'You have 7♥, and it fits on 5♥. A 7 must match like any other card.', scene: table(['2H 7H KC 4D', '9C 4S JD', '8C QS 3D 6S'], '5H'), glow: [card('7H')] },
      { say: `You play it. Now Asha must pick ${SEVEN_PENALTY} cards.`, scene: seven, tap: card('7H'), glow: [MATCH] },
      { say: `She picks ${SEVEN_PENALTY} and misses her turn. Now it is Ravi’s turn.`, scene: pick(seven, 1), runs: toSeat(1), pops: [more(1, 2)], sum: '3 + 2 = 5 cards', tone: 'good' },
      { say: 'If a 7 hits you and you have none, tap the deck or Pick 2. All the cards come at once.', scene: noSeven, glow: [DECK, btn('pick')], tone: 'bad' },
      { say: 'Is the 7 your last card? Then you win at once and nobody picks.', scene: play(table(['7H', '9C 4S JD', '8C QS 3D 6S'], '5H', '', { called: [0] }), 0, '7H'), glow: [seat(0)], tone: 'good' },
    ],
  },
  {
    id: 'stack',
    icon: '📚',
    title: 'Answer a 7 with your own 7',
    group: GROUPS.points,
    steps: [
      { say: 'Ravi plays a 7, so you must pick 2. But you have a 7 too!', scene: hit, glow: [MATCH, card('7C')] },
      { say: 'Play it, the suit does not matter. You pick nothing. Now Asha must pick 4.', scene: back, tap: card('7C'), glow: [MATCH], sum: '2 + 2 = 4 cards', tone: 'good' },
      { say: 'Asha has no 7. She picks all 4 cards and misses her turn.', scene: pick(back, 1), runs: toSeat(1), pops: [more(1, 4)], sum: '3 + 4 = 7 cards', tone: 'good' },
      { say: 'If Asha had a 7 too, Ravi would have to pick 6. Every 7 adds 2.', scene: third, glow: [MATCH], sum: '4 + 2 = 6 cards' },
      { say: 'The host can turn this off (Stack 7s). Then a 7 does not help you: you pick 2 at once.', scene: { ...hit, forced: true }, glow: [card('7C')], tone: 'bad' },
    ],
  },
  {
    id: 'forgot',
    icon: '🙊',
    title: 'You forgot “Last card!”',
    group: GROUPS.points,
    steps: [
      { say: 'You have 1 card now, but you did not say Last card! Press it fast, before another player moves.', scene: forgot, glow: [seat(0), btn('last')], tone: 'bad' },
      { say: 'Too late! Asha plays a card, so you are caught.', scene: late, glow: [seat(0)], tone: 'bad' },
      { say: 'In your next turn you pick 1 card and you may not play.', scene: pick(yours, 0), runs: toSeat(0), pops: [more(0, 1)], sum: '1 + 1 = 2 cards', tone: 'bad' },
      { say: 'And if Ravi plays a 7 before you, you pick 3 cards: 1 because you forgot, 2 for the 7.', scene: pick(waiting, 0), pops: [more(0, 3)], sum: '1 + 2 = 3 cards', tone: 'bad' },
      { say: 'You said it, but then you got a new card? Now you must say it again before you play!', scene: anew, pops: [more(0, 1)], glow: [btn('last')], sum: '1 + 1 = 2 cards' },
    ],
  },
  {
    id: 'places',
    icon: '🏆',
    title: 'Who wins, who loses',
    group: GROUPS.points,
    count: 'Value of the cards left',
    steps: [
      { say: 'You play your last card. You win, and the game ends at once.', scene: over, score: values(over), glow: [seat(0)], tone: 'good' },
      { say: 'The others get places by the value of their cards: a 5 is 5, A 1, J 11, Q 12, K 13.', scene: { ...over, open: [1, 2] }, score: values(over), sum: worth('Asha', over.hands[1]) },
      { say: 'Less is better: Asha is 2nd. Ravi has the most, so he loses.', scene: { ...over, open: [1, 2], ends: [1, 2, 3] }, score: values(over), sum: worth('Ravi', over.hands[2]) },
      { say: 'The same value? Then they share the place. If it is the last one, both lose.', scene: tie, sum: worth('Ravi', tie.hands[2]) },
      { say: 'So play K, Q and J early. They cost you the most if someone else wins.', scene: table(['2H 5C KH', '9C 4S JD', '8C QS 3D'], '5H'), glow: [card('KH')] },
    ],
  },
  {
    id: 'picks',
    icon: '🔢',
    title: 'More than 1 pick in a turn',
    group: GROUPS.special,
    steps: [
      { say: `The host can allow up to ${CRAZY7_MAX_PICKS} picks in a turn. Say it is 3. Nothing fits here.`, scene: picks, glow: [TOP] },
      { say: 'The 1st card comes by itself: 6♥. You may tap the deck again, or press Pass.', scene: first, runs: toSeat(0), pops: [more(0, 1)], glow: [DECK, btn('pass')], sum: '3 + 1 = 4 cards' },
      { say: 'You tap the deck: 10♦. It does not fit either.', scene: second, tap: DECK, pops: [more(0, 1)], sum: '4 + 1 = 5 cards' },
      { say: 'The 3rd card is 4♠. It fits. This was the last pick, so now you must play it.', scene: pick(second, 0), tap: DECK, pops: [more(0, 1)], sum: '5 + 1 = 6 cards' },
      { say: 'You may also pick when you already have a card that fits.', scene: pick(table(['2H 9H 5C KD', '9C 4S JD', '8C QS 3D 6S'], '5H', '10D'), 0, { bar: 'pass' }), glow: [DECK], pops: [more(0, 1)], sum: '4 + 1 = 5 cards' },
    ],
  },
  {
    id: 'deck',
    icon: '🔁',
    title: 'When the deck is empty',
    group: GROUPS.special,
    steps: [
      { say: 'Asha must pick a card, but the deck is empty.', scene: empty, glow: ['.lxbl-empty', seat(1)] },
      { say: 'The open card stays. All cards under it are mixed and become the new deck.', scene: fresh, runs: [{ path: [TOP, OUT], icon: '🎴', color: '#ffb3ae' }], glow: [DECK], sum: '6 − 1 = 5 cards' },
      { say: 'Now Asha can pick, and the game goes on.', scene: pick(fresh, 1, {}, true), runs: toSeat(1), pops: [more(1, 1)], sum: '3 + 1 = 4 cards' },
      { say: 'If nobody can play or pick any more, the player with the fewest cards wins.', scene: { ...fresh, deck: [], turn: undefined, places: [2] }, glow: [seat(2)] },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can turn on a clock: ${TURN_SECONDS[0]}, ${TURN_SECONDS[1]} or ${TURN_SECONDS[2]} seconds a turn. For coins it is always on.`, scene: { ...start, clock: TURN_TIMER.turnSec }, glow: ['[data-clock]'] },
      { say: 'No move in time? The computer plays a card for you, or picks one.', scene: play(start, 0, '9H', undefined, { clock: 0 }), tone: 'bad' },
      { say: `${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you play yourself again.`, scene: { ...start, away: true, clock: TURN_TIMER.awaySec }, glow: ['[data-clock]'] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'You played a 7, so Asha must pick 2. But she leaves the game!', scene: seven, glow: [seat(1)] },
      { say: 'She loses. Her 3 cards go under the deck, and nobody picks for your 7 now.', scene: leave(seven, 1), glow: [DECK], sum: `${seven.deck.length} + 3 = ${leave(seven, 1).deck.length} cards` },
      { say: 'If Ravi leaves too, you are the only one left: you win.', scene: leave(leave(seven, 1), 2), glow: [seat(0)], tone: 'good' },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'From 2 to 8 players',
    group: GROUPS.special,
    steps: [
      { say: `The host chooses ${each} or ${CRAZY7_HAND_SIZES[0]} cards for everyone. Here 3 players have ${each} each.`, scene: full, sum: `3 × ${each} = ${3 * each} cards` },
      { say: 'The game picks who starts. The first open card is never a 7, and no power card if they are on.', scene: { ...full, turn: 1 }, glow: [seat(1), TOP] },
      { say: 'From 6 players on there are 2 packs. The host can also take 2 with fewer players.', scene: { ...full, deck: [...full.deck, ...PACK] }, glow: [DECK], sum: '52 × 2 = 104 cards' },
      { say: 'With Pair up, you and Meera share one hand. Both see it, and either one can play.', scene: { ...start, off: true, said: { 0: '+ Meera' } }, glow: ['2H', '9H', '5C', 'KD'].map(card) },
    ],
  },
  {
    id: 'jack',
    icon: '🎩',
    title: 'J: you choose the suit',
    group: POWER,
    steps: [
      { say: 'The host can turn on power cards. Then a J fits on every card.', scene: jack, glow: [card('JH')] },
      { say: 'Tap your J. Now choose a suit. You have 3 diamonds, so ♦ is good for you.', scene: { ...jack, off: true, sheet: true }, tap: card('JH'), glow: [suitKey('D')] },
      { say: 'Now only a diamond fits, or another J.', scene: wish, tap: `${suitKey('D')}, ${MATCH}`, tone: 'good' },
      { say: 'Asha has no diamond and no J. She gets 1 card, and it does not fit either.', scene: pick(wish, 1, {}, true), runs: toSeat(1), pops: [more(1, 1)], sum: '3 + 1 = 4 cards' },
      { say: 'But when you must pick 2 or more cards, a J does not help you.', scene: noJack, glow: [MATCH, card('JH')], tone: 'bad' },
    ],
  },
  {
    id: 'eight',
    icon: '⏭️',
    title: '8: the next player is skipped',
    group: POWER,
    steps: [
      { say: 'With power cards on, an 8 does something too. Yours fits: it is a heart.', scene: eight, glow: [card('8H')] },
      { say: 'You play it. Asha misses her turn, and Ravi is next.', scene: play(eight, 0, '8H', undefined, { said: { 1: '⏭️' } }), tap: card('8H'), glow: [seat(2)] },
      { say: 'With only 2 players you play again right away.', scene: play(pair('2H 8H KC'), 0, '8H'), glow: [seat(0)], tone: 'good' },
    ],
  },
  {
    id: 'ace',
    icon: '↩️',
    title: 'A: the direction turns round',
    group: POWER,
    steps: [
      { say: 'The turns go round the table: you, then Asha, then Ravi.', scene: { ...ace, order: true }, glow: [DIR] },
      { say: 'You play an A. Now it goes the other way: Ravi is next, not Asha.', scene: { ...turned, order: true }, tap: card('AH'), glow: [DIR] },
      { say: 'Ravi plays an A too. It turns back again, so you are next.', scene: play(turned, 2, 'AS', undefined, { order: true }), glow: [DIR] },
      { say: 'With only 2 players an A gives you one more turn.', scene: play(pair('2H AH KC'), 0, 'AH'), glow: [seat(0)], tone: 'good' },
    ],
  },
  {
    id: 'deuce',
    icon: '2️⃣',
    title: '2: the next player picks 2',
    group: POWER,
    steps: [
      { say: 'Ravi plays a 2. It works like a 7: you must pick 2 cards.', scene: deuce, glow: [TOP, MATCH] },
      { say: 'You can answer with a 2 or with a 7. You play 7♠: now Asha must pick 4.', scene: four, tap: card('7S'), glow: [MATCH], sum: '2 + 2 = 4 cards', tone: 'good' },
      { say: 'She has no 2 and no 7. She picks 4 and misses her turn.', scene: pick(four, 1), runs: toSeat(1), pops: [more(1, 4)], sum: '3 + 4 = 7 cards', tone: 'good' },
      { say: 'Is your last card a power card? You win at once, and it does nothing more.', scene: play(table(['8H', '9C 4S JD', '8C QS 3H'], '5H', '', { power: true, called: [0] }), 0, '8H'), glow: [seat(0)], tone: 'good' },
    ],
  },
];

const game: LearnGame<Crazy7Scene> = {
  kind: 'crazy7',
  goal: 'Get rid of all your cards first. Match the suit (♠ ♥ ♦ ♣) or the number.',
  seats: PEOPLE.slice(0, 3).map(({ name, color }) => ({ name, color })),
  cases,
  Board: Crazy7Scenes,
};

export default game;
