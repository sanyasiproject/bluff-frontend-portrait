// Prize coins drawn as SVG: one coin, and a pile that grows with the prize
import { useId } from 'react';

/** one gold coin with a star */
export function Coin({ size = 18, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="0.45" stopColor="#ffc531" />
          <stop offset="1" stopColor="#e68a00" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12.8" r="10.4" fill="#a85a00" />
      <circle cx="12" cy="11.6" r="10.4" fill={`url(#${id})`} />
      <circle cx="12" cy="11.6" r="7.9" fill="none" stroke="#b86e00" strokeOpacity="0.55" strokeWidth="1.1" />
      <path d="M12 6.4l1.55 3.2 3.5.48-2.55 2.45.62 3.48L12 14.35 8.88 16l.62-3.48-2.55-2.45 3.5-.48z" fill="#fff6cf" stroke="#c97a00" strokeWidth="0.5" strokeLinejoin="round" />
    </svg>
  );
}

/** where each stack of the pile stands and its tallest height in coins, back to front */
const STACKS = [
  { x: 30, y: 60, max: 7 },
  { x: 70, y: 60, max: 8 },
  { x: 50, y: 66, max: 10 },
  { x: 16, y: 70, max: 4 },
  { x: 84, y: 70, max: 5 },
  { x: 36, y: 74, max: 5 },
  { x: 65, y: 75, max: 4 },
];

/** a pile of coin stacks; level 0 to 1: how much of it is there */
export function CoinPile({ level, size = 92, className }: { level: number; size?: number; className?: string }) {
  const id = useId();
  const at = Math.max(0, Math.min(1, level));
  return (
    <svg viewBox="0 0 100 84" width={size} height={size * 0.84} className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c97a00" />
          <stop offset="0.35" stopColor="#ffd75e" />
          <stop offset="1" stopColor="#b86e00" />
        </linearGradient>
        <radialGradient id={`${id}t`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff3b8" />
          <stop offset="0.6" stopColor="#ffc531" />
          <stop offset="1" stopColor="#f09a10" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="77" rx="46" ry="6.5" fill="rgba(5,2,20,0.4)" />
      {STACKS.map((s, i) => {
        // small prizes keep a few low stacks; the back ones appear as it grows
        const n = Math.round(1 + (s.max - 1) * at);
        if (i < 2 && at < 0.12) return null;
        return (
          <g key={i}>
            {Array.from({ length: n }, (_, k) => {
              const y = s.y - k * 4.6;
              const x = s.x + ((k * 7 + i * 3) % 3) - 1;
              return (
                <g key={k} className="cpz-pile-coin" style={{ animationDelay: `${k * 45 + i * 30}ms` }}>
                  <path d={`M${x - 11} ${y}v4a11 4 0 0 0 22 0v-4z`} fill={`url(#${id}s)`} stroke="#8f5200" strokeWidth="0.5" />
                  <ellipse cx={x} cy={y} rx="11" ry="4" fill={`url(#${id}t)`} stroke="#a86400" strokeWidth="0.6" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
