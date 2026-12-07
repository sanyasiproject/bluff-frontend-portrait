import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { KANCHE_EMPTY, KANCHE_GREY, KANCHE_PILLAR, type KancheDir } from '../../types';
import { dragDir, kancheHex, KANCHE_SYMBOLS, type TiltPreview } from './lib';

// The tray: a wooden grid with pillars, marbles drawn by transform only; tap an edge cell to drop, swipe to tilt

/** the last tilt to replay: rolls [from, to] and the cells that locked */
export interface TrayRoll {
  seq: number;
  moves: [number, number][];
  locked: number[];
}

/** how long a roll takes (the lock pulse waits for it) */
export const ROLL_MS = 340;

/** one marble: its colour, and the colour-blind mark on top */
export function Marble({ colour, className, style }: { colour: number; className?: string; style?: CSSProperties }) {
  const sym = colour === KANCHE_GREY ? 'grey' : (KANCHE_SYMBOLS[colour] ?? 'dot');
  return (
    <span className={cx('kc-m', colour === KANCHE_GREY && 'grey', className)} style={{ '--mc': kancheHex(colour), ...style } as CSSProperties}>
      <i className={cx('kc-sym', sym)} aria-hidden />
    </span>
  );
}

interface Props {
  size: number;
  cells: readonly number[];
  locked: readonly boolean[];
  khatra: ReadonlySet<number>;
  /** this turn's dropped marble (bounces in) */
  placed: number | null;
  /** empty edge cells that pulse (my turn to drop) */
  edges: ReadonlySet<number>;
  roll: TrayRoll | null;
  ghost: TiltPreview | null;
  lean: KancheDir | null;
  /** game over: loose marbles fade */
  over: boolean;
  canSwipe: boolean;
  onTapCell: (cell: number) => void;
  onLean: (dir: KancheDir | null) => void;
  onSwipe: (dir: KancheDir) => void;
  /** rules sheet: a small still tray with rings on some cells */
  mini?: boolean;
  marks?: number[];
}

const at = (i: number, size: number): CSSProperties => ({ '--r': Math.floor(i / size), '--c': i % size }) as CSSProperties;

export function KancheTray({ size, cells, locked, khatra, placed, edges, roll, ghost, lean, over, canSwipe, onTapCell, onLean, onSwipe, mini, marks = [] }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; edge: boolean; dir: KancheDir | null } | null>(null);
  // the replayed roll: marbles start at their old cell, then glide to the new one
  const [from, setFrom] = useState<Map<number, number> | null>(null);
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const seen = useRef(roll?.seq ?? null);
  useLayoutEffect(() => {
    if (!roll || roll.seq === seen.current) return;
    seen.current = roll.seq;
    if (mini || reducedMotion() || roll.moves.length === 0) {
      setFresh(new Set(roll.locked));
      return;
    }
    setFrom(new Map(roll.moves.map(([a, b]) => [b, a])));
    setFresh(new Set());
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setFrom(null));
    });
    const t = window.setTimeout(() => setFresh(new Set(roll.locked)), ROLL_MS);
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
      window.clearTimeout(t);
    };
  }, [roll?.seq]);
  // the lock pulse plays once
  useEffect(() => {
    if (fresh.size === 0) return;
    const t = window.setTimeout(() => setFresh(new Set()), 1400);
    return () => window.clearTimeout(t);
  }, [fresh]);

  const cellAt = (x: number, y: number): number | null => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return null;
    const c = Math.floor(((x - r.left) / r.width) * size);
    const row = Math.floor(((y - r.top) / r.height) * size);
    return c < 0 || row < 0 || c >= size || row >= size ? null : row * size + c;
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mini) return;
    // a drag from the screen's side edge is the phone's back gesture, not a tilt
    const edge = e.clientX < 18 || e.clientX > window.innerWidth - 18;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, edge, dir: null };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || d.edge || !canSwipe) return;
    const dir = dragDir(e.clientX - d.x, e.clientY - d.y, 18);
    if (dir !== d.dir) {
      d.dir = dir;
      onLean(dir);
    }
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const far = Math.hypot(dx, dy);
    const dir = dragDir(dx, dy, 40);
    if (canSwipe && !d.edge && dir && d.dir) {
      onLean(null);
      return onSwipe(dir);
    }
    if (d.dir) onLean(null);
    if (far < 14) {
      const i = cellAt(e.clientX, e.clientY);
      if (i !== null) onTapCell(i);
    }
  };
  const cancel = () => {
    if (drag.current?.dir) onLean(null);
    drag.current = null;
  };

  const n = size * size;
  const ghostTo = new Map(ghost?.moves.map(([a, b]) => [b, a]) ?? []);
  const ghostFrom = new Set(ghost?.moves.map(([a]) => a) ?? []);
  const gold = new Set(ghost?.locks ?? []);
  const ringed = new Set(marks);
  const cellsEls = [];
  for (let i = 0; i < n; i++) {
    const v = cells[i];
    cellsEls.push(
      <span key={i} className={cx('kc-cell', v === KANCHE_PILLAR && 'pillar', edges.has(i) && 'edge', ringed.has(i) && 'mark')} style={at(i, size)} />,
    );
  }
  const marbles = [];
  for (let i = 0; i < n; i++) {
    const v = cells[i];
    if (v === KANCHE_EMPTY || v === KANCHE_PILLAR) continue;
    const old = from?.get(i);
    const off: CSSProperties = old === undefined ? {} : ({ '--dx': (old % size) - (i % size), '--dy': Math.floor(old / size) - Math.floor(i / size) } as CSSProperties);
    marbles.push(
      <Marble
        key={i}
        colour={v}
        style={{ ...at(i, size), ...off }}
        className={cx(
          'kc-at',
          old !== undefined && 'from',
          locked[i] && 'locked',
          fresh.has(i) && 'lockfx',
          khatra.has(i) && !locked[i] && 'khatra',
          i === placed && 'placed',
          ghostFrom.has(i) && 'leaving',
          over && !locked[i] && 'faded',
        )}
      />,
    );
  }
  const ghosts = ghost
    ? [...ghostTo.entries()].map(([to]) => <Marble key={`g${to}`} colour={ghost.cells[to]} style={at(to, size)} className={cx('kc-at', 'ghost', gold.has(to) && 'gold')} />)
    : [];
  // gold rings on marbles that lock without moving
  const rings = ghost ? ghost.locks.filter((i) => !ghostTo.has(i)).map((i) => <span key={`r${i}`} className="kc-at kc-ring" style={at(i, size)} />) : [];

  return (
    <div
      ref={box}
      className={cx('kc-tray', mini && 'mini', canSwipe && 'swipe', lean && `lean-${lean}`)}
      style={{ '--n': size } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      role={mini ? 'img' : undefined}
      aria-label={mini ? `Tray, ${size} × ${size}` : undefined}
    >
      <div className="kc-tilt">
        <div className="kc-grid">{cellsEls}</div>
        <div className="kc-layer">
          {marbles}
          {ghosts}
          {rings}
        </div>
      </div>
    </div>
  );
}
