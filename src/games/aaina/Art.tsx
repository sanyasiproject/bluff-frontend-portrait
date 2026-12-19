// Aaina Mahal's drawn parts, shared by the board, the spare tray and the rules: marble tiles, silver mirrors, lamps, murals and beams of light
import { useId, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { AainaBeam, AainaTile } from '../../types';
import { beamLength, RAY_SPEED, U } from './geom';

export type ArtId = (name: string) => string;

/** unique gradient ids per drawing, so many boards on one page never share them */
export function useAainaIds(): ArtId {
  const base = 'aa' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (name) => `${base}-${name}`;
}

const url = (id: string) => `url(#${id})`;

/** gradients every drawing needs: marble, silver both ways, gold */
export function AainaDefs({ id }: { id: ArtId }) {
  return (
    <defs>
      <linearGradient id={id('ma')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#33276b" />
        <stop offset="0.55" stopColor="#1e1648" />
        <stop offset="1" stopColor="#281d58" />
      </linearGradient>
      <linearGradient id={id('mb')} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1f5e" />
        <stop offset="0.5" stopColor="#18113c" />
        <stop offset="1" stopColor="#221950" />
      </linearGradient>
      <radialGradient id={id('sheen')} cx="0.25" cy="0.2" r="0.7">
        <stop offset="0" stopColor="#d9ccff" stopOpacity="0.22" />
        <stop offset="1" stopColor="#d9ccff" stopOpacity="0" />
      </radialGradient>
      {/* across the bar: dark edge, bright middle, dark edge */}
      <linearGradient id={id('sf')} gradientUnits="userSpaceOnUse" x1="4.3" y1="4.3" x2="5.7" y2="5.7">
        <stop offset="0" stopColor="#4c5876" />
        <stop offset="0.35" stopColor="#dfe6f7" />
        <stop offset="0.5" stopColor="#ffffff" />
        <stop offset="0.72" stopColor="#aab6d2" />
        <stop offset="1" stopColor="#465170" />
      </linearGradient>
      <linearGradient id={id('sb')} gradientUnits="userSpaceOnUse" x1="5.7" y1="4.3" x2="4.3" y2="5.7">
        <stop offset="0" stopColor="#4c5876" />
        <stop offset="0.35" stopColor="#dfe6f7" />
        <stop offset="0.5" stopColor="#ffffff" />
        <stop offset="0.72" stopColor="#aab6d2" />
        <stop offset="1" stopColor="#465170" />
      </linearGradient>
      <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1b8" />
        <stop offset="0.35" stopColor="#e6b84a" />
        <stop offset="0.7" stopColor="#a9771b" />
        <stop offset="1" stopColor="#f2cf6b" />
      </linearGradient>
      <radialGradient id={id('vig')} cx="0.5" cy="0.5" r="0.72">
        <stop offset="0.6" stopColor="#05020f" stopOpacity="0" />
        <stop offset="1" stopColor="#05020f" stopOpacity="0.45" />
      </radialGradient>
    </defs>
  );
}

/** faint veins in the marble, one of a few per tile */
const VEINS = [
  'M1 3.2C3 2.6 4.2 4.4 6 3.8S8.6 2.2 9.3 2.9',
  'M0.8 7.6C2.6 6.4 3.6 7.8 5.4 6.6S7.8 5 9.2 5.6M4.4 7C5 8.2 5.8 8.6 6.6 9.2',
  'M2.2 0.8C2.8 2.8 1.6 4.2 2.6 6.2S4.4 8.4 3.8 9.3',
  'M6.4 0.9C6 2.4 7.4 3.4 7 5.1M1.2 9.1C2.4 8.2 3.4 8.6 4.6 7.8',
];

/** one floor tile at (0,0) to (U,U): marble, and a silver mirror on '/' or '\' */
export function TileFace({ id, tile, vein = 0, odd = false }: { id: ArtId; tile: number; vein?: number; odd?: boolean }) {
  return (
    <>
      <rect x="0.35" y="0.35" width={U - 0.7} height={U - 0.7} rx="0.9" fill={url(id(odd ? 'mb' : 'ma'))} />
      <path d={VEINS[vein % VEINS.length]} fill="none" stroke="#c4b5ff" strokeOpacity="0.14" strokeWidth="0.32" strokeLinecap="round" />
      <rect x="0.35" y="0.35" width={U - 0.7} height={U - 0.7} rx="0.9" fill={url(id('sheen'))} />
      <rect x="0.6" y="0.6" width={U - 1.2} height={U - 1.2} rx="0.7" fill="none" stroke="#fff" strokeOpacity="0.05" strokeWidth="0.25" />
      {(tile === 1 || tile === 2) && <MirrorBar id={id} tile={tile} />}
    </>
  );
}

/** the silver bar on its diagonal, with gold studs at the ends */
export function MirrorBar({ id, tile }: { id: ArtId; tile: 1 | 2 }) {
  const [x1, y1, x2, y2] = tile === 1 ? [1.9, 8.1, 8.1, 1.9] : [1.9, 1.9, 8.1, 8.1];
  return (
    <g className="aa-mirror">
      <line x1={x1 + 0.45} y1={y1 + 0.6} x2={x2 + 0.45} y2={y2 + 0.6} stroke="#06030f" strokeOpacity="0.55" strokeWidth="2.3" strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={url(id(tile === 1 ? 'sf' : 'sb'))} strokeWidth="1.9" strokeLinecap="round" />
      <circle cx={x1} cy={y1} r="0.85" fill={url(id('gold'))} />
      <circle cx={x2} cy={y2} r="0.85" fill={url(id('gold'))} />
    </g>
  );
}

/** a lone tile as a small picture (the spare tray, the flying tile) */
export function TileArt({ tile, className }: { tile: AainaTile; className?: string }) {
  const id = useAainaIds();
  return (
    <svg className={cx('aa-tile-art', className)} viewBox="-0.6 -0.6 11.2 11.2" aria-hidden>
      <AainaDefs id={id} />
      <rect x="-0.4" y="-0.4" width="10.8" height="10.8" rx="1.4" fill="none" stroke={url(id('gold'))} strokeWidth="0.6" />
      <TileFace id={id} tile={tile} vein={1} />
    </svg>
  );
}

/** a diya at (0,0): a halo and a flame in the player's colour */
export function Lamp({ id, color, dim }: { id: ArtId; color: string; dim?: boolean }) {
  return (
    <g className={cx('aa-lamp', dim && 'dim')}>
      <circle className="aa-lamp-halo" r="7" fill={color} opacity="0.22" />
      <circle r="4.4" fill={color} opacity="0.3" />
      <path d="M-3.7 0.3Q0 4.9 3.7 0.3Q2.6 -0.4 0 -0.4Q-2.6 -0.4 -3.7 0.3Z" fill={url(id('gold'))} stroke="#5a3c0c" strokeWidth="0.3" />
      <path d="M-3.7 0.3Q0 1.3 3.7 0.3" fill="none" stroke="#fff3c4" strokeOpacity="0.7" strokeWidth="0.3" />
      <path className="aa-flame" d="M0 -5C1.7 -2.9 1.6 -1.2 0 -0.4C-1.6 -1.2 -1.7 -2.9 0 -5Z" fill={color} stroke="#fff" strokeWidth="0.35" />
      <path d="M0 -3.1C0.7 -2.2 0.6 -1.3 0 -0.9C-0.6 -1.3 -0.7 -2.2 0 -3.1Z" fill="#fff" opacity="0.9" />
    </g>
  );
}

/** a framed mural at (0,0) with its value; lit in the colour of the beam that ends on it */
export function Mural({ id, value, lit }: { id: ArtId; value: number; lit?: string | null }) {
  return (
    <g className={cx('aa-mural', lit && 'lit')}>
      {lit && <circle className="aa-mural-halo" r="7.4" fill={lit} opacity="0.4" />}
      <path d="M-4.2 -2.6Q-4.2 -4.6 -2.2 -4.6H2.2Q4.2 -4.6 4.2 -2.6V4.2H-4.2Z" fill={lit ?? '#1b1238'} stroke={url(id('gold'))} strokeWidth="1" />
      <path d="M-3.1 -2.2Q-3.1 -3.5 -1.8 -3.5H1.8Q3.1 -3.5 3.1 -2.2V3.1H-3.1Z" fill="none" stroke={lit ? '#fff' : '#f3d27a'} strokeOpacity={lit ? 0.7 : 0.4} strokeWidth="0.3" />
      <text y="2.1" textAnchor="middle" fontSize="5" fontWeight="900" fill={lit ? '#14092c' : '#f6d77a'}>
        {value}
      </text>
    </g>
  );
}

/** a beam of light: a soft wide glow under a crisp core, sweeping on a segment at a time when `sweep` */
export function Ray({ beam, color, dim, sweep, delay = 0 }: { beam: AainaBeam; color: string; dim?: boolean; sweep?: boolean; delay?: number }) {
  const pts = beam.points.map(([x, y]) => [x * U, y * U] as const);
  const speed = RAY_SPEED;
  let run = 0;
  const segs = pts.slice(1).map((b, i) => {
    const a = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = delay + run / speed;
    run += len;
    return { a, len, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, at, d: len / speed };
  });
  const total = (beamLength(beam.points) * U) / speed;
  return (
    <g className={cx('aa-ray', dim && 'dim')} style={{ '--rc': color } as CSSProperties}>
      {segs.map((s, i) => (
        <g key={i} transform={`translate(${s.a[0]} ${s.a[1]}) rotate(${s.ang})`}>
          <g className={cx('aa-seg', sweep && 'sweep')} style={sweep ? ({ '--at': `${s.at}ms`, '--d': `${Math.max(1, s.d)}ms` } as CSSProperties) : undefined}>
            <line x2={s.len} stroke={color} strokeOpacity="0.22" strokeWidth="3.6" strokeLinecap="round" />
            <line x2={s.len} stroke={color} strokeOpacity="0.9" strokeWidth="1.5" strokeLinecap="round" />
            <line x2={s.len} stroke="#fff" strokeOpacity="0.85" strokeWidth="0.5" strokeLinecap="round" />
          </g>
        </g>
      ))}
      {/* a glint where the light bounces */}
      {pts.slice(1, -1).map(([x, y], i) => (
        <circle key={`g${i}`} className={cx('aa-glint', sweep && 'sweep')} cx={x} cy={y} r="1.15" fill="#fff" style={sweep ? ({ '--at': `${segs[i + 1]?.at ?? total}ms` } as CSSProperties) : undefined} />
      ))}
    </g>
  );
}
