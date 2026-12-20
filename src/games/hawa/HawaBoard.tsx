// The Hawa strip as one SVG (both apps): sectors, wind arrows of one layer, villages with holder rings, balloons, reach squares and landing ghosts
import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { hawaWind, HAWA_REACH, type HawaView } from '../../types';
import { CHOICE_ARROW, hawaSeatColor, LAYER_LETTER, type HawaGhost } from './logic';

/** one cell is U units; EDGE above and below holds the north and south edge marks */
const U = 10;
const EDGE = 7;

interface Props {
  v: HawaView;
  /** my seat, -1 watching */
  me: number;
  /** wind arrows of this layer */
  layer: number;
  /** my balloons' landing marks (all three choices each) */
  ghosts: HawaGhost[];
  /** my choice per balloon */
  draft: readonly number[];
  /** my picked balloon */
  sel: number | null;
  /** Upright: a window of columns (the strip is drawn twice so the window can wrap) */
  win?: { start: number; width: number };
  onTap?: (k: number) => void;
  label?: string;
}

export function HawaBoard({ v, me, layer, ghosts, draft, sel, win, onTap, label = 'Wind map' }: Props) {
  const { rows, cols } = v;
  const copies = win ? 2 : 1;
  const W = cols * U;
  const H = rows * U + EDGE * 2;
  const vb = win ? `${win.start * U} 0 ${win.width * U} ${H}` : `0 0 ${W} ${H}`;
  const cx0 = (c: number) => c * U + U / 2;
  const cy0 = (r: number) => EDGE + r * U + U / 2;
  // copies of an x for the doubled strip, plus one each side so squares and lines wrap
  const offs = win ? [-1, 0, 1, 2] : [-1, 0, 1];
  const instant = reducedMotion();
  // 2v2: everything in a seat colour is drawn in its team's colour
  const hawaColor = (seat: number) => hawaSeatColor(v, seat);

  // balloons jumping across the seam skip the drift
  const prev = useRef(new Map<string, number>());
  const jumps = new Set<string>();
  for (const b of v.balloons) {
    const key = `${b.seat}-${b.k}`;
    const was = prev.current.get(key);
    if (was !== undefined && Math.abs(was - b.col) > cols / 2) jumps.add(key);
  }
  useEffect(() => {
    prev.current = new Map(v.balloons.map((b) => [`${b.seat}-${b.k}`, b.col]));
  });

  const arrows = useMemo(() => {
    const out: { x: number; y: number; a: number; len: number; still: boolean }[] = [];
    for (let i = 0; i < copies; i++) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const [dx, dy] = hawaWind(v.wind, layer, r * cols + c, v.round);
          const mag = Math.hypot(dx, dy);
          out.push({ x: cx0(c + i * cols), y: cy0(r), a: (Math.atan2(dy, dx) * 180) / Math.PI, len: 1.6 + mag * 1.1, still: mag === 0 });
        }
      }
    }
    return out;
  }, [v.wind, layer, v.round >= v.shiftRound, cols, copies]);

  // balloons sharing a cell sit side by side
  const spot = new Map<number, number>();
  const nudge = v.balloons.map((b) => {
    const cell = b.out ? b.homeRow * cols + b.homeCol : b.row * cols + b.col;
    const n = spot.get(cell) ?? 0;
    spot.set(cell, n + 1);
    return n === 0 ? 0 : n % 2 ? 2.6 : -2.6;
  });
  const mine = v.balloons.filter((b) => b.seat === me && !b.out);
  const sectors = v.seats.length;
  // ghosts on one cell share a mark ("↑=")
  const marks = new Map<string, { g: HawaGhost; syms: string; chosen: boolean }>();
  for (const g of ghosts) {
    const row = g.lost ? (g.row < 0 ? -1 : rows) : g.row;
    const key = `${g.k}|${row}|${g.col}`;
    const chosen = (draft[g.k] ?? 0) === g.d || g.relaunch;
    const m = marks.get(key);
    if (m) {
      m.syms += CHOICE_ARROW[g.d];
      m.chosen ||= chosen;
    } else marks.set(key, { g: { ...g, row }, syms: g.relaunch ? '↺' : CHOICE_ARROW[g.d], chosen });
  }

  return (
    <svg className={cx('hw-board', `hw-l${layer}`)} viewBox={vb} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
      <g>
        {Array.from({ length: sectors * copies }, (_, i) => {
          const s = i % sectors;
          const x = (i * cols * U) / sectors;
          return (
            <g key={`s${i}`}>
              <rect className={cx('hw-sector', s % 2 && 'alt')} x={x} y={EDGE} width={(cols * U) / sectors} height={rows * U} />
              <rect className="hw-sector-tab" x={x + 1} y={1.2} width={(cols * U) / sectors - 2} height={2.2} rx={1.1} style={{ fill: hawaColor(s) }} />
            </g>
          );
        })}
        <rect className="hw-edge" x={0} y={EDGE - 0.6} width={W * copies} height={0.6} />
        <rect className="hw-edge" x={0} y={EDGE + rows * U} width={W * copies} height={0.6} />
        {arrows.map((a, i) =>
          a.still ? (
            <circle key={i} className="hw-wind" cx={a.x} cy={a.y} r={0.6} />
          ) : (
            <path key={i} className="hw-wind" d={`M ${-a.len} 0 L ${a.len} 0 M ${a.len - 1.5} -1.2 L ${a.len} 0 L ${a.len - 1.5} 1.2`} transform={`translate(${a.x} ${a.y}) rotate(${a.a})`} />
          ),
        )}
        {mine.map((b) =>
          offs.map((o) => (
            <rect
              key={`r${b.k}${o}`}
              className={cx('hw-reach', sel === b.k && 'on')}
              x={(b.col - HAWA_REACH + o * cols) * U + 0.6}
              y={EDGE + (b.row - HAWA_REACH) * U + 0.6}
              width={(HAWA_REACH * 2 + 1) * U - 1.2}
              height={(HAWA_REACH * 2 + 1) * U - 1.2}
              rx={3}
              style={{ stroke: hawaColor(me) }}
            />
          )),
        )}
        {v.villages.map((x, i) => {
          const r = Math.floor(x.cell / cols);
          const c = x.cell % cols;
          const h = v.holders[i] ?? -1;
          return Array.from({ length: copies }, (_, j) => (
            <g key={`v${i}-${j}`} transform={`translate(${cx0(c + j * cols)} ${cy0(r)})`}>
              {h !== -1 && <circle key={`h${v.last?.round ?? 0}`} className={cx('hw-hold', h === -2 && 'jam')} r={4.9} style={h >= 0 ? { stroke: hawaColor(h) } : undefined} />}
              <circle className="hw-village" r={3.7} />
              <text className="hw-vnum" y={1.6}>
                {x.value}
              </text>
            </g>
          ));
        })}
        {v.balloons.map((b) =>
          Array.from({ length: copies }, (_, j) => (
            <circle key={`home${b.seat}${b.k}${j}`} className="hw-home" cx={cx0(b.homeCol + j * cols)} cy={cy0(b.homeRow)} r={1.3} style={{ fill: hawaColor(b.seat) }} />
          )),
        )}
        {[...marks.values()].map(({ g, syms, chosen }) => {
          const b = mine.find((x) => x.k === g.k) ?? v.balloons.find((x) => x.seat === me && x.k === g.k);
          const y = g.row < 0 ? EDGE / 2 : g.row >= rows ? H - EDGE / 2 : cy0(g.row);
          return offs.map((o) => {
            const x = cx0(g.col + o * cols);
            const bx = b ? cx0(b.col + o * cols) : x;
            const wraps = b ? Math.abs(b.col - g.col) > cols / 2 : true;
            return (
              <g key={`g${g.k}${g.d}${g.row}${g.col}${o}`} className={cx('hw-ghost', chosen && 'on', g.lost && 'lost', sel !== null && sel !== g.k && 'dim')}>
                {chosen && b && !b.out && !wraps && <line className="hw-path" x1={bx} y1={cy0(b.row)} x2={x} y2={y} />}
                <rect x={x - 3.6} y={y - 3.4} width={7.2} height={6.8} rx={1.6} />
                <text x={x} y={y + 1.5}>
                  {g.lost ? '✕' : syms}
                </text>
              </g>
            );
          });
        })}
        {v.balloons.map((b, i) => {
          const key = `${b.seat}-${b.k}`;
          const col = b.out ? b.homeCol : b.col;
          const row = b.out ? b.homeRow : b.row;
          const isMine = b.seat === me;
          return Array.from({ length: copies }, (_, j) => (
            <g
              key={`b${key}-${j}`}
              className={cx('hw-balloon', isMine && 'mine', b.out && 'out', (instant || jumps.has(key)) && 'jump', isMine && sel === b.k && 'sel')}
              style={{ transform: `translate(${cx0(col + j * cols) + nudge[i]}px, ${cy0(row)}px)`, '--bc': hawaColor(b.seat) } as CSSProperties}
              onClick={isMine && onTap ? () => onTap(b.k) : undefined}
            >
              <g className="hw-sway">
                <line className="hw-string" x1={0} y1={2.8} x2={0} y2={4.6} />
                <rect className="hw-basket" x={-1.1} y={4.4} width={2.2} height={1.5} rx={0.4} />
                {isMine && sel === b.k && <circle className="hw-selring" r={5} cy={-0.6} />}
                <circle className="hw-ball" r={3.4} cy={-0.6} />
                <text className="hw-blet" y={0.9}>
                  {b.out ? '↺' : LAYER_LETTER[b.layer]}
                </text>
              </g>
              {isMine && onTap && <circle className="hw-hit" r={6.5} />}
            </g>
          ));
        })}
      </g>
    </svg>
  );
}
