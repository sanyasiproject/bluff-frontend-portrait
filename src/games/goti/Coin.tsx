// Goti Kood pieces: carrom coins with a thick edge, carved rings and gloss; kings stack two coins under a gold crown;
// each player's gotis in their own design (designs.tsx), Classic drawn here
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { GotiSide } from '../../types';
import { GotiFace, isGotiDesign } from './designs';

/** carved ring colours: the cut line and its lit lower lip */
const CUT: Record<GotiSide, [string, string]> = { w: ['#a07a45', '#fffaf0'], b: ['#000000', '#7d6656'] };

/** the gradients, defined once while the table is open */
export function GotiDefs() {
  const face = (k: string, a: string, b: string, c: string) => (
    <radialGradient id={`gt-${k}`} cx="0.38" cy="0.32" r="0.78">
      <stop offset="0" stopColor={a} />
      <stop offset="0.55" stopColor={b} />
      <stop offset="1" stopColor={c} />
    </radialGradient>
  );
  const lin = (k: string, a: string, b: string) => (
    <linearGradient id={`gt-${k}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
  return (
    <svg className="gt-defs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        {face('w', '#fffef9', '#f2e2c0', '#c9a874')}
        {face('b', '#65524a', '#2b1f19', '#0c0806')}
        {lin('edge-w', '#e2c99c', '#8a6a3c')}
        {lin('edge-b', '#3b2c24', '#030201')}
        {lin('rim-w', '#ffffff', '#b08f5e')}
        {lin('rim-b', '#a28b7b', '#000000')}
        {lin('gold', '#fff6c2', '#c98a1e')}
        <radialGradient id="gt-shade" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gt-gloss" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** the gold crown on a king's face */
function Crown() {
  return (
    <g className="gt-crown">
      <circle r="34" fill="none" stroke="url(#gt-gold)" strokeWidth="3" opacity="0.9" />
      <path d="M-20 10 L-24 -13 L-11 -2 L0 -20 L11 -2 L24 -13 L20 10 Z" fill="url(#gt-gold)" stroke="#7a4a0c" strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="-20" y="9" width="40" height="8" rx="2" fill="url(#gt-gold)" stroke="#7a4a0c" strokeWidth="2.4" />
      <circle cx="0" cy="-20" r="3.6" fill="#e53935" stroke="#7a1010" strokeWidth="1" />
      <circle cx="-24" cy="-13" r="2.6" fill="#fff6c2" />
      <circle cx="24" cy="-13" r="2.6" fill="#fff6c2" />
      <circle cx="0" cy="13" r="2.4" fill="#1e88e5" />
    </g>
  );
}

/** one goti (a man, or a king: two coins stacked with a crown) drawn to fill its box, in its player's design */
export function GotiCoin({ side, king, look, className }: { side: GotiSide; king?: boolean; look?: string; className?: string }) {
  const [cut, lip] = CUT[side];
  // the coin's edge shows below its face; a king is a stack of two
  const t = king ? 13 : 6;
  const lift = -t / 2;
  return (
    <svg className={cx('gt-coin', side, king && 'king', className)} viewBox="-50 -50 100 100" aria-hidden>
      <ellipse className="gt-shadow" cx="3" cy={lift + t + 8} rx="47" ry="42" fill="url(#gt-shade)" />
      <g transform={`translate(0 ${lift})`}>
        {king && (
          <>
            <circle cy={t} r="42" fill={`url(#gt-edge-${side})`} />
            <circle cy={t - 6} r="42" fill={side === 'w' ? '#6d5230' : '#000'} />
          </>
        )}
        <circle cy={king ? t - 7 : t} r="42" fill={`url(#gt-edge-${side})`} />
        <circle r="42" fill={`url(#gt-${side})`} />
        {isGotiDesign(look) ? (
          <GotiFace side={side} look={look} king={king} />
        ) : (
          <>
            <circle r="40.3" fill="none" stroke={`url(#gt-rim-${side})`} strokeWidth="3.2" />
            {[29, 17].map((r) => (
              <g key={r}>
                <circle r={r} cy="1.1" fill="none" stroke={lip} strokeWidth="1.4" opacity="0.7" />
                <circle r={r} fill="none" stroke={cut} strokeWidth="2.4" opacity={side === 'w' ? 0.55 : 0.75} />
              </g>
            ))}
            {!king && <circle r="4.2" fill={cut} opacity="0.45" />}
          </>
        )}
        <ellipse cx="-13" cy="-19" rx="22" ry="11" fill="url(#gt-gloss)" opacity={side === 'w' ? 0.8 : 0.42} transform="rotate(-28 -13 -19)" />
        {king && <Crown />}
      </g>
    </svg>
  );
}

/** a small coin for the chips and the "You are" banner */
export function GotiChip({ side, look }: { side: GotiSide; look?: string }) {
  return (
    <span className="gt-chip" aria-label={side === 'w' ? 'White' : 'Black'}>
      <GotiCoin side={side} look={look} />
    </span>
  );
}

/** the rival gotis a side has taken, as a short stack of small coins (in their owner's design) */
export function GotiTray({ side, n, max = 12, look }: { side: GotiSide; n: number; max?: number; look?: string }) {
  const shown = Math.min(n, max);
  return (
    <span className={cx('gt-tray', !n && 'empty')} aria-label={`${n} taken`}>
      {n ? (
        <>
          <span className="gt-tray-coins" aria-hidden>
            {Array.from({ length: shown }, (_, k) => (
              <span key={k} className="gt-tray-coin" style={{ ['--k' as string]: k } as CSSProperties}>
                <GotiCoin side={side} look={look} />
              </span>
            ))}
          </span>
          <b className="gt-tray-n">{`×${n}`}</b>
        </>
      ) : (
        <small>No captures yet</small>
      )}
    </span>
  );
}
