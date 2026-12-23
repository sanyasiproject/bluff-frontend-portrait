import { LUDO_BASE, LUDO_HOME, LUDO_LAST_RING, ludoIsSafe, ludoRingOf, type LudoSeat, type LudoTwoDice, type LudoView } from '../../types';
import { freeDice, hasChoice, isDouble, type Die } from './twoDice';

// Dev only (?ludoPreview=two): the two-dice rules for the local preview game.
// window.ludoRoll = [3, 5] forces the next roll; &roll=3,5 in the address starts with that roll.

/** a kill or a goti home this roll gives one more */
let again = false;

const both = (ld: LudoView, dice: [number, number], used: [boolean, boolean], lost = false): LudoTwoDice => {
  const seat = ld.seats.find((s) => s.playerId === ld.turnId)!;
  const by = (d: Die) => (lost || used[d] ? [] : legal(seat, dice[d]));
  return { dice, used, movable: [by(0), by(1)] };
};
const legal = (s: LudoSeat, roll: number) =>
  s.tokens.flatMap((p, t) => ((p <= LUDO_BASE ? roll === 6 : p + roll <= LUDO_HOME && (s.unlocked || p + roll <= LUDO_LAST_RING)) ? [t] : []));
const either = (two: LudoTwoDice) => [...new Set([...two.movable[0], ...two.movable[1]])].sort();
const seatOf = (ld: LudoView) => ld.seats.find((s) => s.playerId === ld.turnId);

export function startTwo(ld: LudoView): LudoView {
  const roll = new URLSearchParams(location.search).get('roll')?.split(',').map(Number);
  const empty: LudoView = { ...ld, two: { dice: null, used: [false, false], movable: [[], []] } };
  return roll?.length === 2 && roll.every((n) => n >= 1 && n <= 6) ? rollTwo(empty, [roll[0], roll[1]]) : empty;
}

export function rollTwo(ld: LudoView, forced?: [number, number]): LudoView {
  const w = window as unknown as { ludoRoll?: [number, number] };
  const one = () => 1 + Math.floor(Math.random() * 6);
  const dice: [number, number] = forced ?? (Array.isArray(w.ludoRoll) ? w.ludoRoll : [one(), one()]);
  delete w.ludoRoll;
  again = false;
  const sixes = dice[0] === dice[1] ? ld.sixes + 1 : 0;
  const two = both(ld, dice, [false, false], sixes >= 3);
  return { ...ld, dice: dice[0], rollSeq: ld.rollSeq + 1, rolled: true, sixes, two, movable: either(two) };
}

/** both dice are done: roll again, or the next player */
function endRoll(ld: LudoView): LudoView {
  const two = ld.two!;
  const more = (isDouble(two) || again) && ld.sixes < 3 && seatOf(ld)!.home < 4;
  const done = { ...ld, rolled: false, movable: [] };
  if (more) return { ...done, two: { ...two, movable: [[], []] } };
  const ids = ld.seats.filter((s) => s.home < 4 || s.playerId === ld.turnId).map((s) => s.playerId);
  return { ...done, sixes: 0, dice: null, turnId: ids[(ids.indexOf(ld.turnId!) + 1) % ids.length], two: { dice: null, used: [false, false], movable: [[], []] } };
}

export function moveTwo(ld: LudoView, token: number, die: Die): LudoView {
  const two = ld.two!;
  if (!two.dice || !two.movable[die].includes(token)) return ld;
  const roll = two.dice[die];
  const seats = ld.seats.map((s) => ({ ...s, tokens: [...s.tokens] }));
  const me = seats.find((s) => s.playerId === ld.turnId)!;
  const from = me.tokens[token];
  const to = from <= LUDO_BASE ? 0 : from + roll;
  me.tokens[token] = to;
  const captured: NonNullable<LudoView['last']>['captured'] = [];
  const ring = ludoRingOf(me.color, to);
  if (ring !== null && !ludoIsSafe(ring)) {
    for (const s of seats) {
      if (s === me) continue;
      s.tokens.forEach((p, t) => {
        if (ludoRingOf(s.color, p) !== ring) return;
        captured.push({ playerId: s.playerId, color: s.color, token: t, from: p });
        s.tokens[t] = LUDO_BASE;
      });
    }
  }
  me.kills += captured.length;
  if (captured.length) me.unlocked = true;
  me.home = me.tokens.filter((p) => p === LUDO_HOME).length;
  const home = to === LUDO_HOME;
  const bonus = captured.length > 0 || home;
  if (bonus) again = true;
  const kills = [...ld.kills, ...captured.map((c) => ({ by: me.playerId, victim: c.playerId, at: Date.now() }))];
  const last = { seq: (ld.last?.seq ?? 0) + 1, playerId: me.playerId, color: me.color, token, from, to, roll, captured, home, bonus };
  const moved: LudoView = { ...ld, seats, kills, last, dice: roll };
  const next = both(moved, two.dice, [die === 0 || two.used[0], die === 1 || two.used[1]]);
  const after = { ...moved, two: next, movable: either(next) };
  return after.movable.length === 0 ? endRoll(after) : after;
}

/** what plays by itself now and after how long: bots, forced moves and passes, at the server's pace; null waits for me */
export function autoTwo(ld: LudoView, bot: boolean): { ms: number; next: (v: LudoView) => LudoView } | null {
  const two = ld.two!;
  if (!ld.rolled) return bot ? { ms: 1100, next: (v) => rollTwo(v) } : null;
  const [die] = freeDice(two);
  if (die === undefined) return { ms: ld.sixes >= 3 ? 1100 : 900, next: endRoll };
  if (!bot && hasChoice(two, seatOf(ld))) return null;
  return { ms: bot ? 1000 : 700, next: (v) => moveTwo(v, two.movable[die][two.movable[die].length - 1], die) };
}
