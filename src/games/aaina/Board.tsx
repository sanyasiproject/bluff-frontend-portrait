// Aaina Mahal's floor: dark marble tiles in a gold inlay, lamps and murals round the gallery, beams of light, push arrows at rows and columns 2, 4, 6
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { sameAainaSlot, type AainaBeam, type AainaMural, type AainaSlot, type AainaTile } from '../../types';
import { AainaDefs, Lamp, Mural, Ray, TileFace, useAainaIds } from './Art';
import { ARROW_OUT, arriveMs, lineCells, lineName, N, PUSH_SLOTS, pushDir, SLIDE_MS, slotXY, SPAN, U, VIEW, veinOf } from './geom';

export interface AainaLamp {
  id: string;
  slot: AainaSlot;
  color: string;
  dim?: boolean;
}
export interface AainaRayDraw {
  id: string;
  beam: AainaBeam;
  color: string;
  dim?: boolean;
}
export interface AainaPop {
  key: string;
  slot: AainaSlot;
  text: string;
  color: string;
}

interface Props {
  tiles: readonly number[];
  lamps: readonly AainaLamp[];
  murals: readonly AainaMural[];
  rays: readonly AainaRayDraw[];
  /** the push arrows; live ones can be tapped */
  arrows?: { blocked: AainaSlot | null; picked: AainaSlot | null; live: boolean; onPick?: (s: AainaSlot) => void };
  /** a picked push: its line already shifted and rocking, the tile it pushes out fading off the far end */
  ghost?: { at: AainaSlot; out: AainaTile } | null;
  /** the last push, played once: the line slides one tile and the beams sweep back on */
  slide?: { seq: number; at: AainaSlot } | null;
  pops?: readonly AainaPop[];
  mini?: boolean;
  label?: string;
}

export function AainaBoard({ tiles, lamps, murals, rays, arrows, ghost, slide, pops = [], mini, label }: Props) {
  const id = useAainaIds();
  const moving = slide ? new Set(lineCells(slide.at)) : null;
  const rocking = ghost ? new Set(lineCells(ghost.at)) : null;
  const litColor = (m: AainaMural) => rays.find((r) => !r.dim && sameAainaSlot(r.beam.exit, m))?.color ?? null;
  // the light comes back after the slide; murals light up once their beam arrives
  const sweepFrom = slide ? SLIDE_MS - 40 : 0;
  const arrive = (m: AainaMural) => {
    const r = rays.find((x) => sameAainaSlot(x.beam.exit, m));
    return r ? arriveMs(r.beam.points) : 0;
  };

  const tileAt = (cell: number): ReactNode => {
    const r = (cell / N) | 0;
    const c = cell % N;
    const t = tiles[cell] ?? 0;
    const [dx, dy] = slide ? pushDir(slide.at.side) : [0, 0];
    const [gx, gy] = ghost ? pushDir(ghost.at.side) : [0, 0];
    const slid = moving?.has(cell);
    const rock = rocking?.has(cell);
    const style = slid
      ? ({ '--sx': `${-dx * U}px`, '--sy': `${-dy * U}px` } as CSSProperties)
      : rock
        ? ({ '--nx': `${-gx * 1.6}px`, '--ny': `${-gy * 1.6}px` } as CSSProperties)
        : undefined;
    return (
      <g key={slid ? `${cell}.${slide?.seq}` : cell} transform={`translate(${c * U} ${r * U})`}>
        <g className={cx('aa-tile', slid && 'aa-slide', rock && 'aa-rock')} style={style}>
          <TileFace id={id} tile={t} vein={veinOf(cell, 4)} odd={(r + c) % 2 === 1} />
        </g>
      </g>
    );
  };

  // the far end of a picked push: the tile that would drop out, fading off the edge
  let ghostOut: ReactNode = null;
  let ghostLine: ReactNode = null;
  if (ghost) {
    const cells = lineCells(ghost.at);
    const far = cells[N - 1];
    const [gx, gy] = pushDir(ghost.at.side);
    const x = (far % N) * U + gx * U;
    const y = ((far / N) | 0) * U + gy * U;
    const across = ghost.at.side === 'L' || ghost.at.side === 'R';
    const k = ghost.at.index * U;
    ghostLine = (
      <g className="aa-ghost-line" aria-hidden>
        <rect x={across ? -0.4 : k - 0.4} y={across ? k - 0.4 : -0.4} width={across ? SPAN + 0.8 : U + 0.8} height={across ? U + 0.8 : SPAN + 0.8} rx="1.2" />
        <rect className="aa-ghost-in" x={(cells[0] % N) * U + 0.5} y={((cells[0] / N) | 0) * U + 0.5} width={U - 1} height={U - 1} rx="0.9" />
      </g>
    );
    ghostOut = (
      <g transform={`translate(${x} ${y})`} aria-hidden>
        <g className="aa-ghost-out" style={{ '--nx': `${gx * 2.4}px`, '--ny': `${gy * 2.4}px` } as CSSProperties}>
          <TileFace id={id} tile={ghost.out} vein={2} />
        </g>
      </g>
    );
  }

  const pick = (s: AainaSlot) => arrows?.onPick?.(s);
  const onKey = (e: KeyboardEvent, s: AainaSlot) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    pick(s);
  };

  return (
    <svg className={cx('aa-board', mini && 'mini', arrows?.live && 'live')} viewBox={VIEW} role={arrows ? 'group' : 'img'} aria-label={label ?? 'Mirror palace floor'}>
      <AainaDefs id={id} />
      {/* the gallery round the floor, where lamps and murals sit */}
      <rect className="aa-gallery" x={-U - 0.6} y={-U - 0.6} width={SPAN + 2 * U + 1.2} height={SPAN + 2 * U + 1.2} rx="4" />
      <rect x={-U + 0.4} y={-U + 0.4} width={SPAN + 2 * U - 0.8} height={SPAN + 2 * U - 0.8} rx="3.2" fill="none" stroke={`url(#${id('gold')})`} strokeOpacity="0.55" strokeWidth="0.35" />
      {[
        [-U + 2, -U + 2],
        [SPAN + U - 2, -U + 2],
        [-U + 2, SPAN + U - 2],
        [SPAN + U - 2, SPAN + U - 2],
      ].map(([x, y]) => (
        <path key={`${x}.${y}`} d={`M${x} ${y - 1.4}L${x + 1.4} ${y}L${x} ${y + 1.4}L${x - 1.4} ${y}Z`} fill={`url(#${id('gold')})`} opacity="0.85" />
      ))}
      {/* the gold inlay frame and the floor under the tiles */}
      <rect x="-1.5" y="-1.5" width={SPAN + 3} height={SPAN + 3} rx="1.8" fill="#0c0720" stroke={`url(#${id('gold')})`} strokeWidth="1.5" />
      <g className="aa-floor">{tiles.map((_, cell) => tileAt(cell))}</g>
      <rect x="0" y="0" width={SPAN} height={SPAN} fill={`url(#${id('vig')})`} pointerEvents="none" />
      {ghostLine}
      {ghostOut}
      <g className="aa-rays" pointerEvents="none">
        {rays.map((r) => (
          <Ray key={slide ? `${r.id}.${slide.seq}` : r.id} beam={r.beam} color={r.color} dim={r.dim} sweep={!!slide} delay={sweepFrom} />
        ))}
      </g>
      <g pointerEvents="none">
        {lamps.map((l) => {
          const [x, y] = slotXY(l.slot);
          return (
            <g key={l.id} transform={`translate(${x} ${y})`}>
              <Lamp id={id} color={l.color} dim={l.dim} />
            </g>
          );
        })}
        {murals.map((m) => {
          const [x, y] = slotXY(m);
          const lit = litColor(m);
          return (
            <g key={`${m.side}${m.index}`} transform={`translate(${x} ${y})`}>
              <g key={lit && slide ? `l${slide.seq}` : 'm'} className={cx(lit && slide && 'aa-light-up')} style={lit && slide ? ({ '--at': `${arrive(m)}ms` } as CSSProperties) : undefined}>
                <Mural id={id} value={m.value} lit={lit} />
              </g>
            </g>
          );
        })}
      </g>
      {arrows &&
        PUSH_SLOTS.map((s) => {
          const [x, y] = slotXY(s, ARROW_OUT);
          const [dx, dy] = pushDir(s.side);
          const blocked = sameAainaSlot(s, arrows.blocked);
          const picked = sameAainaSlot(s, arrows.picked);
          const can = arrows.live && !blocked;
          return (
            <g
              key={`${s.side}${s.index}`}
              className={cx('aa-arrow', blocked && 'blocked', picked && 'picked', can && 'can')}
              transform={`translate(${x} ${y})`}
              role="button"
              tabIndex={can ? 0 : -1}
              aria-label={blocked ? `Push ${lineName(s)}: blocked this turn` : `Push ${lineName(s)}`}
              aria-disabled={!can}
              aria-pressed={picked}
              onClick={can ? () => pick(s) : undefined}
              onKeyDown={can ? (e) => onKey(e, s) : undefined}
            >
              <rect className="aa-hit" x="-9.2" y="-9.2" width="18.4" height="18.4" rx="4" fill="transparent" />
              {picked && <circle className="aa-arrow-ring" r="6.4" />}
              <circle className="aa-arrow-disc" r="5" />
              <path className="aa-chev" transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} d="M-1.6 -2.7L1.5 0L-1.6 2.7" />
              {blocked && <path className="aa-slash" d="M-3.3 3.3L3.3 -3.3" />}
            </g>
          );
        })}
      <g pointerEvents="none">
        {pops.map((p) => {
          const [x, y] = slotXY(p.slot, ARROW_OUT + 1);
          const m = murals.find((q) => sameAainaSlot(q, p.slot));
          return (
            <g key={p.key} transform={`translate(${x} ${y})`}>
              <text className="aa-pop" style={{ '--at': `${m ? arrive(m) : sweepFrom}ms` } as CSSProperties} y="2.2" textAnchor="middle" fill={p.color}>
                {p.text}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
