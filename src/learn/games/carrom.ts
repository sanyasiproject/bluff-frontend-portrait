// Carrom as short played cases. Every shot is played by the game's own physics and the server's rules (learn/boards/carrom)
import { powerOf } from '../../games/carrom/shotKit';
import { CARROM_RULES, CARROM_TURN_MS, gameOpt } from '../../types';
import { CarromScenes, FULL, LIFT, SHOOT, SOFT, aim, button, coin, line, name, opening, pocket, pocketedBy, pointsFor, pot, rest, shoot, table, type CarromScene, type Shot } from '../boards/carrom';
import { GROUPS, type LearnGame, type LearnPop, type LearnStep } from '../types';

const MODE = 'The other mode: Points';
const COINS = 'Coins pocketed';
const POINTS = 'Points';
const { points: P, foul: FOUL, queenBonus: QUEEN, target: TARGET, maxBoards: BOARDS } = CARROM_RULES;

type Played = Pick<LearnStep<CarromScene>, 'scene' | 'score' | 'pops' | 'tap'>;

/** a Classic shot: each coin that fell flies to its owner, a coin that goes back leaves the shooter */
function play(s: CarromScene, shot: Shot, seat = 0): Played {
  const scene = shoot(s, seat, shot);
  const { out, ways } = scene.play!;
  const hole = (id: string) => pocket(ways.find((w) => w.id === id)!.pocket!);
  const pops: LearnPop[] = [
    ...out.kept.filter((id) => id !== 'Q').map((id) => ({ at: hole(id), text: '+1', seat })),
    // two signs on one pocket would hide each other: the second one stands at its owner's coins
    ...out.given.map((id) => ({ at: out.kept.length ? pot(1 - seat, id) : hole(id), text: '+1', seat: 1 - seat })),
    ...out.returned.filter((id) => s.potted[seat].includes(id) && id !== 'Q').map((id) => ({ at: coin(id), text: '−1', seat })),
  ];
  return { scene, score: pocketedBy(scene), pops };
}
/** the same after a tap on Shoot */
const tap = (s: CarromScene, shot: Shot): Played => ({ ...play(s, shot), tap: SHOOT });
/** a board that only waits, with everyone's coins */
const show = (scene: CarromScene): Played => ({ scene, score: pocketedBy(scene) });

const COVERED = { state: 'covered', by: '0' } as const;
const HERS = { state: 'covered', by: '1' } as const;

/* ---------- Classic ---------- */
const goal = table([[0.24, 0.3], [0.66, 0.36], [0.8, 0.58]], [[0.36, 0.62], [0.7, 0.18], [0.2, 0.52]], [0.5, 0.5]);
const GOAL: Shot = [0.58, -0.49, 0.87, 0.15];
const allIn = table([], [[0.36, 0.62], [0.7, 0.18], [0.2, 0.52]], null, { queen: COVERED, turn: undefined });

const turn = table([[0.15, 0.24], [0.68, 0.34]], [[0.36, 0.42], [0.82, 0.56]], [0.5, 0.5]);
const TURN: Shot = [0.25, -0.31, 0.95, 0.15];
const turned = play(turn, TURN);
/** the same long pull with Full and with Soft */
const pull = (range: 'full' | 'soft'): Shot => [TURN[0], TURN[1], TURN[2], powerOf(0.7, range)];

const next = table([[0.28, 0.24], [0.74, 0.36]], [[0.3, 0.66], [0.66, 0.68]], [0.5, 0.5]);
const NEXT: Shot[] = [[0.71, -0.48, 0.88, 0.15], [0.92, -0.01, 1, 0.15], [0.29, 0.54, 0.84, 0.15]];
const next1 = tap(next, NEXT[0]);
const next2 = tap(rest(next1.scene), NEXT[1]);

const BREAK: Shot = [0.4, 0.2, 1, 0.75];

const win = table([[0.76, 0.24]], [[0.3, 0.34], [0.42, 0.62], [0.2, 0.56], [0.62, 0.52]], null, { queen: COVERED });
const WIN: Shot = [0.21, 0.58, 0.81, 0.15];
const won = shoot(win, 0, WIN);
const left = pointsFor(won, 'w', false);
const full = pointsFor(won, 'w', true);
const LEFT = won.coins.map((c) => coin(c.id));

const queen = table([[0.8, 0.3], [0.24, 0.6], [0.88, 0.56]], [[0.62, 0.66], [0.34, 0.32]], [0.5, 0.5]);
const QUEEN1: Shot = [0.08, 0.58, 0.82, 0.15];
const queen1 = tap(queen, QUEEN1);
const QUEEN2: Shot = [0.71, 0.3, 0.96, 0.15];
/** the queen first, then the white coin in the same corner */
const both = table([[0.1, 0.1], [0.7, 0.62]], [[0.76, 0.36], [0.4, 0.66]], [0.09, 0.23]);
const BOTH: Shot = [0.04, -0.21, 0.98, 0.33];

const pending = table([[0.72, 0.3], [0.24, 0.6]], [[0.62, 0.66], [0.34, 0.32]], null, { queen: { state: 'pending', by: '0' } });
const BACK: Shot = [0.79, 0.09, 1, 0.15];
const risk = table([[0.72, 0.34], [0.34, 0.66]], [[0.4, 0.3], [0.84, 0.6]], [0.13, 0.2]);
const RISK: Shot = [0.63, -0.57, 0.82, 0.33];
/** none of the white coins is in yet: a full board, the queen alone at the left */
const WHITES: [number, number][] = [[0.62, 0.3], [0.74, 0.22], [0.86, 0.34], [0.7, 0.46], [0.85, 0.54], [0.54, 0.4], [0.66, 0.6], [0.8, 0.66], [0.48, 0.6]];
const BLACKS: [number, number][] = [[0.5, 0.26], [0.62, 0.18], [0.76, 0.34], [0.88, 0.44], [0.6, 0.5], [0.74, 0.56], [0.56, 0.7], [0.4, 0.5], [0.36, 0.64]];
const early = table(WHITES, BLACKS, [0.22, 0.24]);
const EARLY: Shot = [1, -0.69, 0.72, 0.15];

const foul = table([[0.13, 0.2], [0.72, 0.34], [0.34, 0.66], [0.6, 0.62]], [[0.4, 0.3], [0.84, 0.6], [0.2, 0.5]], [0.5, 0.5]);
const FOUL1: Shot = [0.83, -0.62, 0.79, 0.33];
const foul2 = table([[0.13, 0.2], [0.72, 0.34], [0.34, 0.66], [0.6, 0.62], [0.62, 0.44]], [[0.4, 0.3], [0.84, 0.6], [0.2, 0.5]], [0.5, 0.5]);
const FOUL2: Shot = [0.63, -0.57, 0.82, 0.33];
const FOUL3: Shot = [0.42, 0, 1, 0.03];
const fresh = table([[0.13, 0.2], ...WHITES.slice(1)], BLACKS, [0.3, 0.36]);
const FRESH: Shot = [0, -0.19, 0.98, 0.33];

const hers = table([[0.72, 0.34], [0.3, 0.64], [0.86, 0.6]], [[0.26, 0.26], [0.62, 0.66], [0.16, 0.5]], [0.5, 0.5]);
const HERS1: Shot = [0.67, -0.5, 0.87, 0.15];
const mix = table([[0.1, 0.1], [0.7, 0.62], [0.84, 0.46]], [[0.09, 0.23], [0.4, 0.66]], [0.5, 0.5]);
const MIX: Shot = [0.04, -0.21, 0.98, 0.33];

const gift = table([[0.72, 0.4], [0.34, 0.62], [0.62, 0.6]], [[0.24, 0.26]], null, { queen: HERS });
const GIFT: Shot = [0.58, -0.46, 0.89, 0.15];
const given = shoot(gift, 0, GIFT);
const theirs = pointsFor(given, 'b', false);
const tooSoon = table([[0.72, 0.4], [0.34, 0.62], [0.62, 0.66]], [[0.24, 0.26]], [0.5, 0.5]);
const SOON: Shot = [0.58, -0.46, 0.89, 0.15];

const last = table([[0.24, 0.28]], [[0.16, 0.52], [0.68, 0.6], [0.36, 0.66], [0.84, 0.46]], [0.5, 0.5]);
const LAST: Shot[] = [[0.83, -0.47, 0.88, 0.15], [0.5, -0.41, 0.91, 0.15], [0.5, -0.41, 0.91, 0.15]];
const last1 = tap(last, LAST[0]);

const wall = table([[0.22, 0.14], [0.3, 0.68], [0.8, 0.3]], [[0.2, 0.36], [0.33, 0.43], [0.46, 0.52]], [0.62, 0.22]);
const WALL: Shot = [0.94, 0.85, 0.52, 0.26];
const behind = table([[0.17, 0.93], [0.66, 0.36]], [[0.32, 0.4], [0.76, 0.6], [0.24, 0.6]], [0.5, 0.5]);
const BEHIND: Shot = [0.3, -0.92, -0.39, 0.15];

/** the server's shot when the time is up */
const AUTO: Shot = [0.5, 0, 1, 0.3];
const slow = table([[0.46, 0.42], [0.24, 0.34], [0.8, 0.5]], [[0.72, 0.28], [0.26, 0.6]], [0.7, 0.62]);
const empty = table([[0.36, 0.44], [0.24, 0.34], [0.8, 0.5]], [[0.72, 0.28], [0.26, 0.6]], [0.7, 0.62]);
const autoShot = (s: CarromScene): Played => {
  const scene = shoot(s, 0, AUTO, true);
  return { ...play(s, AUTO), scene: { ...scene, chip: '⏱️ 0' } };
};

const four = table([[0.28, 0.72], [0.74, 0.62]], [[0.3, 0.34], [0.68, 0.36]], [0.5, 0.5], { players: 4, potted: [['W3', 'W4', 'W5', 'W6'], [], ['W7', 'W8', 'W9'], []] });
const TEAM: Shot = [0.25, 0.54, 0.84, 0.15];
const three: Partial<CarromScene> = { mode: 'freestyle', players: 3 };

/* ---------- Points ---------- */
/** a Points shot: what each piece gives, and the 10 a foul takes */
function score(s: CarromScene, shot: Shot, before: [number, number]): Played {
  const scene = shoot(s, 0, shot);
  const { out, ways } = scene.play!;
  const pops: LearnPop[] = out.kept.filter((id) => id !== 'Q').map((id) => ({ at: pocket(ways.find((w) => w.id === id)!.pocket!), text: `+${id[0] === 'W' ? P.w : P.b}`, seat: 0 }));
  if (out.queenNote === 'covered') pops.push({ at: pot(0, 'Q'), text: `+${P.q}`, seat: 0 });
  if (out.foul) pops.push({ at: name(0), text: `−${FOUL}`, seat: 0 });
  return { scene, score: [before[0] + out.points, before[1]], pops };
}
const FREE = { mode: 'freestyle', potted: [[], []] as string[][] } as const;
const free = table([[0.3, 0.28], [0.76, 0.62]], [[0.72, 0.3], [0.3, 0.62]], [0.5, 0.5], { ...FREE });
const FREE_SHOTS: Shot[] = [[0.71, -0.48, 0.87, 0.15], [0.25, 0.56, 0.83, 0.15], [0.13, 0.08, 1, 0.15]];
const free1 = score(free, FREE_SHOTS[0], [0, 0]);
const free2 = score(rest(free1.scene), FREE_SHOTS[1], [P.w, 0]);
const free3 = score(rest(free2.scene), FREE_SHOTS[2], [P.w + P.b, 0]);

const rich = table([[0.76, 0.6]], [[0.26, 0.3], [0.64, 0.66]], [0.62, 0.34], { mode: 'freestyle', potted: [['W2', 'W3', 'B3'], ['W4', 'W5', 'B4', 'B5']] });
const RICH = 2 * P.w + P.b;
const RICHER = 2 * P.w + 2 * P.b;
const RICH_SHOTS: Shot[] = [[0.25, 0.45, 0.89, 0.15], [0.67, -0.53, 0.85, 0.15], [0.21, -0.13, 0.99, 0.15], [0.21, 0.56, 0.83, 0.15]];
const rich1 = score(rich, RICH_SHOTS[0], [RICH, RICHER]);
const rich2 = score(rest(rich1.scene), RICH_SHOTS[1], [RICH, RICHER]);
const alone = table([], [], [0.7, 0.3], { mode: 'freestyle', potted: [['W1', 'W2', 'W3', 'W4', 'W5', 'B1', 'B2', 'B3'], ['W6', 'W7', 'W8', 'W9', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9']] });

const slip = table([[0.13, 0.2], [0.72, 0.62]], [[0.4, 0.34], [0.84, 0.4]], [0.5, 0.5], { mode: 'freestyle', potted: [['W3', 'B3'], ['W4']] });
const SLIP: Shot[] = [[0.08, -0.26, 0.97, 0.33], [0.33, -0.39, 0.92, 0.33], [0.2, 0, 1, 0.05]];
const poor: CarromScene = { ...slip, potted: [[], ['W4']] };
/** 5 × 20 + 2 × 10 + 50 = 170 for you, 4 × 20 + 6 × 10 = 140 for Asha */
const one = table([], [[0.26, 0.3]], null, { mode: 'freestyle', queen: COVERED, potted: [['W1', 'W2', 'W3', 'W4', 'W5', 'B2', 'B3', 'Q'], ['W6', 'W7', 'W8', 'W9', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9']] });
const ONE: Shot = [0.67, -0.53, 0.85, 0.15];
/** 4 × 20 + 3 × 10 + 50 and 5 × 20 + 6 × 10: 160 each */
const equal = table([], [], null, { mode: 'freestyle', queen: COVERED, turn: undefined, potted: [['W1', 'W2', 'W3', 'W4', 'B1', 'B2', 'B3', 'Q'], ['W5', 'W6', 'W7', 'W8', 'W9', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9']] });
const MINE = 170;
const ASHA = 140;

const game: LearnGame<CarromScene> = {
  kind: 'carrom',
  goal: 'Shoot all your coins into the corners before Asha does.',
  seats: [{ name: 'You', color: '#fff1cf' }, { name: 'Asha', color: '#7d6857' }, { name: 'Ravi', color: '#fff1cf' }, { name: 'Meera', color: '#7d6857' }],
  Board: CarromScenes,
  // Points has other rules: open its first case
  first: (config) => (gameOpt<string>(config, 'mode') === 'freestyle' ? 'free' : undefined),
  cases: [
    {
      id: 'goal',
      icon: '⚪',
      title: 'Your coins into the corners',
      group: GROUPS.basic,
      count: COINS,
      steps: [
        { say: 'White coins are yours, black ones are Asha’s. Each of you has 9 coins, 6 are already in.', ...show(rest(goal)) },
        { say: 'You shoot the big striker at a white coin. The coin should fall into a corner pocket.', ...show(aim(goal, GOAL)), glow: [coin('S'), coin('W1')] },
        { say: 'It is in! Now 7 of your 9 coins are in.', ...tap(goal, GOAL), sum: '6 + 1 = 7', tone: 'good' },
        { say: 'The red coin is the queen. One of you can take her too: she is worth 3 extra points.', ...show(rest(shoot(goal, 0, GOAL))), glow: [coin('Q')] },
        { say: 'All 9 white coins are in and the queen is taken? Then you win the board.', ...show(allIn), tone: 'good' },
      ],
    },
    {
      id: 'turn',
      icon: '👆',
      title: 'What you do in a turn',
      group: GROUPS.basic,
      count: COINS,
      steps: [
        { say: 'Your turn: the striker waits on your line. Drag it left or right, but not onto a coin.', ...show(rest(turn)) },
        { say: 'You put it here. From here it can push your coin to the corner.', ...show(rest(turn, { wait: TURN[0] })), tap: line(0) },
        { say: 'Press the board anywhere and pull back, like a slingshot. The dots show where you shoot.', ...show(aim(turn, TURN, { pull: [0.55, 0.32] })) },
        { say: 'A longer pull is a harder shot. Let go, then tap Shoot: your coin rolls in.', ...turned, tap: SHOOT, sum: '7 + 1 = 8', tone: 'good' },
        { say: 'Wrong aim? Go back to the small ring before you let go. Then nothing is shot.', ...show(aim(turned.scene, [0.7, 0.1, 1, 0.2], { pull: [0.4, 0.3], cancel: true })) },
      ],
    },
    {
      id: 'next',
      icon: '🔁',
      title: 'Who shoots next?',
      group: GROUPS.basic,
      count: COINS,
      steps: [
        { say: 'The bright name shows whose turn it is. You aim at a white coin.', ...show(aim(next, NEXT[0])), glow: [name(0)] },
        { say: 'Your own coin is in, so you shoot again.', ...next1, sum: '7 + 1 = 8', tone: 'good' },
        { say: 'This time nothing falls in. You lose nothing, but now it is Asha’s turn.', ...next2 },
        { say: 'Asha sits opposite and shoots at the black coins. One is in, so she shoots again.', ...play(next2.scene, NEXT[2], 1) },
      ],
    },
    {
      id: 'start',
      icon: '🌼',
      title: 'The start of a board',
      group: GROUPS.basic,
      steps: [
        { say: 'Every board starts like this: 9 white coins, 9 black ones and the queen in the middle.', scene: aim(opening(), BREAK) },
        { say: 'The first player in the room has white and shoots first. The coins fly apart.', scene: shoot(opening(), 0, BREAK), tap: SHOOT },
        { say: 'You got black? Your own line is always at the bottom of your screen.', scene: opening({ black: true, turn: 1 }), glow: [name(0)] },
      ],
    },
    {
      id: 'win',
      icon: '🏆',
      title: 'Points for the winner',
      group: GROUPS.points,
      count: POINTS,
      steps: [
        { say: `Your last white coin. You already have the queen. Asha still has ${LEFT.length} coins on the board.`, scene: aim(win, WIN), score: [0, 0], glow: LEFT },
        { say: 'It is in: you win the board. Each black coin that is left gives you 1 point.', scene: won, tap: SHOOT, score: [left, 0], pops: LEFT.map((at) => ({ at, text: '+1', seat: 0 })), sum: `${LEFT.length} coins × 1 = ${left}`, tone: 'good' },
        { say: `You covered the queen too: ${QUEEN} points more.`, scene: rest(won), score: [full, 0], pops: [{ at: pot(0, 'Q'), text: `+${QUEEN}`, seat: 0 }], sum: `${left} + ${QUEEN} = ${full}`, tone: 'good' },
        { say: 'Asha lost this board, so she gets no points. Her coins in the pockets do not count.', scene: rest(won), score: [full, 0] },
        { say: `Asha has the queen, but you win the board? Then nobody gets the ${QUEEN} points.`, scene: rest(table([], win.coins.slice(1).map((c): [number, number] => [c.x, c.y]), null, { queen: HERS, turn: undefined })), glow: [pot(1, 'Q')], sum: `${left} + 0 = ${left}` },
      ],
    },
    {
      id: 'queen',
      icon: '👑',
      title: 'The queen needs a cover',
      group: GROUPS.points,
      count: COINS,
      steps: [
        { say: `The queen gives ${QUEEN} points if you win the board. Before her, 1 of your own coins must be in.`, ...show(aim(queen, QUEEN1)), glow: [coin('Q')] },
        { say: 'She is in, but not safe yet. You shoot again, and now a white coin must go in.', ...queen1 },
        { say: 'A white coin right after her: that covers the queen. Now she is yours.', ...tap(rest(queen1.scene), QUEEN2), tone: 'good' },
        { say: 'Queen and white coin in one shot? Then she is covered at once.', ...play(both, BOTH), tone: 'good' },
      ],
    },
    {
      id: 'back',
      icon: '↩️',
      title: 'If you do not cover her',
      group: GROUPS.points,
      count: COINS,
      steps: [
        { say: 'The queen is in. Your next shot must bring a white coin in. A black one does not help.', ...show(aim(pending, BACK)), glow: [pot(0, 'Q')] },
        { say: 'No white coin fell in. The queen goes back to the middle and Asha shoots.', ...tap(pending, BACK), glow: [coin('Q')], tone: 'bad' },
        { say: 'Queen and striker fall in together? A foul: the queen goes back, and 1 coin too.', ...play(risk, RISK), glow: [coin('Q')], sum: '7 − 1 = 6', tone: 'bad' },
        { say: 'Another board: no white coin is in yet, and you aim at the queen. That is too early.', scene: aim(early, EARLY) },
        { say: 'She comes back at once and your turn is over. You lose no coin for that.', ...tap(early, EARLY), glow: [coin('Q')], tone: 'bad' },
      ],
    },
    {
      id: 'foul',
      icon: '🚫',
      title: 'Fouls: 1 coin goes back',
      group: GROUPS.points,
      count: COINS,
      steps: [
        { say: 'You have 5 coins in. You shoot hard at the white coin near the corner.', ...show(aim(foul, FOUL1)) },
        { say: 'The striker itself falls in: a foul! 1 of your coins goes back and Asha shoots.', ...tap(foul, FOUL1), sum: '5 − 1 = 4', tone: 'bad' },
        { say: 'Coin and striker fall in together: the coin counts, but 1 coin goes back.', ...play(foul2, FOUL2), sum: '4 + 1 − 1 = 4', tone: 'bad' },
        { say: 'The striker touches no coin at all? That is a foul too.', ...play(foul2, FOUL3), sum: '4 − 1 = 3', tone: 'bad' },
        { say: 'No coin of yours is in yet? Then nothing goes back, only your turn is over.', scene: shoot(fresh, 0, FRESH) },
      ],
    },
    {
      id: 'hers',
      icon: '⚫',
      title: 'If a black coin falls in',
      group: GROUPS.points,
      count: COINS,
      steps: [
        { say: 'Black is Asha’s colour. What if you push a black coin in?', ...show(aim(hers, HERS1)), glow: [coin('B1')] },
        { say: 'It counts for Asha, and your turn is over.', ...tap(hers, HERS1), sum: 'Asha: 6 + 1 = 7', tone: 'bad' },
        { say: 'A white and a black one in the same shot? Both count, and you shoot again.', ...play(mix, MIX) },
      ],
    },
    {
      id: 'gift',
      icon: '🎁',
      title: 'Asha’s last coin',
      group: GROUPS.points,
      count: POINTS,
      steps: [
        { say: 'Asha has the queen and only 1 black coin left. Take care!', scene: aim(gift, GIFT), score: [0, 0], glow: [coin('B1')] },
        { say: `You push it in: Asha wins the board! She gets 1 point for each white coin, and ${QUEEN} for the queen.`, scene: given, tap: SHOOT, score: [0, theirs + QUEEN], pops: [...given.coins.map((c) => ({ at: coin(c.id), text: '+1', seat: 1 })), { at: pot(1, 'Q'), text: `+${QUEEN}`, seat: 1 }], sum: `Asha: ${theirs} + ${QUEEN} = ${theirs + QUEEN}`, tone: 'bad' },
        { say: 'The queen is not covered yet? Then it is your foul: her coin comes back, and 1 white one too.', scene: shoot(tooSoon, 0, SOON), glow: [coin('B1'), coin('W9')], tone: 'bad' },
      ],
    },
    {
      id: 'last',
      icon: '⚠️',
      title: 'Your last coin needs the queen',
      group: GROUPS.points,
      count: COINS,
      steps: [
        { say: 'Only 1 white coin is left, but the queen is still there. So take the queen first.', ...show(aim(last, LAST[0])), glow: [coin('Q')] },
        { say: 'She is in. Now your last coin must cover her.', ...last1 },
        { say: 'It is in: the queen is covered and all white coins are gone. You win the board!', ...tap(rest(last1.scene), LAST[1]), sum: '8 + 1 = 9', tone: 'good' },
        { say: 'The last coin before the queen? A foul: it comes back, and 1 more with it.', scene: shoot(last, 0, LAST[2]), glow: [coin('W1'), coin('W9')], sum: '8 − 1 = 7', tone: 'bad' },
      ],
    },
    {
      id: 'walls',
      icon: '🧱',
      title: 'Shoot in any direction',
      group: GROUPS.special,
      count: COINS,
      steps: [
        { say: 'Black coins are in the way? The walls throw the striker back. Use them.', ...show(aim(wall, WALL)), glow: [coin('W1')] },
        { say: 'From the wall to your coin, and in it goes.', ...tap(wall, WALL), sum: '6 + 1 = 7', tone: 'good' },
        { say: 'A coin lies behind your line? Pull to the other side and shoot backwards.', ...show(aim(behind, BEHIND)), glow: [coin('W1')] },
        { say: 'In it goes. You may shoot in every direction.', ...tap(behind, BEHIND), sum: '7 + 1 = 8', tone: 'good' },
      ],
    },
    {
      id: 'switches',
      icon: '🎚️',
      title: 'The buttons below the board',
      group: GROUPS.special,
      count: COINS,
      steps: [
        { say: 'You let go, but the aim is wrong? The arrows turn it, − + change the power, ✕ takes it away.', ...show(aim(turn, TURN, { dock: { keys: ['⟲', '⟳', '−', '+', '✕'] } })) },
        { say: 'At first Full is on: a long pull is a very hard shot.', ...show(aim(turn, pull('full'), { dock: { keys: [SOFT, FULL], on: FULL } })) },
        { say: 'Tap Soft first: now the same pull is a much softer shot. Good for a coin close to a corner.', ...show(aim(turn, pull('soft'), { dock: { keys: [SOFT, FULL], on: SOFT } })), tap: button(SOFT) },
        { say: 'Lift to shoot: no button any more. When you let go, the striker is off at once.', ...turned, scene: { ...turned.scene, dock: { keys: [LIFT], on: LIFT }, quick: true }, sum: '7 + 1 = 8', tone: 'good' },
      ],
    },
    {
      id: 'time',
      icon: '⏱️',
      title: 'If the time runs out',
      group: GROUPS.special,
      count: COINS,
      steps: [
        { say: `You have ${CARROM_TURN_MS / 1000} seconds for each shot. They start when all coins lie still.`, ...show(rest(slow, { chip: `⏱️ ${CARROM_TURN_MS / 1000}` })) },
        { say: 'Time is up? The game shoots for you, softly and straight from the middle.', ...autoShot(slow) },
        { say: 'It counts like your own shot. Here it touches nothing: a foul, 1 coin goes back.', ...autoShot(empty), sum: '6 − 1 = 5', tone: 'bad' },
      ],
    },
    {
      id: 'leave',
      icon: '🚪',
      title: 'If someone leaves',
      group: GROUPS.special,
      steps: [
        { say: 'Asha leaves the game? You win at once.', scene: rest(goal, { gone: [1], turn: undefined }), tone: 'good' },
        { say: '2 vs 2: Asha leaves, so her partner Meera loses too. You and Ravi win at once.', scene: rest(four, { gone: [1, 3], turn: undefined }), tone: 'good' },
        { say: 'In the mode Points the others play on. The last one who stays wins.', scene: rest({ ...free, ...three }, { gone: [1], turn: 2 }) },
        { say: 'Asha had just put the queen in, without a cover? Then the queen goes back to the middle.', scene: rest({ ...free, ...three }, { gone: [1], turn: 2 }), glow: [coin('Q')] },
        { say: 'The host removes a player and only 1 side is left? Then nobody wins.', scene: rest(goal, { gone: [1], turn: undefined }) },
      ],
    },
    {
      id: 'team',
      icon: '🤝',
      title: '2 vs 2: play as a team',
      group: GROUPS.special,
      count: POINTS,
      steps: [
        { say: 'With 4 players partners sit opposite. You and Ravi have white, Asha and Meera black.', scene: rest(four), glow: [name(0), name(2)] },
        { say: 'You shoot one after the other, round the board: You, Asha, Ravi, Meera.', scene: rest(four, { wait: undefined }), pops: [0, 1, 2, 3].map((seat) => ({ at: line(seat), text: String(seat + 1) })) },
        { say: 'Ravi shoots and a white coin falls in. That helps you both, and he shoots again.', scene: shoot({ ...four, turn: 2 }, 2, TEAM), tone: 'good' },
        { say: 'All white coins are in and Ravi covered the queen: you both get the points.', scene: rest({ ...won, players: 4, queen: { state: 'covered', by: '2' }, potted: [['W1', 'W2', 'W3', 'W4', 'W5'], [], ['W6', 'W7', 'W8', 'W9', 'Q'], []] }), score: [full, 0, full, 0], sum: `${left} + ${QUEEN} = ${full}`, tone: 'good' },
      ],
    },
    {
      id: 'length',
      icon: '🏁',
      title: 'Quick or Full',
      group: GROUPS.special,
      count: POINTS,
      steps: [
        { say: 'Quick: only 1 board. Who wins the board wins the game.', scene: opening({ chip: 'Quick' }) },
        { say: `Full: more boards, and the points add up. You win board 1 with ${full} points.`, scene: rest(won, { chip: 'Board 1' }), score: [full, 0] },
        { say: `Asha wins board 2 with ${theirs + QUEEN} points. In each new board the next player shoots first.`, scene: rest(given, { chip: 'Board 2' }), score: [full, theirs + QUEEN] },
        { say: `Later: you have 18 points and win 8 more. The first with ${TARGET} points wins the game.`, scene: opening({ chip: 'Full' }), sum: '18 + 8 = 26', tone: 'good' },
        { say: `Nobody has ${TARGET} after ${BOARDS} boards? More points win. Equal? Then 1 more board.`, scene: opening({ chip: `Board ${BOARDS}` }) },
      ],
    },
    {
      id: 'players',
      icon: '👥',
      title: 'With 2, 3 or more players',
      group: GROUPS.special,
      steps: [
        { say: '2 players sit opposite. They can choose Classic or Points.', scene: opening() },
        { say: '3 players can only play Points. Each shoots from their own side and plays alone.', scene: opening(three) },
        { say: '4 players: Classic is 2 vs 2. In Points everyone plays alone.', scene: opening({ players: 4 }) },
      ],
    },
    {
      id: 'free',
      icon: '💯',
      title: 'Every coin counts',
      group: MODE,
      count: POINTS,
      steps: [
        { say: `In Points all coins are for everyone: white ${P.w}, black ${P.b}, the queen ${P.q}.`, scene: aim(free, FREE_SHOTS[0], { worth: P }), score: [0, 0] },
        { say: `A white coin is in: ${P.w} points for you. You shoot again.`, ...free1, tap: SHOOT, tone: 'good' },
        { say: `A black one is good too: ${P.b} points. After any coin you shoot again.`, ...free2, tap: SHOOT, sum: `${P.w} + ${P.b} = ${P.w + P.b}`, tone: 'good' },
        { say: 'Nothing falls in: no points, and Asha shoots.', ...free3, tap: SHOOT },
      ],
    },
    {
      id: 'fifty',
      icon: '👸',
      title: `The queen: ${P.q} points`,
      group: MODE,
      count: POINTS,
      steps: [
        { say: `The queen is worth ${P.q}, but she needs a cover here too.`, scene: aim(rich, RICH_SHOTS[0]), score: [RICH, RICHER], glow: [coin('Q')] },
        { say: 'She is in, but gives no points yet. Your next shot must bring any coin in.', ...rich1, tap: SHOOT },
        { say: `A black coin covers her: ${P.b} points for the coin and ${P.q} for the queen.`, ...rich2, tap: SHOOT, sum: `${RICH} + ${P.b} + ${P.q} = ${RICH + P.b + P.q}`, tone: 'good' },
        { say: 'No coin falls in after her? Then she goes back to the middle, without points.', scene: shoot(rest(rich1.scene), 0, RICH_SHOTS[2]), glow: [coin('Q')], tone: 'bad' },
        { say: `She is the last piece on the board? Then she needs no cover: +${P.q} at once.`, scene: shoot(alone, 0, RICH_SHOTS[3]), tone: 'good' },
      ],
    },
    {
      id: 'minus',
      icon: '📉',
      title: `Fouls: ${FOUL} points less`,
      group: MODE,
      count: POINTS,
      steps: [
        { say: 'The same fouls: the striker falls in, or it touches no coin.', scene: aim(slip, SLIP[0]), score: [30, 20] },
        { say: `The striker falls in: ${FOUL} points less, and your turn is over.`, ...score(slip, SLIP[0], [30, 20]), tap: SHOOT, sum: `30 − ${FOUL} = 20`, tone: 'bad' },
        { say: `Coin and striker fall in together: the coin counts, then ${FOUL} go off.`, ...score(slip, SLIP[1], [20, 20]), sum: `20 + ${P.w} − ${FOUL} = 30` },
        { say: 'With few points you can even go below 0.', scene: shoot(poor, 0, SLIP[2]), sum: `0 − ${FOUL} = −${FOUL}`, tone: 'bad' },
      ],
    },
    {
      id: 'end',
      icon: '🥇',
      title: 'When the game ends',
      group: MODE,
      count: POINTS,
      steps: [
        { say: 'Only 1 coin is left on the board.', scene: aim(one, ONE), score: [MINE, ASHA], glow: [coin('B1')] },
        { say: 'It is in, so the board is over. The most points win.', ...score(one, ONE, [MINE, ASHA]), tap: SHOOT, sum: `${MINE} + ${P.b} = ${MINE + P.b}`, tone: 'good' },
        { say: 'Quick is 1 board. Full is 3 boards, and the points of all 3 add up.', scene: opening({ mode: 'freestyle', chip: 'Full' }), sum: '180 + 90 + 150 = 420' },
        { say: 'Equal points at the end? Then both win.', scene: equal, score: [160, 160], tone: 'good' },
      ],
    },
  ],
};

export default game;
