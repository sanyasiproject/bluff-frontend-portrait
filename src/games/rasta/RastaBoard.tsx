// The Rasta Rok courtyard: my edge at the bottom, path hints, glowing steps, stone walls that drop in, a ghost wall with what it costs
import { useRef, type CSSProperties, type PointerEvent as RPE } from 'react';
import { cx } from '../../lib/cards';
import { RASTA_SIZE, type RastaView, type RastaWall } from '../../types';
import { CourtArt, CourtDefs, GAP, PAD } from './CourtArt';
import { cellAt, cellXY, grooveAt, sameSpot, sameWall, wallRect } from './lib';

const N = RASTA_SIZE;

export interface PathHint {
  seat: number;
  cells: number[];
  /** drawn bright (my path on my turn, a rival's new way round my ghost wall) */
  strong?: boolean;
}

interface Props {
  v: RastaView;
  /** colour per seat */
  colors: string[];
  /** quarter turns so my start edge is at the bottom */
  rot: number;
  /** my seat, -1 when watching */
  mine: number;
  /** my turn and nothing is being sent */
  live: boolean;
  mode: 'step' | 'wall';
  ghost: RastaWall | null;
  /** the ghost wall may go there */
  ghostOk: boolean;
  /** steps the ghost wall adds, per seat */
  costs: number[];
  paths: PathHint[];
  /** the winner's way across, drawn once the game is won */
  route: number[] | null;
  onStep: (cell: number) => void;
  onGhost: (w: RastaWall) => void;
}

export function RastaBoard({ v, colors, rot, mine, live, mode, ghost, ghostOk, costs, paths, route, onStep, onGhost }: Props) {
  const plane = useRef<SVGGElement>(null);
  const press = useRef<{ cell: number; turn: boolean; moved: boolean } | null>(null);
  const ghostRef = useRef(ghost);
  ghostRef.current = ghost;
  const steps = live && mode === 'step' ? v.steps : [];
  const turnSeat = v.turnId && !v.end ? v.seats.indexOf(v.turnId) : -1;
  const won = v.end === 'goal' && v.winner ? v.seats.indexOf(v.winner) : -1;
  const last = v.last;
  const walling = live && mode === 'wall';
  const upright = `rotate(${90 * rot})`;

  /** a screen point in board units (the board may be turned) */
  const toBoard = (e: RPE<SVGSVGElement>) => {
    const m = plane.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const down = (e: RPE<SVGSVGElement>) => {
    if (!live) return;
    const p = toBoard(e);
    if (!p) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (mode === 'step') {
      press.current = { cell: cellAt(p.x, p.y), turn: false, moved: false };
      return;
    }
    const g = grooveAt(p.x, p.y);
    const cur = ghostRef.current;
    // a tap on the ghost's own crossing turns it when lifted
    if (cur && sameSpot(g, cur)) press.current = { cell: -1, turn: true, moved: false };
    else {
      press.current = { cell: -1, turn: false, moved: false };
      onGhost(g);
    }
  };
  const move = (e: RPE<SVGSVGElement>) => {
    const pr = press.current;
    if (!pr || mode !== 'wall' || !live) return;
    const p = toBoard(e);
    const cur = ghostRef.current;
    if (!p || !cur) return;
    const g = grooveAt(p.x, p.y);
    if (sameSpot(g, cur)) return;
    pr.moved = true;
    onGhost({ r: g.r, c: g.c, o: cur.o });
  };
  const up = (e: RPE<SVGSVGElement>) => {
    const pr = press.current;
    press.current = null;
    if (!pr || !live) return;
    if (mode === 'wall') {
      const cur = ghostRef.current;
      if (pr.turn && !pr.moved && cur) onGhost({ ...cur, o: cur.o === 'h' ? 'v' : 'h' });
      return;
    }
    const p = toBoard(e);
    const cell = p ? cellAt(p.x, p.y) : -1;
    if (cell >= 0 && cell === pr.cell && v.steps.includes(cell)) onStep(cell);
  };

  const full = N + PAD * 2;
  const lastWall = last?.type === 'wall' ? last.wall : null;
  const trail = last?.type === 'step' && last.from !== null && last.to !== null ? { a: cellXY(last.from), b: cellXY(last.to), seat: v.seats.indexOf(last.playerId) } : null;
  const gone = v.pawns.map((p) => p < 0);
  const routePts = route && route.length > 1 ? route.map((c) => cellXY(c)) : null;

  return (
    <svg
      className={cx('rr-svg', live && 'live', live && `mode-${mode}`, v.end && 'over')}
      viewBox={`${-PAD} ${-PAD} ${full} ${full}`}
      role="img"
      aria-label="Rasta Rok courtyard, 9 by 9 tiles"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => (press.current = null)}
    >
      <CourtDefs colors={colors} />
      <g ref={plane} transform={`rotate(${-90 * rot} ${N / 2} ${N / 2})`}>
        <CourtArt sides={v.sides} colors={colors} gone={gone} mine={mine} won={won} />
        {walling && (
          <g className="rr-dots">
            {Array.from({ length: (N - 1) * (N - 1) }, (_, k) => {
              const c = k % (N - 1);
              const r = Math.floor(k / (N - 1));
              return <circle key={k} className={cx(ghost && ghost.r === r && ghost.c === c && 'on')} cx={c + 1} cy={r + 1} r={0.075} />;
            })}
          </g>
        )}
        {paths.map((ph) => (
          <g key={`p${ph.seat}`} className={cx('rr-path', ph.strong && 'strong')} style={{ ['--pc' as string]: colors[ph.seat] } as CSSProperties}>
            {ph.cells.map((cell, k) => {
              const p = cellXY(cell);
              const end = k === ph.cells.length - 1;
              return <circle key={cell} className={cx(end && 'end')} cx={p.x} cy={p.y} r={end ? 0.15 : 0.085} style={{ ['--k' as string]: k } as CSSProperties} />;
            })}
          </g>
        ))}
        {trail && (
          <g key={`t${last!.seq}`} className="rr-trail" style={{ ['--pc' as string]: colors[trail.seat] } as CSSProperties}>
            <circle cx={trail.a.x} cy={trail.a.y} r={0.26} />
            <path d={`M${trail.a.x} ${trail.a.y}L${trail.b.x} ${trail.b.y}`} pathLength={1} />
          </g>
        )}
        {routePts && won >= 0 && (
          <path className="rr-route" d={`M${routePts.map((p) => `${p.x} ${p.y}`).join('L')}`} style={{ ['--pc' as string]: colors[won] } as CSSProperties} />
        )}
        {steps.map((cell) => {
          const p = cellXY(cell);
          return (
            <g key={cell} className="rr-to" data-rr-step={cell} style={{ ['--pc' as string]: colors[mine] ?? '#69f0ae' } as CSSProperties}>
              <rect x={p.x - 0.5 + GAP} y={p.y - 0.5 + GAP} width={1 - GAP * 2} height={1 - GAP * 2} rx={0.08} />
              <circle cx={p.x} cy={p.y} r={0.17} />
            </g>
          );
        })}
        {v.walls.map((w) => {
          const fresh = sameWall(w, lastWall);
          const seat = v.seats.indexOf(w.by);
          return <Wall key={`${w.r}-${w.c}-${w.o}${fresh ? `-${last!.seq}` : ''}`} w={w} fresh={fresh} color={colors[seat] ?? '#999'} />;
        })}
        {walling && ghost && (
          <g className={cx('rr-ghost', ghostOk ? 'ok' : 'bad')}>
            <rect className="rr-ghost-edge" {...wallRect(ghost, 0.42)} rx={0.14} />
            <rect {...wallRect(ghost, 0.34)} rx={0.1} />
            <g transform={`translate(${ghost.c + 1} ${ghost.r + 1}) ${upright}`}>
              <circle r={0.27} />
              <text y={0.12}>{ghostOk ? '✓' : '✕'}</text>
            </g>
          </g>
        )}
        {v.pawns.map((at, i) => {
          if (at < 0) return null;
          const p = cellXY(at);
          const hop = !!last && last.type === 'step' && last.jump && last.to === at && v.seats.indexOf(last.playerId) === i;
          return (
            <g key={i} className={cx('rr-pawn', i === turnSeat && 'turn', i === mine && 'mine', i === won && 'won')} style={{ transform: `translate(${p.x}px, ${p.y}px)`, ['--pc' as string]: colors[i] } as CSSProperties}>
              <g transform={upright}>
                {i === won && <circle className="rr-burst" r={0.45} />}
                <circle className="rr-pawn-halo" r={0.44} />
                <g key={hop ? last!.seq : 'still'} className={cx('rr-pawn-in', hop && 'hop')}>
                  <ellipse className="rr-pawn-shadow" cx={0.05} cy={0.1} rx={0.35} ry={0.3} />
                  <circle className="rr-pawn-base" r={0.35} />
                  <circle r={0.3} fill={`url(#rr-c-${i})`} />
                  <circle className="rr-pawn-rim" r={0.18} />
                  <ellipse rx={0.12} ry={0.065} cx={-0.1} cy={-0.15} fill="#fff" opacity={0.6} />
                </g>
              </g>
            </g>
          );
        })}
        {walling &&
          ghost &&
          costs.map((plus, i) =>
            plus > 0 && v.pawns[i] >= 0 ? (
              <g key={`c${i}`} transform={`translate(${cellXY(v.pawns[i]).x} ${cellXY(v.pawns[i]).y}) ${upright}`}>
                <g className="rr-cost" style={{ ['--pc' as string]: colors[i] } as CSSProperties}>
                  <rect x={-0.5} y={-1.06} width={1} height={0.52} rx={0.26} />
                  <text y={-0.67} data-no-translate>{`+${plus}`}</text>
                </g>
              </g>
            ) : null,
          )}
      </g>
    </svg>
  );
}

/** a stone wall standing in its groove: shadow, body, lit top, the joint between its two stones, its builder's band */
function Wall({ w, fresh, color }: { w: RastaWall; fresh: boolean; color: string }) {
  const r = wallRect(w, 0.32);
  const h = w.o === 'h';
  const mid = h ? { x1: r.x + r.width / 2, y1: r.y + 0.03, x2: r.x + r.width / 2, y2: r.y + r.height - 0.03 } : { x1: r.x + 0.03, y1: r.y + r.height / 2, x2: r.x + r.width - 0.03, y2: r.y + r.height / 2 };
  const band = h ? { x: r.x + 0.2, y: r.y + r.height / 2 - 0.035, width: r.width - 0.4, height: 0.07 } : { x: r.x + r.width / 2 - 0.035, y: r.y + 0.2, width: 0.07, height: r.height - 0.4 };
  const lit = h ? { x: r.x + 0.05, y: r.y + 0.04, width: r.width - 0.1, height: 0.06 } : { x: r.x + 0.04, y: r.y + 0.05, width: 0.06, height: r.height - 0.1 };
  return (
    <g className={cx('rr-wall', fresh && 'fresh')} style={{ ['--pc' as string]: color } as CSSProperties}>
      <rect className="rr-wall-sh" x={r.x + 0.06} y={r.y + 0.11} width={r.width} height={r.height} rx={0.09} />
      <rect className="rr-wall-body" {...r} rx={0.09} fill={`url(#rr-stone-${w.o})`} />
      <rect className="rr-wall-lit" {...lit} rx={0.03} />
      <line className="rr-wall-joint" {...mid} />
      <rect className="rr-wall-band" {...band} rx={0.025} />
      {fresh && <rect className="rr-wall-new" x={r.x - 0.06} y={r.y - 0.06} width={r.width + 0.12} height={r.height + 0.12} rx={0.12} />}
      {fresh && (
        <g className="rr-dust">
          <circle cx={h ? r.x : r.x + r.width / 2} cy={h ? r.y + r.height / 2 : r.y} r={0.16} />
          <circle cx={h ? r.x + r.width : r.x + r.width / 2} cy={h ? r.y + r.height / 2 : r.y + r.height} r={0.16} />
        </g>
      )}
    </g>
  );
}
