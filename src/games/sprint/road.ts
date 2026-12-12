import type { SprintItem } from '../../types';
import { itemsBefore } from './drive';

// Sadak Sprint canvas, part 1: where things go on screen, the bending road (grass, kerbs, lanes, start and finish) and what lies on it

/** road length shown ahead of my car's front (cm) */
const AHEAD = 5000;
/** the road's edges are worked out this often down the screen (px) */
const ROW = 6;
/** a car turns at most this much to follow a bend (rad) */
const MAX_TURN = 1;

export interface Layout {
  w: number;
  h: number;
  /** the road's left edge where it runs straight under the camera */
  roadL: number;
  roadW: number;
  laneW: number;
  carW: number;
  carH: number;
  /** where my car's front sits (px from the top) */
  carY: number;
  /** px per cm along the road */
  kY: number;
  /** px the road sits sideways at a distance: its bend less the camera's */
  off: (d: number) => number;
}

/** bend: the road's sideways bend in lane widths; camB: the bend the camera is centred on */
export function layoutOf(w: number, h: number, bend: (d: number) => number, camB: number): Layout {
  const roadW = Math.min(w * 0.74, 340);
  const laneW = roadW / 3;
  const carW = Math.min(laneW * 0.52, 50);
  const carH = carW * 1.8;
  const carY = Math.max(h * 0.5, Math.min(h * 0.7, h - carH - 12));
  return { w, h, roadL: (w - roadW) / 2, roadW, laneW, carW, carH, carY, kY: carY / AHEAD, off: (d) => (bend(d) - camB) * laneW };
}

/** screen y of a distance along the road, with my car's front at `cam` */
export const yOf = (L: Layout, cam: number, dist: number) => L.carY - (dist - cam) * L.kY;
/** screen x of a sideways place (lane × 100) at a distance along the road */
export const xOf = (L: Layout, xu: number, dist: number) => L.roadL + L.laneW * (xu / 100 + 0.5) + L.off(dist);
/** the road's heading at a distance (rad, clockwise from straight up), for turning cars with it */
export const turnOf = (L: Layout, dist: number) => Math.max(-MAX_TURN, Math.min(MAX_TURN, Math.atan((L.off(dist + 80) - L.off(dist - 80)) / (160 * L.kY))));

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

// the road's left edge down the screen, refilled each frame
let rowY = new Float32Array(0);
let rowX = new Float32Array(0);

/** the road from the bottom of the screen to the top, bending left and right */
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

  const n = Math.ceil((L.h + 2 * ROW) / ROW) + 1;
  if (rowY.length < n) {
    rowY = new Float32Array(n + 16);
    rowX = new Float32Array(n + 16);
  }
  for (let i = 0; i < n; i++) {
    const y = -ROW + i * ROW;
    rowY[i] = y;
    rowX[i] = L.roadL + L.off(cam + (L.carY - y) / L.kY);
  }
  const edge = (dx: number) => {
    ctx.moveTo(rowX[0] + dx, rowY[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(rowX[i] + dx, rowY[i]);
  };

  // red and white kerb blocks along both edges (half under the tarmac)
  for (const white of [true, false]) {
    ctx.beginPath();
    for (let k = Math.floor(bottom / 500); k * 500 < top; k++) {
      if (odd(k) !== white) continue;
      for (const side of [0, L.roadW]) {
        for (let j = 0; j <= 2; j++) {
          const d = (k + j / 2) * 500;
          const x = L.roadL + side + L.off(d);
          if (j) ctx.lineTo(x, yOf(L, cam, d));
          else ctx.moveTo(x, yOf(L, cam, d));
        }
      }
    }
    ctx.strokeStyle = white ? '#f4f4f4' : '#e53935';
    ctx.lineWidth = 14;
    ctx.stroke();
  }

  // the tarmac, darker at the sides
  ctx.beginPath();
  edge(0);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(rowX[i] + L.roadW, rowY[i]);
  ctx.closePath();
  ctx.fillStyle = '#3a4048';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  edge(0);
  edge(L.roadW);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = L.laneW * 0.55;
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  edge(4.5);
  edge(L.roadW - 4.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // lane dashes
  ctx.beginPath();
  for (let k = Math.floor(bottom / 800); k * 800 < top; k++) {
    const d0 = k * 800;
    const d1 = d0 + 336;
    const x0 = L.roadL + L.off(d0);
    const x1 = L.roadL + L.off(d1);
    for (let i = 1; i < 3; i++) {
      ctx.moveTo(x0 + L.laneW * i, yOf(L, cam, d0));
      ctx.lineTo(x1 + L.laneW * i, yOf(L, cam, d1));
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();
  chequer(ctx, L, cam, 0, 1);
  chequer(ctx, L, cam, length, 2);
}

/** a black and white band across the road with its near edge at `dist` */
function chequer(ctx: CanvasRenderingContext2D, L: Layout, cam: number, dist: number, rows: number): void {
  const q = L.roadW / 12;
  const y = yOf(L, cam, dist);
  if (y < -q * rows - 30 || y > L.h + 4) return;
  const left = L.roadL + L.off(dist);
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

/** trees on both verges, the same ones on every phone; they follow the road's bends */
function paintTrees(ctx: CanvasRenderingContext2D, L: Layout, cam: number, bottom: number, top: number): void {
  const verge = L.roadL - 7;
  const STEP = 1100;
  // the bends open up grass on one side: spread the trees over more than the straight verge
  const reach = Math.max(verge, L.laneW * 1.8);
  for (let k = Math.floor(bottom / STEP) - 1; k * STEP < top + STEP; k++) {
    for (let side = 0; side < 2; side++) {
      const h = hash(k * 2 + side);
      if (h < 0.3) continue;
      const r = Math.min(Math.max(8, verge * 0.32), 7 + h * 7);
      const d = k * STEP + hash(k * 3 + side) * STEP * 0.6;
      const y = yOf(L, cam, d);
      if (y < -r * 2 || y > L.h + r * 2) continue;
      // keep clear of the kerb even where the road runs at a slant
      const slant = Math.abs(Math.tan(turnOf(L, d)));
      const near = 7 + 4 + r * (1 + slant);
      const span = Math.max(0, reach - near - r);
      const left = L.roadL + L.off(d);
      const x = side ? left + L.roadW + near + hash(k * 7 + 3) * span : left - near - hash(k * 5 + 1) * span;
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

/** cones, oil, potholes and nitro cans in view; the ones my car met fly off or vanish */
export function paintItems(ctx: CanvasRenderingContext2D, L: Layout, cam: number, items: readonly SprintItem[], met: Map<number, number>, now: number, reduced: boolean): void {
  const bottom = cam - (L.h - L.carY) / L.kY - 600;
  const top = cam + L.carY / L.kY + 300;
  for (let i = itemsBefore(items, bottom); i < items.length && items[i].at <= top; i++) {
    const it = items[i];
    const cx = xOf(L, it.lane * 100, it.at);
    const by = yOf(L, cam, it.at);
    const metAt = met.get(i);
    const age = metAt === undefined ? -1 : now - metAt;
    if (it.kind === 'cone') paintCone(ctx, L, cx, by, age, i, reduced);
    else if (it.kind === 'oil') paintOil(ctx, L, cx, by);
    else if (it.kind === 'pit') paintPit(ctx, L, cx, by);
    else paintCan(ctx, L, cx, by, age, now, reduced);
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

function paintCan(ctx: CanvasRenderingContext2D, L: Layout, cx: number, by: number, age: number, now: number, reduced: boolean): void {
  const w = L.laneW * 0.24;
  const h = L.laneW * 0.36;
  const cy = by - h / 2;
  if (age >= 0) {
    const p = age / 380;
    if (p >= 1 || reduced) return;
    ctx.strokeStyle = `rgba(128,255,255,${1 - p})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, w + p * 26, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  const pulse = reduced ? 0.4 : 0.32 + 0.18 * Math.sin(now / 180);
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, L.laneW * 0.38);
  glow.addColorStop(0, `rgba(0,229,255,${pulse + 0.2})`);
  glow.addColorStop(1, 'rgba(0,229,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - L.laneW * 0.4, cy - L.laneW * 0.4, L.laneW * 0.8, L.laneW * 0.8);
  const body = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  body.addColorStop(0, '#00b8d4');
  body.addColorStop(0.45, '#80deea');
  body.addColorStop(1, '#2962ff');
  ctx.fillStyle = body;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, w * 0.25);
  ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.fillRect(cx - w * 0.22, cy - h / 2 - 3, w * 0.44, 4);
  ctx.fillStyle = '#ffeb3b';
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.1, cy - h * 0.32);
  ctx.lineTo(cx - w * 0.22, cy + h * 0.04);
  ctx.lineTo(cx, cy + h * 0.04);
  ctx.lineTo(cx - w * 0.1, cy + h * 0.32);
  ctx.lineTo(cx + w * 0.22, cy - h * 0.06);
  ctx.lineTo(cx, cy - h * 0.06);
  ctx.closePath();
  ctx.fill();
}
