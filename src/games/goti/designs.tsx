// Goti Kood designs (GAME_LOOKS goti `pieces`): each player's gotis wear their own pick and everyone sees it. White stays
// cream and Black stays near-black in every design; only the face's carving, finish and emblem change (accents in the
// side's own tones, white or gold). Classic is the plain carrom coin drawn in the coin file; kings keep their big gold crown
import type { GotiSide, GotiView, PublicPlayer } from '../../types';
import { gameLookOf } from '../../lib/gameLooks';

/** each side's design id */
export type GotiLooks = Record<GotiSide, string>;
export const CLASSIC_LOOKS: GotiLooks = { w: 'classic', b: 'classic' };

/** the two sides' designs from the players' picks (a player who left wears the default) */
export const gotiLooks = (players: readonly PublicPlayer[], gv: Pick<GotiView, 'white' | 'black'>): GotiLooks => ({
  w: gameLookOf(players, 'goti', gv.white).pieces,
  b: gameLookOf(players, 'goti', gv.black).pieces,
});

/** the designs drawn here (anything else is Classic) */
export const isGotiDesign = (look: string | undefined): look is 'ringed' | 'gem' | 'crown' => look === 'ringed' || look === 'gem' || look === 'crown';

/** each side's tones: the carved cut, its lit lip, a deeper band, the facet light and shade */
const TONE: Record<GotiSide, { cut: string; lip: string; band: string; line: string; lit: [string, number]; shade: [string, number] }> = {
  w: { cut: '#a07a45', lip: '#fffaf0', band: '#bf9a62', line: '#a07a45', lit: ['#ffffff', 0.5], shade: ['#8a6a3c', 0.24] },
  b: { cut: '#000000', lip: '#7d6656', band: '#6b5446', line: '#a28b7b', lit: ['#ffffff', 0.13], shade: ['#000000', 0.4] },
};

const f = (n: number) => n.toFixed(1);
/** a point at radius r, angle a degrees */
const at = (r: number, a: number) => `${f(Math.cos((a * Math.PI) / 180) * r)} ${f(Math.sin((a * Math.PI) / 180) * r)}`;
/** Ringed: the milled edge, 40 short cuts round the rim */
const MILLED = Array.from({ length: 40 }, (_, k) => `M${at(34.5, k * 9)}L${at(38.6, k * 9)}`).join('');
/** Gem: an octagon table and the 8 facets round it */
const TABLE = `M${Array.from({ length: 8 }, (_, k) => at(18, k * 45 + 22.5)).join('L')}Z`;
const FACETS = Array.from({ length: 8 }, (_, k) => `M${at(18, k * 45 + 22.5)}L${at(38.6, k * 45 + 22.5)}L${at(38.6, k * 45 + 67.5)}L${at(18, k * 45 + 67.5)}Z`);
const SPARKLE = 'M0 -8L1.7 -1.7L8 0L1.7 1.7L0 8L-1.7 1.7L-8 0L-1.7 -1.7Z';
/** Raja: the small carved crown on every goti (a king's big gold crown sits over it) */
const EMBLEM = 'M-12.4 6.2L-14.9 -8.1L-6.8 -1.2L0 -12.4L6.8 -1.2L14.9 -8.1L12.4 6.2ZM-12.4 7.6H12.4V11.6H-12.4Z';

/** a carved ring: the cut line and its lit lower lip */
function Groove({ r, side, w = 2.4 }: { r: number; side: GotiSide; w?: number }) {
  const t = TONE[side];
  return (
    <>
      <circle r={r} cy="1.1" fill="none" stroke={t.lip} strokeWidth="1.4" opacity="0.7" />
      <circle r={r} fill="none" stroke={t.cut} strokeWidth={w} opacity={side === 'w' ? 0.55 : 0.75} />
    </>
  );
}

/** the face of a goti in a design (over its coloured face, under the gloss and a king's crown), in the coin's -50..50 box */
export function GotiFace({ side, look, king }: { side: GotiSide; look: 'ringed' | 'gem' | 'crown'; king?: boolean }) {
  const t = TONE[side];
  if (look === 'ringed') {
    // a milled rim and a broad band in the side's deeper tone: a bold bullseye
    return (
      <>
        <circle r="40.3" fill="none" stroke={`url(#gt-rim-${side})`} strokeWidth="3.2" />
        <path d={MILLED} stroke={t.cut} strokeWidth="1.8" opacity={side === 'w' ? 0.6 : 0.85} />
        <path d={MILLED} transform="translate(0 0.9)" stroke={t.lip} strokeWidth="0.8" opacity="0.5" />
        <circle r="24" fill="none" stroke={t.band} strokeWidth="8" opacity={side === 'w' ? 0.8 : 0.85} />
        <Groove r={30.5} side={side} w={1.8} />
        <Groove r={17.5} side={side} w={1.8} />
        {!king && <circle r="7" fill={t.band} stroke={t.cut} strokeWidth="1.6" opacity="0.85" />}
      </>
    );
  }
  if (look === 'gem') {
    // a cut stone: an octagon table and 8 facets catching the light by turns, a white sparkle
    return (
      <>
        <circle r="40.3" fill="none" stroke={`url(#gt-rim-${side})`} strokeWidth="3.2" />
        {FACETS.map((d, k) => (
          <path key={k} d={d} fill={(k % 2 ? t.shade : t.lit)[0]} opacity={(k % 2 ? t.shade : t.lit)[1]} />
        ))}
        <path d={FACETS.join('')} fill="none" stroke={t.line} strokeWidth="1.3" strokeLinejoin="round" opacity="0.6" />
        <path d={TABLE} fill={t.lit[0]} opacity={t.lit[1] * 0.6} stroke={t.line} strokeWidth="1.5" strokeLinejoin="round" />
        <path d={SPARKLE} transform="translate(-19 -20)" fill="#fff" opacity="0.95" />
        <path d={SPARKLE} transform="translate(21 13) scale(0.55)" fill="#fff" opacity="0.8" />
      </>
    );
  }
  // Raja: a thin gold trim on the rim, one carved ring, and a small carved crown in the side's own tone (never gold: gold crowns are kings)
  return (
    <>
      <circle r="40.3" fill="none" stroke="url(#gt-gold)" strokeWidth="3.4" />
      <circle r="37.8" fill="none" stroke={t.cut} strokeWidth="1" opacity="0.5" />
      <Groove r={29} side={side} />
      {!king && (
        <g transform="translate(0 0.5)">
          <path d={EMBLEM} transform="translate(0 1.3)" fill={t.lip} opacity="0.75" />
          <path d={EMBLEM} fill={t.cut} opacity={side === 'w' ? 0.6 : 0.85} stroke={side === 'w' ? t.cut : t.line} strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      )}
    </>
  );
}
