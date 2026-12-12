import type { SprintPower } from '../../types';
import type { Layout } from './road';

// Sadak Sprint canvas: the four power cans (Super powers races), each a glowing token in its own colour with its icon

/** each power's colour, icon and name; the car's shield bubble, the pops and the Power button use the same */
export const POWER: Record<SprintPower, { color: string; icon: string; name: string }> = {
  nitro: { color: '#18ffff', icon: '⛽', name: 'Nitro' },
  shield: { color: '#b388ff', icon: '🛡️', name: 'Shield' },
  jump: { color: '#b2ff59', icon: '🦘', name: 'Jump' },
  turbo: { color: '#ff4081', icon: '🚀', name: 'Turbo' },
};

/** how long a picked-up can takes to burst (ms) */
const BURST_MS = 420;

/** one power can with its bottom at `by`; age: ms since my car took it (-1: still on the road) */
export function paintPower(ctx: CanvasRenderingContext2D, L: Layout, cx: number, by: number, kind: SprintPower, age: number, now: number, reduced: boolean): void {
  const { color, icon } = POWER[kind];
  const r = Math.max(11, Math.min(20, L.laneW * 0.2));
  const cy = by - r;
  if (age >= 0) {
    // taken: a ring bursts out in the can's colour and the icon swells away
    const p = age / BURST_MS;
    if (p >= 1 || reduced) return;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r + p * 30, 0, Math.PI * 2);
    ctx.stroke();
    emoji(ctx, icon, cx, cy - p * 18, r * (1.1 + p * 0.8));
    ctx.restore();
    return;
  }
  const bob = reduced ? 0 : Math.sin(now / 240 + cx) * 2;
  const pulse = reduced ? 0.5 : 0.42 + 0.18 * Math.sin(now / 180);
  // shadow on the road, a soft glow, then the token
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, by - 2, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(cx, cy + bob, r * 0.6, cx, cy + bob, r * 1.9);
  glow.addColorStop(0, withAlpha(color, pulse));
  glow.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 2, cy + bob - r * 2, r * 4, r * 4);
  const face = ctx.createRadialGradient(cx - r * 0.35, cy + bob - r * 0.4, r * 0.1, cx, cy + bob, r);
  face.addColorStop(0, '#ffffff');
  face.addColorStop(0.35, withAlpha(color, 0.95));
  face.addColorStop(1, '#10131a');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy + bob, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.arc(cx, cy + bob, r + 1.6, 0, Math.PI * 2);
  ctx.stroke();
  emoji(ctx, icon, cx, cy + bob + r * 0.05, r * 1.15);
}

/** an emoji centred on a point */
function emoji(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number): void {
  ctx.font = `${Math.round(size)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, x, y);
}

/** a #rrggbb colour at some opacity */
export function withAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}
