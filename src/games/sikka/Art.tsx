// Sikka Line art shared by the stand, the rules and the recap: gradients, a minted coin with its mark, a small still stand
import '../../styles/sikka-art.css';
import type { ReactNode } from 'react';
import { CoinBody, type CoinLook } from './designs';

/** hole radius in cell units */
export const HOLE = 0.4;

/** a #rrggbb colour mixed towards another by t (0..1) */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** one round hole as a path piece (for an evenodd plate) */
export const holePath = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

/** gradients for coins and wood; ids carry a prefix so two stands on one page never clash */
export function SikkaDefs({ id, palette }: { id: string; palette: readonly string[] }) {
  return (
    <defs>
      {palette.map((c, i) => (
        <radialGradient key={i} id={`${id}-c${i}`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor={mix(c, '#ffffff', 0.72)} />
          <stop offset="0.3" stopColor={mix(c, '#ffffff', 0.12)} />
          <stop offset="0.72" stopColor={c} />
          <stop offset="1" stopColor={mix(c, '#000000', 0.55)} />
        </radialGradient>
      ))}
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#c27c3e" />
        <stop offset="0.5" stopColor="#965626" />
        <stop offset="1" stopColor="#6c3914" />
      </linearGradient>
      <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a4c1f" />
        <stop offset="1" stopColor="#4a240b" />
      </linearGradient>
      <linearGradient id={`${id}-post`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4e270c" />
        <stop offset="0.4" stopColor="#a8642c" />
        <stop offset="0.6" stopColor="#8a4d1d" />
        <stop offset="1" stopColor="#3e1e08" />
      </linearGradient>
      <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0b8" />
        <stop offset="0.45" stopColor="#d9a845" />
        <stop offset="1" stopColor="#85590f" />
      </linearGradient>
      <linearGradient id={`${id}-chan`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0d0502" />
        <stop offset="0.5" stopColor="#2c170a" />
        <stop offset="1" stopColor="#0d0502" />
      </linearGradient>
      <radialGradient id={`${id}-pit`} cx="0.5" cy="0.64" r="0.62">
        <stop offset="0.7" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.62" />
      </radialGradient>
      <radialGradient id={`${id}-floor`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.6" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${id}-grain`} width="2.4" height="0.55" patternUnits="userSpaceOnUse">
        <path d="M0 0.12Q0.6 0.04 1.2 0.15T2.4 0.12M0 0.38Q0.7 0.46 1.3 0.36T2.4 0.4" fill="none" stroke="#2e1404" strokeWidth="0.022" opacity="0.4" />
      </pattern>
    </defs>
  );
}

// seats 5 to 8: triangle, square, ring, three bars
const MORE_MARKS = [
  'M0 -0.16L0.15 0.11L-0.15 0.11Z',
  'M-0.11 -0.11h0.22v0.22h-0.22Z',
  'M-0.15 0a0.15 0.15 0 1 0 0.3 0a0.15 0.15 0 1 0 -0.3 0ZM-0.07 0a0.07 0.07 0 1 1 0.14 0a0.07 0.07 0 1 1 -0.14 0Z',
  'M-0.14 -0.11h0.28v0.055h-0.28ZM-0.14 -0.0275h0.28v0.055h-0.28ZM-0.14 0.055h0.28v0.055h-0.28Z',
];

/** a small raised mark per colour, so colours also differ by shape */
function Mark({ i }: { i: number }) {
  const k = i % 8;
  const d =
    k >= 4
      ? MORE_MARKS[k - 4]
      : k === 0
      ? 'M0 -0.16a0.06 0.06 0 1 1 0 0.12a0.06 0.06 0 1 1 0 -0.12ZM0 0.04a0.06 0.06 0 1 1 0 0.12a0.06 0.06 0 1 1 0 -0.12ZM-0.16 0a0.06 0.06 0 1 1 0.12 0a0.06 0.06 0 1 1 -0.12 0ZM0.04 0a0.06 0.06 0 1 1 0.12 0a0.06 0.06 0 1 1 -0.12 0Z'
      : k === 1
        ? 'M0 -0.17L0.045 -0.055L0.165 -0.052L0.07 0.022L0.103 0.14L0 0.07L-0.103 0.14L-0.07 0.022L-0.165 -0.052L-0.045 -0.055Z'
        : k === 2
          ? 'M0 -0.17L0.13 0L0 0.17L-0.13 0Z'
          : 'M-0.14 -0.03h0.28v0.06h-0.28ZM-0.03 -0.14h0.06v0.28h-0.06Z';
  return (
    <>
      <path d={d} fill="rgba(0,0,0,0.28)" transform="translate(0.014 0.02)" />
      <path d={d} fill="rgba(255,255,255,0.42)" />
    </>
  );
}

/** a minted coin: metal body, a raised ring, the colour's mark and a shine; other designs change only the rim and trim */
export function Coin({ id, color, r = HOLE - 0.03, look = 'plain' }: { id: string; color: number; r?: number; look?: CoinLook }) {
  const s = r / (HOLE - 0.03);
  return (
    <g transform={s === 1 ? undefined : `scale(${s})`}>
      {look === 'plain' ? (
        <>
          <circle r={HOLE - 0.03} fill={`url(#${id}-c${Math.max(0, color)})`} />
          <circle r={0.28} fill="none" stroke="rgba(0,0,0,0.24)" strokeWidth={0.035} transform="translate(0.012 0.018)" />
          <circle r={0.28} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={0.028} />
        </>
      ) : (
        <CoinBody id={id} look={look} color={Math.max(0, color)} />
      )}
      <Mark i={Math.max(0, color)} />
      <ellipse rx={0.15} ry={0.07} cx={-0.12} cy={-0.19} fill="#fff" opacity={0.45} transform="rotate(-28 -0.12 -0.19)" />
    </g>
  );
}

interface MiniProps {
  id: string;
  cols: number;
  rows: number;
  /** rows × cols: -1 empty, else the colour index */
  cells: readonly number[];
  palette: readonly string[];
  /** cells of a made line: a strike through them */
  win?: readonly number[] | null;
  /** each cell's coin design (Plain when missing) */
  looks?: readonly (CoinLook | undefined)[];
  /** cells to ring: [cell, kind] */
  rings?: readonly [number, 'land' | 'block' | 'threat'][];
  /** a coin held above a column, with an arrow to where it lands */
  ghost?: { col: number; color: number; to: number } | null;
  /** letters on coins: [cell, text] */
  tags?: readonly [number, string][];
  label: string;
  className?: string;
  children?: ReactNode;
}

/** a small still stand for the rules and the recap */
export function MiniStand({ id, cols, rows, cells, palette, looks, win, rings, ghost, tags, label, className, children }: MiniProps) {
  const ctr = (i: number) => ({ x: (i % cols) + 0.5, y: Math.floor(i / cols) + 0.5 });
  let face = `M-0.16 -0.16H${cols + 0.16}V${rows + 0.16}H-0.16Z`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) face += holePath(c + 0.5, r + 0.5, HOLE);
  const top = ghost ? 1.05 : 0.3;
  const a = win?.length ? ctr(win[0]) : null;
  const b = win?.length ? ctr(win[win.length - 1]) : null;
  return (
    <svg className={`sk-mini${className ? ` ${className}` : ''}`} viewBox={`-0.36 ${-top} ${cols + 0.72} ${rows + top + 0.5}`} role="img" aria-label={label}>
      <SikkaDefs id={id} palette={palette} />
      <rect x={-0.34} y={rows + 0.1} width={cols + 0.68} height={0.26} rx={0.08} fill={`url(#${id}-dark)`} />
      <rect x={-0.16} y={-0.16} width={cols + 0.32} height={rows + 0.32} fill="#160902" />
      {cells.map((v, i) =>
        v < 0 ? null : (
          <g key={i} transform={`translate(${ctr(i).x} ${ctr(i).y})`} className={win?.includes(i) ? 'sk-mini-coin won' : 'sk-mini-coin'}>
            <Coin id={id} color={v} look={looks?.[i]} />
          </g>
        ),
      )}
      <path d={face} fill={`url(#${id}-wood)`} fillRule="evenodd" />
      <path d={face} fill={`url(#${id}-grain)`} fillRule="evenodd" />
      {cells.map((_, i) => (
        <circle key={i} cx={ctr(i).x} cy={ctr(i).y} r={HOLE} fill={`url(#${id}-pit)`} stroke="#d9a845" strokeOpacity={0.55} strokeWidth={0.03} />
      ))}
      {tags?.map(([i, t]) => (
        <text key={i} x={ctr(i).x} y={ctr(i).y + 0.13} className="sk-mini-tag" data-no-translate>
          {t}
        </text>
      ))}
      {rings?.map(([i, kind]) => (
        <circle key={`${i}${kind}`} className={`sk-mini-ring ${kind}`} cx={ctr(i).x} cy={ctr(i).y} r={HOLE + 0.04} />
      ))}
      {win?.map((i) => (
        <circle key={`w${i}`} className="sk-mini-ring won" cx={ctr(i).x} cy={ctr(i).y} r={HOLE + 0.04} />
      ))}
      {a && b && <path className="sk-mini-strike" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />}
      {ghost && (
        <>
          <path className="sk-mini-arrow" d={`M${ghost.col + 0.5} -0.2V${ctr(ghost.to).y - 0.48}M${ghost.col + 0.36} ${ctr(ghost.to).y - 0.64}L${ghost.col + 0.5} ${ctr(ghost.to).y - 0.48}L${ghost.col + 0.64} ${ctr(ghost.to).y - 0.64}`} />
          <g transform={`translate(${ghost.col + 0.5} -0.62)`} opacity={0.9}>
            <Coin id={id} color={ghost.color} />
          </g>
        </>
      )}
      {children}
    </svg>
  );
}
