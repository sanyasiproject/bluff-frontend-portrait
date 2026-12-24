// Nim, case by case. Every take is made and checked by boards/nim.tsx as the server does it
import { gameOpt, NIM_ONE_PILE_TAKE, PARTY_COLORS, TURN_SECONDS, TURN_TIMER } from '../../types';
import { coin, coins, GO, MORE, NAMES, NimScenes, pile, RULE, table, take, tip, who, type NimScene } from '../boards/nim';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const ENDS = 'Win or lose';
const LIMIT = NIM_ONE_PILE_TAKE;
const ANY = 'Take any number from one pile';
const LAST_LOSES = `${ANY} · last coin loses`;
const LIMITED = `Take 1 to ${LIMIT} from one pile · last coin wins`;

const no = (i: number): LearnPop => ({ at: coins(i), text: '❌' });
/** the winners get a cup */
const won = (s: NimScene, ...seats: number[]): NimScene => ({ ...s, turn: null, marks: { ...s.marks, ...Object.fromEntries(seats.map((x) => [x, '🏆'])) } });

// 3 coins left: you, Asha, you
const near = table([1, 2]);
const near1 = take(near, 1, 1);
const near2 = take(near1, 0, 1);
const near3 = won(take(near2, 1, 1), 0);

const turn = table([3, 5, 2], { dock: true });

const four = table([0, 4, 0]);
const all = won(take(four, 1, 4), 0);

const slip = table([2, 3]);
const slip1 = take(slip, 0, 2);
const slip2 = won(take(slip1, 1, 3), 1);
const better = take(slip, 1, 1);

// leave 2 equal piles, then copy
const even = table([2, 2, 3]);
const even1 = take(even, 2, 3);
const even2 = take(even1, 0, 1);
const even3 = take(even2, 1, 1);
const even4 = won(take(take(even3, 0, 1), 1, 1, true), 0);

const limited = table([5, 2, 4], { max: LIMIT, rule: LIMITED });

// one pile, 1 to 3 a turn: leave 4
const one = table([7], { max: LIMIT, rule: LIMITED });
const one1 = take(one, 0, 3);
const one2 = take(one1, 0, 1);
const one3 = won(take(one2, 0, 3), 0);

const hot = table([3, 1], { rule: LAST_LOSES });
const hot1 = take(hot, 0, 3);
const hot2 = won(take(hot1, 1, 1), 0);

// three players: Asha takes the last coin, then you
const trio = table([1, 1], { players: 3 });
const trio1 = take(take(trio, 0, 1), 1, 1, true);
const again = table([1, 3], { players: 3, turn: 2, out: [1], marks: { 1: '🥇' } });
const again1 = take(take(again, 0, 1), 1, 3, true);

const pairs = table([1, 1, 1], { players: 4, teams: true });
const pairs1 = take(take(pairs, 0, 1), 1, 1, true);
const pairs2 = won(take(pairs1, 2, 1), 0, 2);

const late = table([3, 4], { clock: 5 });

const cases: LearnCase<NimScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Take the last coin and win',
    group: GROUPS.basic,
    steps: [
      { say: 'You and Asha take coins from these piles, one after the other. It is your turn.', scene: near },
      { say: 'You take 1 coin from pile 2. It had 2 coins, now it has 1.', scene: near1, tap: tip(1), sum: '2 − 1 = 1' },
      { say: 'Asha must take a coin too. She takes the one in pile 1.', scene: near2 },
      { say: 'You take the last coin. Nothing is left: you win!', scene: near3, tap: tip(1), tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'It is your turn. You take coins, but only from one pile.', scene: turn },
      { say: 'Tap the pile you want. The top coin goes up: it is picked.', scene: { ...turn, pick: { from: [1], count: 1 } }, tap: tip(1) },
      { say: 'Press + to pick 1 coin more.', scene: { ...turn, pick: { from: [1], count: 2 } }, tap: MORE },
      { say: 'Or tap a coin: it and all coins above it are picked. Now 3 are picked.', scene: { ...turn, pick: { from: [1], count: 3 } }, tap: coin(1, 2) },
      { say: 'Press Take. The 3 coins are gone and it is Asha’s turn.', scene: take(turn, 1, 3), tap: GO, sum: '5 − 3 = 2' },
    ],
  },
  {
    id: 'may',
    icon: '✅',
    title: 'How many you may take',
    group: GROUPS.basic,
    steps: [
      { say: 'You may take 1 coin from a pile.', scene: table([3, 4, 2], { pick: { from: [0], count: 1 } }) },
      { say: 'Or more coins from one pile. Here 3 from pile 2.', scene: table([3, 4, 2], { pick: { from: [1], count: 3 } }) },
      { say: 'Or a whole pile. Here pile 3.', scene: table([3, 4, 2], { pick: { from: [2], count: 2 } }) },
      { say: 'Not allowed: coins from 2 piles in the same turn.', scene: table([3, 4, 2], { pick: { from: [0, 1], count: 1 } }), pops: [no(0), no(1)], tone: 'bad' },
      { say: 'You cannot skip a turn. Take at least 1 coin.', scene: table([3, 4, 2]), glow: [who(0)] },
    ],
  },
  {
    id: 'start',
    icon: '🎬',
    title: 'How a game starts',
    group: GROUPS.basic,
    steps: [
      { say: 'Most games start with 3 piles of 1 to 12 coins. Every game has new piles.', scene: table([7, 12, 4], { turn: null }) },
      { say: 'The game picks who starts. Here it is Asha. Then you take turns.', scene: table([7, 12, 4], { turn: 1 }), glow: [who(1)] },
      { say: 'Play again: the one who lost the last game starts.', scene: table([9, 3, 6]), glow: [who(0)] },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: ENDS,
    steps: [
      { say: 'Look: only 1 pile has coins left, and it is your turn.', scene: four, glow: [pile(1)] },
      { say: 'Take the whole pile. The last coin is yours, so you win!', scene: all, tap: tip(1), sum: '4 − 4 = 0', tone: 'good' },
      { say: 'Only the last coin counts, not how many coins you took. There is never a draw.', scene: all },
    ],
  },
  {
    id: 'lose',
    icon: '😮',
    title: 'How you lose',
    group: ENDS,
    steps: [
      { say: '2 piles have coins left. It is your turn.', scene: slip },
      { say: 'You take all of pile 1. That is a mistake: only 1 pile is left for Asha.', scene: slip1, tap: tip(0), tone: 'bad' },
      { say: 'She takes the whole pile. The last coin is hers, so you lose.', scene: slip2, sum: '3 − 3 = 0', tone: 'bad' },
      { say: 'Better: take only 1 coin from pile 2. The next example shows why.', scene: better, tone: 'good' },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick: 2 equal piles',
    group: ENDS,
    steps: [
      { say: 'It is your turn. Piles 1 and 2 are equal: 2 coins each.', scene: even, glow: [pile(0), pile(1)] },
      { say: 'Take the whole pile 3. Now only the 2 equal piles are left.', scene: even1, tap: tip(2), sum: '3 − 3 = 0', tone: 'good' },
      { say: 'Asha takes 1 coin from pile 1.', scene: even2, sum: '2 − 1 = 1' },
      { say: 'Do the same in pile 2: take 1 coin. The piles are equal again.', scene: even3, tap: tip(1), sum: '2 − 1 = 1', tone: 'good' },
      { say: 'Asha takes 1 coin and you take the last one. Copy her every time and you win!', scene: even4, tone: 'good' },
    ],
  },
  {
    id: 'loses',
    icon: '🙈',
    title: 'If the last coin loses',
    group: GROUPS.special,
    steps: [
      { say: 'In some rooms the last coin is bad: whoever takes it loses. The line on the table says so.', scene: hot, glow: [RULE] },
      { say: 'The trick: leave just 1 coin for Asha. So take all 3 coins of pile 1.', scene: hot1, tap: tip(0), tone: 'good' },
      { say: 'Asha has to take the last coin. So she loses and you win!', scene: hot2, tone: 'good' },
      { say: '3 or 4 players: whoever takes the last coin is out. The others get new piles. The last one who stays wins.', scene: table([0, 0], { players: 3, turn: null, moves: 1, takes: [{ seat: 2, from: [1], count: 1 }], marks: { 2: '❌' }, out: [2], rule: LAST_LOSES }) },
    ],
  },
  {
    id: 'limit',
    icon: '✋',
    title: 'A room with a limit',
    group: GROUPS.special,
    steps: [
      { say: `Some rooms have a limit, here ${LIMIT}. The line on the table tells you.`, scene: limited, glow: [RULE] },
      { say: `So you may take 1, 2 or ${LIMIT} coins in a turn.`, scene: { ...limited, pick: { from: [0], count: LIMIT } }, tone: 'good' },
      { say: `${LIMIT + 1} coins are too many, even if the pile has more.`, scene: { ...limited, pick: { from: [0], count: LIMIT + 1 } }, pops: [no(0)], tone: 'bad' },
      { say: 'Pile 2 has only 2 coins. So there you may take 1 or 2.', scene: { ...limited, pick: { from: [1], count: 2 } } },
    ],
  },
  {
    id: 'one',
    icon: '🗼',
    title: 'Only 1 pile',
    group: GROUPS.special,
    steps: [
      { say: `Some rooms have 1 big pile. The limit is ${LIMIT} coins a turn, or what the host sets. Here 7 are left.`, scene: one },
      { say: `The trick: leave ${LIMIT + 1} coins for Asha. So take ${LIMIT} now.`, scene: one1, tap: tip(0), sum: '7 − 3 = 4', tone: 'good' },
      { say: `Asha may take 1, 2 or ${LIMIT}, never all ${LIMIT + 1}. She takes 1.`, scene: one2, sum: '4 − 1 = 3' },
      { say: 'You take the other 3. The last coin is yours: you win!', scene: one3, tap: tip(0), sum: '3 − 3 = 0', tone: 'good' },
      { say: `With more coins, leave 8, 12 or 16. It works because the limit is ${LIMIT}, and ${LIMIT} + 1 = ${LIMIT + 1}.`, scene: table([8], { max: LIMIT, rule: LIMITED, turn: 1 }), sum: '4 + 4 = 8' },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'With 3 or 4 players',
    group: GROUPS.special,
    steps: [
      { say: 'Everyone plays alone, one after the other: you, Asha, Ravi. Then you again.', scene: trio },
      { say: 'You take 1 coin. Asha takes the last one: she wins this round and is first.', scene: { ...trio1, marks: { 1: '🥇' } } },
      { say: 'Asha is done. You and Ravi get new piles. Ravi starts, he sits after Asha.', scene: again, glow: [who(2)] },
      { say: 'Ravi takes 1, you take the last 3 coins. You are second and Ravi is third.', scene: { ...again1, marks: { 0: '🥈', 1: '🥇', 2: '🥉' } }, tone: 'good' },
      { say: '4 players play the same way, just 1 round more. The one who is left at the end is last.', scene: table([5, 2, 8], { players: 4 }) },
    ],
  },
  {
    id: 'team',
    icon: '🤝',
    title: '2 vs 2: play as a team',
    group: GROUPS.special,
    steps: [
      { say: 'You and Ravi play against Asha and Meera. The turns go: you, Asha, Ravi, Meera.', scene: pairs, glow: [who(0), who(2)] },
      { say: 'You take 1 coin and Asha takes 1. Now it is Ravi’s turn.', scene: pairs1 },
      { say: 'Ravi takes the last coin. It counts for both of you: your team wins!', scene: pairs2, tone: 'good' },
      { say: 'If the last coin loses in your room, the team that takes it loses.', scene: { ...pairs2, takes: [{ seat: 1, from: [2], count: 1 }], rule: LAST_LOSES } },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `A room can have a clock: ${TURN_SECONDS.join(', ').replace(/, (\d+)$/, ' or $1')} seconds for each turn.`, scene: late, glow: [who(0)] },
      { say: 'No move in time? The game takes coins for you. Then it is Asha’s turn.', scene: { ...take(late, 1, 1), clock: undefined } },
      { say: `Miss ${TURN_TIMER.missesToAway} turns in a row and you get only ${TURN_TIMER.awaySec} seconds, until you play yourself again.`, scene: table([3, 3], { clock: TURN_TIMER.awaySec }), glow: [who(0)], tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: '2 players: Asha leaves the game. You win at once, even with coins on the table.', scene: won(table([3, 5, 2], { marks: { 1: '👋' }, out: [1] }), 0), tone: 'good' },
      { say: 'But if the host removes Asha, the game stops and nobody wins.', scene: table([3, 5, 2], { turn: null, marks: { 1: '🚫' }, out: [1] }) },
      { say: '3 or 4 players: Ravi leaves and is last. The others play on with the same piles.', scene: table([3, 5, 2], { players: 3, marks: { 2: '👋' }, out: [2] }) },
      { say: '2 vs 2: Ravi leaves. Now you play his turns too. If you also leave, the others win.', scene: table([3, 5, 2], { players: 4, teams: true, marks: { 2: '👋' }, out: [2] }) },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'The host can choose 1 to 6 piles. Here there are 6.', scene: table([5, 2, 7, 1, 4, 6], { players: 0, turn: null, names: [], tall: 7 }) },
      { say: 'Small piles have 1 to 7 coins, medium 1 to 12, big 5 to 20.', scene: table([7, 12, 20], { players: 0, turn: null, names: ['Small', 'Medium', 'Big'], tall: 20 }) },
      { say: 'A single pile is bigger: 10 to 15, 15 to 25 or 25 to 40 coins. Over 20, it has 2 towers.', scene: table([25], { players: 0, turn: null, tall: 20 }) },
      { say: 'The host also chooses a limit of 2 to 5 coins or none, and if the last coin wins or loses.', scene: table([5, 2, 4], { rule: `Take 1 to 5 from one pile · last coin loses`, tall: 5 }), glow: [RULE] },
    ],
  },
];

const game: LearnGame<NimScene> = {
  kind: 'nim',
  goal: 'Take coins in turn. The last coin wins. In some rooms it loses.',
  seats: NAMES.map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  // the coins of a case keep the size its biggest pile needs
  cases: cases.map((c) => {
    const tall = Math.max(...c.steps.flatMap((s) => s.scene.piles));
    return { ...c, steps: c.steps.map((s) => ({ ...s, scene: { key: c.id, tall, ...s.scene } })) };
  }),
  first: (config) => (gameOpt<string>(config, 'last') === 'loses' ? 'loses' : gameOpt<number>(config, 'piles') === 1 ? 'one' : gameOpt<number>(config, 'take') > 0 ? 'limit' : undefined),
  Board: NimScenes,
};

export default game;
