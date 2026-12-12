// The Goti Kood board: wooden squares turned so my side is at the bottom, glowing movable gotis, hop arrows, tap or drag
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { cx } from '../../lib/cards';
import { gotiDark, type GotiPiece, type GotiSide } from '../../types';
import { GotiArrows } from './Arrows';
import { GotiCoin } from './Coin';
import type { GotiLooks } from './designs';
import type { Hops } from './useHops';
import { isKing, nextSquares, pathsFrom, rc, shownAt, sideOf, takenBy } from './lib';

interface Props {
  size: number;
  cells: (GotiPiece | null)[];
  /** black at the bottom (I play black) */
  flip: boolean;
  /** legal paths I may play now; [] when it isn't my move */
  legal: number[][];
  /** squares picked so far: [from, land1, ...] */
  sel: number[];
  /** gotis that must capture: an orange glow */
  must: Set<number>;
  last: { path: number[]; captured: number[] } | null;
  hops: Hops | null;
  crown: { seq: number; at: number } | null;
  /** the game is over: the winning side cheers, the other dims */
  won?: GotiSide | 'draw' | null;
  /** each side's design */
  looks: GotiLooks;
  onPiece: (at: number) => void;
  onLand: (at: number) => void;
  onClear: () => void;
}

/** where a square sits on screen, as a translate in squares */
const spot = (i: number, size: number, flip: boolean): CSSProperties => {
  const [r, c] = rc(shownAt(i, size, flip), size);
  return { transform: `translate(${c * 100}%, ${r * 100}%)` };
};

export function GotiBoard({ size, cells, flip, legal, sel, must, last, hops, crown, won, looks, onPiece, onLand, onClear }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ from: number; x0: number; y0: number; dx: number; dy: number; moved: boolean } | null>(null);
  const live = legal.length > 0 && !hops;
  const movable = new Set(live ? legal.map((p) => p[0]) : []);
  const targets = new Set(live && sel.length ? nextSquares(legal, sel) : []);
  const preview = new Set(sel.length > 1 ? takenBy(cells, size, sel) : []);
  // rival gotis the picked goti (or a forced capture) could still take
  const prey = new Set(live ? (sel.length ? pathsFrom(legal, sel) : must.size ? legal : []).flatMap((p) => takenBy(cells, size, p)).filter((i) => !preview.has(i)) : []);
  const board = hops ? hops.cells : cells;
  const mid = sel.length > 1 ? sel[sel.length - 1] : null;

  /** the square under a pointer, or null off the board */
  const squareAt = (x: number, y: number): number | null => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return null;
    const c = Math.floor(((x - r.left) / r.width) * size);
    const row = Math.floor(((y - r.top) / r.height) * size);
    if (c < 0 || row < 0 || c >= size || row >= size) return null;
    return shownAt(row * size + c, size, flip);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    const at = squareAt(e.clientX, e.clientY);
    if (at === null) return;
    if (targets.has(at)) return onLand(at);
    if (movable.has(at)) {
      onPiece(at);
      ref.current?.setPointerCapture?.(e.pointerId);
      setDrag({ from: at, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false });
      return;
    }
    onClear();
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 8 });
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    setDrag(null);
    if (!drag.moved) return;
    const at = squareAt(e.clientX, e.clientY);
    if (at !== null && at !== drag.from && nextSquares(legal, [drag.from]).includes(at)) onLand(at);
  };

  const trail = new Set(hops ? [] : (last?.path ?? []));
  const gone = new Set(hops ? [] : (last?.captured ?? []));
  const hit = new Set(hops?.hit ?? []);
  const taken = new Set(hops?.captured ?? []);
  const w = ref.current?.offsetWidth || 1;
  const lastTo = !hops && last ? last.path[last.path.length - 1] : null;
  let cheer = 0;

  return (
    <div
      ref={ref}
      className={cx('gt-board', live && 'live', size >= 10 && 'big', won && `won-${won}`)}
      style={{ ['--n' as string]: size } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => setDrag(null)}
      role="img"
      aria-label={`${size} by ${size} board`}
    >
      <div className="gt-squares" aria-hidden>
        {Array.from({ length: size * size }, (_, d) => {
          const i = shownAt(d, size, flip);
          const dark = gotiDark(i, size);
          const capture = targets.has(i) && takenBy(cells, size, [...sel, i]).length > preview.size;
          return (
            <span
              key={d}
              className={cx(
                'gt-sq',
                dark ? 'dark' : 'light',
                trail.has(i) && 'trail',
                i === lastTo && 'trail-to',
                gone.has(i) && 'gone',
                sel.includes(i) && 'picked',
                targets.has(i) && 'to',
                capture && 'cap',
              )}
            />
          );
        })}
      </div>
      <div className="gt-pieces" aria-hidden>
        {board.map((p, i) => {
          const side = sideOf(p);
          if (!side) return null;
          if (hops && i === hops.path[0]) return null;
          const dragging = !!drag?.moved && drag.from === i;
          const style = spot(i, size, flip);
          if (dragging && drag) style.transform += ` translate(${(drag.dx / w) * size * 100}%, ${(drag.dy / w) * size * 100}%)`;
          const cheering = won === side;
          if (cheering) cheer++;
          return (
            <span
              key={i}
              className={cx(
                'gt-piece',
                movable.has(i) && 'can',
                must.has(i) && live && 'must',
                sel[0] === i && 'sel',
                mid !== null && sel[0] === i && 'left-behind',
                preview.has(i) && 'doomed',
                prey.has(i) && 'prey',
                hit.has(i) && 'hit',
                hops?.fading && taken.has(i) && 'fade',
                dragging && 'drag',
                crown?.at === i && !hops && 'crowned',
                cheering && 'cheer',
                won && won !== 'draw' && !cheering && 'lost',
              )}
              style={{ ...style, ['--k' as string]: cheer } as CSSProperties}
            >
              <GotiCoin side={side} king={isKing(p)} look={looks[side]} key={crown?.at === i ? `c${crown.seq}` : 'p'} />
            </span>
          );
        })}
        {mid !== null && cells[sel[0]] && (
          <span className="gt-piece ghost" style={spot(mid, size, flip)}>
            <GotiCoin side={sideOf(cells[sel[0]])!} king={isKing(cells[sel[0]])} look={looks[sideOf(cells[sel[0]])!]} />
          </span>
        )}
        {hops && (
          <span className="gt-piece moving" style={spot(hops.path[hops.step], size, flip)}>
            <GotiCoin side={sideOf(hops.piece)!} king={isKing(hops.piece)} look={looks[sideOf(hops.piece)!]} key={hops.step} className="hop" />
          </span>
        )}
      </div>
      {!hops && !won && <GotiArrows size={size} flip={flip} cells={cells} legal={live ? legal : []} sel={sel} forced={must.size > 0} last={last} />}
    </div>
  );
}
