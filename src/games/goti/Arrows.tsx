// Arrows over the Goti Kood board: hop arcs for the picked goti's ways on, forced first jumps, the last move's trail
import type { GotiPiece } from '../../types';
import { jumpedBetween, pathsFrom, rc, shownAt } from './lib';

type Tone = 'go' | 'cap' | 'last';
interface Seg {
  a: number;
  b: number;
  jump: boolean;
  tone: Tone;
}

interface Props {
  size: number;
  flip: boolean;
  cells: (GotiPiece | null)[];
  /** my legal paths while I may move, else [] */
  legal: number[][];
  sel: number[];
  /** a capture is forced: show each first jump */
  forced: boolean;
  last: { path: number[]; captured: number[] } | null;
}

/** a square's centre in board units (one square = 1), as seen */
const centre = (i: number, size: number, flip: boolean): [number, number] => {
  const [r, c] = rc(shownAt(i, size, flip), size);
  return [c + 0.5, r + 0.5];
};

/** the squares strictly between two squares on a diagonal */
function between(a: number, b: number, size: number): number[] {
  const [r1, c1] = rc(a, size);
  const [r2, c2] = rc(b, size);
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const out: number[] = [];
  for (let r = r1 + dr, c = c1 + dc; r !== r2 && out.length < size; r += dr, c += dc) out.push(r * size + c);
  return out;
}

/** a hop from a to b: a straight line for a step, a raised arc for a jump; ends trimmed off the coins */
function hopPath(a: number, b: number, jump: boolean, size: number, flip: boolean): string {
  const [x1, y1] = centre(a, size, flip);
  const [x2, y2] = centre(b, size, flip);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const s = 0.3;
  const e = 0.24;
  if (!jump) return `M${x1 + ux * s} ${y1 + uy * s}L${x2 - ux * e} ${y2 - uy * e}`;
  // bulge to the side that rises on screen, like a hop
  let px = -uy;
  let py = ux;
  if (py > 0 || (py === 0 && px > 0)) [px, py] = [-px, -py];
  const k = Math.min(0.55, 0.28 * len);
  const mx = (x1 + x2) / 2 + px * k;
  const my = (y1 + y2) / 2 + py * k;
  return `M${x1 + ux * s} ${y1 + uy * s}Q${mx} ${my} ${x2 - ux * e} ${y2 - uy * e}`;
}

/** the arrows to draw now and the step numbers of chain landings */
function arrowsOf({ size, cells, legal, sel, forced, last }: Props): { segs: Seg[]; marks: [number, number, Tone][] } {
  const segs = new Map<string, Seg>();
  const marks = new Map<number, [number, number, Tone]>();
  const add = (a: number, b: number, jump: boolean, tone: Tone) => segs.set(`${a}-${b}`, { a, b, jump, tone });
  if (legal.length && sel.length) {
    for (let k = 1; k < sel.length; k++) add(sel[k - 1], sel[k], true, 'cap');
    for (const p of pathsFrom(legal, sel)) {
      for (let k = sel.length; k < p.length; k++) {
        const jump = jumpedBetween(cells, size, p[k - 1], p[k]) !== null;
        add(p[k - 1], p[k], jump, jump ? 'cap' : 'go');
        if (p.length > 2 && !marks.has(p[k])) marks.set(p[k], [p[k], k, jump ? 'cap' : 'go']);
      }
    }
  } else if (legal.length && forced && legal.length <= 8) {
    for (const p of legal) add(p[0], p[1], true, 'cap');
  } else if (last && last.path.length > 1) {
    const gone = new Set(last.captured);
    const p = last.path;
    for (let k = 1; k < p.length; k++) {
      add(p[k - 1], p[k], between(p[k - 1], p[k], size).some((i) => gone.has(i)), 'last');
      if (p.length > 2) marks.set(p[k], [p[k], k, 'last']);
    }
  }
  return { segs: [...segs.values()], marks: [...marks.values()] };
}

const HEAD: Record<Tone, string> = { go: '#69f0ae', cap: '#ffab40', last: '#ffe082' };

export function GotiArrows(props: Props) {
  const { size, flip } = props;
  const { segs, marks } = arrowsOf(props);
  if (!segs.length) return null;
  return (
    <svg className="gt-arrows" viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <defs>
        {(Object.keys(HEAD) as Tone[]).map((t) => (
          <marker key={t} id={`gt-ah-${t}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
            <path d="M0 0.5 L10 5 L0 9.5 L2.6 5 Z" fill={HEAD[t]} />
          </marker>
        ))}
      </defs>
      {segs.map((s) => {
        const d = hopPath(s.a, s.b, s.jump, size, flip);
        return (
          <g key={`${s.a}-${s.b}`} className={`gt-arrow ${s.tone}`}>
            <path className="under" d={d} />
            <path className="over" d={d} markerEnd={`url(#gt-ah-${s.tone})`} />
          </g>
        );
      })}
      {marks.map(([sq, k, tone]) => {
        const [x, y] = centre(sq, size, flip);
        return (
          <g key={sq} className={`gt-step ${tone}`} transform={`translate(${x + 0.3} ${y - 0.3})`}>
            <circle r="0.17" />
            <text dy="0.065">{k}</text>
          </g>
        );
      })}
    </svg>
  );
}
