// Goti Kood pieces: the carrom coins (white and black wood with grain rings and gloss), kings with a gold crown
import { cx } from '../../lib/cards';
import type { GotiSide } from '../../types';
import { PieceDefs, PieceShape } from '../carrom/Pieces';

/** the coin gradients and the crown's gold, drawn once while the table is open */
export function GotiDefs() {
  return (
    <svg className="gt-defs" width="0" height="0" aria-hidden focusable="false">
      <PieceDefs />
      <defs>
        <linearGradient id="gt-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.55" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#b7791f" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** one goti (a man, or a king with a crown) filling its box */
export function GotiCoin({ side, king, className }: { side: GotiSide; king?: boolean; className?: string }) {
  return (
    <svg className={cx('gt-coin', className)} viewBox="-1.2 -1.2 2.4 2.4" aria-hidden>
      <PieceShape kind={side} r={1} />
      {king && (
        <g className="gt-crown">
          <path d="M-0.5 0.2 L-0.56 -0.36 L-0.26 -0.08 L0 -0.5 L0.26 -0.08 L0.56 -0.36 L0.5 0.2 Z" fill="url(#gt-gold)" stroke="#8a5a12" strokeWidth="0.06" strokeLinejoin="round" />
          <rect x="-0.5" y="0.2" width="1" height="0.2" rx="0.05" fill="url(#gt-gold)" stroke="#8a5a12" strokeWidth="0.06" />
          <circle cy="-0.5" r="0.08" fill="#e53935" />
        </g>
      )}
    </svg>
  );
}

/** a small coin for the chips and the "You are" banner */
export function GotiChip({ side }: { side: GotiSide }) {
  return (
    <span className="gt-chip" aria-label={side === 'w' ? 'White' : 'Black'}>
      <GotiCoin side={side} />
    </span>
  );
}
