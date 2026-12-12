// Navakankari art: carved ivory and ebony gotis with a brass centre (or the player's design, designs.tsx), the inlaid board lines and brass cups, the gotis-in-hand tray
import { cx } from '../../lib/cards';
import { isNavaDesign, NavaShape } from './designs';

/** the three squares and the four cross lines as one path (board units, 0..7) */
export const BOARD_PATH = 'M0.5 0.5H6.5V6.5H0.5Z M1.5 1.5H5.5V5.5H1.5Z M2.5 2.5H4.5V4.5H2.5Z M3.5 0.5V2.5 M3.5 4.5V6.5 M0.5 3.5H2.5 M4.5 3.5H6.5';

/** the gradients, defined once while the table (or a rules picture) is open */
export function NavaDefs() {
  return (
    <svg className="nv-defs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        <radialGradient id="nv-body0" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.55" stopColor="#f1e0bf" />
          <stop offset="1" stopColor="#c49c66" />
        </radialGradient>
        <radialGradient id="nv-body1" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#7d5a47" />
          <stop offset="0.55" stopColor="#2f1c13" />
          <stop offset="1" stopColor="#0b0604" />
        </radialGradient>
        <linearGradient id="nv-rim0" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#8a6233" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="nv-rim1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffcf9e" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id="nv-brass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset="0.5" stopColor="#e2b246" />
          <stop offset="1" stopColor="#8a5c15" />
        </radialGradient>
        <linearGradient id="nv-inlay" x1="0" y1="0" x2="7" y2="7" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f8e08f" />
          <stop offset="0.35" stopColor="#c9973c" />
          <stop offset="0.6" stopColor="#f2d27a" />
          <stop offset="1" stopColor="#a6762a" />
        </linearGradient>
        <radialGradient id="nv-face" cx="0.45" cy="0.35" r="0.85">
          <stop offset="0" stopColor="#e8b97f" />
          <stop offset="0.6" stopColor="#c3844c" />
          <stop offset="1" stopColor="#9c6131" />
        </radialGradient>
        <radialGradient id="nv-cup" cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#140904" />
          <stop offset="0.65" stopColor="#3a1e0c" />
          <stop offset="1" stopColor="#6e4521" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** a goti's shapes in a -50..50 box (seat 0 ivory, seat 1 ebony), in its player's design */
export function CoinShape({ seat, look }: { seat: number; look?: string }) {
  if (isNavaDesign(look)) return <NavaShape seat={seat} look={look} />;
  const s = seat === 1 ? 1 : 0;
  return (
    <>
      <circle cx="3" cy="7" r="43" fill="#000" opacity="0.4" />
      <circle r="43" fill={`url(#nv-body${s})`} />
      <circle r="41" fill="none" stroke={`url(#nv-rim${s})`} strokeWidth="3" />
      <circle r="28" fill="none" stroke={s ? '#070302' : '#a47c4a'} strokeWidth="3.4" opacity={s ? 0.95 : 0.8} />
      <circle r="28" cy="1.8" fill="none" stroke={s ? 'rgba(255,214,170,0.22)' : 'rgba(255,255,255,0.75)'} strokeWidth="1.2" />
      <circle r="10" fill="url(#nv-brass)" stroke="#6b4a14" strokeWidth="1.4" />
      <ellipse cx="-14" cy="-18" rx="17" ry="8" fill="#fff" opacity={s ? 0.2 : 0.55} transform="rotate(-32 -14 -18)" />
    </>
  );
}

/** one goti drawn to fill its box */
export function NavaCoin({ seat, look, className }: { seat: number; look?: string; className?: string }) {
  return (
    <svg className={cx('nv-coin', className)} viewBox="-50 -50 100 100" aria-hidden>
      <CoinShape seat={seat} look={look} />
    </svg>
  );
}

/** a small coin for the seat chips and the "You are" banner */
export function NavaChip({ seat, look }: { seat: number; look?: string }) {
  return (
    <span className="nv-chip">
      <NavaCoin seat={seat} look={look} />
    </span>
  );
}

/** the board's inlay: dark grooves, brass lines with a shine, a carved lotus in the middle; drawn in board units */
export function BoardInlay() {
  return (
    <>
      <g className="nv-lotus" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <ellipse key={i} cx="3.5" cy="2.72" rx="0.1" ry="0.24" transform={`rotate(${i * 90 + 45} 3.5 3.5)`} />
        ))}
        <circle cx="3.5" cy="3.5" r="0.62" />
      </g>
      <path className="nv-groove" d={BOARD_PATH} />
      <path className="nv-inlay" d={BOARD_PATH} />
      <path className="nv-shine" d={BOARD_PATH} />
    </>
  );
}

/** a brass-rimmed cup at a point (board units) */
export function Cup({ x, y }: { x: number; y: number }) {
  return (
    <g className="nv-cup" transform={`translate(${x} ${y})`}>
      <circle r="0.21" fill="url(#nv-cup)" />
      <circle r="0.21" fill="none" stroke="url(#nv-inlay)" strokeWidth="0.05" />
      <path d="M-0.15 0.1A0.18 0.18 0 0 0 0.15 0.1" fill="none" stroke="rgba(255,236,190,0.45)" strokeWidth="0.025" />
    </g>
  );
}

/** a player's gotis still to place, in a carved tray of 9 slots (placed ones leave a hollow) */
export function NavaTray({ seat, n, total = 9, look }: { seat: number; n: number; total?: number; look?: string }) {
  return (
    <span className="nv-tray" role="img" aria-label={`${n} to place`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cx('nv-slot', i < n && 'full')}>
          {i < n && <NavaCoin seat={seat} look={look} />}
        </span>
      ))}
    </span>
  );
}

/** the rival gotis a player has taken, as a little pile (in their owner's design) */
export function NavaTaken({ seat, n, look }: { seat: number; n: number; look?: string }) {
  if (n <= 0) return null;
  return (
    <span className="nv-taken-row" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="nv-taken-coin">
          <NavaCoin seat={seat} look={look} />
        </span>
      ))}
    </span>
  );
}
