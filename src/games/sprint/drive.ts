import {
  SPRINT_HZ,
  SPRINT_LANES,
  SPRINT_SIDE,
  sprintBends,
  sprintCar,
  sprintStep,
  sprintTickAt,
  sprintTrack,
  type SprintCar,
  type SprintCarView,
  type SprintInput,
  type SprintItem,
  type SprintItemKind,
  type SprintView,
} from '../../types';

// Sadak Sprint driving: my car runs here on the shared simulation (checked against the server), the others are ghosts

export const STEP_MS = 1000 / SPRINT_HZ;
/** steps of my own past kept to check views against */
const KEEP = 200;
/** how long a correction takes to fade (ms) */
const EASE_MS = 110;
const GHOST_EASE_MS = 220;
/** ghosts move on by their speed this many steps past their last view at most */
const GHOST_AHEAD = 30;
const GHOST_BACK = 10;
/** a jump bigger than this (cm) snaps instead of easing */
const SNAP = 4000;
/** wait this long before sending again after a refused input (ms) */
const RETRY_MS = 400;
/** only what my car met in the last steps of a catch-up makes a sound */
const QUIET_STEPS = 20;

/** something my car met on a step: an item hit or picked up, or the line */
export interface DriveEvent {
  kind: SprintItemKind | 'finish';
  item: number;
}

export interface Pose {
  d: number;
  x: number;
}

interface Sent extends SprintInput {
  acked: boolean;
}

export interface Ghost {
  car: SprintCarView;
  /** server ms when the car was at car.tick */
  at: number;
  errD: number;
  errX: number;
  errAt: number;
  /** server ms of its last hit */
  hitAt: number;
}

const same = (a: SprintCar, b: SprintCarView) =>
  a.d === b.d && a.x === b.x && a.lane === b.lane && a.speed === b.speed && a.fuel === b.fuel && a.spin === b.spin && a.hits === b.hits && a.cans === b.cans && a.finish === b.finish;

const toward = (x: number, to: number, by: number) => (x < to ? Math.min(to, x + by) : Math.max(to, x - by));

/** how many items lie at or before d (the simulation's `next` for a car there) */
export function itemsBefore(items: readonly SprintItem[], d: number): number {
  let lo = 0;
  let hi = items.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (items[mid].at <= d) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export class Driver {
  items: SprintItem[] = [];
  length = 1;
  startsAt = 0;
  car: SprintCar = sprintCar();
  /** the road's sideways bend (lane widths) at a distance: drawing only */
  bend: (d: number) => number = () => 0;
  /** my lane on the grid: the controls in force until my first input */
  startLane = 1;
  /** the controls wanted now */
  lane = 1;
  boost = false;
  /** items my car met (index → server ms), for drawing */
  met = new Map<number, number>();
  ghosts = new Map<string, Ghost>();
  frozen = false;
  view: SprintView | null = null;
  /** corrections taken from the server (for the dev preview) */
  fixes = 0;
  private key = '';
  private hist = new Map<number, SprintCar>();
  private sent: Sent[] = [];
  private sentLane = 1;
  private sentBoost = false;
  private force = false;
  private retryAt = 0;
  private fired = new Set<number>();
  private finished = false;
  private pending: SprintView | null = null;
  private easeD = 0;
  private easeX = 0;
  private last = 0;

  constructor(readonly meId: string) {}

  /** a fresh view from the server (now: server ms) */
  onView(sv: SprintView, now: number): void {
    const key = `${sv.seed}|${sv.length}|${sv.traffic}|${sv.startsAt}`;
    if (key !== this.key) this.reset(sv, key);
    const frozen = sv.phase === 'over';
    this.noteGhosts(sv, now, frozen);
    this.view = sv;
    this.frozen = frozen;
    if (sv.cars[this.meId]) this.pending = sv;
  }

  /** moves my car on to `now` (server ms), checks the latest view, sends changed controls; returns what my car met */
  frame(now: number, live: boolean, send: (i: SprintInput) => Promise<boolean>): DriveEvent[] {
    const events: DriveEvent[] = [];
    const k = this.last ? Math.exp(-Math.min(200, Math.max(0, now - this.last)) / EASE_MS) : 1;
    this.last = now;
    this.easeD *= k;
    this.easeX *= k;
    if (!this.view) return events;
    this.advance(this.target(now), events);
    this.reconcile(now, events);
    if (live) this.flush(now, send);
    return events;
  }

  /** one lane over (dir -1 left, 1 right); false when it can't */
  nudge(dir: number): boolean {
    return this.setLane(this.lane + dir);
  }

  setLane(lane: number): boolean {
    const next = Math.max(0, Math.min(SPRINT_LANES - 1, lane));
    if (next === this.lane || this.car.spin > 0 || this.car.finish !== null) return false;
    this.lane = next;
    return true;
  }

  /** sends the wanted controls at once when they changed (from a tap or key) */
  flushNow(now: number, send: (i: SprintInput) => Promise<boolean>): void {
    if (!this.view) return;
    this.advance(this.target(now), null);
    this.flush(now, send);
  }

  /** my car where it should be drawn now */
  pose(now: number): Pose {
    const p = this.rawPose(now);
    return { d: p.d + this.easeD, x: p.x + this.easeX };
  }

  /** nitro is burning on the step about to run */
  boosting(): boolean {
    const c = this.car;
    return this.controlAt(c.tick).boost && c.fuel > 0 && c.spin === 0 && c.finish === null;
  }

  ghostPose(g: Ghost, now: number): Pose {
    const est = this.estimate(g, now, this.frozen);
    const k = Math.exp(-Math.max(0, now - g.errAt) / GHOST_EASE_MS);
    return { d: est.d + g.errD * k, x: est.x + g.errX * k };
  }

  private reset(sv: SprintView, key: string): void {
    this.key = key;
    this.items = sprintTrack(sv.seed, sv.length, sv.traffic === 'heavy');
    this.length = sv.length;
    this.startsAt = sv.startsAt;
    this.bend = sprintBends(sv.seed, sv.length);
    this.startLane = sv.start?.[this.meId] ?? 1;
    this.car = sprintCar(this.startLane);
    this.hist = new Map([[0, { ...this.car }]]);
    this.sent = [];
    this.lane = this.startLane;
    this.boost = false;
    this.sentLane = this.startLane;
    this.sentBoost = false;
    this.force = false;
    this.met.clear();
    this.fired.clear();
    this.finished = false;
    this.pending = null;
    this.easeD = 0;
    this.easeX = 0;
    this.ghosts.clear();
  }

  /** the step my car should be at now; once the race is over, no further than the server's last */
  private target(now: number): number {
    const t = sprintTickAt(this.startsAt, now);
    return this.frozen && this.view ? Math.min(t, Math.max(this.car.tick, this.view.tick)) : t;
  }

  /** the controls in force for the step from `tick` (the latest input dated at or before it) */
  private controlAt(tick: number): { lane: number; boost: boolean } {
    for (let i = this.sent.length - 1; i >= 0; i--) if (this.sent[i].tick <= tick) return this.sent[i];
    return { lane: this.startLane, boost: false };
  }

  private advance(to: number, events: DriveEvent[] | null): void {
    const c = this.car;
    while (c.tick < to) {
      const ctl = this.controlAt(c.tick);
      const from = c.next;
      const done = c.finish !== null;
      sprintStep(this.items, this.length, c, ctl.lane, ctl.boost);
      // a long catch-up (opened mid-race, back from the background) stays quiet
      const say = events && to - c.tick < QUIET_STEPS ? events : null;
      // the same check the simulation makes: the lane the car sits in meets each item its front reached
      const on = Math.floor((c.x + 50) / 100);
      for (let i = from; i < c.next; i++) {
        if (done || this.items[i].lane !== on) continue;
        this.met.set(i, this.startsAt + c.tick * STEP_MS);
        if (this.fired.has(i)) continue;
        this.fired.add(i);
        say?.push({ kind: this.items[i].kind, item: i });
      }
      if (!done && c.finish !== null && !this.finished) {
        this.finished = true;
        say?.push({ kind: 'finish', item: -1 });
      }
      this.hist.set(c.tick, { ...c });
    }
    if (this.hist.size > KEEP + 40) for (const t of this.hist.keys()) if (t < c.tick - KEEP) this.hist.delete(t);
  }

  /** the server's car for me at its step against mine at that step; on a difference take theirs and drive my inputs again */
  private reconcile(now: number, events: DriveEvent[]): void {
    const sv = this.pending;
    const s = sv?.cars[this.meId];
    if (!sv || !s) return;
    if (this.frozen) {
      // the race is over: my car stops where the server's last word has it
      this.pending = null;
      if (this.car.tick === s.tick && same(this.car, s)) return;
      const was = this.pose(now);
      this.car = { ...s, next: itemsBefore(this.items, s.d) };
      for (const i of this.met.keys()) if (i >= this.car.next) this.met.delete(i);
      const p = this.rawPose(now);
      this.ease(was, p);
      return;
    }
    if (s.tick > this.car.tick) return;
    this.pending = null;
    // the server may not have had all my inputs up to then: a later view will do
    if (this.sent.some((i) => i.tick <= s.tick && !i.acked)) return;
    const mine = this.hist.get(s.tick);
    if (mine && same(mine, s)) return;
    this.fixes++;
    const was = this.pose(now);
    const upTo = this.car.tick;
    if (!this.sent.some((i) => i.tick <= s.tick)) {
      // opened mid-race: carry on in the lane the server has, and send my controls again
      this.sent.unshift({ tick: s.tick, lane: s.lane, boost: false, acked: true });
      this.lane = s.lane;
      this.sentLane = s.lane;
      this.force = true;
      this.met.clear();
    }
    this.car = { ...s, next: itemsBefore(this.items, s.d) };
    for (const t of this.hist.keys()) if (t >= s.tick) this.hist.delete(t);
    this.hist.set(s.tick, { ...this.car });
    for (const i of this.met.keys()) if (i >= this.car.next) this.met.delete(i);
    if (s.finish !== null) this.finished = true;
    this.advance(upTo, events);
    this.ease(was, this.rawPose(now));
  }

  /** the drawn car slides from where it was shown to its new place (a big jump snaps) */
  private ease(was: Pose, p: Pose): void {
    this.easeD = was.d - p.d;
    this.easeX = was.x - p.x;
    if (Math.abs(this.easeD) > SNAP) {
      this.easeD = 0;
      this.easeX = 0;
    }
  }

  private flush(now: number, send: (i: SprintInput) => Promise<boolean>): void {
    if (this.car.finish !== null || now < this.startsAt || this.frozen || now < this.retryAt) return;
    if (!this.force && this.lane === this.sentLane && this.boost === this.sentBoost) return;
    this.force = false;
    const input: Sent = { tick: this.car.tick, lane: this.lane, boost: this.boost, acked: false };
    this.sent.push(input);
    this.sentLane = input.lane;
    this.sentBoost = input.boost;
    void send({ tick: input.tick, lane: input.lane, boost: input.boost }).then((ok) => {
      input.acked = true;
      if (ok) return;
      // refused: the server drives on without it; the next view corrects my car and the controls go again
      const i = this.sent.indexOf(input);
      if (i >= 0) this.sent.splice(i, 1);
      const ctl = this.controlAt(Number.MAX_SAFE_INTEGER);
      this.sentLane = ctl.lane;
      this.sentBoost = ctl.boost;
      this.retryAt = this.last + RETRY_MS;
    });
  }

  private rawPose(now: number): Pose {
    const c = this.car;
    if (this.frozen || now < this.startsAt) return { d: c.d, x: c.x };
    const f = Math.max(0, Math.min(1, (now - this.startsAt) / STEP_MS - c.tick));
    const n = { ...c };
    const ctl = this.controlAt(c.tick);
    sprintStep(this.items, this.length, n, ctl.lane, ctl.boost);
    return { d: c.d + (n.d - c.d) * f, x: c.x + (n.x - c.x) * f };
  }

  private noteGhosts(sv: SprintView, now: number, frozen: boolean): void {
    for (const id of this.ghosts.keys()) if (!sv.cars[id] || id === this.meId) this.ghosts.delete(id);
    for (const [id, car] of Object.entries(sv.cars)) {
      if (id === this.meId) continue;
      const old = this.ghosts.get(id);
      const g: Ghost = { car, at: this.startsAt + car.tick * STEP_MS, errD: 0, errX: 0, errAt: now, hitAt: old?.hitAt ?? -1e9 };
      if (old) {
        const was = this.ghostPose(old, now);
        const est = this.estimate(g, now, frozen);
        g.errD = was.d - est.d;
        g.errX = was.x - est.x;
        if (Math.abs(g.errD) > SNAP) {
          g.errD = 0;
          g.errX = 0;
        }
        if (car.hits > old.car.hits) g.hitAt = now;
      }
      this.ghosts.set(id, g);
    }
  }

  /** a ghost moved on by its speed from its last view */
  private estimate(g: Ghost, now: number, frozen: boolean): Pose {
    const steps = frozen ? 0 : Math.max(-GHOST_BACK, Math.min(GHOST_AHEAD, (now - g.at) / STEP_MS));
    return { d: Math.max(0, g.car.d + g.car.speed * steps), x: steps > 0 ? toward(g.car.x, g.car.lane * 100, SPRINT_SIDE * steps) : g.car.x };
  }
}
