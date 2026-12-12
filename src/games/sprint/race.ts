import { useEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { reducedMotion } from '../../lib/motion';
import { serverNow } from '../../lib/serverClock';
import { SPRINT_CRUISE, type SprintHeld, type SprintInput } from '../../types';
import type { DriveEvent, Driver } from './drive';
import { paintScene, type SceneCar } from './cars';
import type { ActivePower } from './Parts';
import { paintPath } from './path';
import { xOf } from './road';

// Sadak Sprint's frame loop: drive my car on, paint the road and the race path, and hand the table a few numbers ten times a second

export interface RaceHud {
  /** server ms */
  now: number;
  speed: number;
  fuel: number;
  boosting: boolean;
  spin: number;
  finish: number | null;
  hits: number;
  cans: number;
  /** my shield is up */
  shield: boolean;
  /** the power kept for my Power button, and the one working on my car now */
  held: SprintHeld | null;
  active: ActivePower | null;
  /** each car's live place, 1..: the same numbers the cars, the race path and the standings show */
  pos: Record<string, number>;
  /** car ids from first to last */
  rank: string[];
}

export interface RaceOpts {
  drive: Driver;
  canvas: RefObject<HTMLCanvasElement>;
  /** the race path's canvas above the road */
  path: RefObject<HTMLCanvasElement>;
  /** where my car's front is drawn (css px in the canvas), for the pickup pop */
  meAt: MutableRefObject<{ x: number; y: number } | null>;
  /** I have a car in this race */
  seated: boolean;
  /** my controls count */
  live: boolean;
  colorOf: (id: string) => string;
  /** each player's car look (My looks) */
  lookOf: (id: string) => { car?: string; decal?: string };
  /** the race's seat order: cars level on the road keep it */
  order: string[];
  send: (i: SprintInput) => Promise<boolean>;
  onEvent: (e: DriveEvent) => void;
}

const HUD_MS = 100;
/** a car moves up a place only once this far ahead (cm), so cars side by side don't flicker */
const PASS = 100;

/** live places: cars home first by their finish step, the rest by distance from the last order; ties keep seat order */
function rankOf(cars: SceneCar[], seat: (id: string) => number, prev: string[]): string[] {
  const home = cars.filter((c) => c.finish !== null).sort((a, b) => a.finish! - b.finish! || seat(a.id) - seat(b.id));
  const was = (id: string) => {
    const i = prev.indexOf(id);
    return i < 0 ? 100 + seat(id) : i;
  };
  const rest = cars.filter((c) => c.finish === null).sort((a, b) => was(a.id) - was(b.id));
  for (let k = 0; k < rest.length; k++)
    for (let i = 1; i < rest.length; i++) {
      const [a, b] = [rest[i - 1], rest[i]];
      if (b.d > a.d + PASS || (b.d === a.d && seat(b.id) < seat(a.id))) [rest[i - 1], rest[i]] = [b, a];
    }
  return [...home, ...rest].map((c) => c.id);
}

/** sizes a canvas to its box at the screen's pixel ratio; its size in css px */
function fitCanvas(c: HTMLCanvasElement | null, dpr: number): { w: number; h: number } {
  if (!c) return { w: 0, h: 0 };
  const r = c.getBoundingClientRect();
  const W = Math.round(r.width * dpr);
  const H = Math.round(r.height * dpr);
  if (c.width !== W || c.height !== H) {
    c.width = W;
    c.height = H;
  }
  return { w: r.width, h: r.height };
}

export function useRace(opts: RaceOpts): RaceHud {
  const ref = useRef(opts);
  ref.current = opts;
  const [hud, setHud] = useState<RaceHud>(() => ({ now: serverNow(), speed: 0, fuel: opts.drive.car.fuel, boosting: false, spin: 0, finish: null, hits: 0, cans: 0, shield: false, held: null, active: null, pos: {}, rank: [] }));

  useEffect(() => {
    const reduced = reducedMotion();
    let road = { w: 0, h: 0 };
    let path = { w: 0, h: 0 };
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      road = fitCanvas(ref.current.canvas.current, dpr);
      path = fitCanvas(ref.current.path.current, dpr);
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    for (const c of [ref.current.canvas.current, ref.current.path.current]) if (c) ro?.observe(c);
    window.addEventListener('resize', fit);
    fit();
    let raf = 0;
    let lastHud = 0;
    let lastT = 0;
    let cam = -1;
    let rank: string[] = [];
    let rankKey = '';
    let streak = 0;
    let bump: 'oil' | 'bump' = 'bump';
    let wasDone = false;
    let wasBoost = false;
    let wasShield = false;
    let wasPower = '';

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const o = ref.current;
      const d = o.drive;
      const now = serverNow();
      const dt = lastT ? Math.min(100, Math.max(0, now - lastT)) : 16;
      lastT = now;
      for (const e of d.frame(now, o.live, o.send)) {
        if (e.kind === 'oil') bump = 'oil';
        else if (e.kind === 'cone' || e.kind === 'pit') bump = 'bump';
        o.onEvent(e);
      }
      const cars: SceneCar[] = [];
      let lead = 0;
      for (const [id, g] of d.ghosts) {
        const p = d.ghostPose(g, now);
        lead = Math.max(lead, p.d);
        const wob = g.car.spin > 0 && !reduced && !d.frozen ? Math.sin(now / 60) * 0.25 : 0;
        const pw = d.ghostPowers(g, now);
        cars.push({ id, d: p.d, x: p.x, color: o.colorOf(id), me: false, ghost: o.seated, boost: g.car.speed > SPRINT_CRUISE && !d.frozen, angle: wob, hitAgo: now - g.hitAt, finish: g.car.finish, pos: 0, ...pw, turbo: d.frozen ? 0 : pw.turbo, look: o.lookOf(id) });
      }
      const c = d.car;
      const boosting = o.seated && d.boosting() && !d.frozen;
      const mine = d.powers(now);
      let myX = -1;
      if (o.seated) {
        const p = d.pose(now);
        const spun = c.spin > 0 && !reduced && !d.frozen;
        const angle = !spun ? 0 : bump === 'oil' ? Math.sin(now / 70) * 0.5 * Math.min(1, c.spin / 12) : Math.sin(now / 30) * 0.16 * Math.min(1, c.spin / 6);
        cars.push({ id: d.meId, d: p.d, x: p.x, color: o.colorOf(d.meId), me: true, ghost: false, boost: boosting || (mine.turbo > 0 && !d.frozen), angle, hitAgo: -1, finish: c.finish, pos: 0, ...mine, turbo: d.frozen ? 0 : mine.turbo, look: o.lookOf(d.meId) });
        cam = p.d;
        myX = p.x;
      } else {
        cam = cam < 0 ? lead : cam + (lead - cam) * Math.min(1, dt / 200);
      }
      const seat = (id: string) => {
        const i = o.order.indexOf(id);
        return i < 0 ? 99 : i;
      };
      rank = rankOf(cars, seat, rank);
      for (const car of cars) car.pos = rank.indexOf(car.id) + 1;

      const rushing = boosting || (o.seated && mine.turbo > 0 && !d.frozen);
      streak += ((rushing ? 1 : 0) - streak) * Math.min(1, dt / 150);
      const canvas = o.canvas.current;
      const ctx = canvas && road.w > 0 && road.h > 0 ? canvas.getContext('2d') : null;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const L = paintScene(ctx, road.w, road.h, { cam, length: d.length, items: d.items, met: d.met, now, cars, streak, reduced });
        o.meAt.current = myX < 0 ? null : { x: xOf(L, myX), y: L.carY };
      }
      const pc = o.path.current;
      const pctx = pc && path.w > 0 && path.h > 0 ? pc.getContext('2d') : null;
      if (pctx) {
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintPath(pctx, path.w, path.h, d.length, cars);
      }
      const done = c.finish !== null;
      const shield = mine.shield > 0;
      const active: ActivePower | null = !o.seated || d.frozen ? null : shield ? { kind: 'shield', left: mine.shield } : mine.air > 0 ? { kind: 'jump', left: 1 - mine.air } : mine.turbo > 0 ? { kind: 'turbo', left: mine.turbo } : null;
      const held = o.seated ? c.power : null;
      const power = `${held}|${active?.kind}`;
      const key = rank.join(',');
      // a change of places, powers or nitro reaches the table on the same frame as the cars
      if (now - lastHud < HUD_MS && done === wasDone && boosting === wasBoost && shield === wasShield && power === wasPower && key === rankKey) return;
      lastHud = now;
      wasDone = done;
      wasBoost = boosting;
      wasShield = shield;
      wasPower = power;
      rankKey = key;
      const pos: Record<string, number> = {};
      rank.forEach((id, i) => (pos[id] = i + 1));
      setHud({ now, speed: c.speed, fuel: c.fuel, boosting, spin: c.spin, finish: c.finish, hits: c.hits, cans: c.cans, shield, held, active, pos, rank });
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  return hud;
}
