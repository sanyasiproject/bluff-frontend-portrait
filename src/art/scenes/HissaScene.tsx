// Hissa: a long wooden tray of market-goods tiles with basket counts, a big kitchen knife cutting between two tiles on a dashed line, a hand lifting away one cut piece
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

type Good = 'mango' | 'chilli' | 'onion' | 'coconut' | 'banana';
const SLOT = 46;
const TW = 42;
const TH = 46;
const X0 = 22;
const TY = 118;
/** left edge of the tile in slot i of the tray */
const sx = (i: number) => X0 + i * SLOT + (SLOT - TW) / 2;

/** one good drawn as produce, centred on (0, 0), about 24 across */
function Produce({ id, k }: { id: IdFn; k: Good }) {
  if (k === 'mango')
    return (
      <g>
        <path d="M-10 3C-11 -7 -2 -12 6 -9C12 -6 12 5 5 10C-1 13 -9 10 -10 3Z" fill={url(id('mango'))} stroke="#a14a05" strokeWidth="1" />
        <ellipse cx="5" cy="2" rx="4" ry="5.5" fill="#ff4f1f" opacity="0.4" />
        <ellipse cx="-4" cy="-3.5" rx="3.4" ry="2" fill="#fff" opacity="0.7" transform="rotate(-35 -4 -3.5)" />
        <path d="M3 -9.5l1.4 -3" stroke="#5d3a1a" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M4.4 -12.4C8.5 -16 13.5 -14.5 15 -11.2C11 -9.2 7 -10 4.4 -12.4Z" fill="#43a047" stroke="#1b5e20" strokeWidth="0.8" />
      </g>
    );
  if (k === 'chilli')
    return (
      <g>
        <path d="M-11 -9C-3 -8 5 -2 11 8C12 10.5 9.5 12.5 7.5 10.5C1.5 4 -5 0 -11 -1.5Z" fill={url(id('chilli'))} stroke="#7f0000" strokeWidth="1" strokeLinejoin="round" />
        <path d="M-8 -6.4C-3 -5.4 2 -2.4 6 1.6" stroke="#fff" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M-10.5 -9.4C-13.6 -8.6 -14.4 -3.6 -11 -1.2Z" fill="#43a047" stroke="#1b5e20" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M-12.4 -7.6C-14.6 -9.4 -14.6 -12.4 -12.4 -14" stroke="#2e7d32" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      </g>
    );
  if (k === 'onion')
    return (
      <g>
        <path d="M0 -12C1.5 -7 10 -5 10 3C10 9 5 11 0 11C-5 11 -10 9 -10 3C-10 -5 -1.5 -7 0 -12Z" fill={url(id('onion'))} stroke="#5e1440" strokeWidth="1" />
        <path d="M0 -8C-5 -3 -6 5 -2 10.5M0 -8C5 -3 6 5 2 10.5" stroke="#f8bbd0" strokeOpacity="0.75" strokeWidth="0.9" fill="none" />
        <path d="M-3 11l-1 2.6M0 11.2v2.9M3 11l1 2.6" stroke="#e6cfae" strokeWidth="1.1" strokeLinecap="round" />
        <ellipse cx="-4.6" cy="0" rx="2" ry="3.6" fill="#fff" opacity="0.55" />
        <path d="M0 -12c0.6 -2 2 -3 3.4 -3.6" stroke="#7cb342" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </g>
    );
  if (k === 'coconut')
    return (
      <g>
        <circle r="10.5" fill={url(id('coco'))} stroke="#3e2108" strokeWidth="1" />
        <path d="M-8.5 4.5l-2.4 1.2M-6 8.4l-1.2 2.2M6 7.6l2 1.6M9 1l2.6 0.2M5 -8.6l1.4 -2.2M-9.4 -3l-2.4 -0.6M-1 10.4l0 2.4" stroke="#e6b98a" strokeOpacity="0.8" strokeWidth="1" strokeLinecap="round" />
        <ellipse cx="-4" cy="2.5" rx="2.4" ry="3.6" fill="#fff" opacity="0.22" />
        <circle cx="-2.6" cy="-5.2" r="1.6" fill="#2a1406" />
        <circle cx="2.4" cy="-5.2" r="1.6" fill="#2a1406" />
        <circle cx="0" cy="-1.4" r="1.6" fill="#2a1406" />
      </g>
    );
  return (
    <g>
      <path d="M-10 -3C-7 8 6 10 12 1C12.5 0 11.5 -1 10.5 -0.2C5 6 -4 4 -7 -5Z" fill="#e8b100" stroke="#8a5d00" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-11 -8C-8 4 5 7 11 -3C11.5 -4 10.5 -5 9.5 -4.2C4 2 -5 0 -8 -9.5Z" fill={url(id('banana'))} stroke="#8a5d00" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-7.6 -5C-5 1 1 3 6 1" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" fill="none" />
      <path d="M-9.5 -9.4l-1.6 -2.6l2.8 -0.8Z" fill="#5d4037" />
      <circle cx="10.6" cy="-3.6" r="1.1" fill="#5d4037" />
    </g>
  );
}

/** n little woven baskets in a row, centred on (x, y) */
function Baskets({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${x + (i - (n - 1) / 2) * 11} ${y})`}>
          <path d="M-3.6 -2.6a3.6 3.4 0 0 1 7.2 0" fill="none" stroke="#8d5a1f" strokeWidth="1.1" />
          <path d="M-4.8 -2.6h9.6l-1.5 5.8h-6.6Z" fill="#d39a45" stroke="#6d4214" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M-3.8 0.3h7.6M-1.6 -2.6l0.6 5.8M1.6 -2.6l-0.6 5.8" stroke="#6d4214" strokeOpacity="0.55" strokeWidth="0.6" />
        </g>
      ))}
    </g>
  );
}

/** a cream tile with its good and its basket count, top-left at (x, y) */
function Tile({ id, x, y, k, n }: { id: IdFn; x: number; y: number; k: Good; n: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y="3.5" width={TW} height={TH} rx="7" fill="#9c6a35" />
      <rect width={TW} height={TH} rx="7" fill={url(id('tile'))} />
      <rect x="2.5" y="2" width={TW - 5} height="14" rx="5" fill="#fff" opacity="0.5" />
      <rect width={TW} height={TH} rx="7" fill="none" stroke="#b88a52" strokeWidth="1" />
      <g transform={`translate(${TW / 2} 18)`}>
        <Produce id={id} k={k} />
      </g>
      <Baskets n={n} x={TW / 2} y={TH - 8} />
    </g>
  );
}

/** a friendly hand coming down from a sleeve; the wrist is at (0, 0) and the fingers point down */
function Hand({ id }: { id: IdFn }) {
  const fingers = 'M-7.6 20V35M-2.4 21V38.5M2.8 21V37M7.8 20V32M-11 6L-16.5 18';
  const palm = 'M-12.5 -1C-14 8 -13 16 -10.5 22H10.5C13 15 13.6 7 12.5 -1Z';
  return (
    <g>
      <g stroke="#6b3a17" strokeLinecap="round" strokeLinejoin="round">
        <path d={palm} fill="#6b3a17" strokeWidth="2.4" />
        <path d={fingers} strokeWidth="7.6" fill="none" />
      </g>
      <g stroke={url(id('skin'))} strokeLinecap="round" strokeLinejoin="round">
        <path d={palm} fill={url(id('skin'))} strokeWidth="0" />
        <path d={fingers} strokeWidth="5.2" fill="none" />
      </g>
      <path d="M-9 4C-9 10 -8 15 -6.5 19" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="-15.5" y="-48" width="31" height="46" rx="5" fill={url(id('sleeve'))} />
      <rect x="-16" y="-9" width="32" height="8" rx="3" fill="#ffca28" stroke="#b7791f" strokeWidth="0.8" />
    </g>
  );
}

/** a big kitchen knife, tip at (0, 0), blade up, wooden handle on top */
function Knife({ id }: { id: IdFn }) {
  return (
    <g>
      <path d="M0 0L-5 -72H19C19 -40 11 -14 0 0Z" fill={url(id('steel'))} stroke="#455a64" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-1.5 -10L-4.6 -68" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M2 -6C10 -20 16 -42 17 -68" stroke="#eceff1" strokeOpacity="0.9" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <rect x="-6.5" y="-80" width="27" height="9" rx="2.5" fill="#78909c" stroke="#37474f" strokeWidth="0.9" />
      <rect x="-3" y="-118" width="20" height="40" rx="7" fill={url(id('handle'))} stroke="#3e1f0a" strokeWidth="1" />
      <path d="M1 -113V-84" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
      {[-88, -98, -108].map((y) => (
        <circle key={y} cx="7" cy={y} r="2" fill="#eceff1" stroke="#607d8b" strokeWidth="0.6" />
      ))}
    </g>
  );
}

export function HissaScene({ id, colors }: SceneProps) {
  const cut = X0 + 4 * SLOT;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98b4e" />
          <stop offset="1" stopColor="#8a5228" />
        </linearGradient>
        <linearGradient id={id('tile')} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f0dcb4" />
        </linearGradient>
        <radialGradient id={id('mango')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff59d" />
          <stop offset="0.45" stopColor="#ffc107" />
          <stop offset="1" stopColor="#ef6c00" />
        </radialGradient>
        <linearGradient id={id('chilli')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7961" />
          <stop offset="0.5" stopColor="#e53935" />
          <stop offset="1" stopColor="#a31515" />
        </linearGradient>
        <radialGradient id={id('onion')} cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#f3b5dc" />
          <stop offset="0.5" stopColor="#c2286f" />
          <stop offset="1" stopColor="#6a1b4d" />
        </radialGradient>
        <radialGradient id={id('coco')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#cf9862" />
          <stop offset="0.5" stopColor="#8a5527" />
          <stop offset="1" stopColor="#4a270e" />
        </radialGradient>
        <linearGradient id={id('banana')} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fff9c4" />
          <stop offset="0.5" stopColor="#ffe03a" />
          <stop offset="1" stopColor="#f2b705" />
        </linearGradient>
        <linearGradient id={id('steel')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#cfd8dc" />
          <stop offset="1" stopColor="#8fa1ab" />
        </linearGradient>
        <linearGradient id={id('handle')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a0622d" />
          <stop offset="1" stopColor="#4e2a10" />
        </linearGradient>
        <linearGradient id={id('skin')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6cc98" />
          <stop offset="1" stopColor="#c98650" />
        </linearGradient>
        <linearGradient id={id('sleeve')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5c6bc0" />
          <stop offset="1" stopColor="#283593" />
        </linearGradient>
      </defs>
      {/* where the taken piece lay, then the rest of the strip */}
      <rect x={X0 - 4} y="112" width={2 * SLOT} height="60" rx="8" fill="#2a1206" opacity="0.25" stroke="#fff3e0" strokeOpacity="0.75" strokeWidth="1.4" strokeDasharray="5 4" />
      <ellipse cx={X0 + SLOT - 4} cy="150" rx="44" ry="9" fill="#1a0a02" opacity="0.45" filter={url(id('soft'))} />
      <g filter={url(id('shadow'))}>
        <Plank id={id} x={X0 + 2 * SLOT} w={4 * SLOT + 4} y={112} cutLeft />
      </g>
      <Tile id={id} x={sx(2)} y={TY} k="onion" n={2} />
      <Tile id={id} x={sx(3)} y={TY} k="coconut" n={3} />
      <Tile id={id} x={sx(4)} y={TY} k="banana" n={1} />
      <Tile id={id} x={sx(5)} y={TY} k="mango" n={3} />
      {/* the cut line through the gap, then the knife coming down on it */}
      <path d={`M${cut} 96V186`} stroke="#fff6c2" strokeOpacity="0.55" strokeWidth="6" filter={url(id('soft'))} />
      <path d={`M${cut} 96V186`} stroke="#fff" strokeWidth="2.4" strokeDasharray="5 4" strokeLinecap="round" />
      <path d="M244 52q7 9 5 22M254 46q8 11 6 26" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g transform={`translate(${cut} 132) rotate(14)`} filter={url(id('shadow'))}>
        <Knife id={id} />
      </g>
      {/* the piece already cut off, lifted away by a hand */}
      <g transform={`translate(${X0 + SLOT - 4} 78) rotate(-9)`} filter={url(id('shadow'))}>
        <Plank id={id} x={-SLOT} w={2 * SLOT} y={-30} cutRight />
        <Tile id={id} x={-SLOT + 2} y={-24} k="mango" n={2} />
        <Tile id={id} x={2} y={-24} k="chilli" n={1} />
      </g>
      <g transform="translate(58 20) rotate(-10) scale(1.12)">
        <Hand id={id} />
      </g>
      <Spark x={292} y={48} r={8} />
      <Spark x={150} y={40} r={5} fill="#fff6c2" />
      <Spark x={118} y={20} r={3.5} />
    </g>
  );
}

/** a plank outline with square corners on a cut side */
const slab = (x: number, y: number, w: number, h: number, sqL?: boolean, sqR?: boolean) => {
  const l = sqL ? 0 : 8;
  const r = sqR ? 0 : 8;
  return `M${x + l} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + l}a${l} ${l} 0 0 1 ${-l} ${-l}V${y + l}a${l} ${l} 0 0 1 ${l} ${-l}Z`;
};

/** a wooden plank of the strip, 60 tall, with light end grain where it was cut */
function Plank({ id, x, w, y, cutLeft, cutRight }: { id: IdFn; x: number; w: number; y: number; cutLeft?: boolean; cutRight?: boolean }) {
  return (
    <g>
      <path d={slab(x, y + 8, w, 60, cutLeft, cutRight)} fill="#5a3214" />
      <path d={slab(x, y, w, 60, cutLeft, cutRight)} fill={url(id('wood'))} />
      <path d={`M${x + 8} ${y + 2}H${x + w - 8}`} stroke="#ffe0b2" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${x + 6} ${y + 55}c${w * 0.2} -3 ${w * 0.4} 2 ${w * 0.6} -1s${w * 0.25} 2 ${w * 0.34} 0`} stroke="#6d3d16" strokeOpacity="0.35" strokeWidth="1.2" fill="none" />
      {cutLeft && <rect x={x} y={y} width="3" height="68" fill="#f0c486" />}
      {cutRight && <rect x={x + w - 3} y={y} width="3" height="68" fill="#f0c486" />}
    </g>
  );
}
