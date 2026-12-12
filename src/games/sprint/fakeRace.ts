import {
  SPRINT_BACKDATE,
  SPRINT_COUNTDOWN_MS,
  SPRINT_GRACE_MS,
  SPRINT_LANES,
  isSprintPower,
  sprintRun,
  sprintStartCar,
  sprintStartLane,
  sprintStep,
  sprintTickAt,
  sprintTrack,
  type SprintCar,
  type SprintInput,
  type SprintItem,
  type SprintMode,
  type SprintView,
} from '../../types';
import { STEP_MS } from './drive';

// Dev only: a stand-in for the server's Sadak Sprint, with bots that dodge (mostly), hold Gas, grab cans, press Power and use their nitro

/** a bot presses Power after holding a power this many steps at most (so the preview shows powers in use) */
const HOLD_MAX = 40;

interface Bot {
  car: SprintCar;
  lane: number;
  boost: boolean;
  gas: boolean;
  /** Power pressed on the coming step, and steps the kept power has been held */
  use: boolean;
  held: number;
  /** how often it sees an obstacle in time, 0..1 */
  skill: number;
  /** obstacles it decided to miss, and the ones it has looked at */
  blind: Set<number>;
  seen: Set<number>;
}

export interface FakeRace {
  /** Normal (no cans, no Nitro) or Super powers */
  mode: SprintMode;
  seed: number;
  length: number;
  heavy: boolean;
  startsAt: number;
  items: SprintItem[];
  ids: string[];
  /** each car's start lane: the grid by seat */
  start: Record<string, number>;
  /** every car's inputs as the server took them */
  inputs: Record<string, SprintInput[]>;
  bots: Record<string, Bot>;
  places: Record<string, number>;
  endsAt: number | null;
  over: boolean;
  /** the last step once over */
  endTick: number;
}

const SKILLS = [0.9, 0.8, 0.7];

export function startRace(ids: string[], length: number, heavy: boolean, seed: number, botIds: string[], at = Date.now(), mode: SprintMode = 'normal'): FakeRace {
  const start = Object.fromEntries(ids.map((id, i) => [id, sprintStartLane(i, ids.length)]));
  const bots: Record<string, Bot> = {};
  botIds.forEach((id, i) => (bots[id] = { car: sprintStartCar(start[id], mode), lane: start[id], boost: false, gas: false, use: false, held: 0, skill: SKILLS[i % SKILLS.length], blind: new Set(), seen: new Set() }));
  return { mode, seed, length, heavy, startsAt: at + SPRINT_COUNTDOWN_MS + 600, items: sprintTrack(seed, length, heavy, mode === 'powers'), ids, start, inputs: Object.fromEntries(ids.map((id) => [id, []])), bots, places: {}, endsAt: null, over: false, endTick: 0 };
}

/** the first obstacle in a lane between here and `ahead` cm on, that the bot can see */
function danger(r: FakeRace, b: Bot, lane: number, ahead: number): number | null {
  for (let i = b.car.next; i < r.items.length && r.items[i].at <= b.car.d + ahead; i++) {
    const it = r.items[i];
    if (it.lane === lane && !isSprintPower(it.kind) && !b.blind.has(i)) return it.at;
  }
  return null;
}
const canIn = (r: FakeRace, b: Bot, lane: number, ahead: number) => {
  for (let i = b.car.next; i < r.items.length && r.items[i].at <= b.car.d + ahead; i++) if (r.items[i].lane === lane && isSprintPower(r.items[i].kind)) return true;
  return false;
};

/** a bot picks its lane, Gas, Nitro and Power for the next step */
function think(r: FakeRace, b: Bot): void {
  const c = b.car;
  const look = 1400 + c.speed * 8;
  // now and then a bot doesn't see what's coming
  for (let i = c.next; i < r.items.length && r.items[i].at <= c.d + look; i++) {
    if (b.seen.has(i)) continue;
    b.seen.add(i);
    if (!isSprintPower(r.items[i].kind) && Math.random() > b.skill) b.blind.add(i);
  }
  const here = c.lane;
  if (danger(r, b, here, look) !== null) {
    const options = [here - 1, here + 1, here - 2, here + 2].filter((l) => l >= 0 && l < SPRINT_LANES && danger(r, b, l, look) === null);
    if (options.length) b.lane = options.find((l) => canIn(r, b, l, look)) ?? options[0];
  } else {
    const grab = [here - 1, here + 1].find((l) => l >= 0 && l < SPRINT_LANES && canIn(r, b, l, look) && danger(r, b, l, look) === null);
    if (grab !== undefined) b.lane = grab;
  }
  const clear = danger(r, b, b.lane, look * 1.3) === null;
  b.boost = c.fuel > 10 && clear;
  b.gas = danger(r, b, b.lane, 900) === null;
  // Shield or Jump when an obstacle it can't dodge is close, Turbo on a clear road; never kept for long
  b.held = c.power ? b.held + 1 : 0;
  if (c.power) b.use = (c.power === 'turbo' ? clear : danger(r, b, b.lane, 700) !== null) || b.held > HOLD_MAX;
}

/** the race moved on to `now`: bots drive, finishes settle, the grace time runs out */
export function tickRace(r: FakeRace, now: number): void {
  if (r.over) return;
  const tick = sprintTickAt(r.startsAt, now);
  for (const [id, b] of Object.entries(r.bots)) {
    while (b.car.tick < tick) {
      const lane = b.lane;
      const boost = b.boost;
      const gas = b.gas;
      b.use = false;
      if (b.car.finish === null && b.car.spin === 0) think(r, b);
      if (b.lane !== lane || b.boost !== boost || b.gas !== gas || b.use) r.inputs[id].push({ tick: b.car.tick, lane: b.lane, boost: b.boost, gas: b.gas, use: b.use });
      sprintStep(r.items, r.length, b.car, b.lane, b.boost, b.gas, b.use);
    }
  }
  const cars = carsAt(r, tick);
  for (const id of r.ids) {
    const f = cars[id].finish;
    if (f === null || r.places[id] || tick < f + SPRINT_BACKDATE) continue;
    r.places[id] = 1 + r.ids.filter((o) => o !== id && cars[o].finish !== null && cars[o].finish! < f).length;
    r.endsAt ??= r.startsAt + f * STEP_MS + SPRINT_GRACE_MS;
  }
  if (Object.keys(r.places).length === r.ids.length || (r.endsAt !== null && now >= r.endsAt)) {
    // the rest by how far they got (same distance, same place)
    const rest = r.ids.filter((id) => !r.places[id]).sort((a, b) => cars[b].d - cars[a].d);
    const base = Object.keys(r.places).length;
    rest.forEach((id, i) => (r.places[id] = i > 0 && cars[rest[i - 1]].d === cars[id].d ? r.places[rest[i - 1]] : base + i + 1));
    r.over = true;
    r.endTick = tick;
  }
}

/** every car at a step: bots as driven, the rest replayed from their inputs */
function carsAt(r: FakeRace, tick: number): Record<string, SprintCar> {
  const out: Record<string, SprintCar> = {};
  for (const id of r.ids) out[id] = r.bots[id] ? { ...r.bots[id].car } : sprintRun(r.items, r.length, r.inputs[id], tick, sprintStartCar(r.start[id], r.mode));
  return out;
}

/** an input from a phone: dated at most SPRINT_BACKDATE steps back, never ahead */
export function takeInput(r: FakeRace, id: string, input: SprintInput, now: number): boolean {
  if (r.over || now < r.startsAt) return false;
  const tick = sprintTickAt(r.startsAt, now);
  const at = Math.max(tick - SPRINT_BACKDATE, Math.min(tick, input.tick));
  const list = r.inputs[id];
  let i = list.length;
  while (i > 0 && list[i - 1].tick > at) i--;
  list.splice(i, 0, { tick: at, lane: input.lane, boost: input.boost, gas: !!input.gas, use: !!input.use });
  return true;
}

/** the view a phone gets */
export function viewOf(r: FakeRace, now: number): SprintView {
  const tick = r.over ? r.endTick : sprintTickAt(r.startsAt, now);
  const cars = carsAt(r, tick);
  return {
    phase: r.over ? 'over' : now < r.startsAt ? 'countdown' : 'race',
    mode: r.mode,
    seed: r.seed,
    length: r.length,
    traffic: r.heavy ? 'heavy' : 'normal',
    startsAt: r.startsAt,
    tick,
    cars: Object.fromEntries(Object.entries(cars).map(([id, { next: _next, ...c }]) => [id, c])),
    start: { ...r.start },
    places: { ...r.places },
    endsAt: r.endsAt,
    now,
  };
}

/** a whole race run at once, every car a bot (the podium preview) */
export function finishedRace(ids: string[], length: number, heavy: boolean, seed: number, mode: SprintMode = 'normal'): FakeRace {
  const r = startRace(ids, length, heavy, seed, ids, 0, mode);
  let now = r.startsAt;
  while (!r.over && now < r.startsAt + 600_000) {
    now += 1000;
    tickRace(r, now);
  }
  return r;
}
