import type { SprintItem } from '../../types';
import { layoutOf, paintItems, paintRoad, rr, turnOf, xOf, yOf, type Layout } from './road';

// Sadak Sprint canvas, part 2: the cars (mine solid, the rest as see-through ghosts), each with its live place on the roof, nitro streaks

export interface SceneCar {
  id: string;
  d: number;
  x: number;
  color: string;
  me: boolean;
  /** drawn see-through: another player's car while I race */
  ghost: boolean;
  boost: boolean;
  /** turned this much (rad): an oil spin or a bump */
  angle: number;
  /** ms since its last hit, for a 💥 pop over ghosts */
  hitAgo: number;
  /** the step it crossed the line; null while racing */
  finish: number | null;
  /** its live place, 1..4: the same number on the car, the race map and the standings */
  pos: number;
}

export interface Scene {
  /** the road distance at my car's front line */
  cam: number;
  length: number;
  items: readonly SprintItem[];
  met: Map<number, number>;
  /** server ms */
  now: number;
  cars: SceneCar[];
  /** 0..1: how strongly the nitro streaks show */
  streak: number;
  reduced: boolean;
  /** the road's bend (lane widths) at a distance, and the bend the camera is centred on */
  bend: (d: number) => number;
  camB: number;
}

const tints = new Map<string, [string, string]>();
/** a darker and a lighter shade of a #rrggbb colour */
function tint(hex: string): [string, string] {
  const hit = tints.get(hex);
  if (hit) return hit;
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (to: number, f: number) => `rgb(${rgb.map((c) => Math.round(c + (to - c) * f)).join(',')})`;
  const out: [string, string] = [mix(0, 0.45), mix(255, 0.4)];
  tints.set(hex, out);
  return out;
}
const frac = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** the whole picture for one frame */
export function paintScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: Scene): Layout {
  const L = layoutOf(w, h, s.bend, s.camB);
  paintRoad(ctx, L, s.cam, s.length);
  paintItems(ctx, L, s.cam, s.items, s.met, s.now, s.reduced);
  const xs = spread(L, s.cars);
  for (const c of s.cars) if (!c.me) paintCar(ctx, L, s, c, xs.get(c.id) ?? c.x);
  const me = s.cars.find((c) => c.me);
  if (me) paintCar(ctx, L, s, me, me.x);
  if (s.streak > 0.02 && !s.reduced) paintStreaks(ctx, L, s);
  return L;
}

/** how far aside (lane × 100) a car is drawn when another sits on top of it */
const NUDGE = 34;

/** sideways places to draw: a car within about a car length of another in the same lane moves a little aside (mine never does) */
function spread(L: Layout, cars: SceneCar[]): Map<string, number> {
  const len = L.carH / L.kY;
  const out = new Map<string, number>();
  const placed: { d: number; x: number }[] = [];
  for (const c of [...cars].sort((a, b) => Number(b.me) - Number(a.me))) {
    let x = c.x;
    for (const p of placed) {
      // the full step aside within half a drawn car, none a whole car apart
      const gap = NUDGE * Math.max(0, Math.min(1, 2 - (2 * Math.abs(c.d - p.d)) / len));
      if (gap <= 0 || Math.abs(x - p.x) >= gap) continue;
      const dir = x !== p.x ? Math.sign(x - p.x) : p.x > 100 ? -1 : p.x < 100 ? 1 : placed.length % 2 ? 1 : -1;
      x = p.x + dir * gap;
    }
    placed.push({ d: c.d, x });
    out.set(c.id, x);
  }
  return out;
}

/** a car with its front at its distance and its middle on the road there, turned with the bend; x: drawn sideways place */
function paintCar(ctx: CanvasRenderingContext2D, L: Layout, s: Scene, c: SceneCar, x: number): void {
  const w = L.carW;
  const h = L.carH;
  const fy = yOf(L, s.cam, c.d);
  if (fy > L.h + 10 || fy < -h * 2) return;
  const mid = c.d - h / 2 / L.kY;
  const cx = xOf(L, x, mid);
  const turn = c.angle + turnOf(L, mid);
  const [dark, light] = tint(c.color);
  ctx.save();
  ctx.globalAlpha = c.ghost ? 0.45 : 1;
  ctx.translate(cx, fy + h / 2);
  ctx.rotate(turn);
  if (!c.ghost) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(3, 6, w * 0.55, h * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (c.boost) {
    const fl = h * (0.3 + (s.reduced ? 0 : 0.12 * Math.sin(s.now / 35 + c.d)));
    const g = ctx.createLinearGradient(0, h / 2, 0, h / 2 + fl);
    g.addColorStop(0, '#fff59d');
    g.addColorStop(0.45, '#ff9100');
    g.addColorStop(1, 'rgba(255,61,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(side * w * 0.2 - w * 0.1, h / 2 - 3);
      ctx.lineTo(side * w * 0.2 + w * 0.1, h / 2 - 3);
      ctx.lineTo(side * w * 0.2, h / 2 + fl);
    }
    ctx.fill();
  }
  ctx.fillStyle = '#121212';
  for (const [sx, sy] of [[-1, -0.36], [1, -0.36], [-1, 0.18], [1, 0.18]]) {
    rr(ctx, sx < 0 ? -w / 2 - 1 : w / 2 - w * 0.2 + 1, sy * h, w * 0.2, h * 0.2, 3);
    ctx.fill();
  }
  rr(ctx, -w * 0.43, -h / 2, w * 0.86, h, w * 0.32);
  ctx.fillStyle = c.color;
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-w * 0.12, -h / 2 + 3, w * 0.08, h * 0.28);
  ctx.fillRect(w * 0.04, -h / 2 + 3, w * 0.08, h * 0.28);
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.moveTo(-w * 0.27, -h * 0.19);
  ctx.lineTo(w * 0.27, -h * 0.19);
  ctx.lineTo(w * 0.34, -h * 0.03);
  ctx.lineTo(-w * 0.34, -h * 0.03);
  ctx.closePath();
  ctx.fill();
  rr(ctx, -w * 0.31, -h * 0.03, w * 0.62, h * 0.27, 5);
  ctx.fillStyle = light;
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.moveTo(-w * 0.32, h * 0.24);
  ctx.lineTo(w * 0.32, h * 0.24);
  ctx.lineTo(w * 0.26, h * 0.33);
  ctx.lineTo(-w * 0.26, h * 0.33);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8c4';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * w * 0.26, -h / 2 + 4, w * 0.08, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff1744';
  ctx.fillRect(-w * 0.36, h / 2 - 5, w * 0.14, 3);
  ctx.fillRect(w * 0.22, h / 2 - 5, w * 0.14, 3);
  ctx.fillStyle = '#212121';
  rr(ctx, -w * 0.46, h / 2 - 9, w * 0.92, 4, 2);
  ctx.fill();
  // the place badge on the roof, kept upright
  ctx.translate(0, h * 0.1);
  ctx.rotate(-turn);
  ctx.globalAlpha = c.ghost ? 0.92 : 1;
  paintBadge(ctx, L, c);
  ctx.restore();
  if (!c.me && c.hitAgo >= 0 && c.hitAgo < 600) {
    ctx.save();
    ctx.globalAlpha = 1 - c.hitAgo / 600;
    ctx.font = `${Math.round(w * 0.6)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💥', cx + w * 0.75, fy + h * 0.25);
    ctx.restore();
  }
}

/** a round badge in the car's colour with its live place; mine has a gold ring (a dark line keeps it apart from a yellow car) */
function paintBadge(ctx: CanvasRenderingContext2D, L: Layout, c: SceneCar): void {
  const r = Math.max(8, Math.min(13, L.carW * 0.26)) + (c.me ? 1 : 0);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = c.color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = c.me ? '#10131a' : '#fff';
  ctx.stroke();
  if (c.me) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd54f';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r + (c.me ? 4.4 : 1.6), 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.stroke();
  ctx.fillStyle = '#10131a';
  ctx.font = `900 ${Math.round(r * 1.3)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(c.pos), 0, r * 0.08);
}

/** white streaks rushing past while my nitro burns */
function paintStreaks(ctx: CanvasRenderingContext2D, L: Layout, s: Scene): void {
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${0.32 * s.streak})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 1; i <= 16; i++) {
    const x = L.roadL + 6 + frac(i) * (L.roadW - 12);
    const len = 30 + frac(i + 40) * 50;
    const span = L.h + len;
    const y = ((s.now * (0.9 + frac(i + 80) * 0.6) + frac(i + 120) * span) % span) - len;
    // along the bend
    ctx.moveTo(x + L.off(s.cam + (L.carY - y) / L.kY), y);
    ctx.lineTo(x + L.off(s.cam + (L.carY - y - len) / L.kY), y + len);
  }
  ctx.stroke();
  ctx.restore();
}
