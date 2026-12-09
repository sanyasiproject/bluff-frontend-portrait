// Cup trophies drawn in SVG (20 to 200 px): gold cup, silver star, diamond cup with gems, kalash with mango leaves
import { useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../lib/cards';
import type { CupTrophyLook } from '../types';

export interface TrophyProps {
  look: CupTrophyLook;
  /** width and height in px (default 64) */
  size?: number;
  /** a soft halo behind it */
  glow?: boolean;
  /** a glint sweeps across now and then, with sparkles (still under reduced motion) */
  shine?: boolean;
  className?: string;
  /** accessible name; omitted = decorative */
  title?: string;
}

type Id = (name: string) => string;
interface Look {
  glow: string;
  draw: (id: Id) => ReactNode;
  /** the solid parts, where the glint shows */
  clip: ReactNode;
}

const url = (id: string) => `url(#${id})`;

/** a 5-point star path round (cx, cy) */
function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** the star's facets: each point split in a lit half and a shaded half */
function starFacets(cx: number, cy: number, outer: number, inner: number): { lit: string; shade: string } {
  const at = (i: number) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  let lit = '';
  let shade = '';
  for (let p = 0; p < 10; p += 2) {
    lit += `M${cx} ${cy}L${at((p + 9) % 10)}L${at(p)}Z`;
    shade += `M${cx} ${cy}L${at(p)}L${at(p + 1)}Z`;
  }
  return { lit, shade };
}

/** a gradient from stops [offset, colour] */
function Grad({ id, stops, vertical, x1, y1, x2, y2 }: { id: string; stops: [number, string][]; vertical?: boolean; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1 ?? 0} y1={y1 ?? 0} x2={x2 ?? (vertical ? 0 : 1)} y2={y2 ?? (vertical ? 1 : 0)}>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

const GOLD: [number, string][] = [[0, '#fff4b8'], [0.28, '#ffd54a'], [0.62, '#f2a51c'], [1, '#a85d05']];
const SILVER: [number, string][] = [[0, '#ffffff'], [0.35, '#e3e9f4'], [0.7, '#a3aec6'], [1, '#6b7591']];

// ---------- gold cup: two handles, a star on the bowl, a wooden plinth ----------
const G_BOWL = 'M30 20H90C90 47 80 62 60 66C40 62 30 47 30 20Z';
const G_STEM = 'M55 65C55 76 52 83 46 91H74C68 83 65 76 65 65Z';

const gold: Look = {
  glow: 'rgba(255, 197, 49, 0.62)',
  clip: (
    <>
      <path d={G_BOWL} />
      <path d={G_STEM} />
      <rect x="40" y="91" width="40" height="8.5" rx="2" />
    </>
  ),
  draw: (id) => (
    <>
      <defs>
        <Grad id={id('g')} stops={GOLD} />
        <Grad id={id('gv')} vertical stops={[[0, '#ffe680'], [1, '#c77a0a']]} />
        <Grad id={id('wood')} vertical stops={[[0, '#5a3616'], [1, '#1f1206']]} />
      </defs>
      <path d="M33 27C14 25 12 48 37 53" fill="none" stroke={url(id('g'))} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M87 27C106 25 108 48 83 53" fill="none" stroke={url(id('g'))} strokeWidth="5.5" strokeLinecap="round" />
      <rect x="33" y="99" width="54" height="13" rx="3" fill={url(id('wood'))} />
      <rect x="45" y="102.5" width="30" height="6" rx="1.5" fill={url(id('g'))} />
      <rect x="40" y="91" width="40" height="8.5" rx="2" fill={url(id('gv'))} />
      <path d={G_STEM} fill={url(id('g'))} />
      <ellipse cx="60" cy="75" rx="7.5" ry="3.2" fill={url(id('g'))} stroke="#a85d05" strokeOpacity="0.5" strokeWidth="0.8" />
      <path d={G_BOWL} fill={url(id('g'))} />
      <path d="M60 66C80 62 90 47 90 20H79C79 44 72 58 60 66Z" fill="#7a3f00" opacity="0.2" />
      <ellipse cx="60" cy="20" rx="30" ry="5.6" fill="#ffe680" />
      <ellipse cx="60" cy="20.6" rx="26" ry="3.6" fill="#8a4b04" />
      <path d="M38 27C38 42 42 53 49 59" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="60" cy="40" r="12.5" fill="none" stroke="#a85d05" strokeOpacity="0.45" strokeWidth="1.3" />
      <path d={starPath(60, 40, 9, 3.8)} fill="#fff6cf" stroke="#b86b06" strokeWidth="1" strokeLinejoin="round" />
    </>
  ),
};

// ---------- silver star: a faceted star on a post ----------
const S_STAR = starPath(60, 36, 31, 13);
const S_FACETS = starFacets(60, 36, 31, 13);

const silver: Look = {
  glow: 'rgba(196, 220, 255, 0.6)',
  clip: (
    <>
      <path d={S_STAR} />
      <path d="M56 62H64L66.5 89H53.5Z" />
    </>
  ),
  draw: (id) => (
    <>
      <defs>
        <Grad id={id('s')} stops={SILVER} x1={0} y1={0} x2={1} y2={1} />
        <Grad id={id('sv')} vertical stops={[[0, '#f4f7ff'], [1, '#8f9ab4']]} />
        <Grad id={id('navy')} vertical stops={[[0, '#36416a'], [1, '#141a30']]} />
      </defs>
      <rect x="34" y="98" width="52" height="14" rx="3" fill={url(id('navy'))} />
      <rect x="45" y="102" width="30" height="6" rx="1.5" fill={url(id('sv'))} />
      <path d="M42 89H78L80 98H40Z" fill={url(id('sv'))} />
      <path d="M56 62H64L66.5 89H53.5Z" fill={url(id('s'))} />
      <circle cx="60" cy="63" r="6.5" fill={url(id('sv'))} />
      <path d={S_STAR} fill={url(id('s'))} />
      <path d={S_FACETS.lit} fill="#fff" opacity="0.42" />
      <path d={S_FACETS.shade} fill="#2a3558" opacity="0.16" />
      <path d={S_STAR} fill="none" stroke="#7d88a6" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="60" cy="36" r="4.2" fill="#fff" opacity="0.9" />
    </>
  ),
};

// ---------- diamond cup: a faceted crystal bowl on gold, set with gems ----------
const D_BOWL = 'M30 20H90L80 46L60 65L40 46Z';
const D_FACETS: [string, boolean][] = [
  ['M30 20H45L40 46Z', true],
  ['M45 20L53.3 46H40Z', false],
  ['M45 20H60L53.3 46Z', true],
  ['M60 20L66.7 46H53.3Z', false],
  ['M60 20H75L66.7 46Z', true],
  ['M75 20L80 46H66.7Z', false],
  ['M75 20H90L80 46Z', true],
  ['M40 46H53.3L60 65Z', false],
  ['M53.3 46H66.7L60 65Z', true],
  ['M66.7 46H80L60 65Z', false],
];
const GEMS = ['#ff3b6b', '#2fe39a', '#4f7bff', '#2fe39a', '#ff3b6b'];

const diamond: Look = {
  glow: 'rgba(62, 230, 255, 0.55)',
  clip: (
    <>
      <path d={D_BOWL} />
      <path d="M56 64L58 84H62L64 64Z" />
    </>
  ),
  draw: (id) => (
    <>
      <defs>
        <Grad id={id('ice')} stops={[[0, '#e6fdff'], [0.35, '#86e8ff'], [0.7, '#3d8dff'], [1, '#5a35d6']]} x1={0} y1={0} x2={1} y2={1} />
        <Grad id={id('g')} stops={GOLD} />
        <Grad id={id('plum')} vertical stops={[[0, '#3a2380'], [1, '#140b33']]} />
      </defs>
      <path d="M31 23C17 22 16 40 38 43" fill="none" stroke={url(id('g'))} strokeWidth="4" strokeLinecap="round" />
      <path d="M89 23C103 22 104 40 82 43" fill="none" stroke={url(id('g'))} strokeWidth="4" strokeLinecap="round" />
      <rect x="34" y="96" width="52" height="16" rx="3.5" fill={url(id('plum'))} />
      <ellipse cx="60" cy="104" rx="7" ry="4.6" fill="#ff3b6b" stroke="#ffd54a" strokeWidth="1.4" />
      <ellipse cx="58" cy="102.6" rx="2.4" ry="1.4" fill="#fff" opacity="0.8" />
      <path d="M44 85H76L80 96H40Z" fill={url(id('g'))} />
      <path d="M56 64L58 85H62L64 64Z" fill={url(id('g'))} />
      <path d="M60 68L64 74.5L60 81L56 74.5Z" fill="#86e8ff" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.8" />
      <path d={D_BOWL} fill={url(id('ice'))} />
      {D_FACETS.map(([d, lit]) => (
        <path key={d} d={d} fill={lit ? '#fff' : '#1b1464'} opacity={lit ? 0.3 : 0.14} />
      ))}
      <path d={D_BOWL} fill="none" stroke="#e6fdff" strokeOpacity="0.75" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M28 14.5H92L90 21.5H30Z" fill={url(id('g'))} />
      {GEMS.map((c, i) => (
        <g key={i}>
          <circle cx={38 + i * 11} cy="18" r="2.5" fill={c} />
          <circle cx={37.3 + i * 11} cy="17.3" r="0.8" fill="#fff" opacity="0.85" />
        </g>
      ))}
    </>
  ),
};

// ---------- kalash: a brass pot with mango leaves, a coconut and a red-yellow thread ----------
const K_LEAVES = [-166, -140, -114, -66, -40, -14];
const K_BELLY = 'M46 57C25 62 24 93 45 100H75C96 93 95 62 74 57Z';

const kalash: Look = {
  glow: 'rgba(255, 150, 40, 0.58)',
  clip: (
    <>
      <path d={K_BELLY} />
      <path d="M47 46C49 51 49 54 46 57H74C71 54 71 51 73 46Z" />
      <ellipse cx="60" cy="29" rx="11" ry="12.5" />
    </>
  ),
  draw: (id) => (
    <>
      <defs>
        <Grad id={id('brass')} stops={[[0, '#ffe08a'], [0.3, '#ffb547'], [0.7, '#d9741f'], [1, '#8c3d12']]} />
        <Grad id={id('leaf')} stops={[[0, '#9cf08c'], [0.5, '#34a853'], [1, '#17683a']]} vertical />
        <Grad id={id('nut')} stops={[[0, '#a87240'], [1, '#4f2f13']]} x1={0} y1={0} x2={1} y2={1} />
        <Grad id={id('velvet')} vertical stops={[[0, '#9b2335'], [1, '#430c18']]} />
      </defs>
      {K_LEAVES.map((a) => (
        <g key={a} transform={`translate(60 45) rotate(${a})`}>
          <path d="M2 0C8 -6 19 -7 30 1C19 7 8 6 2 0Z" fill={url(id('leaf'))} stroke="#145c31" strokeWidth="0.6" />
          <path d="M4 0.2C12 -0.6 20 -0.4 28 1" fill="none" stroke="#d8ffc8" strokeOpacity="0.7" strokeWidth="0.8" />
        </g>
      ))}
      <ellipse cx="60" cy="29" rx="11" ry="12.5" fill={url(id('nut'))} />
      <path d="M53 22C55 27 55 33 53 38M60 17V41M67 22C65 27 65 33 67 38" fill="none" stroke="#2e1a08" strokeOpacity="0.45" strokeWidth="0.9" />
      <path d="M57 17.5L60 12L63 17.5" fill="#6b4420" />
      <rect x="34" y="105" width="52" height="8" rx="4" fill={url(id('velvet'))} />
      <path d="M48 99H72L77 106H43Z" fill={url(id('brass'))} />
      <path d={K_BELLY} fill={url(id('brass'))} />
      <path d="M47 46C49 51 49 54 46 57H74C71 54 71 51 73 46Z" fill={url(id('brass'))} />
      <ellipse cx="60" cy="45.5" rx="17" ry="4" fill="#ffd36b" stroke="#a8541a" strokeWidth="0.8" />
      <path d="M48 51.5Q54 54 60 51.5T72 51.5" fill="none" stroke="#e8282b" strokeWidth="2.2" />
      <path d="M48 54Q54 56.5 60 54T72 54" fill="none" stroke="#ffcc33" strokeWidth="1.6" />
      <path d="M31 72Q60 82 89 72" fill="none" stroke="#8c3d12" strokeOpacity="0.55" strokeWidth="2.4" />
      <path d="M33 77Q60 87 87 77" fill="none" stroke="#fff3c4" strokeOpacity="0.5" strokeWidth="1" />
      {[44, 52, 60, 68, 76].map((x, i) => (
        <circle key={x} cx={x} cy={i === 2 ? 87 : 84.5 + Math.abs(i - 2) * -0.6} r={i === 2 ? 3.2 : 1.6} fill={i === 2 ? '#e8282b' : '#ffcc33'} />
      ))}
      <path d="M37 66C33 75 34 86 40 93" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

const LOOKS: Record<CupTrophyLook, Look> = { gold, silver, diamond, kalash };

/** sparkle spots for shine (x, y, size, delay) */
const SPARKS: [number, number, number, number][] = [
  [24, 16, 5, 0],
  [96, 30, 4, 1.1],
  [88, 70, 3.4, 2],
  [30, 60, 3, 2.7],
];

/** a cup's trophy, drawn */
export function Trophy({ look, size = 64, glow, shine, className, title }: TrophyProps) {
  const base = 'tr' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const id: Id = (name) => `${base}-${name}`;
  const L = LOOKS[look] ?? gold;
  return (
    <svg
      className={cx('cups-trophy', `cups-trophy-${look}`, glow && 'glow', shine && 'shine', className)}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={{ '--trophy-glow': L.glow } as CSSProperties}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {glow && (
        <>
          <defs>
            <radialGradient id={id('halo')}>
              <stop offset="0" stopColor={L.glow} />
              <stop offset="1" stopColor={L.glow} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle className="cups-trophy-halo" cx="60" cy="56" r="58" fill={url(id('halo'))} />
        </>
      )}
      {L.draw(id)}
      {shine && (
        <>
          <defs>
            <clipPath id={id('clip')}>{L.clip}</clipPath>
            <linearGradient id={id('glint')} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath={url(id('clip'))}>
            <rect className="cups-trophy-glint" x="-40" y="-10" width="26" height="140" fill={url(id('glint'))} />
          </g>
          {SPARKS.map(([x, y, s, d]) => (
            <path
              key={`${x}-${y}`}
              className="cups-trophy-spark"
              d={`M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z`}
              fill="#fff"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
        </>
      )}
    </svg>
  );
}
