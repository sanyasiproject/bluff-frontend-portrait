// Small drawn courtyards for the Rasta Rok rules: steps, walls, the never-shut-in rule, jumps, side steps and the race
import type { CSSProperties } from 'react';

type XY = [number, number];
interface MiniWall {
  r: number;
  c: number;
  o: 'h' | 'v';
  /** drawn as a red ghost that can't go there */
  bad?: boolean;
  /** drawn as a green ghost */
  ghost?: boolean;
}
interface MiniProps {
  cols: number;
  rows: number;
  pawns?: { at: XY; color: string }[];
  walls?: MiniWall[];
  /** glowing step targets */
  to?: XY[];
  /** a dashed way through these cells, ending in an arrow */
  way?: XY[];
  /** a hop arc from, over, to */
  hop?: [XY, XY];
  /** a goal edge band: top or bottom, in a colour */
  goals?: { edge: 'top' | 'bottom'; color: string }[];
  /** a crossed-out cell */
  no?: XY;
}

const RED = '#ef5350';
const BLUE = '#29b6f6';
const P = 0.34;
const mid = ([c, r]: XY) => ({ x: c + 0.5, y: r + 0.5 });

function Mini({ cols, rows, pawns = [], walls = [], to = [], way, hop, goals = [], no }: MiniProps) {
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push(<rect key={`${r}-${c}`} className={`rr-mini-slab t${(r * 3 + c) % 3}`} x={c + 0.06} y={r + 0.06} width={0.88} height={0.88} rx={0.08} />);
  const wayD = way && way.length > 1 ? `M${way.map((p) => `${mid(p).x} ${mid(p).y}`).join('L')}` : null;
  const end = way && way.length > 1 ? way[way.length - 1] : null;
  const prev = way && way.length > 1 ? way[way.length - 2] : null;
  const ang = end && prev ? (Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180) / Math.PI : 0;
  return (
    <svg className="rr-mini" viewBox={`${-P} ${-P} ${cols + P * 2} ${rows + P * 2}`} aria-hidden>
      <rect className="rr-mini-kerb" x={-P} y={-P} width={cols + P * 2} height={rows + P * 2} rx={0.22} />
      {goals.map((g) => (
        <rect key={g.edge} x={0.06} y={g.edge === 'top' ? -0.26 : rows + 0.08} width={cols - 0.12} height={0.18} rx={0.09} fill={g.color} />
      ))}
      <rect className="rr-mini-bed" x={-0.02} y={-0.02} width={cols + 0.04} height={rows + 0.04} rx={0.1} />
      {cells}
      {to.map((t) => (
        <g key={t.join()} className="rr-mini-to">
          <rect x={t[0] + 0.06} y={t[1] + 0.06} width={0.88} height={0.88} rx={0.08} />
          <circle cx={t[0] + 0.5} cy={t[1] + 0.5} r={0.14} />
        </g>
      ))}
      {no && <path className="rr-mini-no" d={`M${no[0] + 0.3} ${no[1] + 0.3}L${no[0] + 0.7} ${no[1] + 0.7}M${no[0] + 0.7} ${no[1] + 0.3}L${no[0] + 0.3} ${no[1] + 0.7}`} />}
      {wayD && (
        <g className="rr-mini-way">
          <path d={wayD} />
          <path className="tip" d="M-0.16 -0.13L0.06 0L-0.16 0.13" transform={`translate(${mid(end!).x} ${mid(end!).y}) rotate(${ang})`} />
        </g>
      )}
      {hop && (
        <g className="rr-mini-way">
          <path d={`M${mid(hop[0]).x} ${mid(hop[0]).y - 0.3}Q${(mid(hop[0]).x + mid(hop[1]).x) / 2 + 0.75} ${(mid(hop[0]).y + mid(hop[1]).y) / 2} ${mid(hop[1]).x + 0.2} ${mid(hop[1]).y + 0.18}`} />
        </g>
      )}
      {walls.map((w) => {
        const h = w.o === 'h';
        const box = h ? { x: w.c + 0.06, y: w.r + 1 - 0.12, width: 1.88, height: 0.24 } : { x: w.c + 1 - 0.12, y: w.r + 0.06, width: 0.24, height: 1.88 };
        return <rect key={`${w.r}-${w.c}-${w.o}`} className={w.bad ? 'rr-mini-ghost bad' : w.ghost ? 'rr-mini-ghost' : 'rr-mini-wall'} {...box} rx={0.07} />;
      })}
      {pawns.map((p) => (
        <g key={p.at.join()} transform={`translate(${mid(p.at).x} ${mid(p.at).y})`} style={{ ['--pc' as string]: p.color } as CSSProperties}>
          <ellipse className="rr-mini-shadow" cx={0.04} cy={0.08} rx={0.32} ry={0.28} />
          <circle className="rr-mini-pawn" r={0.3} />
          <ellipse rx={0.11} ry={0.06} cx={-0.09} cy={-0.13} fill="#fff" opacity={0.6} />
        </g>
      ))}
      {walls.some((w) => w.bad) && (
        <g transform={`translate(${walls.find((w) => w.bad)!.c + 1} ${walls.find((w) => w.bad)!.r + 1})`}>
          <circle className="rr-mini-badge" r={0.26} />
          <text className="rr-mini-badge-t" y={0.11}>
            ✕
          </text>
        </g>
      )}
    </svg>
  );
}

/** the picture steps of the rules, each with its line */
export const RASTA_STEPS: { art: MiniProps; text: string }[] = [
  { art: { cols: 3, rows: 3, pawns: [{ at: [1, 1], color: RED }], to: [[1, 0], [0, 1], [2, 1], [1, 2]], no: [2, 0] }, text: 'Step one square: up, down, left or right. Never diagonally.' },
  {
    art: { cols: 4, rows: 3, pawns: [{ at: [1, 2], color: RED }], walls: [{ r: 0, c: 0, o: 'h' }], way: [[1, 2], [1, 1], [2, 1], [2, 0]] },
    text: 'Or build a wall instead. It covers 2 squares and sits in a groove. Runners must go round it.',
  },
  {
    art: { cols: 4, rows: 3, pawns: [{ at: [0, 0], color: BLUE }], walls: [{ r: 0, c: 0, o: 'v' }, { r: 1, c: 0, o: 'h', bad: true }] },
    text: "Walls slow runners down but must always leave everyone a way through. A red wall can't go there.",
  },
  { art: { cols: 3, rows: 4, pawns: [{ at: [1, 3], color: RED }, { at: [1, 2], color: BLUE }], to: [[1, 1]], hop: [[1, 3], [1, 1]] }, text: 'A goti in your way? Jump right over it.' },
  {
    art: { cols: 3, rows: 3, pawns: [{ at: [1, 2], color: RED }, { at: [1, 1], color: BLUE }], walls: [{ r: 0, c: 1, o: 'h' }], to: [[0, 1], [2, 1]] },
    text: 'A wall or the edge behind it? Step to its side instead.',
  },
  {
    art: {
      cols: 5,
      rows: 5,
      pawns: [{ at: [2, 4], color: RED }, { at: [2, 0], color: BLUE }],
      goals: [{ edge: 'top', color: RED }, { edge: 'bottom', color: BLUE }],
      walls: [{ r: 1, c: 1, o: 'h' }],
      way: [[2, 4], [2, 3], [2, 2], [3, 2], [3, 1], [3, 0]],
    },
    text: 'Race to the far edge in your colour. The first one there wins.',
  },
];

export function RastaArtSteps() {
  return (
    <ol className="rr-art-steps">
      {RASTA_STEPS.map((s) => (
        <li key={s.text}>
          <Mini {...s.art} />
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
