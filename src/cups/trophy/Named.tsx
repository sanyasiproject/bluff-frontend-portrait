// A named cup's trophy: its shape from the kind, its metal and power from the tier (halo, glint, sparkles, Legend's aura and rays)
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { CupKind, CupTier } from '../../types';
import { SHAPES } from './kinds';
import { METALS, SPARK_SPOTS } from './metals';
import { Grad, sparkPath, url, type Id } from './svg';
import '../../styles/cups-trophy.css';

export interface NamedTrophyProps {
  id: Id;
  kind: CupKind;
  tier: CupTier;
  size: number;
  /** the halo (default: Silver and up); false also hides Legend's aura and rays */
  glow?: boolean;
  /** glint and sparkles (default: Gold and up) */
  shine?: boolean;
  className?: string;
  title?: string;
}

const RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5);

export function NamedTrophy({ id, kind, tier, size, glow, shine, className, title }: NamedTrophyProps) {
  const M = METALS[tier] ?? METALS.gold;
  const S = SHAPES[kind] ?? SHAPES.knockout;
  const halo = !!M.glow && (glow ?? tier !== 'bronze');
  const glint = shine ?? M.glint;
  // small icons keep a couple of sparkles; shine={false} none
  const sparks = shine === false ? 0 : size < 36 ? Math.min(M.sparks, 2) : M.sparks;
  const rays = M.rays && glow !== false;
  return (
    <svg
      className={cx('cups-trophy', 'cups-trophy-named', `tier-${tier}`, `kind-${kind}`, halo && 'glow', className)}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={{ '--trophy-glow': M.glow ?? 'transparent' } as CSSProperties}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <defs>
        <Grad id={id('m')} stops={M.stops} />
        <Grad id={id('mv')} vertical stops={M.vstops} />
        <Grad id={id('b')} vertical stops={[[0, M.base[0]], [1, M.base[1]]]} />
        <Grad id={id('p')} stops={M.plate} />
        {halo && (
          <radialGradient id={id('halo')}>
            <stop offset="0" stopColor={M.glow!} />
            {M.aura && <stop offset="0.55" stopColor={M.aura} stopOpacity="0.45" />}
            <stop offset="1" stopColor={M.aura ?? M.glow!} stopOpacity="0" />
          </radialGradient>
        )}
        {rays && <Grad id={id('ray')} vertical stops={[[0, 'rgba(255, 220, 120, 0)'], [1, 'rgba(255, 214, 90, 0.85)']]} />}
        {rays && <Grad id={id('ray2')} vertical stops={[[0, 'rgba(255, 90, 220, 0)'], [1, 'rgba(255, 110, 230, 0.8)']]} />}
      </defs>
      {rays && (
        <g className="cups-trophy-rays">
          {RAYS.map((a, i) => (
            <path key={a} d={i % 2 ? 'M60 56L57.5 8H62.5Z' : 'M60 56L55.5 -6H64.5Z'} fill={url(id(i % 2 ? 'ray2' : 'ray'))} transform={`rotate(${a} 60 56)`} />
          ))}
        </g>
      )}
      {halo && <circle className="cups-trophy-halo" cx="60" cy="56" r={tier === 'silver' ? 50 : 60} fill={url(id('halo'))} />}
      {S.draw(id, M)}
      {glint && (
        <>
          <defs>
            <clipPath id={id('clip')}>{S.clip}</clipPath>
            <linearGradient id={id('glint')} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath={url(id('clip'))}>
            <rect className="cups-trophy-glint" x="-40" y="-10" width="26" height="140" fill={url(id('glint'))} />
          </g>
        </>
      )}
      {SPARK_SPOTS.slice(0, sparks).map(([x, y, s, d]) => (
        <path key={`${x}-${y}`} className="cups-trophy-star" d={sparkPath(x, y, s)} fill={tier === 'legend' && d > 1 ? '#ffd6ff' : '#fff'} style={{ animationDelay: `${d}s` }} />
      ))}
    </svg>
  );
}
