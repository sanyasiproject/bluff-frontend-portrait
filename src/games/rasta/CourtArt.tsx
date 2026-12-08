// Rasta Rok's courtyard art that rarely changes: the red sandstone kerb, rosettes, goal gates per runner, marble slabs, the chowk mandala
import { memo, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { RASTA_SIZE } from '../../types';
import { edgeCells, edgeStrip, goalOf } from './lib';

const N = RASTA_SIZE;
/** the kerb round the slabs, in cell units */
export const PAD = 0.62;
/** the gap between slabs */
export const GAP = 0.07;

/** gradients for the gotis (one per seat), the kerb, the slabs and the walls */
export function CourtDefs({ colors }: { colors: string[] }) {
  return (
    <defs>
      {colors.map((col, i) => (
        <radialGradient key={i} id={`rr-c-${i}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.24" stopColor={col} />
          <stop offset="0.78" stopColor={col} />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </radialGradient>
      ))}
      <linearGradient id="rr-kerb" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c46a3f" />
        <stop offset="0.5" stopColor="#a4502c" />
        <stop offset="1" stopColor="#7a3419" />
      </linearGradient>
      <linearGradient id="rr-slab" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.75" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#5a3412" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="rr-stone-h" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0c08a" />
        <stop offset="0.45" stopColor="#c9784a" />
        <stop offset="1" stopColor="#7c3a1c" />
      </linearGradient>
      <linearGradient id="rr-stone-v" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f0c08a" />
        <stop offset="0.45" stopColor="#c9784a" />
        <stop offset="1" stopColor="#7c3a1c" />
      </linearGradient>
    </defs>
  );
}

/** a little eight-petal rosette carved in the kerb */
function Rosette({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g className="rr-rosette" transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 45, 90, 135].map((a) => (
        <ellipse key={a} rx={0.2} ry={0.07} transform={`rotate(${a})`} />
      ))}
      <circle r={0.07} />
    </g>
  );
}

/** a chevron pointing out of the board across an edge, at position t (0..N) along it */
function chevron(edge: number, t: number, mid: number) {
  const a = 0.13;
  const pts: [number, number][] = [
    [-a, a * 0.55],
    [0, -a * 0.55],
    [a, a * 0.55],
  ];
  // the edge's outward direction: up for the top, then turned
  const turn = [180, 270, 0, 90][edge];
  const at = edge === 0 || edge === 2 ? { x: t, y: mid } : { x: mid, y: t };
  return <path key={t} d={`M${pts.map((p) => p.join(' ')).join('L')}`} transform={`translate(${at.x} ${at.y}) rotate(${turn})`} />;
}

interface Props {
  /** each seat's start side */
  sides: number[];
  colors: string[];
  /** seats whose goti left */
  gone: boolean[];
  /** my seat, -1 when watching */
  mine: number;
  /** the winner's seat once someone got across */
  won: number;
}

export const CourtArt = memo(CourtArtIn, (a, b) => a.sides.join() === b.sides.join() && a.colors.join() === b.colors.join() && a.gone.join() === b.gone.join() && a.mine === b.mine && a.won === b.won);

function CourtArtIn({ sides, colors, gone, mine, won }: Props) {
  const full = N + PAD * 2;
  const goals = new Set(sides.map(goalOf));
  const tiles = [];
  for (let i = 0; i < N * N; i++) {
    const r = Math.floor(i / N);
    const c = i % N;
    const tone = (r * 7 + c * 3 + ((r * c) % 3)) % 4;
    tiles.push(
      <g key={i} transform={`translate(${c + GAP} ${r + GAP})`}>
        <rect className={`rr-slab t${tone}`} width={1 - GAP * 2} height={1 - GAP * 2} rx={0.08} />
        <rect className="rr-slab-lit" width={1 - GAP * 2} height={1 - GAP * 2} rx={0.08} fill="url(#rr-slab)" />
      </g>,
    );
  }
  // studs along edges nobody runs to
  const studs = [];
  for (let e = 0; e < 4; e++) {
    if (goals.has(e)) continue;
    const s = edgeStrip(e, PAD / 2 - 0.04, 0.08);
    for (let k = 0; k < N; k++) {
      const x = e === 0 || e === 2 ? k + 0.5 : s.x + 0.04;
      const y = e === 0 || e === 2 ? s.y + 0.04 : k + 0.5;
      studs.push(<rect key={`${e}-${k}`} className="rr-stud" x={x - 0.06} y={y - 0.06} width={0.12} height={0.12} transform={`rotate(45 ${x} ${y})`} />);
    }
  }
  const corner = -PAD / 2;
  return (
    <g className="rr-court">
      <rect className="rr-kerb" x={-PAD} y={-PAD} width={full} height={full} rx={0.38} fill="url(#rr-kerb)" />
      <rect className="rr-kerb-line" x={-PAD + 0.09} y={-PAD + 0.09} width={full - 0.18} height={full - 0.18} rx={0.3} />
      {studs}
      {[corner, N - corner].flatMap((x) => [corner, N - corner].map((y) => <Rosette key={`${x}-${y}`} x={x} y={y} s={1} />))}
      {sides.map((side, i) => {
        const edge = goalOf(side);
        const s = edgeStrip(edge, 0.12, 0.34);
        const mid = edge === 0 || edge === 2 ? s.y + s.height / 2 : s.x + s.width / 2;
        return (
          <g
            key={i}
            className={cx('rr-gate', gone[i] && 'gone', i === mine && 'mine', i === won && 'win')}
            style={{ ['--pc' as string]: colors[i] } as CSSProperties}
          >
            <rect {...s} rx={0.13} />
            <g className="rr-chevs">{Array.from({ length: N }, (_, k) => chevron(edge, k + 0.5, mid))}</g>
          </g>
        );
      })}
      <rect className="rr-bed" x={-0.05} y={-0.05} width={N + 0.1} height={N + 0.1} rx={0.12} />
      <g className="rr-slabs">{tiles}</g>
      {sides.map((side, i) =>
        gone[i] ? null : (
          <g key={i} className={cx('rr-goalrow', i === mine && 'mine')} style={{ ['--pc' as string]: colors[i] } as CSSProperties}>
            {edgeCells(goalOf(side)).map((cell) => (
              <rect key={cell} x={(cell % N) + GAP} y={Math.floor(cell / N) + GAP} width={1 - GAP * 2} height={1 - GAP * 2} rx={0.08} />
            ))}
          </g>
        ),
      )}
      <g className="rr-chowk" transform={`translate(${N / 2} ${N / 2})`}>
        <circle r={1.32} />
        <circle r={0.5} />
        {Array.from({ length: 8 }, (_, k) => (
          <path key={k} d="M0 -0.5 Q0.34 -0.92 0 -1.3 Q-0.34 -0.92 0 -0.5Z" transform={`rotate(${k * 45})`} />
        ))}
      </g>
    </g>
  );
}
