import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { KANCHE_EMPTY, KANCHE_GREY, KANCHE_PILLAR, type KancheDir } from '../../types';
import { dragDir, fuseLinks, inwardOf, kancheHex, KANCHE_SYMBOLS, marbleLookClass, type TiltPreview } from './lib';

// The tray: a rosewood frame round carved wells, glass kanche with a cat's-eye swirl, fused locked groups; rolls replayed with the tray tipping; tap an edge cell to drop, swipe to tilt

/** the last tilt to replay: rolls [from, to], the cells that locked and the way the tray tipped */
export interface TrayRoll {
  seq: number;
  moves: [number, number][];
  locked: number[];
  dir?: KancheDir | null;
}

/** how long a roll takes (the lock pulse and banners wait for it) */
export const ROLL_MS = 560;
const TIP: Record<KancheDir, string> = { up: 'rotateX(9deg)', down: 'rotateX(-9deg)', left: 'rotateY(-9deg)', right: 'rotateY(9deg)' };

/** a small marble icon with its colour-blind mark and its owner's look (chips, banners) */
export function Marble({ colour, className, style, look }: { colour: number; className?: string; style?: CSSProperties; look?: string }) {
  const lk = colour !== KANCHE_GREY && marbleLookClass(look);
  return (
    <i className={cx('kc-mini', colour === KANCHE_GREY ? 'grey' : `sym-${KANCHE_SYMBOLS[colour] ?? 'dot'}`, lk, className)} style={{ '--mc': kancheHex(colour), ...style } as CSSProperties} aria-hidden>
      {lk && <i className="kc-swirl" />}
      <i className="kc-sym" />
    </i>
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
  /** my colour: preview locks of it are gold, of others red (gifts) */
  mine?: number;
  /** the marble dropped last turn (a small ring) */
  lastDrop?: number | null;
  /** rules sheet and recap: a small still tray with rings on some cells */
  mini?: boolean;
  marks?: number[];
  /** each colour's marble look (marbleLooks); plain Glass when missing */
  looks?: readonly string[];
}

export function KancheTray({ size, cells, locked, khatra, placed, edges, roll, ghost, lean, over, canSwipe, onTapCell, onLean, onSwipe, mine = -9, lastDrop = null, mini, marks = [], looks }: Props) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; edge: boolean; dir: KancheDir | null } | null>(null);
  const pct = 100 / size;
  const pos = (i: number): CSSProperties => ({ left: `${(i % size) * pct}%`, top: `${Math.floor(i / size) * pct}%`, width: `${pct}%`, height: `${pct}%` });
  const rolled = new Map<number, number>((roll?.moves ?? []).map(([a, b]) => [b, a]));
  const freshLock = new Set(roll?.locked ?? []);
  const ghostLock = new Set(ghost?.locks ?? []);
  const moving = new Set((ghost?.moves ?? []).map(([a]) => a));
  const ringed = new Set(marks);

  // the tray tips the way of the tilt and settles back while the rolls play
  const tipped = useRef(roll?.seq ?? null);
  useLayoutEffect(() => {
    if (!roll || roll.seq === tipped.current) return;
    tipped.current = roll.seq;
    if (mini || !roll.dir || !roll.moves.length || reducedMotion()) return;
    const t = TIP[roll.dir];
    tiltRef.current?.animate?.(
      [{ transform: 'perspective(900px)' }, { transform: `perspective(900px) ${t}`, offset: 0.22 }, { transform: `perspective(900px) ${t}`, offset: 0.62 }, { transform: 'perspective(900px)' }],
      { duration: ROLL_MS + 80, easing: 'ease-in-out' },
    );
  }, [roll?.seq]);

  const cellAt = (x: number, y: number): number | null => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return null;
    // a tap on the frame counts for the edge cell next to it
    const c = Math.min(size - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * size)));
    const row = Math.min(size - 1, Math.max(0, Math.floor(((y - r.top) / r.height) * size)));
    return row * size + c;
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
    const dir = dragDir(dx, dy, 40);
    if (canSwipe && !d.edge && dir && d.dir) {
      onLean(null);
      return onSwipe(dir);
    }
    if (d.dir) onLean(null);
    if (Math.hypot(dx, dy) < 14) {
      const i = cellAt(e.clientX, e.clientY);
      if (i !== null) onTapCell(i);
    }
  };
  const cancel = () => {
    if (drag.current?.dir) onLean(null);
    drag.current = null;
  };

  const marble = (i: number, c: number, key: string, cls: (string | false | undefined)[], style?: CSSProperties) => (
    <span key={key} className={cx('kc-m', c === KANCHE_GREY ? 'grey' : `sym-${KANCHE_SYMBOLS[c] ?? 'dot'}`, c !== KANCHE_GREY && marbleLookClass(looks?.[c]), ...cls)} style={{ ...pos(i), '--mc': kancheHex(c), ...style } as CSSProperties} aria-hidden>
      <i className="kc-glass">
        <i className="kc-swirl" />
        <i className="kc-sym" />
      </i>
    </span>
  );
  // gold when the lock is mine (or nobody's in particular), red when it is a gift
  const lockTone = (c: number) => (mine >= 0 && c !== mine ? 'will-gift' : 'will-lock');

  // fused groups: a bed under each locked marble and a bridge to each locked neighbour of its colour, drawn twice (gold rim, then the tint)
  const links = fuseLinks(cells, locked, size);
  const anyLocked = locked.some(Boolean);
  const fuse = (layer: 'rim' | 'tint') => (
    <div className={cx('kc-fuse', layer)} aria-hidden>
      {cells.map((v, i) => (locked[i] && v >= 0 ? <i key={`b${i}`} className={cx('kc-bed', freshLock.has(i) && 'fresh')} style={{ ...pos(i), '--mc': kancheHex(v) } as CSSProperties} /> : null))}
      {links.map(([i, d]) => (
        <i
          key={`l${i}${d}`}
          className={cx('kc-link', d, (freshLock.has(i) || freshLock.has(d === 'h' ? i + 1 : i + size)) && 'fresh')}
          style={{ left: `${((i % size) + (d === 'h' ? 0.5 : 0)) * pct}%`, top: `${(Math.floor(i / size) + (d === 'v' ? 0.5 : 0)) * pct}%`, width: `${pct}%`, height: `${pct}%`, '--mc': kancheHex(cells[i]) } as CSSProperties}
        />
      ))}
    </div>
  );

  return (
    <div ref={tiltRef} className={cx('kc-tilt', lean && `lean-${lean}`, mini && 'mini')}>
      <div
        className={cx('kc-tray', over && 'over', canSwipe && 'swipe', edges.size > 0 && 'can-drop')}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        role={mini ? 'img' : undefined}
        aria-label={mini ? `Tray, ${size} × ${size}` : undefined}
      >
        <div ref={box} className="kc-floor">
          {cells.map((v, i) => (
            <span key={`w${i}`} className={cx('kc-well', v === KANCHE_PILLAR && 'pillar', edges.has(i) && `open in-${inwardOf(i, size)}`, ringed.has(i) && 'mark')} style={pos(i)} />
          ))}
          {anyLocked && fuse('rim')}
          {anyLocked && fuse('tint')}
          {ghost?.moves.map(([a, b]) => {
            const h = Math.floor(a / size) === Math.floor(b / size);
            const lo = Math.min(a, b);
            const span = h ? Math.abs(b - a) : Math.abs(b - a) / size;
            return (
              <i
                key={`t${a}`}
                className={cx('kc-trail', h ? 'h' : 'v')}
                style={{ left: `${((lo % size) + 0.5) * pct}%`, top: `${(Math.floor(lo / size) + 0.5) * pct}%`, [h ? 'width' : 'height']: `${span * pct}%`, '--mc': kancheHex(cells[a]) } as CSSProperties}
                aria-hidden
              />
            );
          })}
          {cells.map((v, i) => {
            if (v === KANCHE_EMPTY || v === KANCHE_PILLAR) return null;
            const from = rolled.get(i);
            const dc = from !== undefined ? (from % size) - (i % size) : 0;
            const dr = from !== undefined ? Math.floor(from / size) - Math.floor(i / size) : 0;
            const style = from !== undefined ? ({ '--dx': `${dc * 100}%`, '--dy': `${dr * 100}%`, '--ox': `${-Math.sign(dc) * 6}%`, '--oy': `${-Math.sign(dr) * 6}%`, '--spin': `${(dc - dr) * 160}deg` } as CSSProperties) : undefined;
            return marble(
              i,
              v,
              `m${i}-${from !== undefined || freshLock.has(i) ? roll?.seq : 0}-${placed === i ? 'p' : ''}`,
              [
                locked[i] && 'locked',
                from !== undefined && !mini && 'roll',
                freshLock.has(i) && 'lockin',
                khatra.has(i) && !locked[i] && 'khatra',
                placed === i && 'placed',
                lastDrop === i && !ghost && placed === null && 'last-drop',
                moving.has(i) && 'leaving',
                !!ghost && ghostLock.has(i) && !moving.has(i) && lockTone(v),
                over && !locked[i] && 'faded',
              ],
              style,
            );
          })}
          {ghost?.moves.map(([, to]) => marble(to, ghost.cells[to], `g${to}`, ['ghost', ghostLock.has(to) && lockTone(ghost.cells[to])]))}
        </div>
      </div>
    </div>
  );
}
