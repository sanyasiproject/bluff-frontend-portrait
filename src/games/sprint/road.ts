import { isSprintPower, type SprintItem } from '../../types';
import { paintPower } from './cans';
import { itemsBefore } from './drive';

// Sadak Sprint canvas, part 1: where things go on screen, the straight road (grass, kerbs, lanes, start and finish) and what lies on it

/** road length shown ahead of my car's front (cm) */
const AHEAD = 5000;
/** room kept under my car (px) for the standings in the corner */
const FOOT = 100;

export interface Layout {
  w: number;
  h: number;
  /** the road's left edge */
  roadL: number;
  roadW: number;
  laneW: number;
  carW: number;
  carH: number;
  /** where my car's front sits (px from the top) */
  carY: number;
  /** px per cm along the road */
  kY: number;
}

/** the road as wide as the stage allows; my car low down, with room under it for the standings */
export function layoutOf(w: number, h: number): Layout {
  const roadW = Math.min(w * 0.8, 360);
  const laneW = roadW / 3;
  const carW = Math.min(laneW * 0.52, 50);
  const carH = carW * 1.8;
  const carY = Math.max(h * 0.5, Math.min(h * 0.7, h - carH - FOOT));
  return { w, h, roadL: (w - roadW) / 2, roadW, laneW, carW, carH, carY, kY: carY / AHEAD };
}

/** screen y of a distance along the road, with my car's front at `cam` */
export const yOf = (L: Layout, cam: number, dist: number) => L.carY - (dist - cam) * L.kY;
/** screen x of a sideways place (lane × 100) */
export const xOf = (L: Layout, xu: number) => L.roadL + L.laneW * (xu / 100 + 0.5);

/** a steady 0..1 from a whole number, for scenery */
const hash = (n: number) => {
  let x = (n | 0) ^ 0x2c1b3c6d;
  x = Math.imul(x ^ (x >>> 15), 0x297a2d39);
  x = Math.imul(x ^ (x >>> 13), 0x4f2b9d1);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
const odd = (k: number) => ((k % 2) + 2) % 2 === 1;

/** a rounded rectangle path (older phones have no ctx.roundRect) */
export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

/** the straight road from the bottom of the screen to the top */
export function paintRoad(ctx: CanvasRenderingContext2D, L: Layout, cam: number, length: number): void {
  const top = cam + L.carY / L.kY;
  const bottom = cam - (L.h - L.carY) / L.kY;
  const band = (step: number, fn: (k: number, y0: number, y1: number) => void) => {
    for (let k = Math.floor(bottom / step); k * step < top; k++) fn(k, yOf(L, cam, (k + 1) * step), yOf(L, cam, k * step));
  };
  ctx.fillStyle = '#3b873b';
  ctx.fillRect(0, 0, L.w, L.h);
  ctx.fillStyle = '#45964a';
  band(1400, (k, y0, y1) => odd(k) && ctx.fillRect(0, y0, L.w, y1 - y0));
  paintTrees(ctx, L, cam, bottom, top);
  const R = L.roadL + L.roadW;
  // red and white kerb blocks along both edges (half under the tarmac)
  band(500, (k, y0, y1) => {
    ctx.fillStyle = odd(k) ? '#f4f4f4' : '#e53935';
    ctx.fillRect(L.roadL - 7, y0, 14, y1 - y0);
    ctx.fillRect(R - 7, y0, 14, y1 - y0);
  });
  // the tarmac, darker at the sides, white edge lines
  ctx.fillStyle = '#3a4048';
  ctx.fillRect(L.roadL, 0, L.roadW, L.h);
  const side = L.laneW * 0.27;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(L.roadL, 0, side, L.h);
  ctx.fillRect(R - side, 0, side, L.h);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(L.roadL + 3, 0, 3, L.h);
  ctx.fillRect(R - 6, 0, 3, L.h);
  // lane dashes
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  band(800, (k, _y0, y1) => {
    const y0 = yOf(L, cam, k * 800 + 336);
    for (let i = 1; i < 3; i++) ctx.fillRect(L.roadL + L.laneW * i - 1.5, y0, 3, y1 - y0);
  });
  chequer(ctx, L, cam, 0, 1);
  chequer(ctx, L, cam, length, 2);
}

/** a black and white band across the road with its near edge at `dist` */
function chequer(ctx: CanvasRenderingContext2D, L: Layout, cam: number, dist: number, rows: number): void {
  const q = L.roadW / 12;
  const y = yOf(L, cam, dist);
  if (y < -q * rows - 30 || y > L.h + 4) return;
  const left = L.roadL;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < 12; c++) {
      ctx.fillStyle = (r + c) % 2 ? '#111' : '#fafafa';
      ctx.fillRect(left + c * q, y - (r + 1) * q, q + 0.5, q + 0.5);
    }
  if (rows > 1) {
    const gap = Math.min(26, L.roadL / 2);
    ctx.font = `${Math.round(q * 1.4)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁', left - gap, y - q);
    ctx.fillText('🏁', left + L.roadW + gap, y - q);
  }
}

/** trees on both verges, the same ones on every phone */
function paintTrees(ctx: CanvasRenderingContext2D, L: Layout, cam: number, bottom: number, top: number): void {
  const verge = L.roadL - 7;
  const STEP = 1100;
  for (let k = Math.floor(bottom / STEP) - 1; k * STEP < top + STEP; k++) {
    for (let side = 0; side < 2; side++) {
      const h = hash(k * 2 + side);
      if (h < 0.3) continue;
      const r = Math.min(Math.max(8, verge * 0.32), 7 + h * 7);
      const d = k * STEP + hash(k * 3 + side) * STEP * 0.6;
      const y = yOf(L, cam, d);
      if (y < -r * 2 || y > L.h + r * 2) continue;
      // clear of the kerb, somewhere out on the grass
      const near = 7 + 4 + r;
      const span = Math.max(0, verge - near - r);
      const x = side ? L.roadL + L.roadW + near + hash(k * 7 + 3) * span : L.roadL - near - hash(k * 5 + 1) * span;
      if (x < -r || x > L.w + r) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(x + 3, y + 4, r, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e6b2f';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4caf50';
      ctx.beginPath();
      ctx.arc(x - r * 0.22, y - r * 0.22, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** cones, oil, potholes and power cans in view; the ones my car met fly off or vanish */
export function paintItems(ctx: CanvasRenderingContext2D, L: Layout, cam: number, items: readonly SprintItem[], met: Map<number, number>, now: number, reduced: boolean): void {
  const bottom = cam - (L.h - L.carY) / L.kY - 600;
  const top = cam + L.carY / L.kY + 300;
  for (let i = itemsBefore(items, bottom); i < items.length && items[i].at <= top; i++) {
    const it = items[i];
    const cx = xOf(L, it.lane * 100);
    const by = yOf(L, cam, it.at);
    const metAt = met.get(i);
    const age = metAt === undefined ? -1 : now - metAt;
    if (it.kind === 'cone') paintCone(ctx, L, cx, by, age, i, reduced);
    else if (it.kind === 'oil') paintOil(ctx, L, cx, by);
    else if (it.kind === 'pit') paintPit(ctx, L, cx, by);
    else if (isSprintPower(it.kind)) paintPower(ctx, L, cx, by, it.kind, age, now, reduced);
  }
}

function paintCone(ctx: CanvasRenderingContext2D, L: Layout, cx: number, by: number, age: number, i: number, reduced: boolean): void {
  const s = L.laneW * 0.3;
  const p = age < 0 ? 0 : age / 650;
  if (p >= 1 || (age >= 0 && reduced)) return;
  const dir = i % 2 ? 1 : -1;
  ctx.save();
  ctx.globalAlpha = 1 - p;
  ctx.translate(cx + dir * p * L.laneW * 0.9, by - s / 2 - p * 40);
  ctx.rotate(dir * p * 5);
  ctx.fillStyle = '#bf360c';
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = '#ff6d00';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = s * 0.1;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffab40';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintOil(ctx: CanvasRenderingContext2D, L: Layout, cx: number, by: number): void {
  const w = L.laneW * 0.62;
  const h = L.laneW * 0.4;
  const cy = by - h / 2;
  ctx.fillStyle = '#121417';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.ellipse(cx - w * 0.32, cy + h * 0.2, w * 0.2, h * 0.28, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.34, cy - h * 0.18, w * 0.16, h * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
  g.addColorStop(0, 'rgba(171,71,188,0.55)');
  g.addColorStop(0.5, 'rgba(0,229,255,0.5)');
  g.addColorStop(1, 'rgba(255,235,59,0.5)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.05, cy - h * 0.08, w * 0.3, h * 0.2, -0.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
}

function paintPit(ctx: CanvasRenderingContext2D, L: Layout, cx: number, by: number): void {
  const w = L.laneW * 0.5;
  const h = L.laneW * 0.36;
  const cy = by - h / 2;
  ctx.fillStyle = '#6d5a48';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1612';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + 1, w * 0.38, h * 0.36, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241d18';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, cy - h * 0.1);
  ctx.lineTo(cx - w * 0.72, cy - h * 0.35);
  ctx.moveTo(cx + w * 0.48, cy + h * 0.15);
  ctx.lineTo(cx + w * 0.7, cy + h * 0.3);
  ctx.moveTo(cx + w * 0.1, cy - h * 0.5);
  ctx.lineTo(cx + w * 0.2, cy - h * 0.75);
  ctx.stroke();
}
