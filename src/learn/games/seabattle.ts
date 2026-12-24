// Sea Battle, case by case. Every shot goes through the rules in boards/seabattle.tsx (the server's), with fleets the game allows
import { PARTY_COLORS, SEA_PLACE_MS, SEA_TURN_MS } from '../../types';
import { around, btn, calm, fire, left, radarAt, sea, SeabattleScenes, sinkBut, sq, torpedoHits, whole, type Sea, type SeabattleScene } from '../boards/seabattle';
import { GROUPS, type LearnCase, type LearnGame } from '../types';

const POWERS = 'Powers';
const LEFT = 'Ships left';
const PLACE = SEA_PLACE_MS / 1000;
const SHOT = SEA_TURN_MS / 1000;

const MINE = 'B2|4 E2-3 I4|3 E5-2 C8-5';
const you = sea(0, MINE);
const asha = sea(1, 'B2-3 F4|2 B9-5 J1|4 J7|3');

/** the same players in small seas: other fleets, so that two ships of each are in the corner you see */
const REST = 'D7-5 J1|4 A9-3';
const you4 = sea(0, `A2|3 D3-2 ${REST}`);
const asha4 = sea(1, `B2-3 E4-2 ${REST}`);
const ravi4 = sea(2, `B2|3 E4-2 ${REST}`);
const meera4 = sea(3, `D1-3 B3|2 ${REST}`);

/** ships left of these players */
const ships = (...seas: Sea[]) => seas.map(left);
const minus = (at: string, seat: number) => ({ at, text: '−1', seat });

// placing
const turned = sea(0, 'B2|4 E2-3 I4|3 E5|2 C8-5');
const dragged = sea(0, 'B2|4 E2-3 I1|3 E5|2 C8-5');
const near = sea(0, 'B2|4 E2-3 H5|3 E5|2 C8-5', true);
const mixed = sea(0, 'A3|5 D1-4 D5-3 J4|3 F9-2');

// a first turn
const hit1 = fire(asha, 'C2');
const miss1 = fire(hit1, 'C4');
const back1 = fire(you, 'B3');
const back2 = fire(back1, 'D4');

// the rest of the ship
const part2 = fire(miss1, 'D2');
const sunk3 = fire(part2, 'B2');
const now = calm(sunk3);

// your ship of 2; the last ships of both
const twoSunk = fire(you, 'E5', 'F5');
const hersLast = sinkBut(asha, 'F5');
const hersNone = fire(hersLast, 'F5');
const yoursLow = sinkBut(you, 'E5', 'F5', 'B2', 'B3', 'B4', 'B5');
const yoursLast = sinkBut(you, 'F5');
const yoursNone = fire(yoursLast, 'F5');

// powers
const radarHit = fire(now, 'F4');
const salvoHit = fire(now, 'A5', 'F5', 'G2');
const salvoMiss = fire(now, 'A5', 'E6', 'G2');
const torpedo = (s: Sea, row: number) => {
  const at = torpedoHits(s, row);
  return at ? fire(s, at) : calm(s);
};
const oneHit = calm(fire(asha, 'B2'));
/** the torpedo's way along its row */
const run = (row: number, to: string) => [{ path: [sq(`A${row}`), sq(to)], icon: '🚀', color: '#ffd54a' }];

// three and four players
const raviHit = fire(ravi4, 'B3');
const raviMiss = fire(raviHit, 'D2');
const ashaTried = fire(ravi4, 'E4', 'E3');
const youFinish = fire(ashaTried, 'F4');
const autoMiss = fire(ravi4, 'D1');
const autoHit = fire(ravi4, 'B2');

// every second square of the corner
const chess = Array.from({ length: 42 }, (_, i) => [i % 7, Math.floor(i / 7)]).filter(([x, y]) => (x + y) % 2 === 0).map(([x, y]) => `${'ABCDEFG'[x]}${y + 1}`);

const basics: LearnCase<SeabattleScene>[] = [
  {
    id: 'goal',
    icon: '🚢',
    title: 'Find and sink their ships',
    group: GROUPS.basic,
    count: LEFT,
    steps: [
      { say: 'This is your sea. Your 5 ships are here. Asha cannot see them.', scene: { seas: [you], whole: true }, score: ships(you, asha) },
      { say: 'This is Asha’s sea. Her 5 ships hide here too, but you see only water.', scene: { seas: [asha], whole: true }, score: ships(you, asha) },
      { say: 'Fire at her sea to find them. When all squares of a ship are hit, it sinks.', scene: { seas: [calm(fire(sunk3, 'H7', 'F2', 'J3', 'J2', 'E6'))], whole: true }, score: ships(you, sunk3) },
      { say: 'She fires at your sea too. Who sinks all 5 ships of the other first, wins.', scene: { seas: [calm(hersNone)], whole: true }, score: ships(yoursLow, hersNone), tone: 'good' },
    ],
  },
  {
    id: 'place',
    icon: '⚓',
    title: 'Place your ships',
    group: GROUPS.basic,
    steps: [
      { say: `First you place 5 ships: 5, 4, 3, 3 and 2 squares long. You have ${PLACE} seconds.`, scene: { seas: [you], whole: true, place: 'now', lens: true, clock: PLACE } },
      { say: 'Tap a ship to turn it.', scene: { seas: [turned], whole: true, place: 'now', clock: 51, moved: { ship: 3 } }, tap: sq('E5') },
      { say: 'Drag a ship to move it to another place.', scene: { seas: [dragged], whole: true, place: 'now', clock: 45, moved: { ship: 2, from: [0, 3] } }, tap: sq('I5') },
      { say: 'Red is wrong: ships may not touch, not even at a corner. Move one away.', scene: { seas: [near], whole: true, place: 'now', clock: 38, moved: { ship: 2, from: [1, -4] } }, tone: 'bad' },
      { say: 'Or press Shuffle for new places. Then press Ready. When all are ready, the game starts.', scene: { seas: [mixed], whole: true, place: 'ready', clock: 30 }, tap: btn('ready') },
    ],
  },
  {
    id: 'turn',
    icon: '🎯',
    title: 'What you do in a turn',
    group: GROUPS.basic,
    steps: [
      { say: 'Luck picks who starts. It is you: fire at 1 square. This is a corner of Asha’s sea.', scene: { seas: [asha], turn: 0 } },
      { say: 'Flames mean a hit: a part of a ship is here. After a hit you fire again.', scene: { seas: [hit1], turn: 0 }, tap: sq('C2'), tone: 'good' },
      { say: 'A white circle means a miss: only water. After a miss your turn is over.', scene: { seas: [miss1], turn: 1 }, tap: sq('C4'), tone: 'bad' },
      { say: 'Now Asha fires at your sea. She hits your ship, so she fires again.', scene: { seas: [back1], turn: 1 }, tone: 'bad' },
      { say: 'This time she misses. Now it is your turn again.', scene: { seas: [back2], turn: 0 } },
    ],
  },
  {
    id: 'hunt',
    icon: '🔍',
    title: 'Find the rest of the ship',
    group: GROUPS.basic,
    steps: [
      { say: 'C2 is a hit. Ships are straight, so the next part is above, below, left or right.', scene: { seas: [calm(miss1)], turn: 0 }, glow: ['C1', 'C3', 'B2', 'D2'].map((c) => sq(c)) },
      { say: 'D2 is a hit too. So this ship lies from left to right. Go on in this line.', scene: { seas: [part2], turn: 0 }, tap: sq('D2'), glow: [sq('B2'), sq('E2')], tone: 'good' },
      { say: 'All 3 squares are hit: the ship sinks. Now everyone can see it.', scene: { seas: [sunk3], turn: 0 }, tap: sq('B2'), tone: 'good' },
      { say: 'Ships never touch. So no ship is on the squares round it: do not fire there.', scene: { seas: [now], turn: 0, no: around(asha, 0) } },
    ],
  },
];

const points: LearnCase<SeabattleScene>[] = [
  {
    id: 'left',
    icon: '🔢',
    title: 'When you lose a ship',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'This game has no points. The numbers show how many ships each player has left.', scene: { seas: [calm(part2)], turn: 0 }, score: ships(you, part2) },
      { say: 'This ship is 3 squares long. 2 are hit, so it does not sink yet. Asha still has 5.', scene: { seas: [calm(part2)], turn: 0 }, glow: [sq('C2'), sq('D2')], score: ships(you, part2), sum: '2 of 3 squares hit' },
      { say: 'The last square is hit too. The ship sinks: Asha has 1 ship less.', scene: { seas: [sunk3], turn: 0 }, tap: sq('B2'), pops: [minus(sq('D2'), 1)], score: ships(you, sunk3), sum: '5 − 1 = 4', tone: 'good' },
      { say: 'Later Asha hits both squares of your small ship. It sinks: you have 1 ship less.', scene: { seas: [twoSunk], turn: 1 }, pops: [minus(sq('E5'), 0)], score: ships(twoSunk, sunk3), sum: '5 − 1 = 4', tone: 'bad' },
    ],
  },
  {
    id: 'win',
    icon: '🏆',
    title: 'How you win',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'Asha has only 1 ship left, and only 1 square of it is not hit.', scene: { seas: [hersLast], turn: 0 }, score: ships(yoursLow, hersLast) },
      { say: 'You find it. Asha has no ship left, so you win.', scene: { seas: [hersNone] }, tap: sq('F5'), pops: [minus(sq('G4'), 1)], score: ships(yoursLow, hersNone), sum: '1 − 1 = 0', tone: 'good' },
      { say: 'You lost 3 ships too. That does not matter: the last player with a ship wins.', scene: { seas: [yoursLow] }, score: ships(yoursLow, hersNone) },
    ],
  },
  {
    id: 'lose',
    icon: '💔',
    title: 'How you lose',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: 'Now you have only 1 ship left, and only 1 square of it is not hit.', scene: { seas: [yoursLast], turn: 1 }, score: ships(yoursLast, hersLast) },
      { say: 'Asha hits it. You have no ship left: you are out, and Asha wins.', scene: { seas: [yoursNone] }, pops: [minus(sq('E5'), 0)], score: ships(yoursNone, hersLast), sum: '1 − 1 = 0', tone: 'bad' },
    ],
  },
  {
    id: 'places',
    icon: '🥇',
    title: 'Who is 1st, 2nd and 3rd',
    group: GROUPS.points,
    count: LEFT,
    steps: [
      { say: '3 players: Ravi’s last ship sinks first. He is out and gets the last place: 3rd.', scene: { seas: [you4, asha4, sinkBut(ravi4)], signs: ['', '', '🥉'] }, score: ships(you4, asha4, sinkBut(ravi4)) },
      { say: 'He can stay and watch. Then Asha’s last ship sinks: she is 2nd.', scene: { seas: [you4, sinkBut(asha4), sinkBut(ravi4)], signs: ['', '🥈', '🥉'] }, score: ships(you4, sinkBut(asha4), sinkBut(ravi4)) },
      { say: 'You are the last one with a ship: you are 1st and win.', scene: { seas: [you4, sinkBut(asha4), sinkBut(ravi4)], signs: ['🥇', '🥈', '🥉'] }, score: ships(you4, sinkBut(asha4), sinkBut(ravi4)), tone: 'good' },
    ],
  },
];

const powers: LearnCase<SeabattleScene>[] = [
  {
    id: 'earn',
    icon: '⚡',
    title: 'Sink a ship, get a power',
    group: POWERS,
    steps: [
      { say: 'You have no power yet. One more hit sinks this ship.', scene: { seas: [calm(part2)], held: [] } },
      { say: 'You sank it, so you get 1 power. Luck picks which one: here it is Radar.', scene: { seas: [sunk3], held: ['radar'] }, tap: sq('B2'), glow: [btn('radar')], tone: 'good' },
      { say: 'You can hold 2 powers. With 2, the next ship you sink gives no new one.', scene: { seas: [now], held: ['radar', 'salvo'] }, glow: [btn('radar'), btn('salvo')] },
      { say: 'Use one in your turn: tap it, then the sea. Then it is gone. All players see your powers.', scene: { seas: [now], held: ['radar', 'salvo'], use: 'radar' }, tap: btn('radar') },
    ],
  },
  {
    id: 'radar',
    icon: '📡',
    title: 'Radar: count hidden ships',
    group: POWERS,
    steps: [
      { say: 'Radar looks at 9 squares at once: the one you tap and all round it.', scene: { seas: [now], held: ['radar'], use: 'radar', radars: [{ x: 3, y: 2 }] } },
      { say: 'You tap E4. The 2 means: 2 ship squares hide here. It does not say where.', scene: { seas: [now], turn: 0, radars: [radarAt(now, 'E4')] }, tap: sq('E4'), tone: 'good' },
      { say: 'Only you see the number. Radar is not a shot: it is still your turn, so fire now.', scene: { seas: [radarHit], turn: 0, radars: [radarAt(now, 'E4')] }, tap: sq('F4'), tone: 'good' },
      { say: 'A square that is hit does not count. If you use Radar here again, it shows 1.', scene: { seas: [calm(radarHit)], turn: 0, radars: [radarAt(radarHit, 'E4')] }, sum: '2 − 1 = 1' },
      { say: 'If you tap in a corner, the 9 squares stay inside the sea.', scene: { seas: [calm(fire(asha, 'C4'))], turn: 0, radars: [radarAt(asha, 'A1')] }, tap: sq('A1') },
    ],
  },
  {
    id: 'salvo',
    icon: '💥',
    title: 'Salvo: 3 shots at once',
    group: POWERS,
    steps: [
      { say: 'Tap Salvo, then 3 squares of one sea. They may be far from each other.', scene: { seas: [now], held: ['salvo'], use: 'salvo', aim: ['A5', 'G2'] } },
      { say: 'All 3 fire together: 1 hit and 2 misses. 1 hit is enough, so you fire again.', scene: { seas: [salvoHit], turn: 0 }, tap: sq('F5'), tone: 'good' },
      { say: 'If all 3 miss, your turn is over.', scene: { seas: [salvoMiss], turn: 1 }, tone: 'bad' },
    ],
  },
  {
    id: 'torpedo',
    icon: '🚀',
    title: 'Torpedo: along one row',
    group: POWERS,
    steps: [
      { say: 'Tap Torpedo, then a row. It runs from the left side to the right.', scene: { seas: [now], held: ['torpedo'], use: 'torpedo', row: 4 } },
      { say: 'It stops at the first ship it meets and hits it: F4. After a hit you fire again.', scene: { seas: [torpedo(now, 4)], turn: 0 }, tap: sq('D4'), runs: run(4, 'F4'), tone: 'good' },
      { say: 'So now you know: there is only water before F4.', scene: { seas: [calm(torpedo(now, 4))], turn: 0 }, glow: ['A4', 'B4', 'D4', 'E4'].map((c) => sq(c)) },
      { say: 'It does not stop at a square that is hit already. Here it runs past B2 and hits C2.', scene: { seas: [torpedo(oneHit, 2)], turn: 0 }, runs: run(2, 'C2'), tone: 'good' },
      { say: 'No ship in row 6: it runs out on the right side. Your turn is over.', scene: { seas: [torpedo(now, 6)], turn: 1, row: 6 }, runs: run(6, 'G6'), tone: 'bad' },
    ],
  },
];

const special: LearnCase<SeabattleScene>[] = [
  {
    id: 'cannot',
    icon: '🚫',
    title: 'Where you cannot fire',
    group: GROUPS.special,
    steps: [
      { say: 'Not at a square with a mark: someone fired there before.', scene: { seas: [now], turn: 0 }, glow: ['B2', 'C2', 'D2', 'C4'].map((c) => sq(c)) },
      { say: 'Not at your own sea, and not at a player who has no ship left.', scene: { seas: [you4, sinkBut(asha4), ravi4], signs: ['🚫', '🚫', ''], target: 2, turn: 0 } },
    ],
  },
  {
    id: 'many',
    icon: '👥',
    title: 'With 2, 3 or more players',
    group: GROUPS.special,
    steps: [
      { say: '2 to 8 players can play. Everyone has a sea with 5 ships.', scene: { seas: [you4, asha4, ravi4, meera4], turn: 0 } },
      { say: 'In your turn you choose whom to fire at. Tap the small sea of this player.', scene: { seas: [you4, asha4, ravi4, meera4], target: 2, turn: 0 }, tap: whole(2) },
      { say: 'You hit Ravi’s ship. Fire again: at Ravi or at another player.', scene: { seas: [you4, asha4, raviHit, meera4], target: 2, turn: 0 }, tap: sq('B3', 2), tone: 'good' },
      { say: 'A miss. Now the next player fires. The turn goes round the table.', scene: { seas: [you4, asha4, raviMiss, meera4], target: 2, turn: 1 }, tap: sq('D2', 2) },
    ],
  },
  {
    id: 'finish',
    icon: '👀',
    title: 'Everyone sees every shot',
    group: GROUPS.special,
    count: LEFT,
    steps: [
      { say: 'Asha hits Ravi’s ship, then she misses. Everyone sees both shots. Now Ravi fires.', scene: { seas: [you4, asha4, ashaTried], target: 2, turn: 2 }, score: ships(you4, asha4, ashaTried) },
      { say: 'In your turn you hit the last square. You sank it, so you get the power, not Asha.', scene: { seas: [you4, asha4, youFinish], target: 2, turn: 0 }, tap: sq('F4', 2), pops: [minus(sq('C4', 2), 2)], score: ships(you4, asha4, youFinish), sum: '5 − 1 = 4', tone: 'good' },
    ],
  },
  {
    id: 'time',
    icon: '⏱️',
    title: 'If the time runs out',
    group: GROUPS.special,
    steps: [
      { say: `You have ${SHOT} seconds for each shot. After a hit you get ${SHOT} new seconds.`, scene: { seas: [now], clock: SHOT } },
      { say: 'Too slow? The game fires for you. Luck picks the player and the square.', scene: { seas: [you4, asha4, autoMiss], target: 2, clock: 0 }, tone: 'bad' },
      { say: 'It counts like your own shot. If it is a hit, it is still your turn.', scene: { seas: [you4, asha4, autoHit], target: 2, turn: 0, clock: SHOT } },
      { say: `Placing: after ${PLACE} seconds the game starts by itself. Your ships stay where they are.`, scene: { seas: [turned], whole: true, place: 'now', clock: 0 } },
    ],
  },
  {
    id: 'leave',
    icon: '🚪',
    title: 'If someone leaves',
    group: GROUPS.special,
    steps: [
      { say: 'Ravi leaves: he loses. Nobody can fire at his sea now. You and Asha play on.', scene: { seas: [you4, asha4, ravi4], signs: ['', '', '🚪'], turn: 0 } },
      { say: 'If it was Ravi’s turn, the next player fires.', scene: { seas: [you4, asha4, ravi4], signs: ['', '', '🚪'], turn: 0 }, glow: [btn('turn')] },
      { say: 'Then Asha leaves too. Only you are left, so you win.', scene: { seas: [you4, asha4, ravi4], signs: ['🥇', '🚪', '🚪'] }, tone: 'good' },
    ],
  },
  {
    id: 'settings',
    icon: '⚙️',
    title: 'Settings of the room',
    group: GROUPS.special,
    steps: [
      { say: 'Powers On: each ship you sink gives you a power: Radar, Salvo or Torpedo.', scene: { seas: [now], held: ['radar', 'torpedo'] }, glow: [btn('radar'), btn('torpedo')] },
      { say: 'Powers Off: only normal shots. After a hit you still fire again.', scene: { seas: [now], turn: 0 } },
      { say: 'You can also buy 1 Radar with coins, once a game. Not in cups or when you play for coins.', scene: { seas: [now], held: ['radar'] }, glow: [btn('radar')] },
    ],
  },
  {
    id: 'trick',
    icon: '💡',
    title: 'A good trick',
    group: GROUPS.special,
    steps: [
      { say: 'Even the smallest ship is 2 squares long. So fire only at every second square.', scene: { seas: [asha], turn: 0, aim: chess } },
      { say: 'No ship can hide between these shots: each of Asha’s ships gets a hit.', scene: { seas: [calm(fire(asha, ...chess))], open: true, turn: 0 }, tone: 'good' },
    ],
  },
];

const game: LearnGame<SeabattleScene> = {
  kind: 'seabattle',
  goal: 'Find and sink all ships of the others before they sink yours.',
  seats: ['You', 'Asha', 'Ravi', 'Meera'].map((name, i) => ({ name, color: PARTY_COLORS[i] })),
  cases: [...basics, ...points, ...powers, ...special],
  Board: SeabattleScenes,
};

export default game;
