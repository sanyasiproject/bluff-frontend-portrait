// Small drawn boards for the Goti Kood rules: a few squares, coin gotis, hop arrows; self-contained (no table defs needed)
type Side = 'w' | 'b';
type Tone = 'go' | 'cap' | 'no';
type RC = [number, number];

export interface MiniPiece {
  at: RC;
  side: Side;
  king?: boolean;
  /** a mint or orange halo, a red target, or faded */
  mark?: 'go' | 'cap' | 'prey' | 'faded' | 'stuck';
}

export interface MiniBoardProps {
  cols: number;
  rows: number;
  pieces: MiniPiece[];
  arrows?: { from: RC; to: RC; jump?: boolean; tone: Tone; n?: number }[];
  dots?: RC[];
  /** the far row glows gold */
  farRow?: boolean;
  label: string;
}

const TONE: Record<Tone, string> = { go: '#69f0ae', cap: '#ffab40', no: '#ff5252' };

/** the gradients each drawing carries with it */
function Defs() {
  return (
    <defs>
      <radialGradient id="gtr-w" cx="0.38" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#fffef9" />
        <stop offset="0.6" stopColor="#f0dfbb" />
        <stop offset="1" stopColor="#c9a874" />
      </radialGradient>
      <radialGradient id="gtr-b" cx="0.38" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#6a574d" />
        <stop offset="0.55" stopColor="#2b1f19" />
        <stop offset="1" stopColor="#0c0806" />
      </radialGradient>
      <linearGradient id="gtr-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff6c2" />
        <stop offset="1" stopColor="#c98a1e" />
      </linearGradient>
    </defs>
  );
}

/** one coin goti centred in square (r, c) */
function Coin({ p }: { p: MiniPiece }) {
  const [r, c] = p.at;
  const edge = p.side === 'w' ? '#9b7a48' : '#000';
  const ring = p.side === 'w' ? '#a8834f' : '#7d6656';
  return (
    <g transform={`translate(${c + 0.5} ${r + 0.5})`} opacity={p.mark === 'faded' ? 0.4 : 1}>
      {p.mark === 'go' || p.mark === 'cap' ? <circle r="0.47" fill="none" stroke={TONE[p.mark]} strokeWidth="0.06" /> : null}
      <ellipse cx="0.03" cy="0.1" rx="0.42" ry="0.38" fill="#000" opacity="0.35" />
      <circle cy="0.06" r="0.38" fill={edge} />
      <circle r="0.38" fill={`url(#gtr-${p.side})`} />
      <circle r="0.26" fill="none" stroke={ring} strokeWidth="0.03" opacity="0.8" />
      <ellipse cx="-0.12" cy="-0.17" rx="0.17" ry="0.08" fill="#fff" opacity={p.side === 'w' ? 0.7 : 0.3} transform="rotate(-28 -0.12 -0.17)" />
      {p.king && <path d="M-0.18 0.1 L-0.21 -0.12 L-0.09 -0.02 L0 -0.18 L0.09 -0.02 L0.21 -0.12 L0.18 0.1 Z" fill="url(#gtr-gold)" stroke="#7a4a0c" strokeWidth="0.025" strokeLinejoin="round" />}
      {p.mark === 'prey' && <circle r="0.44" fill="none" stroke="#ff5252" strokeWidth="0.05" strokeDasharray="0.1 0.07" />}
      {p.mark === 'stuck' && <circle r="0.44" fill="none" stroke="#ff5252" strokeWidth="0.06" />}
    </g>
  );
}

/** a hop arrow between two square centres: straight for a step, arched for a jump */
function arrowPath(from: RC, to: RC, jump?: boolean) {
  const [y1, x1] = [from[0] + 0.5, from[1] + 0.5];
  const [y2, x2] = [to[0] + 0.5, to[1] + 0.5];
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const a = `${x1 + ux * 0.32} ${y1 + uy * 0.32}`;
  const b = `${x2 - ux * 0.26} ${y2 - uy * 0.26}`;
  if (!jump) return `M${a}L${b}`;
  let px = -uy;
  let py = ux;
  if (py > 0) [px, py] = [-px, -py];
  return `M${a}Q${(x1 + x2) / 2 + px * 0.45} ${(y1 + y2) / 2 + py * 0.45} ${b}`;
}

export function MiniBoard({ cols, rows, pieces, arrows = [], dots = [], farRow, label }: MiniBoardProps) {
  return (
    <svg className="gt-mini" viewBox={`-0.15 -0.15 ${cols + 0.3} ${rows + 0.3}`} role="img" aria-label={label}>
      <Defs />
      <rect x="-0.15" y="-0.15" width={cols + 0.3} height={rows + 0.3} rx="0.12" fill="#4f2a12" />
      {Array.from({ length: rows * cols }, (_, k) => {
        const r = Math.floor(k / cols);
        const c = k % cols;
        return <rect key={k} x={c} y={r} width="1" height="1" fill={(r + c) % 2 ? '#9c5f37' : '#f3e2c2'} />;
      })}
      {farRow && <rect x="0" y="0" width={cols} height="1" fill="#ffd54f" opacity="0.35" />}
      {dots.map(([r, c]) => (
        <circle key={`${r}-${c}`} cx={c + 0.5} cy={r + 0.5} r="0.14" fill="#69f0ae" stroke="#1f9d5b" strokeWidth="0.03" />
      ))}
      {pieces.map((p) => (
        <Coin key={`${p.at[0]}-${p.at[1]}`} p={p} />
      ))}
      {arrows.map((a, k) => {
        const d = arrowPath(a.from, a.to, a.jump);
        const [ty, tx] = [a.to[0] + 0.5, a.to[1] + 0.5];
        return (
          <g key={k}>
            <path d={d} fill="none" stroke="rgba(20,8,0,0.55)" strokeWidth="0.17" strokeLinecap="round" />
            <path d={d} fill="none" stroke={TONE[a.tone]} strokeWidth="0.09" strokeLinecap="round" strokeDasharray={a.tone === 'no' ? '0.12 0.08' : undefined} />
            <circle cx={tx} cy={ty} r="0.1" fill={TONE[a.tone]} />
            {a.tone === 'no' && <path d={`M${tx - 0.16} ${ty - 0.16}L${tx + 0.16} ${ty + 0.16}M${tx + 0.16} ${ty - 0.16}L${tx - 0.16} ${ty + 0.16}`} stroke="#ff5252" strokeWidth="0.08" strokeLinecap="round" />}
            {a.n !== undefined && (
              <g transform={`translate(${tx + 0.3} ${ty - 0.3})`}>
                <circle r="0.17" fill={TONE[a.tone]} stroke="rgba(20,8,0,0.6)" strokeWidth="0.03" />
                <text dy="0.07" textAnchor="middle" fontSize="0.22" fontWeight="900" fill="#2a1606">
                  {a.n}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
