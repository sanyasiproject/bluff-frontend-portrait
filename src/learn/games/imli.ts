// Imli Daana, case by case. Every sow and every seed won comes from the game's own rules (boards/imli.tsx)
import { imliColor } from '../../games/imli/logic';
import { IMLI_SETUP, TURN_SECONDS, TURN_TIMER } from '../../types';
import { beside, drop, ImliScenes, NAMES, pit, ring, signs, SOW, sow, tap, way, type ImliScene } from '../boards/imli';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const WON = 'Seeds won';

/** the ring as it is now, with everyone's seeds */
const show = (scene: ImliScene, more?: Partial<ImliScene>) => ({ scene: { ...scene, ...more }, score: scene.banks });
/** the ring after a sow, or after one more seed of it */
const play = (scene: ImliScene) => ({ scene, runs: way(scene), pops: signs(scene), score: scene.banks });
/** a sign that stays beside a pit */
const sign = (i: number, text: string): LearnPop => ({ at: beside(i), text });

/** "7 pits and 20 seeds" */
const size = (players: number) => `${IMLI_SETUP[players][0]} pits and ${IMLI_SETUP[players][1]} seeds`;

// a new ring for 2 players: 20 seeds
const start = ring('3 2 3 4 2 3 3', [0, 0]);
const first = sow(start, 0, 0);
const second = sow(first, 1, 6);

// the last 4 seeds of a game
const late = ring('0 0 2 1 1 0 0', [10, 6]);
const late1 = sow(late, 0, 2);
const late2 = sow(late1, 1, 3);
const late3 = sow(late2, 0, 4);

const kinds = ring('0 1 0 2 3 0 4', [5, 5]);
const small = ring('2 1 2 1 0 1 3', [5, 5]);
const small1 = sow(small, 0, 0);
const small2 = sow(small1, 1, 5);

const full = ring('4 5 5 1 2 0 1', [1, 1]);
const full1 = drop(full, 0, 0, 1);
const full2 = drop(full, 0, 0, 2);
const full3 = sow(full, 0, 0);

const empty = ring('0 3 4 2 0 2 5', [2, 2]);
const empty1 = sow(empty, 0, 1);
const twoFull = ring('2 5 5 0 1 2 0', [2, 3]);
const twoFull1 = sow(twoFull, 0, 0);

// 3 players
const pot = ring('2 1 0 0 2 2 3 0 1', [5, 6, 5]);
const pot1 = sow(pot, 0, 0);
const pot2 = sow(pot1, 1, 8);
const pot3 = sow(pot2, 2, 4);
// a full pit pays, but the kitty stays
const tollOnly = sow(ring('2 5 0 3 0 0 0 1 0', pot3.banks, 2), 0, 0);

// the bigger win leaves a 5 for Asha, the smaller one leaves nothing
const choice = ring('2 2 3 4 0 0 0', [5, 4]);
const greedy = sow(choice, 0, 1);
const clever = sow(choice, 0, 0);
const clever1 = sow(clever, 1, 1);

const bad = ring('0 1 0 2 0 0 0', [9, 8]);
const bad1 = sow(bad, 0, 3);
const bad2 = sow(bad1, 1, 1);

const end = ring('0 0 0 0 0 1 0 0 0', [10, 8, 6], 2);
const end1 = sow(end, 1, 5);
const none = '0 0 0 0 0 0 0';

const late30 = ring('3 4 0 2 3 0 3', [2, 3]);
const gone = ring('0 2 1 0 0 3 0 1 0', [6, 5, 9]);
const gone1 = sow(gone, 1, 7);

const team = ring('0 2 1 3 0 0 1 0 2 0', [6, 5, 5, 7]);
const team1 = sow(team, 2, 1);

const cases: LearnCase<ImliScene>[] = [
  {
    id: 'goal',
    icon: '🫘',
    title: 'Win the most seeds',
    group: GROUPS.basic,
    count: WON,
    steps: [
      { say: 'The round holes are pits. The number says how many tamarind seeds are in a pit.', ...show(start), glow: [pit(3)] },
      { say: 'No pit is yours or Asha’s. You both play with all of them, one after the other.', ...show(start) },
      { say: 'In your turn you can win seeds. Every seed you win is 1 point.', ...play(first), sum: '5 seeds = 5 points', tone: 'good' },
      { say: 'At the end all pits are empty. The most seeds wins. Here that is you.', ...show(ring('0 0 0 0 0 0 0', [12, 8])), tone: 'good' },
    ],
  },
  {
    id: 'sow',
    icon: '✋',
    title: 'Sow: drop seeds one by one',
    group: GROUPS.basic,
    count: WON,
    steps: [
      { say: 'To sow a pit means: take all its seeds and drop them one by one in the next pits.', ...show(start), glow: [pit(0)] },
      { say: 'Take the 3 seeds of this pit in your hand. The pit is empty now.', ...play(drop(start, 0, 0, 0)), tap: tap(0) },
      { say: 'Drop 1 seed in the next pit, the way a clock goes round.', ...play(drop(start, 0, 0, 1)), glow: [pit(1)], sum: '2 + 1 = 3' },
      { say: 'Drop 1 seed in the pit after that.', ...play(drop(start, 0, 0, 2)), glow: [pit(2)], sum: '3 + 1 = 4' },
      { say: 'Now the last seed. It falls on 4 seeds, so you win them all.', ...play(first), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    count: WON,
    steps: [
      { say: 'It is your turn. Pick any pit that has seeds. You sow only this one pit.', ...show(start, { live: true }) },
      { say: 'Tap a pit. Dots show the way of its seeds, the dashed ring where the last one falls.', ...show(start, { live: true, pick: 4 }), tap: tap(4), sum: 'Last seed: 3 + 1 = 4' },
      { say: 'You may tap other pits too. Here the last seed falls on 4 seeds: better!', ...show(start, { live: true, pick: 0 }), tap: tap(0), sum: 'Last seed: 4 + 1 = 5' },
      { say: 'Press Sow to play it. You win 5 seeds.', ...play(first), tap: SOW, tone: 'good' },
      { say: 'Then it is Asha’s turn. She plays with the same pits, and she wins 5 too.', ...play(second) },
    ],
  },
  {
    id: 'last',
    icon: '🏁',
    title: 'The last turns of a game',
    group: GROUPS.basic,
    count: WON,
    steps: [
      { say: 'Only 4 seeds are left. It is your turn: you sow the pit with 2.', ...show(late, { live: true }), glow: [pit(2)] },
      { say: 'Your last seed falls on 1 seed: you win both.', ...play(late1), tap: tap(2), sum: '1 + 1 = 2', tone: 'good' },
      { say: 'Asha must sow. Her last seed falls in an empty pit: she wins nothing and you get it.', ...play(late2), sum: '12 + 1 = 13', tone: 'good' },
      { say: 'Now you must sow the last pit. The next one is empty, so Asha gets your seed.', ...play(late3), tap: tap(4), sum: 'Asha: 6 + 1 = 7', tone: 'bad' },
      { say: 'All pits are empty: the game is over. 13 is more than 7, so you win.', ...show({ ...late3, last: undefined }), tone: 'good' },
    ],
  },
  {
    id: 'capture',
    icon: '🎯',
    title: 'The last seed wins a pit',
    group: GROUPS.points,
    count: WON,
    steps: [
      { say: 'Your last seed wins a pit with 1, 2, 3 or 4 seeds. You get them all, and the last seed too.', ...show(kinds), pops: [1, 3, 4, 6].map((i) => sign(i, `+${kinds.pits[i] + 1}`)), sum: '4 + 1 = 5' },
      { say: 'Here the last seed falls on 2 seeds.', ...show(small, { live: true, pick: 0 }), glow: [pit(2)] },
      { say: 'You win them and your last seed.', ...play(small1), tap: SOW, sum: '2 + 1 = 3', tone: 'good' },
      { say: 'Asha sows a pit with 1 seed. That is her last seed already, and it wins the next pit.', ...play(small2), sum: '3 + 1 = 4' },
      { say: 'Seeds you won are safe. Nobody can take them, so your points never go down.', ...show({ ...small2, last: undefined }) },
    ],
  },
  {
    id: 'toll',
    icon: '🪙',
    title: 'A full pit pays you',
    group: GROUPS.points,
    count: WON,
    steps: [
      { say: 'A pit with 5 seeds is full: its edge is thick and gold. No more seeds go in.', ...show(full), glow: [pit(1), pit(2)] },
      { say: 'You sow 4 seeds. The first one comes to a full pit. It does not go in: you win it.', ...play(full1), tap: tap(0), sum: '1 + 1 = 2', tone: 'good' },
      { say: 'The next pit is full too. You win this seed too.', ...play(full2), sum: '2 + 1 = 3', tone: 'good' },
      { say: 'The other 2 seeds drop as always. The last one wins a pit with 2 seeds.', ...play(full3), pops: signs(full3).slice(2), sum: '3 + 2 + 1 = 6', tone: 'good' },
      { say: 'In another turn you may pick a full pit too. Then you sow 5 seeds.', ...show({ ...full3, last: undefined }, { live: true, pick: 1 }), tap: tap(1) },
    ],
  },
  {
    id: 'stray',
    icon: '💨',
    title: 'The last seed is lost',
    group: GROUPS.points,
    count: WON,
    steps: [
      { say: 'Look before you sow. The last seed of this pit would fall in an empty pit.', ...show(empty, { live: true, pick: 1 }), glow: [pit(4)] },
      { say: 'You win nothing there, and your last seed goes to Asha: 1 point for her.', ...play(empty1), tap: SOW, sum: 'Asha: 2 + 1 = 3', tone: 'bad' },
      { say: 'Here you sow 2 seeds, and the next 2 pits are full.', ...show(twoFull, { live: true, pick: 0 }), glow: [pit(1), pit(2)] },
      { say: 'The first seed pays you 1. But the last seed on a full pit is lost: Asha gets it.', ...play(twoFull1), tap: SOW, tone: 'bad' },
    ],
  },
  {
    id: 'kitty',
    icon: '🏺',
    title: '3 or more players: the kitty',
    group: GROUPS.points,
    count: WON,
    steps: [
      { say: 'With 3 or more players a lost last seed goes to nobody.', ...show(pot, { live: true, pick: 0 }), glow: [pit(2)] },
      { say: 'It goes in the kitty, the pot in the middle.', ...play(pot1), tap: SOW, tone: 'bad' },
      { say: 'Asha’s last seed is lost too. Now the kitty has 2 seeds.', ...play(pot2) },
      { say: 'Ravi’s last seed wins a pit. Then he also wins the whole kitty!', ...play(pot3), sum: 'Ravi: 3 + 1 + 2 = 6' },
      { say: 'Later: a full pit pays you 1 seed, but not the kitty. For that you must win a pit.', ...play(tollOnly), sum: '5 + 1 = 6' },
    ],
  },
  {
    id: 'best',
    icon: '⚖️',
    title: 'Which pit is the best?',
    group: GROUPS.points,
    count: WON,
    steps: [
      { say: 'Turn on the 🎯 hints in the game: you see what each pit gives. ✗ means a lost seed.', scene: { ...choice, hints: true } },
      { say: 'The +5 looks best. But if you take it, Asha can win 5 too.', scene: { ...greedy, last: undefined, hints: true }, glow: [pit(0)], sum: '5 − 5 = 0', tone: 'bad' },
      { say: 'So sow this pit: only 4 for you, but see what it leaves for Asha.', ...show(choice, { live: true, pick: 0 }), sum: '3 + 1 = 4' },
      { say: 'You win 4. Now Asha has only bad pits, and she must sow one of them.', ...play({ ...clever, hints: true }), tap: SOW, tone: 'good' },
      { say: 'Her last seed is lost, so you get it: 5 for you and 0 for Asha. That is better.', ...play(clever1), sum: '4 + 1 = 5', tone: 'good' },
    ],
  },
  {
    id: 'must',
    icon: '😬',
    title: 'You must always sow',
    group: GROUPS.special,
    count: WON,
    steps: [
      { say: 'Here every pit is bad for you. But you may not pass, and you may not pick an empty pit.', ...show(bad, { live: true, hints: true }) },
      { say: 'So you give 1 seed to Asha. Pick the pit that leaves nothing good for her.', ...play(bad1), tap: tap(3), sum: 'Asha: 8 + 1 = 9', tone: 'bad' },
      { say: 'Now every pit is bad for Asha too. She must give 1 seed back to you.', ...play(bad2), sum: '9 + 1 = 10', tone: 'good' },
    ],
  },
  {
    id: 'end',
    icon: '🏁',
    title: 'When the game ends',
    group: GROUPS.special,
    count: WON,
    steps: [
      { say: 'The game ends when all pits are empty. Here 1 seed is left, and 2 are in the kitty.', ...show(end), glow: [pit(5)] },
      { say: 'Asha must sow it. Her seed is lost, so it goes in the kitty.', ...play(end1) },
      { say: 'All pits are empty: the end. Nobody gets the 3 seeds in the kitty.', ...show({ ...end1, last: undefined }), tone: 'bad' },
    ],
  },
  {
    id: 'equal',
    icon: '🤝',
    title: 'Equal points at the end',
    group: GROUPS.special,
    count: WON,
    steps: [{ say: 'You and Asha have the same number of seeds. Then you share the first place.', ...show(ring(none, [10, 10])) }],
  },
  {
    id: 'match',
    icon: '🔁',
    title: 'A match: one game for each',
    group: GROUPS.special,
    count: 'Seeds of all games',
    steps: [
      { say: 'Luck picks who starts game 1. If you play again, the one who was last starts.', ...show(ring('3 2 3 4 2 3 3', [0, 0], 0, { middle: ['Game 1', 'of 2 games'] })) },
      { say: 'Game 1 is over. You have won 12 seeds and Asha 8.', ...show(ring(none, [12, 8], 0, { middle: ['Game 1', 'of 2 games'] })) },
      { say: 'But 2 players play 2 games. The pits get new seeds, and the next player starts: Asha.', ...show(ring('4 2 3 2 4 2 3', [12, 8], 0, { middle: ['Game 2', 'of 2 games'] })) },
      { say: 'In game 2 you win 9 seeds. The seeds of all games are added up.', ...show(ring(none, [21, 19], 0, { middle: ['Game 2', 'of 2 games'] })), sum: '12 + 9 = 21', tone: 'good' },
      { say: '3 players play 3 games, 4 play 4. With the setting “One game” it is only 1.', scene: ring('3 4 2 3 3 2 4 3 3', [0, 0, 0], 0, { middle: ['Game 1', 'of 3 games'] }) },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    count: WON,
    steps: [
      { say: `The room can have a clock for every turn: ${TURN_SECONDS.join(', ').replace(/, (\d+)$/, ' or $1')} seconds.`, ...show(late30, { live: true, middle: ['⏱️ 1', 'second left'] }) },
      { say: 'You did not sow in time. Then the game sows a pit for you. It counts as your turn.', ...play(sow(late30, 0, 0)), sum: '2 + 1 = 3' },
      { say: `Late ${TURN_TIMER.missesToAway} times in a row? Then you get only ${TURN_TIMER.awaySec} seconds, until you play again.`, ...show({ ...sow(late30, 0, 0), last: undefined }) },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    count: WON,
    steps: [
      { say: '3 play. Ravi has the most seeds, but now he leaves.', ...show(gone) },
      { say: 'He ends behind all who stay, even with the most seeds. You and Asha play on.', ...show(gone, { middle: ['👋', 'Ravi left'] }) },
      { say: 'Lost seeds still go in the kitty, not to you, because 3 players started this game.', ...play(gone1) },
      { say: 'If Asha leaves too, the game ends at once. The last one who stays wins.', ...show({ ...gone1, last: undefined }) },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: `2 players: ${size(2)}. At the start every pit has 2, 3 or 4 seeds.`, scene: ring('3 2 3 4 2 3 3', [0, 0]) },
      { say: `3 players: ${size(3)}. The kitty is in the middle.`, scene: ring('3 4 2 3 3 2 4 3 3', [0, 0, 0]) },
      { say: `4 players: ${size(4)}.`, scene: ring('3 4 3 2 4 3 3 4 2 4', [0, 0, 0, 0]) },
      { say: `5 players: ${size(5)}. You play one after the other, round and round.`, scene: ring('3 4 3 4 2 4 3 3 4 3 4 3', [0, 0, 0, 0, 0]) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    count: 'Own seeds',
    steps: [
      { say: 'You and Ravi are a team. Asha and Meera are the other team. Your seeds are added.', ...show(team), sum: 'You and Ravi: 6 + 5 = 11' },
      { say: 'Ravi wins 4 seeds. They count for you too.', ...play(team1), sum: 'You and Ravi: 6 + 9 = 15', tone: 'good' },
      { say: 'The turns go You, Asha, Ravi, Meera. So a rival always sows right after you.', ...show({ ...team1, last: undefined }) },
      { say: 'The team with more seeds wins. With equal seeds both teams share the first place.', ...show({ ...team1, last: undefined }), sum: 'Other team: 5 + 7 = 12' },
      { say: 'If Ravi leaves, you play on alone and his seeds stay. If you leave too, your team loses.', ...show({ ...team1, last: undefined }) },
    ],
  },
];

const game: LearnGame<ImliScene> = {
  kind: 'imli',
  goal: 'Win the most seeds. Your last seed wins a pit that has 1 to 4 seeds.',
  seats: NAMES.map((name, i) => ({ name, color: imliColor(i) })),
  cases,
  Board: ImliScenes,
};

export default game;
