// Five in a Row stone designs (GAME_LOOKS gomoku `stones`): each player's stones in their own pick, seen by everyone.
// The seat colour is always the body of the stone; a design changes only its finish and shape, with white, black or gold
// accents. Smooth is drawn by each board as before; the others come from here. Same file in both apps
import { Fragment, useRef } from 'react';
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';

export const STONE_LOOKS = ['smooth', 'glass', 'pebble', 'pearl'] as const;
export type StoneLook = (typeof STONE_LOOKS)[number];

const asLook = (v: string | undefined): StoneLook => (STONE_LOOKS as readonly string[]).includes(v ?? '') ? (v as StoneLook) : 'smooth';

/** each player's stone design; a player who left keeps the one they had */
export function useStoneLooks(players: readonly PublicPlayer[]): (id: string | null | undefined) => StoneLook {
  const seen = useRef(new Map<string, StoneLook>());
  return (id) => {
    if (!id) return 'smooth';
    if (!players.some((p) => p.id === id)) return seen.current.get(id) ?? 'smooth';
    const v = asLook(gameLookOf(players, 'gomoku', id).stones);
    seen.current.set(id, v);
    return v;
  };
}

/** a #rrggbb colour mixed towards another by t (0..1) */
function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** a small dot as a path piece, so many dots are one element */
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const SPECK_DARK = [dot(0.17, 0.12, 0.03), dot(-0.21, 0.05, 0.025), dot(0.04, -0.2, 0.022), dot(-0.06, 0.24, 0.028), dot(0.27, -0.1, 0.02)].join('');
const SPECK_LIGHT = [dot(0.22, 0.2, 0.022), dot(-0.12, -0.12, 0.02), dot(0.0, 0.08, 0.018), dot(-0.27, -0.04, 0.02)].join('');

/** gradients for the designs in use, one per colour; put inside the board's <defs> */
export function StoneLookDefs({ id, colors, looks }: { id: string; colors: readonly string[]; looks: ReadonlySet<StoneLook> }) {
  return (
    <>
      {colors.map((c, i) => (
        <Fragment key={i}>
          {looks.has('glass') && (
            <radialGradient id={`${id}-glass-${i}`} cx="0.42" cy="0.38" r="0.66">
              <stop offset="0" stopColor={mix(c, '#ffffff', 0.32)} />
              <stop offset="0.62" stopColor={c} />
              <stop offset="1" stopColor={mix(c, '#000000', 0.42)} />
            </radialGradient>
          )}
          {looks.has('pebble') && (
            <radialGradient id={`${id}-pebble-${i}`} cx="0.4" cy="0.34" r="0.8">
              <stop offset="0" stopColor={mix(c, '#ffffff', 0.16)} />
              <stop offset="0.66" stopColor={mix(c, '#000000', 0.06)} />
              <stop offset="1" stopColor={mix(c, '#000000', 0.34)} />
            </radialGradient>
          )}
          {looks.has('pearl') && (
            <radialGradient id={`${id}-pearl-${i}`} cx="0.36" cy="0.3" r="0.78">
              <stop offset="0" stopColor={mix(c, '#ffffff', 0.82)} />
              <stop offset="0.3" stopColor={mix(c, '#ffffff', 0.26)} />
              <stop offset="0.72" stopColor={c} />
              <stop offset="1" stopColor={mix(c, '#000000', 0.32)} />
            </radialGradient>
          )}
        </Fragment>
      ))}
    </>
  );
}

interface BodyProps {
  /** the defs prefix given to StoneLookDefs */
  id: string;
  look: Exclude<StoneLook, 'smooth'>;
  /** the colour's index in StoneLookDefs' colors */
  i: number;
  color: string;
  /** stone radius in board units */
  r: number;
  /** the point, so pebbles lie at their own angle */
  seed?: number;
}

/**
 * one stone at the origin in a design (not Smooth: each board keeps its own).
 * Glass: a clear dark rim, a sharp spark and a bright crescent where light passes through.
 * River pebble: a flat oval lying at its own angle, matte, speckled, with a pale vein.
 * Pearl: a soft white glow on the colour, a satin edge and a thin gold setting.
 */
export function StoneBody({ id, look, i, color, r, seed = 0 }: BodyProps) {
  const fill = `url(#${id}-${look}-${i})`;
  const k = r / 0.44;
  if (look === 'glass') {
    return (
      <g transform={k === 1 ? undefined : `scale(${k})`}>
        <circle r={0.44} fill={fill} stroke={mix(color, '#000000', 0.45)} strokeWidth={0.03} />
        <path d="M0.354 -0.063A0.36 0.36 0 0 1 -0.18 0.312A0.46 0.46 0 0 0 0.354 -0.063Z" fill="#fff" opacity={0.42} />
        <circle r={0.36} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={0.025} />
        <ellipse rx={0.12} ry={0.065} cx={-0.15} cy={-0.2} fill="#fff" opacity={0.95} transform="rotate(-32 -0.15 -0.2)" />
      </g>
    );
  }
  if (look === 'pebble') {
    return (
      <g transform={k === 1 ? undefined : `scale(${k})`}>
        <g transform={`rotate(${(seed * 47) % 180})`}>
          <ellipse rx={0.465} ry={0.37} fill={fill} stroke={mix(color, '#000000', 0.5)} strokeOpacity={0.5} strokeWidth={0.02} />
          <path d="M-0.34 0.1Q-0.02 -0.04 0.34 0.12" fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={0.035} strokeLinecap="round" />
          <path d={SPECK_DARK} fill="#000" opacity={0.26} />
          <path d={SPECK_LIGHT} fill="#fff" opacity={0.4} />
        </g>
        <ellipse rx={0.2} ry={0.08} cx={-0.1} cy={-0.18} fill="#fff" opacity={0.2} />
      </g>
    );
  }
  return (
    <g transform={k === 1 ? undefined : `scale(${k})`}>
      <circle r={0.44} fill={fill} />
      <path d="M0.3 -0.16A0.34 0.34 0 0 1 -0.16 0.3" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={0.04} strokeLinecap="round" />
      <circle r={0.41} fill="none" stroke="#e7c158" strokeWidth={0.06} />
      <ellipse rx={0.1} ry={0.06} cx={-0.15} cy={-0.17} fill="#fff" opacity={0.9} transform="rotate(-32 -0.15 -0.17)" />
    </g>
  );
}
