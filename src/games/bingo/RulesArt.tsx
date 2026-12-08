// Small drawings for the Bingo rules: a paper ticket in SVG with numbers, dabber ink, highlighter lines and lit letters
import type { ReactNode } from 'react';

const PAPER = '#fdf6e6';
const RULE = '#d7bfa0';
const MAG = '#d3176b';
const INK = '#2a1236';
const DAB = 'rgba(226, 36, 111, 0.5)';
const HL = 'rgba(255, 205, 0, 0.55)';
const GOLD = '#ffc83d';
const WORD = 'BINGO';
const CELL = 24;

/** where a cell's centre is on a ticket drawn at 0,0 */
const at = (i: number) => ({ x: 5 + (i % 5) * CELL + CELL / 2, y: 28 + Math.floor(i / 5) * CELL + CELL / 2 });

interface TicketProps {
  nums: readonly number[];
  stamped?: readonly number[];
  /** highlighted lines as [first cell, last cell] */
  lines?: readonly [number, number][];
  lit?: number;
  /** an empty cell glowing with the next number, ghosted */
  ghost?: { cell: number; n: number };
  /** a cell with a tap ripple */
  tap?: number;
  x?: number;
  y?: number;
  scale?: number;
}

/** a 130 × 153 ticket: header band, 5 × 5 numbers, ink and lines */
function Ticket({ nums, stamped = [], lines = [], lit = 0, ghost, tap, x = 0, y = 0, scale = 1 }: TicketProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="0.5" y="0.5" width="129" height="152" rx="9" fill={PAPER} stroke="#c9a874" />
      <rect x="5" y="5" width="120" height="18" rx="5" fill={MAG} />
      {WORD.split('').map((ch, i) => (
        <g key={ch}>
          {i < lit && <circle cx={17 + i * 24} cy="14" r="8.5" fill={GOLD} stroke="#fff6d0" strokeWidth="1.2" />}
          <text x={17 + i * 24} y="18.2" textAnchor="middle" fontSize="12" fontWeight="900" fill={i < lit ? '#4a1800' : 'rgba(255,255,255,0.7)'}>
            {ch}
          </text>
        </g>
      ))}
      <rect x="5" y="28" width="120" height="120" fill={RULE} rx="3" />
      {nums.map((n, i) => {
        const c = at(i);
        const hit = stamped.includes(n) && n > 0;
        return (
          <g key={i}>
            <rect x={c.x - 11.5} y={c.y - 11.5} width="23" height="23" rx="2.5" fill={n || ghost?.cell === i ? '#fffbf1' : '#f3e2c2'} />
            {hit && <circle cx={c.x} cy={c.y} r="10" fill={DAB} />}
            {n > 0 && (
              <text x={c.x} y={c.y + 4.3} textAnchor="middle" fontSize="12" fontWeight="900" fill={hit ? '#3c0a24' : INK}>
                {n}
              </text>
            )}
          </g>
        );
      })}
      {lines.map(([a, b]) => {
        const p = at(a);
        const q = at(b);
        return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={HL} strokeWidth="15" strokeLinecap="round" style={{ mixBlendMode: 'multiply' }} />;
      })}
      {ghost && (
        <g>
          <rect x={at(ghost.cell).x - 11.5} y={at(ghost.cell).y - 11.5} width="23" height="23" rx="3" fill="none" stroke={MAG} strokeWidth="2" strokeDasharray="3 2" />
          <text x={at(ghost.cell).x} y={at(ghost.cell).y + 4.3} textAnchor="middle" fontSize="12" fontWeight="900" fill="rgba(42,18,54,0.35)">
            {ghost.n}
          </text>
        </g>
      )}
      {tap !== undefined && <Tap x={at(tap).x} y={at(tap).y} />}
    </g>
  );
}

/** a finger tap: two rings and a fingertip */
function Tap({ x, y }: { x: number; y: number }) {
  return (
    <g className="bg-art-tap">
      <circle cx={x} cy={y} r="14" fill="none" stroke={GOLD} strokeWidth="2.5" />
      <circle cx={x} cy={y} r="19" fill="none" stroke={GOLD} strokeWidth="1.2" opacity="0.6" />
      <path d={`M${x + 4} ${y + 6} q 4 -2 8 6 l 6 14 q -6 6 -16 2 l -6 -12 z`} fill="#ffd9b8" stroke="#7a4a2a" strokeWidth="1.2" />
    </g>
  );
}

/** a bingo ball with a white label */
function SvgBall({ x, y, r, n, hue = MAG }: { x: number; y: number; r: number; n: number; hue?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={hue} />
      <circle cx={x - r * 0.35} cy={y - r * 0.42} r={r * 0.18} fill="rgba(255,255,255,0.7)" />
      <circle cx={x} cy={y} r={r * 0.62} fill="#fff" />
      <text x={x} y={y + r * 0.24} textAnchor="middle" fontSize={r * 0.66} fontWeight="900" fill={INK}>
        {n}
      </text>
    </g>
  );
}

function Art({ children, w = 170, h = 158, label }: { children: ReactNode; w?: number; h?: number; label: string }) {
  return (
    <svg className="bg-art" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} data-no-translate>
      {children}
    </svg>
  );
}

const SETUP = [3, 0, 0, 1, 0, 0, 5, 0, 0, 0, 2, 0, 0, 0, 7, 0, 0, 4, 0, 0, 0, 6, 0, 0, 0];
const FULL = [3, 12, 22, 1, 9, 14, 5, 17, 25, 11, 2, 20, 8, 16, 7, 23, 10, 4, 19, 13, 24, 6, 15, 21, 18];
const THEIRS = [17, 4, 9, 22, 1, 6, 25, 13, 2, 20, 11, 8, 24, 15, 3, 19, 10, 21, 5, 14, 12, 23, 7, 16, 18];

/** step 1: numbers placed one by one, the next one ghosted where you tap */
export function ArtArrange() {
  return (
    <Art label="A grid being filled in">
      <Ticket x={20} y={2} nums={SETUP} ghost={{ cell: 8, n: 8 }} tap={8} />
    </Art>
  );
}

/** step 2: tap a number on your turn, it pops out as the called ball */
export function ArtCall() {
  return (
    <Art label="Tap a number to call it">
      <Ticket x={4} y={18} scale={0.88} nums={FULL} stamped={[3, 5]} tap={7} />
      <path d="M96 64 C 120 52, 128 40, 132 34" fill="none" stroke={GOLD} strokeWidth="2.5" strokeDasharray="4 3" />
      <path d="M126 30 l 8 2 l -3 8" fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
      <SvgBall x={146} y={24} r={20} n={17} />
    </Art>
  );
}

/** step 3: the same call is inked on every grid */
export function ArtEvery() {
  return (
    <Art label="The called number is marked on every grid">
      <SvgBall x={85} y={20} r={17} n={17} />
      <path d="M70 32 L 46 50 M100 32 L 124 50" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
      <Ticket x={2} y={54} scale={0.64} nums={FULL} stamped={[17, 3, 5]} />
      <Ticket x={86} y={54} scale={0.64} nums={THEIRS} stamped={[17, 3, 5]} />
    </Art>
  );
}

/** step 4: a row, a column and a diagonal light B, I and N */
export function ArtLines() {
  return (
    <Art label="Finished lines light the letters">
      <Ticket
        x={20}
        y={2}
        nums={FULL}
        stamped={[3, 12, 22, 1, 9, 5, 20, 10, 6, 8, 19, 18, 24, 16]}
        lines={[
          [0, 4],
          [1, 21],
          [0, 24],
        ]}
        lit={3}
      />
    </Art>
  );
}
