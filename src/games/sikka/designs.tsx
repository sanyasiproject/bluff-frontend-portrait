// Sikka Line coin designs (GAME_LOOKS sikka `coin`): each player's coins in their own pick, seen by everyone.
// The colour stays the face of every coin and the colour's mark stays in the middle; a design changes only the edge and
// the trim, with white or gold accents. Plain is drawn by Coin as before. Same file in both apps
import { useRef } from 'react';
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer, SikkaView } from '../../types';

export const COIN_LOOKS = ['plain', 'anna', 'star', 'mohur'] as const;
export type CoinLook = (typeof COIN_LOOKS)[number];

const asLook = (v: string | undefined): CoinLook => (COIN_LOOKS as readonly string[]).includes(v ?? '') ? (v as CoinLook) : 'plain';

/** each player's coin design; a player who left keeps the one they had */
export function useCoinLooks(players: readonly PublicPlayer[]): (id: string | null | undefined) => CoinLook {
  const seen = useRef(new Map<string, CoinLook>());
  return (id) => {
    if (!id) return 'plain';
    if (!players.some((p) => p.id === id)) return seen.current.get(id) ?? 'plain';
    const v = asLook(gameLookOf(players, 'sikka', id).coin);
    seen.current.set(id, v);
    return v;
  };
}

/** the player whose design a colour wears: its first player in seat order (in Jodi, the team's first partner) */
function colourLeads(sv: SikkaView): Map<number, string> {
  const first = new Map<number, string>();
  sv.colors.forEach((c, i) => first.has(c) || first.set(c, sv.seats[i]));
  return first;
}

/** whose design each cell's coin wears (null where empty): the same on every phone, from the colour alone */
export function coinOwners(sv: SikkaView): (string | null)[] {
  const first = colourLeads(sv);
  return sv.cells.map((c) => (c < 0 ? null : (first.get(c) ?? null)));
}

/** whose design this player's coins wear: themselves, or in Jodi their team's first partner */
export function coinLead(sv: SikkaView, id: string | null | undefined): string | null | undefined {
  const i = id ? sv.seats.indexOf(id) : -1;
  return i < 0 ? id : (colourLeads(sv).get(sv.colors[i]) ?? id);
}

const n3 = (v: number) => +v.toFixed(3);

/** a scalloped rim: n round lobes between the valley radius and a control radius */
function scallop(n: number, valley: number, ctrl: number): string {
  let d = '';
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n;
    const b = a + Math.PI / n;
    const e = a + (2 * Math.PI) / n;
    if (!k) d += `M${n3(valley * Math.cos(a))} ${n3(valley * Math.sin(a))}`;
    d += `Q${n3(ctrl * Math.cos(b))} ${n3(ctrl * Math.sin(b))} ${n3(valley * Math.cos(e))} ${n3(valley * Math.sin(e))}`;
  }
  return `${d}Z`;
}

/** a star rim: n points between an outer and an inner radius, one point straight up */
function starRim(n: number, outer: number, inner: number): string {
  const pts = Array.from({ length: n * 2 }, (_, k) => {
    const a = (k * Math.PI) / n - Math.PI / 2;
    const r = k % 2 ? inner : outer;
    return `${n3(r * Math.cos(a))} ${n3(r * Math.sin(a))}`;
  });
  return `M${pts.join('L')}Z`;
}

/** small beads in a ring, as one path */
function beads(n: number, r: number, size: number): string {
  let d = '';
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n;
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    d += `M${n3(x - size)} ${n3(y)}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0Z`;
  }
  return d;
}

const ANNA_RIM = scallop(12, 0.335, 0.405);
const ANNA_BEADS = beads(16, 0.29, 0.024);
const STAR_RIM = starRim(8, 0.375, 0.29);

/**
 * a coin's body in a design (not Plain), at the origin, the coin's size; Coin draws the mark and shine on top.
 * Anna: an old anna's wavy rim with a ring of raised beads.
 * Star: an eight-pointed star of a coin with a fine ring round the mark.
 * Mohur: a round coin set in a gold bezel with a fine gold ring inside.
 */
export function CoinBody({ id, look, color }: { id: string; look: Exclude<CoinLook, 'plain'>; color: number }) {
  const fill = `url(#${id}-c${color})`;
  if (look === 'anna') {
    return (
      <>
        <path d={ANNA_RIM} fill={fill} stroke="rgba(0,0,0,0.3)" strokeWidth={0.014} />
        <path d={ANNA_BEADS} fill="rgba(0,0,0,0.26)" transform="translate(0.01 0.014)" />
        <path d={ANNA_BEADS} fill="rgba(255,255,255,0.6)" />
      </>
    );
  }
  if (look === 'star') {
    return (
      <>
        <path d={STAR_RIM} fill={fill} stroke="rgba(0,0,0,0.32)" strokeWidth={0.016} strokeLinejoin="round" />
        <path d={STAR_RIM} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={0.016} strokeLinejoin="round" transform="scale(0.9)" />
        <circle r={0.225} fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth={0.026} transform="translate(0.01 0.014)" />
        <circle r={0.225} fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth={0.02} />
      </>
    );
  }
  return (
    <>
      <circle r={0.37} fill={fill} />
      <circle r={0.348} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={0.044} />
      <circle r={0.326} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth={0.01} />
      <circle r={0.255} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={0.018} />
    </>
  );
}
