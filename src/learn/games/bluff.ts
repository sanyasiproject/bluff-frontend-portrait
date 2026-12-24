// Bluff, case by case. The positions are played with the moves of boards/bluff.tsx, which follow the server's rules
import { handValue, TURN_SECONDS, TURN_TIMER } from '../../types';
import { BluffScenes, btn, call, card, cardOf, CHIP, clear, codes, LUCK, OLD, pass, PEOPLE, PILE, plus, put, rank, SAZA, seat, table, take, top, type BluffScene } from '../boards/bluff';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const SETTINGS = 'Settings of the room';

/** "+5" beside a player's cards: more is bad here */
const more = (i: number, n: number): LearnPop => ({ at: plus(i), text: `+${n}`, tone: 'bad' });
const less = (i: number, n: number): LearnPop => ({ at: plus(i), text: `−${n}`, tone: 'good' });
/** the pile runs to whoever has to take it */
const toSeat = (i: number) => [{ path: [PILE, plus(i)], icon: '🎴', color: '#ffb3ae' }];

// the first round: your two Kings, then Asha's lie
const start = table(['2H 5C 9D KS KH', '4D 6S 6H 8C JD', '3C 10H QS KD']);
const kings = put(start, 0, 'KS KH', 'K');
const one = put(kings, 1, '6S', 'K');
const mine = pass(one, 2, { bar: 'pass play' });
const lie = put(mine, 0, '9D', 'K');
const three = put(kings, 1, '4D 6S 6H', 'K', { bar: 'bluff' });
const caught = call(three, 0, [1]);

// Ravi's King: nobody wants to follow
const calm = put(table(['2H 5C 9D', '4D 8C JD', '3C 10H QS KD'], { pile: codes('KS KH 6S'), round: 'K', turn: 2 }), 2, 'KD', 'K', { bar: 'bluff pass play' });
const passed = pass(calm, 0, { bar: 'pass', off: true });
const allPassed = pass(passed, 1);

// Asha's King is real
const real = put(table(['2H 5C 9D', '4D 8C KD', '3C 10H QS'], { pile: codes('KS KH'), round: 'K', turn: 1 }), 1, 'KD', 'K', { bar: 'bluff' });
const wrong = call(real, 0, [0], { bar: 'bluff', off: true });

// two Queens and a 6
const mix = put(table(['2H 5C 9D', '4D 8C JD', '6H 10H QC QD'], { turn: 2 }), 2, 'QD 6H QC', 'Q', { bar: 'bluff' });

// your last card: a 9 or a real King
const end = (last: string) => put(table([last, '4D 8C', '3C 10H KH'], { pile: ['KS'], round: 'K', turn: 2 }), 2, 'KH', 'K', { bar: 'bluff pass play' });
const lastLie = put(end('9D'), 0, '9D', 'K', { bar: 'play', off: true });
const lastTrue = put(end('KD'), 0, 'KD', 'K');

// Asha lies in Ravi's turn
const open = put(table(['2H 5C 9D', '6S 8C JD', '3C 10H QS'], { pile: ['KS'], round: 'K', turn: 1 }), 1, '6S', 'K', { bar: 'bluff' });
const back = put(passed, 1, '8C', 'K');

/** the value of the cards somebody holds, as a sum: "2 + 5 + 13 = 20" */
const worth = (name: string, hand: string[]) => `${name}: ${hand.map((c) => handValue([cardOf(c)])).join(' + ')} = ${handValue(hand.map(cardOf))}`;
const stop = table(['', '2C 5H KD', 'JH QS'], { places: [0], open: [1, 2], turn: undefined });
const left = stop.hands.map((h) => handValue(h.map(cardOf)));

/** a real deal: all 52 cards, 13 for each of 4 players */
const DECK = codes('AS 2S 3S 4S 5S 6S 7S 8S 9S 10S JS QS KS AH 2H 3H 4H 5H 6H 7H 8H 9H 10H JH QH KH AD 2D 3D 4D 5D 6D 7D 8D 9D 10D JD QD KD AC 2C 3C 4C 5C 6C 7C 8C 9C 10C JC QC KC');
const full = table([0, 1, 2, 3].map((p) => DECK.filter((_, k) => ((k * 23 + 5) % 52) % 4 === p).join(' ')), { bar: 'put' });

// settings: a secret look, a lock, coins, the lucky rank, one up or down, teams
const look = put(table(['2H 5C 9D', '4D 8C JD KD', '3C 10H QS'], { pile: ['KS'], round: 'K', turn: 1 }), 1, '8C KD', 'K', { bar: 'bluff peek' });
const safe = table(['2H 5C 9D', '4D 8C JD', '3C 10H QS'], { pile: ['KS'], round: 'K' });
const lucky = table(['2H 7D 9D KH', '4D 8C JD', '3C 10H QS'], { kismat: '7' });
const luckyPlay = put(lucky, 0, 'KH 7D', 'K');
const stairs = put(table(['6C 8D 9D QH', '4D 8C JD', '3C 7H QS'], { seedhi: true, turn: 2 }), 2, '7H', '7', { bar: '6↓ 7= 8↑' });
const eight = put(stairs, 0, '8D', '8');
const atKing = put(table(['6C 9D QH', '4D 8C JD', '3C KC QS'], { seedhi: true, turn: 2 }), 2, 'KC', 'K');
const team = table(['2H 5C KS', '4D 8C JD', '3C QS KD', '6H 7C 10D'], { teams: true });
/** the end: Ravi is last and wears the badge */
const over = table(['', '', '3C 10H'], { places: [0, 1], saza: 2, turn: undefined });
const partner = put({ ...team, turn: 2, round: 'K', pile: ['KH'] }, 2, 'KD', 'K', { bar: 'pass play', off: true });

const cases: LearnCase<BluffScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'First with no cards wins',
    group: GROUPS.basic,
    steps: [
      { say: 'Everyone gets cards. You see only your own cards.', scene: { ...start, turn: undefined }, glow: ['[data-hand]'] },
      { say: 'The number beside a name is how many cards that player still has.', scene: { ...start, turn: undefined }, glow: [seat(0), seat(1), seat(2)] },
      { say: 'Give all your cards away. The first player with no cards wins!', scene: { ...start, hands: [[], ...start.hands.slice(1)], places: [0], turn: undefined }, tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '🃏',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'You start a round. Put down 1 or more cards, for example your 2 Kings.', scene: { ...start, bar: 'put' }, glow: [card('KS'), card('KH')] },
      { say: 'Tap the cards you want to put down.', scene: { ...start, bar: 'put', picked: codes('KS KH') }, tap: card('KS') },
      { say: 'Press Put down. Now say what they are. Yours are Kings, so tap K.', scene: { ...start, bar: 'put', off: true, picked: codes('KS KH'), sheet: true }, tap: btn('put'), glow: [rank('K')] },
      { say: 'They lie face down. All hear “2 Kings”, but nobody sees the cards.', scene: kings, tap: `${rank('K')}, ${CHIP}`, pops: [less(0, 2)], sum: '5 − 2 = 3 cards', tone: 'good' },
    ],
  },
  {
    id: 'lie',
    icon: '🤥',
    title: 'You may lie',
    group: GROUPS.basic,
    steps: [
      { say: 'This is the round of Kings now. Everyone must say Kings too, or pass.', scene: kings, glow: [CHIP] },
      { say: 'Asha puts down 1 card and says “1 King”. The number is always true. But is it a King?', scene: one, glow: [top(0)] },
      { say: 'Ravi passes. Now you: you have no King left. But you may lie!', scene: mine, glow: ['[data-hand]'] },
      { say: 'Tap any card you want to get rid of, for example the 9.', scene: { ...mine, picked: ['9D'] }, tap: card('9D') },
      { say: 'It goes down as “1 King”, but it is a 9. This is a bluff!', scene: { ...lie, bar: 'pass play', off: true }, tap: btn('play'), pops: [less(0, 1)], sum: '3 − 1 = 2 cards', tone: 'good' },
    ],
  },
  {
    id: 'call',
    icon: '📣',
    title: 'Catch a liar',
    group: GROUPS.basic,
    steps: [
      { say: 'Asha says “3 Kings”. But you put down 2, and there are only 4 Kings in all!', scene: three, glow: [seat(1)], sum: '2 + 3 = 5 Kings' },
      { say: 'So she lies. Press Bluff! Then you choose 1 of her 3 cards.', scene: call(three, 0, [], { bar: 'bluff', off: true, choose: true }), tap: btn('bluff') },
      { say: 'Tap one. It turns over: a 6, not a King. She is caught!', scene: caught, tap: top(1), tone: 'good' },
      { say: 'The liar takes the whole pile. Asha has 5 more cards now.', scene: { ...take(caught), turn: undefined }, runs: toSeat(1), pops: [more(1, 5)], sum: '2 + 5 = 7 cards', tone: 'good' },
      { say: 'You were right, so you start the next round. Say any rank you like.', scene: take(caught, { bar: 'put' }), glow: [seat(0)] },
    ],
  },
  {
    id: 'round',
    icon: '⏭️',
    title: 'How a round goes',
    group: GROUPS.basic,
    steps: [
      { say: 'Ravi says “1 King”. You believe him, and you do not want to lie.', scene: calm },
      { say: 'Then press Pass. You keep your cards. Now it is Asha’s turn.', scene: passed, tap: btn('pass') },
      { say: 'Asha passes too. All the others have passed, so the round is over.', scene: allPassed, glow: [seat(0), seat(1)] },
      { say: 'The pile goes away. Nobody gets it. Ravi was last, so he must start again.', scene: clear(allPassed), glow: [seat(2)] },
      { say: 'If Asha puts down a card instead, the round goes on and your turn comes again.', scene: pass(back, 2, { bar: 'bluff pass play' }), glow: [seat(0)] },
    ],
  },
  {
    id: 'caught',
    icon: '😬',
    title: 'You are caught: more cards',
    group: GROUPS.points,
    steps: [
      { say: 'You put down a 9 and said “1 King”. There are 4 cards on the pile.', scene: { ...lie, glass: true }, glow: ['[data-sum]'] },
      { say: 'Ravi shouts Bluff! Your card is turned over: a 9. You are caught!', scene: call(lie, 2, [0]), tone: 'bad' },
      { say: 'You take the whole pile: 4 more cards. Ravi starts the next round.', scene: take(call(lie, 2, [0])), pops: [more(0, 4)], sum: '2 + 4 = 6 cards', tone: 'bad' },
    ],
  },
  {
    id: 'wrong',
    icon: '🙈',
    title: 'Your call is wrong: more cards',
    group: GROUPS.points,
    steps: [
      { say: 'Asha says “1 King”. You think it is a lie.', scene: real },
      { say: 'You press Bluff! and her card is turned over. It is a real King!', scene: wrong, tap: btn('bluff'), tone: 'bad' },
      { say: 'She did not lie, so you take the whole pile: 3 more cards.', scene: { ...take(wrong), turn: undefined }, pops: [more(0, 3)], sum: '3 + 3 = 6 cards', tone: 'bad' },
      { say: 'Asha was right, so she starts the next round.', scene: take(wrong), glow: [seat(1)] },
    ],
  },
  {
    id: 'one',
    icon: '🎴',
    title: 'One card or all cards',
    group: GROUPS.points,
    steps: [
      { say: 'Ravi says “3 Queens”. Only he knows: 2 are Queens and 1 is a 6.', scene: { ...mix, glass: true } },
      { say: 'You shout Bluff! and tap a real Queen. Your call is wrong: you take the pile.', scene: call(mix, 0, [0]), tap: top(0), sum: '3 + 3 = 6 cards', tone: 'bad' },
      { say: 'If you tap the 6 instead, Ravi is caught and he takes the pile.', scene: call(mix, 0, [1]), sum: '1 + 3 = 4 cards', tone: 'good' },
      { say: 'The host can choose Show all. Then all 3 are turned over: one wrong card is enough.', scene: call(mix, 0, [0, 1, 2]), tone: 'good' },
    ],
  },
  {
    id: 'last',
    icon: '🔥',
    title: 'Your last cards',
    group: GROUPS.points,
    steps: [
      { say: 'You have 1 card left, a 9. You put it down and say “1 King”.', scene: { ...end('9D'), picked: ['9D'] }, glow: [card('9D')] },
      { say: 'Your hand is empty, but you are not out yet! The others can still shout Bluff!', scene: lastLie, tap: btn('play') },
      { say: 'Asha shouts. It was a lie, so you take the pile and play on.', scene: take(call(lastLie, 1, [0])), pops: [more(0, 3)], sum: '0 + 3 = 3 cards', tone: 'bad' },
      { say: 'With a real King it is different: you are out and you win. Asha takes the pile.', scene: take(call(lastTrue, 1, [0])), pops: [more(1, 3)], sum: '2 + 3 = 5 cards', tone: 'good' },
      { say: 'Nobody shouts, and Asha plays or all pass? Then you are out too.', scene: put(lastLie, 1, '4D', 'K'), glow: [seat(0)], tone: 'good' },
    ],
  },
  {
    id: 'places',
    icon: '🏆',
    title: 'Who wins, who loses',
    group: GROUPS.points,
    steps: [
      { say: 'You are out first: you win. The others play on for the next places.', scene: table(['', '4D 8C', '3C 10H'], { places: [0], turn: 1 }), glow: [seat(0)], tone: 'good' },
      { say: 'Asha gives her last cards away: she is 2nd.', scene: table(['', '', '3C 10H'], { places: [0, 1], turn: undefined }), glow: [seat(1)] },
      { say: 'Ravi is the last player who still has cards. He loses.', scene: table(['', '', '3C 10H'], { places: [0, 1], turn: undefined }), glow: [seat(2)] },
    ],
  },
  {
    id: 'when',
    icon: '⚡',
    title: 'When you may shout Bluff!',
    group: GROUPS.special,
    steps: [
      { say: 'Asha put down 1 card. It is Ravi’s turn, but you may shout Bluff! right now.', scene: open, glow: [btn('bluff')] },
      { say: 'Anyone who still has cards may shout, even after a pass. The first one counts.', scene: call(open, 2, [0]), tone: 'good' },
      { say: 'But if Ravi puts down cards first, Asha’s card is safe. You are too late for it.', scene: put(open, 2, '3C', 'K', { bar: 'bluff' }), glow: [OLD], tone: 'bad' },
      { say: 'Now you can only call Ravi’s card. Only the last cards count.', scene: put(open, 2, '3C', 'K', { bar: 'bluff' }), glow: [top(0)] },
    ],
  },
  {
    id: 'two',
    icon: '✌️',
    title: 'Only 2 calls in a row',
    group: GROUPS.special,
    steps: [
      { say: 'You shouted Bluff! 2 times in a row. Now your button is locked.', scene: { ...open, bar: 'locked' }, glow: [btn('locked')], tone: 'bad' },
      { say: 'Play or pass 1 time in your turn. After that you may shout again.', scene: pass(open, 2, { bar: 'locked pass play' }), glow: [btn('pass'), btn('play')] },
      { say: 'If only 2 players still have cards, you may shout as often as you like.', scene: put(table(['2H 5C 9D', '6S 8C JD'], { pile: ['KS'], round: 'K', turn: 1 }), 1, '6S', 'K', { bar: 'bluff pass play' }), glow: [btn('bluff')] },
      { say: 'And you may always shout when a player puts down the last card.', scene: put(table(['2H 5C 9D', '6S', '3C 10H QS'], { pile: ['KS'], round: 'K', turn: 1 }), 1, '6S', 'K', { bar: 'bluff' }), glow: [seat(1)] },
    ],
  },
  {
    id: 'stop',
    icon: '🧮',
    title: 'When the host ends the game',
    group: GROUPS.special,
    count: 'Value of the cards left',
    steps: [
      { say: 'You are out first. Now the host may press End game. You have won.', scene: { ...stop, open: undefined }, score: left, glow: [seat(0)], tone: 'good' },
      { say: 'The others get places by the cards they still have. A is 1, J 11, Q 12, K 13.', scene: stop, score: left, sum: worth('Asha', stop.hands[1]) },
      { say: 'Less is better. Asha has 20, so she is 2nd. Ravi has 23: he is last.', scene: { ...stop, places: [0, 1, 2] }, score: left, sum: worth('Ravi', stop.hands[2]) },
      { say: 'Equal numbers share a place. If only computer players still have cards, the game ends like this too.', scene: { ...stop, places: [0, 1, 2] }, score: left },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `The host can turn on a clock: ${TURN_SECONDS[0]}, ${TURN_SECONDS[1]} or ${TURN_SECONDS[2]} seconds a turn. For coins it is always on.`, scene: { ...calm, clock: TURN_TIMER.turnSec }, glow: ['[data-clock]'] },
      { say: 'No move in time? The computer makes one for you. Here it passes.', scene: { ...passed, bar: undefined, clock: 0 }, tone: 'bad' },
      { say: `${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you play yourself again.`, scene: { ...calm, away: true, clock: TURN_TIMER.awaySec }, glow: ['[data-clock]'] },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Asha put down 1 card and still has 2. Then she leaves the game.', scene: { ...open, bar: 'bluff' }, glow: [seat(1)] },
      { say: 'She loses. Her 2 cards are gone too, and nobody can call her last card now.', scene: { ...open, hands: [open.hands[0], [], open.hands[2]], last: undefined, gone: [1], said: undefined, bar: undefined }, tone: 'bad' },
      { say: 'The round goes on: Ravi must put down cards and say Kings.', scene: { ...open, hands: [open.hands[0], [], open.hands[2]], last: undefined, gone: [1], said: undefined, bar: undefined }, glow: [seat(2), CHIP] },
      { say: 'If Ravi leaves too, only you are left with cards: you win.', scene: { ...open, hands: [open.hands[0], [], []], last: undefined, gone: [1, 2], places: [0], said: undefined, bar: undefined, turn: undefined }, tone: 'good' },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'From 2 to 8 players',
    group: GROUPS.special,
    steps: [
      { say: 'All 52 cards are given out. With 4 players everyone gets 13. With 3, one gets 18 and two get 17.', scene: full, sum: '52 ÷ 4 = 13 cards' },
      { say: 'The game picks who starts. Then it goes round the table.', scene: { ...full, turn: 2, bar: undefined, open: [] }, runs: [{ path: [plus(2), plus(3), plus(0), plus(1)], color: '#ffd75e' }] },
      { say: 'From 6 players on there are 2 packs. The host can also take 2 with fewer players.', scene: { ...full, bar: undefined, turn: undefined }, sum: '52 × 2 = 104 cards' },
      { say: 'With 2 packs there are 8 Kings, not 4. Think of that before you shout!', scene: put(start, 0, 'KS KH', 'K'), glow: [CHIP], sum: '4 × 2 = 8 Kings' },
      { say: 'With Pair up, 2 people share one hand. Both see the cards and either one can play.', scene: { ...start, bar: 'put' }, glow: ['2H', '5C', '9D', 'KS', 'KH'].map(card) },
    ],
  },
  {
    id: 'peek',
    icon: '🔍',
    title: 'Peek: a secret look',
    group: SETTINGS,
    steps: [
      { say: 'The host can give everyone 1 to 3 peeks. Asha says “2 Kings”. You want to know.', scene: look, glow: [btn('peek')] },
      { say: 'Press Peek and tap a card. Only you see it: an 8! She lies.', scene: { ...look, peek: 0, said: look.said }, tap: btn('peek'), tone: 'good' },
      { say: 'Now shout Bluff! and choose the same card. Asha is caught.', scene: call(look, 0, [0], { bar: 'bluff peek', off: true }), tap: btn('bluff'), tone: 'good' },
      { say: 'But if you peek and see a King, the other card can still be a lie.', scene: { ...look, peek: 1 }, glow: [top(0)] },
    ],
  },
  {
    id: 'shield',
    icon: '🔒',
    title: 'Shield: nobody can call you',
    group: SETTINGS,
    steps: [
      { say: 'The host can give everyone 1 to 3 shields. You want to lie with this 9.', scene: { ...safe, picked: ['9D'], bar: 'shield play' }, glow: [btn('shield')] },
      { say: 'Turn the shield on, then play. Nobody can shout Bluff! or peek at this card.', scene: put(safe, 0, '9D', 'K', { last: { by: 0, cards: ['9D'], claim: 'K', lock: true }, bar: 'shield play', off: true }), tap: btn('shield'), tone: 'good' },
      { say: 'A shield is for 1 or 2 cards. You cannot use it for your last cards.', scene: put(safe, 0, '9D', 'K', { last: { by: 0, cards: ['9D'], claim: 'K', lock: true } }) },
    ],
  },
  {
    id: 'bet',
    icon: '🪙',
    title: 'Bet coins on your call',
    group: SETTINGS,
    count: 'Coins',
    steps: [
      { say: 'In a game for coins the host can allow bets. You bet 100 that Asha lies.', scene: { ...look, bar: 'bet bluff' }, score: [500, 500], glow: [btn('bet')] },
      { say: 'You are right: Asha pays you 100. And she takes the pile, as always.', scene: call(look, 0, [0], { bar: 'bet bluff', off: true }), tap: btn('bluff'), score: [600, 400], pops: [{ at: plus(0), text: '+100', seat: 0 }, { at: plus(1), text: '−100', seat: 1 }], sum: '500 + 100 = 600', tone: 'good' },
      { say: 'Later you bet 100 again, but her King is real. You pay her 100.', scene: call(real, 0, [0]), score: [500, 500], pops: [{ at: plus(0), text: '−100', seat: 0 }, { at: plus(1), text: '+100', seat: 1 }], sum: '600 − 100 = 500', tone: 'bad' },
      { say: 'A bet is never more than the stake. All bets are paid together when the game ends.', scene: call(real, 0, [0]), score: [500, 500] },
    ],
  },
  {
    id: 'kismat',
    icon: '🍀',
    title: 'Kismat: a lucky rank',
    group: SETTINGS,
    steps: [
      { say: 'The game picks 1 lucky rank for the whole game. Here it is the 7.', scene: { ...lucky, bar: 'put' }, glow: [LUCK, card('7D')] },
      { say: 'A 7 counts as any rank. So King and 7 are 2 real Kings. This is not a lie!', scene: { ...luckyPlay, glass: true }, tone: 'good' },
      { say: 'Asha shouts Bluff! and gets the 7. It counts as a King, so she takes the pile.', scene: call(luckyPlay, 1, [1]), pops: [more(1, 2)], sum: '3 + 2 = 5 cards', tone: 'good' },
      { say: 'So now 8 cards can be a King: the 4 Kings and the 4 sevens.', scene: luckyPlay, glow: [CHIP, LUCK], sum: '4 + 4 = 8 cards' },
    ],
  },
  {
    id: 'seedhi',
    icon: '🪜',
    title: 'Seedhi: one step up or down',
    group: SETTINGS,
    steps: [
      { say: 'Ravi said 7. In Seedhi you may say 1 lower, the same, or 1 higher: 6, 7 or 8.', scene: { ...stairs, picked: ['8D'] }, glow: [CHIP] },
      { say: 'You have an 8, so you say 8. That is true.', scene: { ...eight, bar: '6↓ 7= 8↑', off: true }, tap: btn('8'), tone: 'good' },
      { say: 'Now Asha counts from your 8. She may say 7, 8 or 9.', scene: eight, glow: [CHIP] },
      { say: 'A comes after K. So after a King you may say Q, K or A.', scene: atKing, glow: [CHIP] },
    ],
  },
  {
    id: 'teams',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: SETTINGS,
    steps: [
      { say: '2 vs 2 is for 4 players. You and Ravi are blue, Asha and Meera are orange.', scene: team, glow: [seat(0), seat(2)] },
      { say: 'You see Ravi’s cards and he sees yours. The other team cannot.', scene: { ...team, open: [2] }, glow: ['[data-open]'] },
      { say: 'You cannot shout Bluff! on your partner. So there is no Bluff! button now.', scene: partner, glow: [seat(2)] },
      { say: 'The first team with both players out wins. You and Ravi are out: you win!', scene: table(['', '4D 8C', '', '6H'], { teams: true, places: [0, 2], turn: undefined }), glow: [seat(0), seat(2)], tone: 'good' },
      { say: 'If a player leaves, that team loses at once.', scene: table(['2H 5C', '4D 8C', '3C', ''], { teams: true, gone: [3], turn: undefined }), glow: [seat(3)] },
    ],
  },
  {
    id: 'after',
    icon: '🤡',
    title: 'After the game: lies and Saza',
    group: SETTINGS,
    steps: [
      { say: 'At the end all see the lies nobody caught: your “1 King” was a 9! The host can turn this off.', scene: { ...lastLie, hands: [[], [], lastLie.hands[2]], places: [0, 1], glass: true, turn: undefined, bar: undefined }, glow: [top(0)] },
      { say: 'The host can turn on Saza: the last player gets a silly badge. Here it is Ravi.', scene: over, glow: [seat(2)] },
      { say: 'You won, so you may change his badge. He wears it until he wins a game in this room.', scene: over, glow: [seat(0), SAZA], tone: 'good' },
    ],
  },
];

const game: LearnGame<BluffScene> = {
  kind: 'bluff',
  goal: 'Get rid of all your cards first. You may lie, but do not get caught!',
  seats: PEOPLE.map(({ name, color }) => ({ name, color })),
  cases,
  Board: BluffScenes,
};

export default game;
