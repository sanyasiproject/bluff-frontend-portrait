// Navakankari designs (GAME_LOOKS nava `gotis`): each player's gotis wear their own pick and everyone sees it. Light stays
// ivory and Dark stays ebony in every design (the same body colours as Classic); only the shape, carving and finish change,
// with white or gold accents. Classic (the round goti with a brass centre) is drawn in NavaArt
import type { NavaView, PublicPlayer } from '../../types';
import { gameLookOf } from '../../lib/gameLooks';

/** each seat's design id, by seat (0 Light, 1 Dark) */
export const navaLooks = (players: readonly PublicPlayer[], nv: Pick<NavaView, 'seats'>): string[] => nv.seats.map((id) => gameLookOf(players, 'nava', id).gotis);

/** the designs drawn here (anything else is Classic) */
export const isNavaDesign = (look: string | undefined): look is 'pebble' | 'shell' | 'gem' => look === 'pebble' || look === 'shell' || look === 'gem';

/** each seat's tones: carved lines and their lit lip, facet light and shade, stone flecks */
const TONE = [
  { line: '#a47c4a', lip: 'rgba(255,255,255,0.75)', lit: ['#ffffff', 0.5], shade: ['#8a6233', 0.26], fleck: '#8a6233', vein: 0.6, gloss: 0.5 },
  { line: '#070302', lip: 'rgba(255,214,170,0.22)', lit: ['#ffffff', 0.14], shade: ['#000000', 0.45], fleck: '#c8a68e', vein: 0.38, gloss: 0.18 },
] as const;

const f = (n: number) => n.toFixed(1);
const pt = (r: number, a: number, cx = 0, cy = 0) => `${f(cx + Math.cos((a * Math.PI) / 180) * r)} ${f(cy + Math.sin((a * Math.PI) / 180) * r)}`;

/** Pebble: a smooth river stone, a little wider than tall */
const PEBBLE = 'M-41 -12C-38 -31 -16 -41 6 -40C29 -39 45 -25 45 -3C45 20 30 39 5 41C-20 43 -43 30 -45 9C-46 1 -44 -6 -41 -12Z';
const FLECKS: [number, number, number][] = [[-22, -18, 1.9], [14, -25, 1.5], [27, 11, 2.1], [-8, 23, 1.7], [-31, 14, 1.4], [5, -7, 1.3], [31, -15, 1.6], [-15, 3, 1.2], [17, 27, 1.4], [-28, -2, 1.1]];

/** Seep: a scallop shell, ribs fanning from the hinge to a wavy rim, two little ears at the hinge */
const SHELL = (() => {
  const c = -6;
  const r = 37;
  const ends = Array.from({ length: 9 }, (_, i) => 145 + (i * 250) / 8);
  let d = `M${pt(r, ends[0], 0, c)}`;
  for (let i = 0; i < 8; i++) d += `Q${pt(r + 8, (ends[i] + ends[i + 1]) / 2, 0, c)} ${pt(r, ends[i + 1], 0, c)}`;
  d += 'L9 31L19 32.5L19 41L-19 41L-19 32.5L-9 31Z';
  const ribs = ends.slice(1, -1).map((a) => `M0 30L${pt(r - 3, a, 0, c)}`).join('');
  return { d, ribs };
})();

/** Gem: an octagon cut stone in a thin gold bezel, a table and 8 facets */
const oct = (r: number) => `M${Array.from({ length: 8 }, (_, k) => pt(r, k * 45 + 22.5)).join('L')}Z`;
const GEM = oct(43);
const TABLE = oct(19);
const FACETS = Array.from({ length: 8 }, (_, k) => `M${pt(19, k * 45 + 22.5)}L${pt(39, k * 45 + 22.5)}L${pt(39, k * 45 + 67.5)}L${pt(19, k * 45 + 67.5)}Z`);
const SPARKLE = 'M0 -8L1.7 -1.7L8 0L1.7 1.7L0 8L-1.7 1.7L-8 0L-1.7 -1.7Z';

/** a goti's shapes in a design, in a -50..50 box (seat 0 ivory, seat 1 ebony) */
export function NavaShape({ seat, look }: { seat: number; look: 'pebble' | 'shell' | 'gem' }) {
  const s = seat === 1 ? 1 : 0;
  const t = TONE[s];
  if (look === 'pebble') {
    // matte river stone: a soft sheen, flecks and a white quartz vein
    return (
      <>
        <path d={PEBBLE} transform="translate(3 7)" fill="#000" opacity="0.4" />
        <path d={PEBBLE} fill={`url(#nv-body${s})`} />
        <path d={PEBBLE} fill="none" stroke={`url(#nv-rim${s})`} strokeWidth="2.6" />
        <path d="M-40 9C-22 -3 8 15 42 -4" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity={t.vein} />
        {FLECKS.map(([x, y, r]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={t.fleck} opacity="0.55" />
        ))}
        <ellipse cx="-12" cy="-21" rx="19" ry="8" fill="#fff" opacity={t.gloss * 0.75} transform="rotate(-18 -12 -21)" />
      </>
    );
  }
  if (look === 'shell') {
    // carved ribs fanning out, the hinge line and a small white pearl
    return (
      <g transform="scale(0.95)">
        <path d={SHELL.d} transform="translate(3 7)" fill="#000" opacity="0.4" />
        <path d={SHELL.d} fill={`url(#nv-body${s})`} />
        <path d={SHELL.d} fill="none" stroke={`url(#nv-rim${s})`} strokeWidth="2.6" strokeLinejoin="round" />
        <path d={SHELL.ribs} transform="translate(0 1.6)" fill="none" stroke={t.lip} strokeWidth="1.2" />
        <path d={SHELL.ribs} fill="none" stroke={t.line} strokeWidth="2.6" strokeLinecap="round" opacity={s ? 0.95 : 0.75} />
        <path d="M-17 33.5H17" stroke={t.line} strokeWidth="1.8" opacity={s ? 0.95 : 0.7} />
        <circle cy="27" r="5" fill="#fff" stroke="#8d8d8d" strokeWidth="0.9" />
        <circle cx="-1.5" cy="25.5" r="1.6" fill="#fff" opacity="0.9" />
        <ellipse cx="-14" cy="-22" rx="15" ry="7" fill="#fff" opacity={t.gloss} transform="rotate(-30 -14 -22)" />
      </g>
    );
  }
  // gem: facets catching the light by turns, a white sparkle
  return (
    <>
      <path d={GEM} transform="translate(3 7)" fill="#000" opacity="0.4" />
      <path d={GEM} fill={`url(#nv-body${s})`} />
      {FACETS.map((d, k) => (
        <path key={k} d={d} fill={(k % 2 ? t.shade : t.lit)[0]} opacity={(k % 2 ? t.shade : t.lit)[1]} />
      ))}
      <path d={FACETS.join('')} fill="none" stroke={s ? '#a1887f' : t.line} strokeWidth="1.3" strokeLinejoin="round" opacity="0.6" />
      <path d={TABLE} fill={t.lit[0]} opacity={t.lit[1] * 0.6} stroke={s ? '#a1887f' : t.line} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={GEM} fill="none" stroke="url(#nv-brass)" strokeWidth="3.4" strokeLinejoin="round" />
      <path d={SPARKLE} transform="translate(-18 -19)" fill="#fff" opacity="0.95" />
      <path d={SPARKLE} transform="translate(20 14) scale(0.55)" fill="#fff" opacity="0.8" />
    </>
  );
}
