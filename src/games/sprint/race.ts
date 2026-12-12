import { useEffect, useRef, useState, type RefObject } from 'react';
import { reducedMotion } from '../../lib/motion';
import { serverNow } from '../../lib/serverClock';
import { SPRINT_CRUISE, type SprintInput } from '../../types';
import type { DriveEvent, Driver } from './drive';
import { paintScene, type SceneCar } from './cars';
import { paintMap } from './map';
import type { Layout } from './road';

// Sadak Sprint's frame loop: drive my car on, paint the road and the race map, and hand the table a few numbers ten times a second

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
  /** each car's live place, 1..: the same numbers the cars and the race map show */
  pos: Record<string, number>;
  /** car ids from first to last */
  rank: string[];
}

export interface RaceOpts {
  drive: Driver;
  canvas: RefObject<HTMLCanvasElement>;
  /** the race map's canvas */
  map: RefObject<HTMLCanvasElement>;
  /** I have a car in this race */
  seated: boolean;
  /** my controls count */
  live: boolean;
  colorOf: (id: string) => string;
  /** the race's seat order: cars level on the road keep it */
  order: string[];
  send: (i: SprintInput) => Promise<boolean>;
  onEvent: (e: DriveEvent) => void;
}

const HUD_MS = 100;
/** a car moves up a place only once this far ahead (cm), so cars side by side don't flicker */
const PASS = 100;
/** the camera's sideways catch-up after a jump (ms) */
const CAM_MS = 300;
/** the camera leans this much toward the road this far ahead (cm), so more of a bend stays on screen */
const LEAN = 0.3;
const LEAN_AT = 2500;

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
  const [hud, setHud] = useState<RaceHud>(() => ({ now: serverNow(), speed: 0, fuel: opts.drive.car.fuel, boosting: false, spin: 0, finish: null, hits: 0, cans: 0, pos: {}, rank: [] }));

  useEffect(() => {
    const reduced = reducedMotion();
    let road = { w: 0, h: 0 };
    let map = { w: 0, h: 0 };
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      road = fitCanvas(ref.current.canvas.current, dpr);
      map = fitCanvas(ref.current.map.current, dpr);
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    for (const c of [ref.current.canvas.current, ref.current.map.current]) if (c) ro?.observe(c);
    window.addEventListener('resize', fit);
    fit();
    let raf = 0;
    let lastHud = 0;
    let lastT = 0;
    let cam = -1;
    // the bend the camera is centred on (lane widths), and the road's bend under my car last frame
    let camB = Number.NaN;
    let lastB = 0;
    let L: Layout | null = null;
    let rank: string[] = [];
    let rankKey = '';
    let streak = 0;
    let bump: 'oil' | 'bump' = 'bump';
    let wasDone = false;
    let wasBoost = false;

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
        cars.push({ id, d: p.d, x: p.x, color: o.colorOf(id), me: false, ghost: o.seated, boost: g.car.speed > SPRINT_CRUISE && !d.frozen, angle: wob, hitAgo: now - g.hitAt, finish: g.car.finish, pos: 0 });
      }
      const c = d.car;
      const boosting = o.seated && d.boosting() && !d.frozen;
      if (o.seated) {
        const p = d.pose(now);
        const spun = c.spin > 0 && !reduced && !d.frozen;
        const angle = !spun ? 0 : bump === 'oil' ? Math.sin(now / 70) * 0.5 * Math.min(1, c.spin / 12) : Math.sin(now / 30) * 0.16 * Math.min(1, c.spin / 6);
        cars.push({ id: d.meId, d: p.d, x: p.x, color: o.colorOf(d.meId), me: true, ghost: false, boost: boosting, angle, hitAgo: -1, finish: c.finish, pos: 0 });
        cam = p.d;
      } else {
        cam = cam < 0 ? lead : cam + (lead - cam) * Math.min(1, dt / 200);
      }
      const seat = (id: string) => {
        const i = o.order.indexOf(id);
        return i < 0 ? 99 : i;
      };
      rank = rankOf(cars, seat, rank);
      for (const car of cars) car.pos = rank.indexOf(car.id) + 1;

      // the camera slides sideways with the road's bend under my car, leaning a little into the bend ahead; a jump eases in
      const tb = d.bend(cam - (L ? L.carH / 2 / L.kY : 700)) * (1 - LEAN) + d.bend(cam + LEAN_AT) * LEAN;
      if (Number.isNaN(camB)) camB = tb;
      else {
        if (Math.abs(tb - lastB) < 0.25) camB += tb - lastB;
        camB += (tb - camB) * Math.min(1, dt / CAM_MS);
      }
      lastB = tb;

      streak += ((boosting ? 1 : 0) - streak) * Math.min(1, dt / 150);
      const canvas = o.canvas.current;
      const ctx = canvas && road.w > 0 && road.h > 0 ? canvas.getContext('2d') : null;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        L = paintScene(ctx, road.w, road.h, { cam, length: d.length, items: d.items, met: d.met, now, cars, streak, reduced, bend: d.bend, camB });
      }
      const mc = o.map.current;
      const mctx = mc && map.w > 0 && map.h > 0 ? mc.getContext('2d') : null;
      if (mctx) {
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintMap(mctx, map.w, map.h, { length: d.length, bend: d.bend, cars });
      }
      const done = c.finish !== null;
      const key = rank.join(',');
      // a change of places reaches the chips and the standings on the same frame as the cars
      if (now - lastHud < HUD_MS && done === wasDone && boosting === wasBoost && key === rankKey) return;
      lastHud = now;
      wasDone = done;
      wasBoost = boosting;
      rankKey = key;
      const pos: Record<string, number> = {};
      rank.forEach((id, i) => (pos[id] = i + 1));
      setHud({ now, speed: c.speed, fuel: c.fuel, boosting, spin: c.spin, finish: c.finish, hits: c.hits, cans: c.cans, pos, rank });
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
