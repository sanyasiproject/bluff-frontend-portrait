// Raja Mantri Chor Sipahi, case by case. Who sees what, every guess and every point come from the game's own rules (boards/rmcs.tsx)
import { gameInfo, RMCS_OPEN_SEC, RMCS_POINTS } from '../../types';
import { at, CLOCK, COLORS, deal, guess, NAMES, open, paper, PLAQUE, points, ready, RmcsScenes, type RmcsScene } from '../boards/rmcs';
import { GROUPS, type LearnCase, type LearnGame, type LearnPop } from '../types';

const ALL = [0, 1, 2, 3];
const { raja: RAJA, mantri: MANTRI, sipahi: SIPAHI, chor: CHOR } = RMCS_POINTS;
/** the Mantri's time on the server */
const GUESS_SEC = 20;

/** what these seats get, as a sign on their chits */
const signs = (s: RmcsScene, ...seats: number[]): LearnPop[] =>
  seats.map((i) => ({ at: at('pts', i), text: points(s)[i] ? `+${points(s)[i]}` : '0', tone: points(s)[i] ? 'good' : 'bad' }));
/** the same, flying to their names */
const fly = (s: RmcsScene, ...seats: number[]): LearnPop[] => signs(s, ...seats).map((p, k) => ({ ...p, seat: seats[k] }));
/** everyone's points once these seats have theirs */
const score = (s: RmcsScene, seats = ALL): number[] => points(s).map((p, i) => (seats.includes(i) ? p : 0));
const paid = (s: RmcsScene): RmcsScene => ({ ...s, paid: true });
const NONE = [0, 0, 0, 0];

/** the round most cases show: you are the Mantri, Asha the Raja, Ravi the Chor, Meera the Sipahi */
const mine = (sec: number) => ready('MRCS', { sec });
const right = guess(mine(9), 2);
const wrong = guess(mine(9), 3);

const first = deal('SRMC', { sec: RMCS_OPEN_SEC });
const chor = ready('CMSR', { sec: 11 });
const away = paid(guess(chor, 2));
const sipahi = ready('SRMC', { sec: 13 });
const late = paid(guess(ready('MCRS'), null));

const five = ['MRCS+', 'SMRC-', 'CSMR+', 'RCSM-', 'RMCS-'];
const tie = ['RMCS+', 'SRMC+', 'MCRS+', 'RSCM+', 'CRSM+'];
const gone = ['SCMR-', 'MCSR+', 'RSCM+', 'SMRC-', 'CMSR+'];
/** the paper after this many rounds, with the newest ones and your total marked */
const sum = (n: number, ...fresh: number[]) => ({ scene: paper(five.slice(0, n), { fresh, done: n === five.length }), glow: [at('total', 0)] });
const rounds = gameInfo('rmcs').options.find((o) => o.id === 'rounds')!.choices.map((c) => c.value);

const cases: LearnCase<RmcsScene>[] = [
  {
    id: 'goal',
    icon: '📜',
    title: 'Four chits, four roles',
    group: GROUPS.basic,
    steps: [
      { say: 'Four chits are mixed, one for each player. Every chit has a role on it.', scene: deal('MRCS', { mixed: true }) },
      { say: `The Raja (king) gets ${RAJA} points and the Mantri (minister) gets ${MANTRI}.`, scene: deal('MRCS', { faces: true }), glow: [at('chit', 1), at('chit', 0)] },
      { say: `The Sipahi (policeman) gets ${SIPAHI} points and the Chor (thief) gets ${CHOR}.`, scene: deal('MRCS', { faces: true }), glow: [at('chit', 3), at('chit', 2)] },
      { say: `But the Mantri has to find the Chor. If he taps the wrong player, the Chor gets the ${MANTRI}.`, scene: deal('MRCS', { faces: true }), glow: [at('chit', 0), at('chit', 2)] },
      { say: 'Then the next round starts with new chits. After 5 rounds the most points wins.', scene: deal('RSMC', { mixed: true, round: 2 }), glow: [PLAQUE] },
    ],
  },
  {
    id: 'open',
    icon: '👆',
    title: 'Open your chit',
    group: GROUPS.basic,
    steps: [
      { say: 'Everyone has one chit now. Tap yours to open it.', scene: first },
      { say: 'You are the Sipahi. Only you can see that.', scene: open(first, [0], { sec: 6 }), tap: at('chit', 0) },
      { say: 'Ravi opens his chit too. You only see a ✓, not his role.', scene: open(first, [0, 2], { sec: 5 }), glow: [at('tick', 2)] },
      { say: 'Only the Raja is no secret. Asha opens her chit, and everyone sees that she is the Raja.', scene: open(first, [0, 2, 1], { sec: 4 }), glow: [at('chit', 1)] },
      { say: 'When all four chits are open, everyone also sees the Mantri. Here it is Ravi.', scene: open(first, [0, 2, 1, 3], { sec: GUESS_SEC }), glow: [at('chit', 2)] },
    ],
  },
  {
    id: 'find',
    icon: '🔍',
    title: 'The Mantri finds the Chor',
    group: GROUPS.basic,
    steps: [
      { say: 'Now you are the Mantri. Asha is the Raja, so the Chor is Ravi or Meera.', scene: mine(GUESS_SEC), glow: [at('chit', 2), at('chit', 3)] },
      { say: `You do not know who it is. You have ${GUESS_SEC} seconds, and you can tap only once.`, scene: mine(14), glow: [CLOCK] },
      { say: `You tap Ravi, and he is the Chor! You found him, so you keep your ${MANTRI} points.`, scene: paid(right), tap: at('chit', 2), pops: signs(right, 0), tone: 'good' },
    ],
  },
  {
    id: 'next',
    icon: '🔀',
    title: 'New chits every round',
    group: GROUPS.basic,
    steps: [
      { say: 'At the end of a round all chits are open. The next round starts by itself.', scene: paid(right) },
      { say: 'The chits are mixed again, and everyone gets a new one.', scene: deal('RSMC', { mixed: true, round: 2 }), glow: [PLAQUE] },
      { say: 'Now you are the Raja! Who was the Chor before does not matter any more.', scene: open(deal('RSMC', { round: 2, sec: 6 }), [0]), tone: 'good' },
    ],
  },
  {
    id: 'right',
    icon: '✅',
    title: 'The Mantri is right',
    group: GROUPS.points,
    steps: [
      { say: 'You are the Mantri and you found the Chor. So everyone gets the points on their chit.', scene: right, score: NONE },
      { say: `Asha is the Raja and gets ${RAJA}. You are the Mantri and get ${MANTRI}.`, scene: paid(right), pops: fly(right, 0, 1), score: score(right, [0, 1]), tone: 'good' },
      { say: `Meera is the Sipahi and gets ${SIPAHI}. Ravi is the Chor and gets nothing.`, scene: paid(right), pops: fly(right, 2, 3), score: score(right) },
    ],
  },
  {
    id: 'wrong',
    icon: '❌',
    title: 'The Mantri is wrong',
    group: GROUPS.points,
    steps: [
      { say: 'You are the Mantri again. This time you think that Meera is the Chor.', scene: mine(9), score: NONE, glow: [at('chit', 3)] },
      { say: 'But Meera is the Sipahi! The Chor is Ravi, and he got away.', scene: wrong, tap: at('chit', 3), score: NONE, tone: 'bad' },
      { say: `Now you and Ravi swap points: Ravi gets your ${MANTRI}, and you get ${CHOR}.`, scene: paid(wrong), pops: fly(wrong, 0, 2), score: score(wrong, [0, 2]), tone: 'bad' },
      { say: `The Raja still gets ${RAJA} and the Sipahi ${SIPAHI}.`, scene: paid(wrong), pops: fly(wrong, 1, 3), score: score(wrong) },
    ],
  },
  {
    id: 'add',
    icon: '🧮',
    title: 'Points add up every round',
    group: GROUPS.points,
    steps: [
      { say: `Round 1: you are the Mantri and you found the Chor. ${MANTRI} points for you.`, ...sum(1, 1), tone: 'good' },
      { say: `Round 2: now you are the Sipahi and get ${SIPAHI} more.`, ...sum(2, 2), sum: '800 + 500 = 1300', tone: 'good' },
      { say: 'Round 3: you are the Chor, and the Mantri found you. You get 0, but you lose nothing.', ...sum(3, 3), sum: '1300 + 0 = 1300' },
      { say: 'Rounds 4 and 5: you are the Raja two times. The most points at the end wins: that is you!', ...sum(5, 4, 5), sum: '1300 + 2000 = 3300', tone: 'good' },
    ],
  },
  {
    id: 'quiet',
    icon: '👑',
    title: 'You are the Raja or the Sipahi',
    group: GROUPS.special,
    steps: [
      { say: `You are the Raja, the best chit. Everyone sees it, and you always get ${RAJA} points.`, scene: open(deal('RCMS', { sec: 5 }), [0, 3]), glow: [at('chit', 0)] },
      { say: 'You are the Sipahi. Asha is the Raja and Ravi the Mantri, so you know: Meera is the Chor!', scene: sipahi, glow: [at('chit', 3)] },
      { say: `But only the Mantri may tap. Ravi taps you, and that is wrong. You still get your ${SIPAHI}.`, scene: paid(guess(sipahi, 0)), pops: signs(guess(sipahi, 0), 0) },
    ],
  },
  {
    id: 'chor',
    icon: '🦹',
    title: 'You are the Chor',
    group: GROUPS.special,
    steps: [
      { say: 'You are the Chor, and only you know it. Asha is the Mantri: will she tap you or Ravi?', scene: chor, glow: [at('chit', 0), at('chit', 2)] },
      { say: `Asha taps Ravi. That is wrong, so you got away! You get her ${MANTRI} points.`, scene: away, pops: signs(away, 0), tone: 'good' },
      { say: `If Asha taps you, you are caught. Then you get ${CHOR}, and she keeps her ${MANTRI}.`, scene: paid(guess(chor, 0)), tone: 'bad' },
    ],
  },
  {
    id: 'late',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${RMCS_OPEN_SEC} seconds to open your chit. Here only 1 second is left.`, scene: open(deal('MCRS', { sec: 1 }), [1, 2, 3]), glow: [CLOCK] },
      { say: 'You did not tap? Then your chit opens by itself. You lose nothing.', scene: ready('MCRS', { sec: GUESS_SEC }) },
      { say: `But the Mantri has to tap in time. Here only 1 of the ${GUESS_SEC} seconds is left.`, scene: ready('MCRS', { sec: 1 }), glow: [CLOCK] },
      { say: `Too late! That counts as a wrong guess: the Chor Asha gets ${MANTRI}, and you get ${CHOR}.`, scene: late, pops: signs(late, 1, 0), tone: 'bad' },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Meera leaves in round 3. Her chit stays on the table and opens by itself.', scene: open(deal('RSCM', { round: 3, left: [3], sec: 6 }), [0, 3]), glow: [at('name', 3)] },
      { say: 'Here Meera is the Mantri. The game guesses for her: right or wrong, by pure luck.', scene: ready('RSCM', { round: 3, left: [3], sec: GUESS_SEC }), glow: [at('chit', 1), at('chit', 2)] },
      { say: 'At the end Meera cannot win, even with the most points. Here you win.', scene: paper(gone, { left: [3], done: true }), glow: [at('total', 0)], tone: 'good' },
      { say: 'If all the others leave, the game ends at once and you win.', scene: open(deal('SCMR', { round: 2, left: [1, 2, 3] }), [0]), tone: 'good' },
      { say: 'But if the host removes the last other player, the game stops and nobody wins.', scene: open(deal('SCMR', { round: 2, left: [2, 3], removed: 1 }), [0]), glow: [at('name', 1)] },
    ],
  },
  {
    id: 'tie',
    icon: '🏆',
    title: 'Equal points at the end',
    group: GROUPS.special,
    steps: [
      { say: 'You and Asha both have 3300 points. Then you both win.', scene: paper(tie, { done: true }), glow: [at('total', 0), at('total', 1)], tone: 'good' },
      { say: 'Two players are first, so nobody is second. Meera is third and Ravi is fourth.', scene: paper(tie, { done: true }), glow: [at('total', 3), at('total', 2)] },
    ],
  },
  {
    id: 'players',
    icon: '👥',
    title: 'Always 4 players',
    group: GROUPS.special,
    steps: [
      { say: 'You need exactly 4 players, one for each chit. Everyone plays alone, there are no teams.', scene: deal('SRMC', { sec: RMCS_OPEN_SEC }), glow: ALL.map((i) => at('name', i)) },
      { say: 'Not enough people? Then the host can add bots. They get chits like everyone else.', scene: deal('CSMR', { bots: [2, 3], sec: RMCS_OPEN_SEC }), glow: [at('name', 2), at('name', 3)] },
      { say: 'A bot knows no secrets. As the Mantri it taps one of the two by pure luck.', scene: ready('CSMR', { bots: [2, 3], sec: GUESS_SEC }), glow: [at('chit', 0), at('chit', 1)] },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: `The host picks the number of rounds: ${rounds.join(' or ')}. The usual number is ${rounds[0]}.`, scene: deal('SRMC', { sec: RMCS_OPEN_SEC }), glow: [PLAQUE] },
      { say: 'With 10 rounds the game is longer, and everyone gets more chances to be the Raja.', scene: deal('SRMC', { rounds: 10, sec: RMCS_OPEN_SEC }), glow: [PLAQUE] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'You are the Mantri. Before you tap, ask in the chat: who is the Chor?', scene: mine(18), glow: [at('chit', 2), at('chit', 3)] },
      { say: 'Ravi and Meera both say: not me! So one of them is lying.', scene: { ...mine(12), says: { 2: 'Not me! 😇', 3: 'Not me! 😇' } } },
      { say: 'Look how they answer, then tap. And when you are the Chor: stay calm and act innocent!', scene: ready('CMSR', { sec: 12 }), glow: [at('chit', 0)] },
    ],
  },
];

const game: LearnGame<RmcsScene> = {
  kind: 'rmcs',
  goal: 'Every round you get a secret chit with points. After 5 rounds the most points wins.',
  seats: NAMES.map((name, i) => ({ name, color: COLORS[i] })),
  cases,
  Board: RmcsScenes,
};

export default game;
