import type { SceneCar } from './cars';

// Sadak Sprint race map: the whole course as one line with its real bends (start on the left, chequered finish on the
// right), a dot per car where it is and a numbered badge over it with its live place; mine is bigger with a gold ring

/** points along the course line */
const N = 160;
/** badge radius (px); mine is a little bigger */
const R = 8;

export interface MapScene {
  length: number;
  /** the road's bend (lane widths) at a distance */
  bend: (d: number) => number;
  cars: SceneCar[];
}

let shape: { bend: (d: number) => number; length: number; ys: Float32Array } | null = null;

/** the course's bends sampled once a race, scaled to -1..1 */
function shapeOf(bend: (d: number) => number, length: number): Float32Array {
  if (shape && shape.bend === bend && shape.length === length) return shape.ys;
  const ys = new Float32Array(N + 1);
  let max = 0.001;
  for (let i = 0; i <= N; i++) {
    ys[i] = bend((length * i) / N);
    max = Math.max(max, Math.abs(ys[i]));
  }
  for (let i = 0; i <= N; i++) ys[i] /= max;
  shape = { bend, length, ys };
  return ys;
}

/** a round badge with a place number: the car's colour, a white ring (mine: dark then gold) */
function paintMapBadge(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, pos: number, me: boolean): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = me ? '#10131a' : '#fff';
  ctx.stroke();
  if (me) {
    ctx.beginPath();
    ctx.arc(x, y, r + 2, 0, Math.PI * 2);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#ffd54f';
    ctx.stroke();
  }
  ctx.fillStyle = '#10131a';
  ctx.font = `900 ${Math.round(r * 1.3)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(pos), x, y + r * 0.08);
}

export function paintMap(ctx: CanvasRenderingContext2D, w: number, h: number, s: MapScene): void {
  ctx.clearRect(0, 0, w, h);
  if (w < 80 || h < 24 || s.length <= 0) return;
  const ys = shapeOf(s.bend, s.length);
  const x0 = 8;
  const x1 = w - 16;
  const by = R + 4.5;
  const base = h - 7;
  const amp = Math.max(1.5, Math.min(3.5, h - base - 2));
  const at = (t: number) => {
    const f = Math.max(0, Math.min(1, t)) * N;
    const i = Math.min(N - 1, Math.floor(f));
    return { x: x0 + (x1 - x0) * (f / N), y: base + amp * (ys[i] + (ys[i + 1] - ys[i]) * (f - i)) };
  };
  const line = (to: number) => {
    ctx.beginPath();
    for (let i = 0; i <= N && i <= to; i++) {
      const x = x0 + ((x1 - x0) * i) / N;
      const y = base + amp * ys[i];
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // the course: a dark road with a thin white middle line
  line(N);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = '#59616b';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // the stretch I've driven, in gold
  const me = s.cars.find((c) => c.me);
  if (me) {
    line(Math.round(Math.max(0, Math.min(1, me.d / s.length)) * N));
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  // the start line and a little chequered flag at the finish
  ctx.fillStyle = '#fff';
  ctx.fillRect(x0 - 1, base - 5, 2, 10);
  const q = 2.6;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r + c) % 2 ? '#111' : '#fafafa';
      ctx.fillRect(x1 + 3 + c * q, base - 2 * q + r * q, q, q);
    }

  // each car's dot on the line; its badge above, pushed aside when cars sit close (leader on the right)
  const pins = s.cars
    .map((c) => {
      const p = at(c.d / s.length);
      return { c, x: p.x, y: p.y, r: c.me ? R + 1 : R, bx: p.x };
    })
    .sort((a, b) => a.x - b.x || b.c.pos - a.c.pos);
  const n = pins.length;
  if (!n) return;
  const gap = (a: (typeof pins)[number], b: (typeof pins)[number]) => a.r + b.r + (a.c.me || b.c.me ? 4 : 2);
  for (let i = 1; i < n; i++) pins[i].bx = Math.max(pins[i].bx, pins[i - 1].bx + gap(pins[i - 1], pins[i]));
  pins[n - 1].bx = Math.min(pins[n - 1].bx, w - pins[n - 1].r - 3);
  for (let i = n - 2; i >= 0; i--) pins[i].bx = Math.min(pins[i].bx, pins[i + 1].bx - gap(pins[i], pins[i + 1]));
  pins[0].bx = Math.max(pins[0].bx, pins[0].r + 3);
  for (let i = 1; i < n; i++) pins[i].bx = Math.max(pins[i].bx, pins[i - 1].bx + gap(pins[i - 1], pins[i]));
  ctx.lineWidth = 1.5;
  for (const p of pins) {
    ctx.strokeStyle = p.c.color;
    ctx.beginPath();
    ctx.moveTo(p.bx, by + p.r - 1);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  for (const p of pins) if (!p.c.me) paintMapBadge(ctx, p.bx, by, p.r, p.c.color, p.c.pos, false);
  for (const p of pins) if (p.c.me) paintMapBadge(ctx, p.bx, by, p.r, p.c.color, p.c.pos, true);
  for (const p of pins) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.c.me ? 3.4 : 2.6, 0, Math.PI * 2);
    ctx.fillStyle = p.c.color;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = p.c.me ? '#ffd54f' : 'rgba(0,0,0,0.7)';
    ctx.stroke();
  }
}
