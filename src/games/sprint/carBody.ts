import { rr } from './road';

// Sadak Sprint car looks (My looks): four body shapes, always in the seat colour, and stickers laid on top in white or gold
// with a dark edge, so the colour that tells players apart never changes. Drawn in the car's frame: centre at 0,
// front at -h/2, w wide

/** where each part of a shape sits, as parts of the car's length (y) or width (x) */
interface Shape {
  /** the body outline */
  body: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** windscreen, roof and rear window from front to back (rear window may be none) */
  glass: [number, number];
  roof: [number, number, number];
  back: [number, number] | null;
  /** wheels: front and rear y, size as parts of w and h */
  wheels: [number, number, number, number];
}

const SHAPES: Record<string, Shape> = {
  // short and round, the roof running almost to the back
  hatch: { body: (c, w, h) => rr(c, -w * 0.43, -h * 0.47, w * 0.86, h * 0.94, w * 0.34), glass: [-0.17, -0.02], roof: [-0.02, 0.26, 0.62], back: [0.26, 0.36], wheels: [-0.34, 0.16, 0.2, 0.2] },
  // long and squarer, with a boot behind the rear window
  sedan: { body: (c, w, h) => rr(c, -w * 0.42, -h * 0.5, w * 0.84, h, w * 0.22), glass: [-0.14, 0], roof: [0, 0.2, 0.62], back: [0.2, 0.29], wheels: [-0.37, 0.22, 0.2, 0.2] },
  // a wide box with an upright screen, a long flat roof and a spare wheel on the back
  jeep: { body: (c, w, h) => rr(c, -w * 0.47, -h * 0.48, w * 0.94, h * 0.96, w * 0.1), glass: [-0.22, -0.12], roof: [-0.12, 0.34, 0.74], back: null, wheels: [-0.33, 0.22, 0.23, 0.22] },
  // a pointed nose, wide hips, a small low cabin and a spoiler
  sports: { body: sportsBody, glass: [-0.08, 0.04], roof: [0.04, 0.18, 0.5], back: [0.18, 0.25], wheels: [-0.3, 0.2, 0.2, 0.2] },
};

function sportsBody(c: CanvasRenderingContext2D, w: number, h: number): void {
  c.beginPath();
  c.moveTo(-w * 0.2, -h * 0.5);
  c.lineTo(w * 0.2, -h * 0.5);
  c.quadraticCurveTo(w * 0.36, -h * 0.47, w * 0.42, -h * 0.2);
  c.lineTo(w * 0.46, h * 0.36);
  c.quadraticCurveTo(w * 0.45, h * 0.5, w * 0.3, h * 0.5);
  c.lineTo(-w * 0.3, h * 0.5);
  c.quadraticCurveTo(-w * 0.45, h * 0.5, -w * 0.46, h * 0.36);
  c.lineTo(-w * 0.42, -h * 0.2);
  c.quadraticCurveTo(-w * 0.36, -h * 0.47, -w * 0.2, -h * 0.5);
  c.closePath();
}

const GLASS = '#1c2733';

/** a five-point star path */
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const k = i % 2 ? r * 0.45 : r;
    if (i) c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    else c.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  c.closePath();
}

/** stickers over the body and roof (clipped to the body), under the glass */
function paintDecal(c: CanvasRenderingContext2D, decal: string, shape: Shape, w: number, h: number): void {
  if (decal !== 'stripes' && decal !== 'flames' && decal !== 'stars') return;
  c.save();
  shape.body(c, w, h);
  c.clip();
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(0,0,0,0.45)';
  if (decal === 'stripes') {
    // twin white racing stripes nose to tail
    c.fillStyle = 'rgba(255,255,255,0.92)';
    for (const x of [-w * 0.15, w * 0.05]) {
      c.fillRect(x, -h / 2, w * 0.1, h);
      c.strokeRect(x, -h / 2, w * 0.1, h);
    }
  } else if (decal === 'flames') {
    // gold flames licking back from the nose on both sides
    c.fillStyle = '#ffd54f';
    for (const s of [-1, 1]) {
      const pts = [[0.4, -0.5], [0.38, -0.18], [0.3, -0.3], [0.25, -0.1], [0.17, -0.27], [0.11, -0.15], [0.05, -0.34], [0.04, -0.5]];
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(s * px * w, py * h) : c.moveTo(s * px * w, py * h)));
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else {
    // white stars: a big one on the bonnet, two small ones at the back
    c.fillStyle = 'rgba(255,255,255,0.95)';
    for (const [x, y, r] of [[0, -0.33, 0.15], [-0.24, 0.38, 0.09], [0.24, 0.38, 0.09]]) {
      star(c, x * w, y * h, r * w);
      c.fill();
      c.stroke();
    }
  }
  c.restore();
}

/** wheels, body in the seat colour, roof, stickers, glass, lights and the shape's extras */
export function paintBody(c: CanvasRenderingContext2D, look: { car?: string; decal?: string }, w: number, h: number, color: string, dark: string, light: string): void {
  const shape = SHAPES[look.car ?? ''] ?? SHAPES.hatch;
  const [fy, ry, ww, wh] = shape.wheels;
  // the jeep's big tyres stand out past its wide body
  const out = look.car === 'jeep' ? 3 : 1;
  c.fillStyle = '#121212';
  for (const y of [fy, ry])
    for (const s of [-1, 1]) {
      rr(c, s < 0 ? -w / 2 - out : w / 2 - w * ww + out, y * h, w * ww, h * wh, 3);
      c.fill();
    }
  shape.body(c, w, h);
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = dark;
  c.lineWidth = 1.5;
  c.stroke();
  const [rt, rb, rw] = shape.roof;
  rr(c, -w * rw * 0.5, rt * h, w * rw, (rb - rt) * h, 5);
  c.fillStyle = light;
  c.fill();
  if (look.car === 'jeep') {
    // roof rack
    c.fillStyle = 'rgba(0,0,0,0.35)';
    for (const y of [0.02, 0.12, 0.22]) c.fillRect(-w * rw * 0.42, y * h, w * rw * 0.84, 2);
  }
  paintDecal(c, look.decal ?? 'plain', shape, w, h);
  // windscreen (wider at the bottom), then the rear window (narrower at the back)
  c.fillStyle = GLASS;
  const [gt, gb] = shape.glass;
  c.beginPath();
  c.moveTo(-w * (rw * 0.45), gt * h);
  c.lineTo(w * (rw * 0.45), gt * h);
  c.lineTo(w * (rw * 0.55), gb * h);
  c.lineTo(-w * (rw * 0.55), gb * h);
  c.closePath();
  c.fill();
  if (shape.back) {
    const [bt, bb] = shape.back;
    c.beginPath();
    c.moveTo(-w * rw * 0.52, bt * h);
    c.lineTo(w * rw * 0.52, bt * h);
    c.lineTo(w * rw * 0.42, bb * h);
    c.lineTo(-w * rw * 0.42, bb * h);
    c.closePath();
    c.fill();
  }
  if (look.car === 'sedan') {
    // the boot lid
    c.strokeStyle = dark;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-w * 0.3, h * 0.33);
    c.lineTo(w * 0.3, h * 0.33);
    c.stroke();
  }
  // headlights and tail lights
  const nose = look.car === 'sports' ? -h * 0.47 : -h / 2 + 4;
  c.fillStyle = '#fff8c4';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(s * w * (look.car === 'sports' ? 0.17 : 0.26), nose + (look.car === 'sports' ? 3 : 0), w * 0.08, 3, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#ff1744';
  c.fillRect(-w * 0.36, h / 2 - 5, w * 0.14, 3);
  c.fillRect(w * 0.22, h / 2 - 5, w * 0.14, 3);
  c.fillStyle = '#212121';
  if (look.car === 'sports') {
    // the spoiler across the tail
    rr(c, -w * 0.48, h * 0.35, w * 0.96, h * 0.05, 2);
    c.fill();
  } else if (look.car === 'jeep') {
    // the spare wheel on the back door
    c.beginPath();
    c.arc(0, h * 0.47, w * 0.15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#9e9e9e';
    c.beginPath();
    c.arc(0, h * 0.47, w * 0.06, 0, Math.PI * 2);
    c.fill();
  } else {
    rr(c, -w * 0.46, h / 2 - 9, w * 0.92, 4, 2);
    c.fill();
  }
}
