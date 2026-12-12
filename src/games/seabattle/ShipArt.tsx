import { memo, type ReactNode } from 'react';

// Our own warships, drawn lying left to right over `len` cells (one cell = 10 units):
// a grey hull with a pointed bow, deck planks, a bridge and guns by size. Each player's ships wear their picked design
// (GAME_LOOKS seabattle 'ships'); the sunk, clash and survivor cues are filters on the whole ship, the same on every design

const HULL = '#7d8a96';
const DECK = '#a7b2bc';
const DARK = '#47525c';

/** the ship designs, in GAME_LOOKS order; navy = the grey warship */
export const SHIP_LOOKS = ['navy', 'wood', 'pirate', 'royal'] as const;
export type ShipLook = (typeof SHIP_LOOKS)[number];
/** a design id from the server, unknown ones back to the grey warship */
export const shipLook = (id: string | undefined): ShipLook => (SHIP_LOOKS as readonly string[]).includes(id ?? '') ? (id as ShipLook) : 'navy';

/** where the masts (sails, canopies) stand along a ship of `len` cells, in units */
const mastsOf = (len: number) => {
  const n = len >= 5 ? 3 : len >= 3 ? 2 : 1;
  return n === 1 ? [len * 5] : Array.from({ length: n }, (_, i) => 8 + (i * (len * 10 - 18)) / (n - 1));
};

/** a picked design (not navy): Wooden, Pirate or Shahi */
function LookShip({ look, len }: { look: ShipLook; len: number }): ReactNode {
  const w = len * 10;
  const pointed = `M1.2 2.4 L${w - 6} 2.2 Q${w - 0.6} 5 ${w - 6} 7.8 L1.2 7.6 Q0.4 5 1.2 2.4Z`;
  const masts = mastsOf(len);
  if (look === 'wood') {
    // Wooden: a honey-brown boat with a rounded stern, plank seams, cream sails bellied across the beam and a pennant
    const hull = `M1.6 5 Q1.6 2.3 5.5 2.2 L${w - 6} 2.2 Q${w - 0.6} 5 ${w - 6} 7.8 L5.5 7.8 Q1.6 7.7 1.6 5Z`;
    return (
      <>
        <path d={hull} fill="#000" opacity={0.25} transform="translate(0.6 0.8)" />
        <path d={hull} fill="#b0743f" stroke="#4e2c12" strokeWidth={0.5} />
        <path d={`M4.2 3.6 H${w - 5.5} M3 5 H${w - 3} M4.2 6.4 H${w - 5.5}`} stroke="#6d4220" strokeWidth={0.25} strokeOpacity={0.75} />
        {masts.map((x) => (
          <g key={x}>
            <path d={`M${x} 1 Q${x + 2.4} 5 ${x} 9`} fill="none" stroke="#f5ecd7" strokeWidth={1.2} strokeLinecap="round" />
            <circle cx={x} cy={5} r={0.6} fill="#5d3a1a" />
          </g>
        ))}
        <path d="M2.6 5 l-2.4 -1.1 v2.2z" fill="#f5ecd7" />
      </>
    );
  }
  if (look === 'pirate') {
    // Pirate: a dark hull with a gold rail, cannons out of both sides, black sails with a skull and the black flag
    const guns = Array.from({ length: Math.max(1, len - 1) }, (_, i) => 5.5 + i * ((w - 14) / Math.max(1, len - 2)));
    return (
      <>
        <path d={pointed} fill="#000" opacity={0.25} transform="translate(0.6 0.8)" />
        {guns.map((x) => (
          <path key={x} d={`M${x} 2.4 v-1 M${x} 7.6 v1`} stroke="#111" strokeWidth={0.9} />
        ))}
        <path d={pointed} fill="#4a3b35" stroke="#e0b44a" strokeWidth={0.5} />
        <path d={`M2.4 3.1 L${w - 6.4} 3 Q${w - 2.2} 5 ${w - 6.4} 7 L2.4 6.9`} fill="none" stroke="#e0b44a" strokeWidth={0.3} />
        {masts.map((x, i) => (
          <g key={x}>
            <path d={`M${x} 1 Q${x + 2.2} 5 ${x} 9`} fill="none" stroke="#1b1b1b" strokeWidth={1.4} strokeLinecap="round" />
            {i === Math.floor((masts.length - 1) / 2) && <circle cx={x + 1} cy={5} r={0.65} fill="#fafafa" />}
          </g>
        ))}
        <path d="M2.4 5 l-2.4 -1.3 v2.6z" fill="#111" stroke="#fafafa" strokeWidth={0.15} />
      </>
    );
  }
  // Shahi: an ivory barge with gold rails, peacock-blue canopies with gold tops, a blue runner and a peacock at the bow
  const rail: number[] = [];
  for (let x = 4; x < w - 6; x += 3) rail.push(x);
  return (
    <>
      <path d={pointed} fill="#000" opacity={0.25} transform="translate(0.6 0.8)" />
      <path d={pointed} fill="#f3e7c9" stroke="#b8862a" strokeWidth={0.5} />
      <path d={`M3.2 5 H${w - 6.5}`} stroke="#26a69a" strokeWidth={0.7} strokeOpacity={0.75} />
      {rail.map((x) => (
        <g key={x}>
          <circle cx={x} cy={2.9} r={0.32} fill="#c9962a" />
          <circle cx={x} cy={7.1} r={0.32} fill="#c9962a" />
        </g>
      ))}
      {masts.map((x) => (
        <g key={x}>
          <circle cx={x} cy={5} r={2} fill="#00897b" stroke="#e8c15a" strokeWidth={0.45} />
          <circle cx={x} cy={5} r={0.65} fill="#e8c15a" />
        </g>
      ))}
      <circle cx={w - 4.6} cy={5} r={0.8} fill="#00897b" stroke="#e8c15a" strokeWidth={0.3} />
      <path d="M2 5 l-1.6 -1.8 q-0.6 1.8 0 3.6z" fill="#e8c15a" />
    </>
  );
}

function Turret({ x }: { x: number }) {
  return (
    <g>
      <rect x={x + 3.4} y={4.4} width={7} height={1.2} rx={0.6} fill={DARK} />
      <circle cx={x} cy={5} r={2.2} fill={DECK} stroke={DARK} strokeWidth={0.5} />
    </g>
  );
}

export const ShipArt = memo(function ShipArt({ len, sunk, look }: { len: number; sunk?: boolean; look?: string }) {
  const w = len * 10;
  const l = shipLook(look);
  if (l !== 'navy') {
    return (
      <svg className={sunk ? 'sb-ship-svg sunk' : 'sb-ship-svg'} viewBox={`0 0 ${w} 10`} preserveAspectRatio="none" aria-hidden>
        <LookShip look={l} len={len} />
      </svg>
    );
  }
  const hull = `M1.2 2.4 L${w - 6} 2.2 Q${w - 0.6} 5 ${w - 6} 7.8 L1.2 7.6 Q0.4 5 1.2 2.4Z`;
  const turrets = len >= 5 ? [9, 19, w - 16] : len === 4 ? [8, w - 14] : len === 3 ? [w - 12] : [];
  const bridgeX = len >= 4 ? w * 0.45 : len === 3 ? w * 0.3 : w * 0.28;
  return (
    <svg className={sunk ? 'sb-ship-svg sunk' : 'sb-ship-svg'} viewBox={`0 0 ${w} 10`} preserveAspectRatio="none" aria-hidden>
      {/* wake shadow */}
      <path d={hull} fill="#000" opacity={0.25} transform="translate(0.6 0.8)" />
      <path d={hull} fill={HULL} stroke={DARK} strokeWidth={0.5} />
      {/* deck */}
      <path d={`M3 3.6 L${w - 7} 3.5 Q${w - 3.5} 5 ${w - 7} 6.5 L3 6.4Z`} fill={DECK} />
      {Array.from({ length: Math.floor((w - 10) / 3) }, (_, i) => (
        <line key={i} x1={4.5 + i * 3} y1={3.7} x2={4.5 + i * 3} y2={6.3} stroke={HULL} strokeWidth={0.18} />
      ))}
      {/* bridge with windows and a mast */}
      <rect x={bridgeX - 3} y={3.1} width={6.5} height={3.8} rx={0.8} fill="#c3ccd4" stroke={DARK} strokeWidth={0.4} />
      <rect x={bridgeX - 2} y={4.4} width={4.5} height={0.9} rx={0.3} fill="#2b3640" />
      <circle cx={bridgeX + 0.2} cy={5} r={0.9} fill={DARK} />
      {len >= 3 && <rect x={bridgeX + 4.6} y={3.9} width={2.6} height={2.2} rx={1.1} fill={DARK} />}
      {turrets.map((x) => (
        <Turret key={x} x={x} />
      ))}
      {/* bow line */}
      <path d={`M${w - 9} 2.6 Q${w - 2.6} 5 ${w - 9} 7.4`} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={0.3} />
    </svg>
  );
});

/** a miss: a white splash ring */
export function Splash() {
  return (
    <i className="sb-splash" aria-hidden>
      <b />
      <b />
    </i>
  );
}

/** a hit: flames and smoke rising */
export function Fire({ big }: { big?: boolean }) {
  return (
    <i className={big ? 'sb-fire big' : 'sb-fire'} aria-hidden>
      <b className="sb-flame" />
      <b className="sb-flame f2" />
      <b className="sb-smoke" />
      <b className="sb-smoke s2" />
    </i>
  );
}
