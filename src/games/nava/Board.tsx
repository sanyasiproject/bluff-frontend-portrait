// The Navakankari board: inlaid brass lines on carved teak, brass cups, ivory and ebony gotis, the phase medallion; tap a point or drag a goti
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { cx } from '../../lib/cards';
import { NAVA_ADJ, NAVA_POINTS } from '../../types';
import { BoardInlay, CoinShape, Cup } from './NavaArt';
import { Medal, type MedalKind } from './Medal';
import { pointNear, spotOf, targetsOf } from './lib';

/** what a tap does now: place on a glowing point, move a glowing goti, take a red one; null = look only */
export type BoardMode = 'place' | 'move' | 'remove' | null;

interface Props {
  cells: number[];
  mode: BoardMode;
  /** my legal lists for this step (empty when it isn't mine) */
  place: number[];
  moves: [number, number][];
  /** gotis that may be taken now (shown to everyone during a take) */
  risk: number[];
  /** the goti I picked to move */
  sel: number | null;
  /** I may fly: targets glow sky blue */
  flying: boolean;
  /** lines of three to light gold, and every standing line (soft) */
  gold: number[][];
  standing: number[][];
  last: { seq: number; playerId: string; type: 'place' | 'move' | 'remove'; from: number | null; to: number } | null;
  /** the seat whose goti was just taken (for the lift-off ghost) */
  goneSeat: number;
  /** the winner's seat once over (-1 a draw), else null */
  won: number | null;
  /** each seat's goti design */
  looks: readonly string[];
  medal: MedalKind;
  medalText: string;
  medalCount?: number;
  onPoint: (p: number) => void;
  onDrop: (from: number, to: number) => void;
}

/** one goti centred on (0, 0), radius about a third of a board unit, in its player's design */
function Coin({ seat, look }: { seat: number; look?: string }) {
  return (
    <g transform="scale(0.0082)">
      <CoinShape seat={seat} look={look} />
    </g>
  );
}

/** a bar along a line of three (every line runs flat or upright) */
function Bar({ m, className }: { m: number[]; className: string }) {
  const [ax, ay] = spotOf(m[0]);
  const [bx, by] = spotOf(m[m.length - 1]);
  const flat = ay === by;
  return <rect className={cx(className, flat ? 'flat' : 'up')} x={Math.min(ax, bx) - 0.2} y={Math.min(ay, by) - 0.2} width={flat ? Math.abs(bx - ax) + 0.4 : 0.4} height={flat ? 0.4 : Math.abs(by - ay) + 0.4} rx="0.2" />;
}

const at = (p: number, dx = 0, dy = 0) => {
  const [x, y] = spotOf(p);
  return { transform: `translate(${x + dx}px, ${y + dy}px)` };
};

export function NavaBoard({ cells, mode, place, moves, risk, sel, flying, gold, standing, last, goneSeat, won, looks, medal, medalText, medalCount, onPoint, onDrop }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<{ from: number; x0: number; y0: number; dx: number; dy: number; moved: boolean } | null>(null);
  const movable = new Set(mode === 'move' ? moves.map((m) => m[0]) : []);
  const targets = new Set(mode === 'place' ? place : mode === 'move' ? targetsOf(moves, sel) : []);
  const riskSet = new Set(risk);
  const canTake = mode === 'remove';
  // the victim's gotis a take can't touch (in a line) get a shield
  const victim = risk.length ? cells[risk[0]] : -1;
  const shielded = new Set(risk.length ? cells.flatMap((c, p) => (c === victim && !riskSet.has(p) ? [p] : [])) : []);

  /** pointer → board units */
  const unitsAt = (e: PointerEvent<SVGSVGElement>): [number, number] | null => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    return [((e.clientX - r.left) / r.width) * 7, ((e.clientY - r.top) / r.height) * 7];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (!mode) return;
    const u = unitsAt(e);
    const p = u ? pointNear(u[0], u[1]) : null;
    if (p === null) return;
    onPoint(p);
    if (movable.has(p)) {
      ref.current?.setPointerCapture?.(e.pointerId);
      setDrag({ from: p, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false });
    }
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 8 });
  };
  const up = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    setDrag(null);
    if (!drag.moved) return;
    const u = unitsAt(e);
    const p = u ? pointNear(u[0], u[1]) : null;
    if (p !== null && p !== drag.from && targetsOf(moves, drag.from).includes(p)) onDrop(drag.from, p);
  };
  const unit = (ref.current?.getBoundingClientRect().width || 7) / 7;
  const lit = new Set(gold.flat());
  const seq = last?.seq ?? 0;
  const moved = last && last.type === 'move' && last.from !== null ? last : null;
  // the last moved goti slides (or flies) in from where it was
  const slideFrom = (p: number): CSSProperties | undefined => {
    if (!moved || moved.to !== p || moved.from === null) return undefined;
    const [fx, fy] = spotOf(moved.from);
    const [tx, ty] = spotOf(p);
    return { '--dx': `${fx - tx}px`, '--dy': `${fy - ty}px` } as CSSProperties;
  };
  const flew = !!moved && moved.from !== null && !NAVA_ADJ[moved.from].includes(moved.to);
  const sp = sel !== null ? spotOf(sel) : null;

  return (
    <svg
      ref={ref}
      className={cx('nv-board', mode && 'live', canTake && 'taking', won !== null && 'over')}
      viewBox="0 0 7 7"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => setDrag(null)}
      role="img"
      aria-label="Navakankari board"
    >
      <BoardInlay />
      {standing.map((m) => (
        <Bar key={`s${m.join('.')}`} m={m} className={cx('nv-mill', `s${cells[m[0]]}`)} />
      ))}
      {moved && moved.from !== null && <line className="nv-trail" x1={spotOf(moved.from)[0]} y1={spotOf(moved.from)[1]} x2={spotOf(moved.to)[0]} y2={spotOf(moved.to)[1]} />}
      {sp && !flying && [...targets].map((t) => <line key={`p${t}`} className="nv-path" x1={sp[0]} y1={sp[1]} x2={spotOf(t)[0]} y2={spotOf(t)[1]} />)}
      {Array.from({ length: NAVA_POINTS }, (_, p) => (
        <Cup key={p} x={spotOf(p)[0]} y={spotOf(p)[1]} />
      ))}
      {gold.map((m) => (
        <Bar key={`g${seq}-${m.join('.')}`} m={m} className="nv-millbar" />
      ))}
      <Medal kind={medal} text={medalText} count={medalCount} />
      {moved && moved.from !== null && (
        <circle key={`fr${seq}`} className="nv-was" cx={spotOf(moved.from)[0]} cy={spotOf(moved.from)[1]} r="0.3" />
      )}
      {last && last.type === 'remove' && cells[last.to] === -1 && (
        <path key={`x${seq}`} className="nv-gone-x" style={at(last.to)} d="M-0.2 -0.2L0.2 0.2M0.2 -0.2L-0.2 0.2" />
      )}
      {[...targets].map((p) => (
        <g key={`to${p}`} style={at(p)}>
          <circle className={cx('nv-to', flying && sel !== null && 'fly')} r="0.34" />
        </g>
      ))}
      {cells.map((s, p) => {
        if (s < 0) return null;
        const dragging = !!drag?.moved && drag.from === p;
        const style = dragging && drag ? at(p, drag.dx / unit, drag.dy / unit) : at(p);
        const arrive = !!last && last.to === p && last.type !== 'remove';
        return (
          <g
            key={p}
            className={cx(
              'nv-piece',
              movable.has(p) && (sel === null || sel === p ? 'can' : 'can dim'),
              sel === p && 'sel',
              riskSet.has(p) && (canTake ? 'doomed' : 'risk'),
              shielded.has(p) && 'shield',
              lit.has(p) && 'lit',
              arrive && 'last',
              dragging && 'drag',
              won !== null && won >= 0 && (s === won ? 'win' : 'lose'),
            )}
            style={{ ...style, '--i': (p % 8) + Math.floor(p / 8) } as CSSProperties}
          >
            <circle className="nv-ring" r="0.45" />
            {riskSet.has(p) && canTake && <path className="nv-cross" d="M0 -0.62V-0.5M0 0.5V0.62M-0.62 0H-0.5M0.5 0H0.62" />}
            <g className={cx('nv-coin', arrive && (last.type === 'place' ? 'drop' : flew ? 'flew' : 'slid'))} key={arrive ? `c${seq}` : 'c'} style={slideFrom(p)}>
              <Coin seat={s} look={looks[s]} />
            </g>
            {shielded.has(p) && (
              <text className="nv-shield" x="0.3" y="-0.26">
                🛡️
              </text>
            )}
          </g>
        );
      })}
      {gold.length > 0 &&
        [...lit].map((p) => (
          <g key={`k${seq}-${p}`} className="nv-spark" style={at(p)}>
            {Array.from({ length: 6 }, (_, i) => (
              <circle key={i} r="0.07" style={{ '--a': `${i * 60 + 15}deg` } as CSSProperties} />
            ))}
          </g>
        ))}
      {last && last.type === 'remove' && cells[last.to] === -1 && goneSeat >= 0 && (
        <g key={`gone${seq}`} className="nv-piece gone" style={at(last.to)}>
          <g className="nv-coin">
            <Coin seat={goneSeat} look={looks[goneSeat]} />
          </g>
        </g>
      )}
    </svg>
  );
}
