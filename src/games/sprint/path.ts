import type { SceneCar } from './cars';

// Sadak Sprint race path: one slim line from the start to 🏁 above the road, a small numbered dot per car in its colour; mine gold-ringed with my stretch in gold

/** a dot's radius (px); mine is a little bigger */
const R = 7;

/** a round dot with the car's live place, white ring (mine: dark then gold) */
function dot(ctx: CanvasRenderingContext2D, x: number, y: number, c: SceneCar): void {
  const r = c.me ? R + 1 : R;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = c.color;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = c.me ? '#10131a' : '#fff';
  ctx.stroke();
  if (c.me) {
    ctx.beginPath();
    ctx.arc(x, y, r + 1.8, 0, Math.PI * 2);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#ffd54f';
    ctx.stroke();
  }
  ctx.fillStyle = '#10131a';
  ctx.font = `900 ${Math.round(r * 1.35)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(c.pos), x, y + r * 0.08);
}

export function paintPath(ctx: CanvasRenderingContext2D, w: number, h: number, length: number, cars: SceneCar[]): void {
  ctx.clearRect(0, 0, w, h);
  if (w < 80 || h < 12 || length <= 0) return;
  const x0 = R + 6;
  const x1 = w - R - 16;
  const y = h / 2;
  const at = (d: number) => x0 + (x1 - x0) * Math.max(0, Math.min(1, d / length));
  const line = (to: number) => {
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(to, y);
  };
  ctx.save();
  ctx.lineCap = 'round';
  line(x1);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#6b737d';
  ctx.lineWidth = 3;
  ctx.stroke();
  // the stretch I've driven, in gold
  const me = cars.find((c) => c.me);
  if (me && me.d > 0) {
    line(at(me.d));
    ctx.strokeStyle = '#ffd54f';
    ctx.stroke();
  }
  ctx.restore();
  // the start mark and a little chequered flag at the finish
  ctx.fillStyle = '#fff';
  ctx.fillRect(x0 - 1, y - 5, 2, 10);
  const q = 3;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r + c) % 2 ? '#111' : '#fafafa';
      ctx.fillRect(x1 + 4 + c * q, y - 1.5 * q + r * q, q, q);
    }
  // cars close together step up and down a little so each number stays readable; mine on top
  const pins = cars.map((c) => ({ c, x: at(c.d), dy: 0 })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < pins.length; i++) if (pins[i].x - pins[i - 1].x < R * 2 - 2) pins[i].dy = pins[i - 1].dy <= 0 ? Math.min(4, y - R - 1) : -Math.min(4, y - R - 1);
  for (const p of pins) if (!p.c.me) dot(ctx, p.x, y + p.dy, p.c);
  for (const p of pins) if (p.c.me) dot(ctx, p.x, y + p.dy, p.c);
}
