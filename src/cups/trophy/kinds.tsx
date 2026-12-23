// The named cups' shapes in a 120 box: Knockout Cup, Tables Cup (star on top), League Shield (laurels), Grand Cup (tall, lidded, gems), Open Cup (a lit lantern)
import type { ReactNode } from 'react';
import type { CupKind } from '../../types';
import type { Metal } from './metals';
import { Gem, starFacets, starPath, url, type Id } from './svg';

export interface Shape {
  /** the trophy; gradients m (across), mv (down), b (plinth) and p (plate) are set up by Trophy */
  draw: (id: Id, M: Metal) => ReactNode;
  /** the solid parts, where the glint shows */
  clip: ReactNode;
}

/** the plinth with its name plate */
function Plinth({ id, M, x, y, w, h }: { id: Id; M: Metal; x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={url(id('b'))} />
      <rect x={x + 1} y={y + 0.6} width={w - 2} height="1.4" rx="0.7" fill={M.light} opacity="0.35" />
      <rect x={x + w * 0.22} y={y + h * 0.27} width={w * 0.56} height={h * 0.46} rx="1.5" fill={url(id('p'))} />
      {/* Legend: jewels at both ends of the plinth */}
      {M.gems.length > 3 && [0.1, 0.9].map((t, i) => <Gem key={t} x={x + w * t} y={y + h / 2} r={h * 0.2} color={M.gems[i + 3]} rim={M.light} />)}
    </>
  );
}

// ---------- Knockout Cup: the classic two-handled cup ----------
const K_BOWL = 'M30 20H90C90 47 80 62 60 66C40 62 30 47 30 20Z';
const K_STEM = 'M55 65C55 76 52 83 46 91H74C68 83 65 76 65 65Z';

const knockout: Shape = {
  clip: (
    <>
      <path d={K_BOWL} />
      <path d={K_STEM} />
      <rect x="40" y="91" width="40" height="8.5" rx="2" />
    </>
  ),
  draw: (id, M) => (
    <>
      <path d="M33 27C14 25 12 48 37 53" fill="none" stroke={url(id('m'))} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M87 27C106 25 108 48 83 53" fill="none" stroke={url(id('m'))} strokeWidth="5.5" strokeLinecap="round" />
      <Plinth id={id} M={M} x={33} y={99} w={54} h={13} />
      <rect x="40" y="91" width="40" height="8.5" rx="2" fill={url(id('mv'))} />
      <path d={K_STEM} fill={url(id('m'))} />
      <ellipse cx="60" cy="75" rx="7.5" ry="3.2" fill={url(id('m'))} stroke={M.dark} strokeOpacity="0.5" strokeWidth="0.8" />
      <path d={K_BOWL} fill={url(id('m'))} />
      <path d="M60 66C80 62 90 47 90 20H79C79 44 72 58 60 66Z" fill={M.dark} opacity="0.22" />
      <ellipse cx="60" cy="20" rx="30" ry="5.6" fill={M.light} />
      <ellipse cx="60" cy="20.6" rx="26" ry="3.6" fill={M.dark} />
      <path d="M38 27C38 42 42 53 49 59" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="60" cy="40" r="12.5" fill="none" stroke={M.dark} strokeOpacity="0.45" strokeWidth="1.3" />
      <path d={starPath(60, 40, 9, 3.8)} fill={M.light} stroke={M.dark} strokeOpacity="0.7" strokeWidth="1" strokeLinejoin="round" />
      {M.gems[0] && <Gem x={60} y={40} r={3} color={M.gems[0]} />}
      {M.gems.length > 2 && M.gems.slice(1, 3).map((c, i) => <Gem key={i} x={i ? 78 : 42} y={31} r={2.2} color={c} />)}
    </>
  ),
};

// ---------- Tables Cup: a big star on a small cup and a fluted column ----------
const T_STAR = starPath(60, 29, 25, 10.5);
const T_FACETS = starFacets(60, 29, 25, 10.5);
const T_CUP = 'M43 51H77C77 59 71 64 60 64C49 64 43 59 43 51Z';
const T_COL = 'M53 63H67L64.5 89H55.5Z';

const tables: Shape = {
  clip: (
    <>
      <path d={T_STAR} />
      <path d={T_CUP} />
      <path d={T_COL} />
    </>
  ),
  draw: (id, M) => (
    <>
      <Plinth id={id} M={M} x={34} y={98} w={52} h={14} />
      <path d="M42 89H78L80 98H40Z" fill={url(id('mv'))} />
      <path d={T_COL} fill={url(id('m'))} />
      <path d="M57.5 66V87M60 66V87M62.5 66V87" stroke={M.dark} strokeOpacity="0.35" strokeWidth="0.8" />
      <path d={T_CUP} fill={url(id('m'))} />
      <path d="M60 64C71 64 77 59 77 51H70C70 58 66 62 60 64Z" fill={M.dark} opacity="0.2" />
      <ellipse cx="60" cy="51" rx="17" ry="3.4" fill={M.light} />
      <path d={T_STAR} fill={url(id('m'))} />
      <path d={T_FACETS.lit} fill="#fff" opacity="0.4" />
      <path d={T_FACETS.shade} fill={M.dark} opacity="0.2" />
      <path d={T_STAR} fill="none" stroke={M.dark} strokeOpacity="0.6" strokeWidth="1" strokeLinejoin="round" />
      {M.gems[0] ? <Gem x={60} y={29} r={4.2} color={M.gems[0]} rim={M.light} /> : <circle cx="60" cy="29" r="3.6" fill={M.light} opacity="0.9" />}
      {M.gems.length > 2 && <Gem x={60} y={57} r={2.2} color={M.gems[1]} />}
    </>
  ),
};

// ---------- League Shield: a shield in a laurel wreath, a ribbon below ----------
const L_SHIELD = 'M60 16L90 24V52C90 74 77 89 60 98C43 89 30 74 30 52V24Z';
const L_INNER = 'M60 22L84 28.5V52C84 70 74 83 60 91C46 83 36 70 36 52V28.5Z';

/** laurel leaf spots on one side: (x, y, tangent angle) along an arc round the shield */
const LEAVES: [number, number, number][] = Array.from({ length: 7 }, (_, i) => {
  const deg = 102 + i * 17;
  const a = (deg * Math.PI) / 180;
  return [60 + 41 * Math.cos(a), 60 + 41 * Math.sin(a), deg + 90];
});
const LEAF = 'M0 0C3 -3.2 8 -3.4 11 0C8 3.4 3 3.2 0 0Z';

function Laurel({ id, M, flip }: { id: Id; M: Metal; flip?: boolean }) {
  return (
    <g transform={flip ? 'translate(120 0) scale(-1 1)' : undefined}>
      <path d="M52 101A41 41 0 0 1 22 45" fill="none" stroke={url(id('mv'))} strokeWidth="1.8" strokeLinecap="round" />
      {LEAVES.map(([x, y, a], i) =>
        [-38, 38].map((d) => (
          <path key={`${i}${d}`} d={LEAF} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(a + d).toFixed(1)})`} fill={url(id('m'))} stroke={M.dark} strokeOpacity="0.5" strokeWidth="0.5" />
        )),
      )}
    </g>
  );
}

const league: Shape = {
  clip: <path d={L_SHIELD} />,
  draw: (id, M) => (
    <>
      <Laurel id={id} M={M} />
      <Laurel id={id} M={M} flip />
      <path d="M38 99L60 106L82 99L84 110L60 116L36 110Z" fill={url(id('p'))} stroke={M.dark} strokeOpacity="0.4" strokeWidth="0.8" />
      <path d={L_SHIELD} fill={url(id('m'))} />
      <path d="M60 16L90 24V52C90 74 77 89 60 98Z" fill={M.dark} opacity="0.18" />
      <path d={L_INNER} fill="none" stroke={M.light} strokeOpacity="0.75" strokeWidth="1.4" />
      <path d="M36 34H84" stroke={M.dark} strokeOpacity="0.35" strokeWidth="1" />
      <path d={starPath(60, 56, 13, 5.4)} fill={M.light} stroke={M.dark} strokeOpacity="0.6" strokeWidth="1" strokeLinejoin="round" />
      {M.gems[0] && <Gem x={60} y={56} r={3.4} color={M.gems[0]} />}
      {M.gems.slice(1, 4).map((c, i) => (
        <Gem key={i} x={48 + i * 12} y={28.5} r={2.1} color={c} />
      ))}
      <path d="M34 28C34 48 37 66 46 79" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
};

// ---------- Grand Cup: tall and lidded, a band of gems, two-step plinth ----------
const G_BOWL = 'M40 28H80C80 52 74 64 60 68C46 64 40 52 40 28Z';
const G_LID = 'M43 25C43 13 77 13 77 25Z';
const G_STEM = 'M56 67C56 74 54 78 50 82H70C66 78 64 74 64 67Z';

const groups: Shape = {
  clip: (
    <>
      <path d={G_BOWL} />
      <path d={G_LID} />
      <path d={G_STEM} />
    </>
  ),
  draw: (id, M) => {
    const band = M.gems.length ? M.gems : [M.light];
    return (
      <>
        <path d="M41 33C20 31 20 63 50 64" fill="none" stroke={url(id('m'))} strokeWidth="5" strokeLinecap="round" />
        <path d="M79 33C100 31 100 63 70 64" fill="none" stroke={url(id('m'))} strokeWidth="5" strokeLinecap="round" />
        <Plinth id={id} M={M} x={32} y={96} w={56} h={16} />
        <rect x="38" y="88" width="44" height="8" rx="2" fill={url(id('b'))} stroke={M.light} strokeOpacity="0.35" strokeWidth="0.8" />
        <rect x="43" y="82" width="34" height="6.5" rx="2" fill={url(id('mv'))} />
        <path d={G_STEM} fill={url(id('m'))} />
        <ellipse cx="60" cy="72" rx="6.5" ry="2.8" fill={url(id('m'))} stroke={M.dark} strokeOpacity="0.5" strokeWidth="0.8" />
        <path d={G_BOWL} fill={url(id('m'))} />
        <path d="M60 68C74 64 80 52 80 28H71C71 50 67 61 60 68Z" fill={M.dark} opacity="0.22" />
        <path d="M40.5 38H79.5L79 45H41Z" fill={M.dark} opacity="0.55" />
        {[46, 53, 60, 67, 74].map((x, i) => (
          <Gem key={x} x={x} y={41.5} r={i === 2 ? 2.9 : 2.1} color={band[i % band.length]} />
        ))}
        <path d="M44 48C45 56 48 61 53 64" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="39" y="24" width="42" height="5" rx="2.5" fill={url(id('mv'))} />
        <path d={G_LID} fill={url(id('m'))} />
        <path d="M49 22C50 18 54 16 58 15.5" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="58" y="7.5" width="4" height="7" fill={url(id('mv'))} />
        {M.gems[0] ? <Gem x={60} y={7} r={3.6} color={M.gems[0]} rim={M.light} /> : <circle cx="60" cy="7" r="3.6" fill={url(id('m'))} />}
      </>
    );
  },
};

// ---------- Open Cup: a lantern left lit all evening ----------
const O_GLASS = 'M45 37H75C85 48 85 63 74 75H46C35 63 35 48 45 37Z';
const O_CAP = 'M43 31C46 22 51 18 55 17H65C69 18 74 22 77 31Z';
const O_FLAME = 'M60 42C68 51 71 57 67 64C64 69 56 69 53 64C49 57 53 51 60 42Z';

const open: Shape = {
  clip: (
    <>
      <path d={O_CAP} />
      <path d={O_GLASS} />
      <rect x="41" y="75" width="38" height="7" rx="2.4" />
    </>
  ),
  draw: (id, M) => (
    <>
      <path d="M41 33C32 4 88 4 79 33" fill="none" stroke={url(id('m'))} strokeWidth="4" strokeLinecap="round" />
      <Plinth id={id} M={M} x={34} y={99} w={52} h={13} />
      <path d="M46 82H74L80 99H40Z" fill={url(id('mv'))} />
      <path d="M46 82H74L75 85H45Z" fill={M.dark} opacity="0.3" />
      <path d={O_GLASS} fill={M.dark} opacity="0.6" />
      <circle cx="60" cy="57" r="19" fill="#ffb347" opacity="0.38" />
      <circle cx="60" cy="58" r="12" fill="#ffd98a" opacity="0.5" />
      <path d={O_FLAME} fill="#ff9d2e" />
      <path d="M60 50C64 56 66 59 63.5 63C61.5 66 58.5 66 56.5 63C54 59 56 56 60 50Z" fill="#fff3c4" />
      <path d="M45 37C35 48 35 63 46 75M75 37C85 48 85 63 74 75" fill="none" stroke={url(id('m'))} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M43 44C40 51 40 60 44 67" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <path d={O_CAP} fill={url(id('m'))} />
      <path d="M65 17C69 18 74 22 77 31H69C68 24 66 20 65 17Z" fill={M.dark} opacity="0.22" />
      <rect x="54" y="11.5" width="12" height="6" rx="2.4" fill={url(id('mv'))} />
      <rect x="40" y="31" width="40" height="6.5" rx="2.4" fill={url(id('mv'))} stroke={M.dark} strokeOpacity="0.35" strokeWidth="0.7" />
      <rect x="41" y="75" width="38" height="7" rx="2.4" fill={url(id('mv'))} stroke={M.dark} strokeOpacity="0.35" strokeWidth="0.7" />
      {M.gems[0] && <Gem x={60} y={78.5} r={2.9} color={M.gems[0]} rim={M.light} />}
      {M.gems.length > 2 && M.gems.slice(1, 3).map((c, i) => <Gem key={i} x={i ? 71 : 49} y={78.5} r={2} color={c} />)}
    </>
  ),
};

export const SHAPES: Record<CupKind, Shape> = { knockout, tables, league, groups, open };
