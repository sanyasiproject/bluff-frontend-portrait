// The Khazana map: truck-art hexes (grass, forest, water, desert, hills) with forts, the rail line and halts; marks, jeeps and my turn's highlights on top
import { useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import type { KhazanaMark, KhazanaTerrain } from '../../types';
import { CELLS, HEX, MAP_H, MAP_W, centre, hexPoints, jitter, type KhazanaMapData } from './hex';
import { Chest, Cube, Disc, Fort, Halt, Jeep, StuckBadge } from './pieces';

const FILLS: Record<KhazanaTerrain, [string, string, string]> = {
  grass: ['#c4ec74', '#86c947', '#4f9a2a'],
  forest: ['#58b874', '#2c8549', '#165c31'],
  water: ['#7fd3ff', '#2f95e6', '#1458b3'],
  desert: ['#ffe79a', '#f7bd52', '#d98b2a'],
  hills: ['#e8ac72', '#b96f3b', '#7c4120'],
};

/** small drawn details on a cell, above its middle (marks sit below) */
function Detail({ t, cell, x, y }: { t: KhazanaTerrain; cell: number; x: number; y: number }) {
  const j = (k: number, span: number) => (jitter(cell, k) - 0.5) * span;
  if (t === 'grass') {
    const tufts = [
      [-7 + j(1, 3), -6 + j(2, 3)],
      [3 + j(3, 4), -9 + j(4, 3)],
      [6 + j(5, 3), -1 + j(6, 2)],
    ];
    return (
      <g transform={`translate(${x} ${y})`} stroke="#3c7d1b" strokeWidth="1.1" strokeLinecap="round" fill="none">
        {tufts.map(([a, b], i) => (
          <path key={i} d={`M${a} ${b}l-1.3 -3.2M${a} ${b}v-3.8M${a} ${b}l1.3 -3.2`} />
        ))}
        {jitter(cell, 7) > 0.55 && <circle cx={-2 + j(8, 4)} cy={-2} r="1.2" fill="#fff59d" stroke="none" />}
      </g>
    );
  }
  if (t === 'forest') {
    const trees = [
      [-6 + j(1, 2), -2 + j(2, 2), 1],
      [2 + j(3, 2), -7 + j(4, 2), 0.9],
      [7 + j(5, 2), 0 + j(6, 2), 0.8],
    ];
    return (
      <g transform={`translate(${x} ${y})`}>
        {trees.map(([a, b, s], i) => (
          <g key={i} transform={`translate(${a} ${b}) scale(${s})`}>
            <rect x="-0.9" y="0" width="1.8" height="3" fill="#5d3a1a" />
            <path d="M0 -10L4.6 -3.4H2.6L5.4 1H-5.4L-2.6 -3.4H-4.6Z" fill="#0f4a27" stroke="#0a3219" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M0 -10L-2.4 -6.4" stroke="#7fd39a" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
          </g>
        ))}
      </g>
    );
  }
  if (t === 'water') {
    return (
      <g transform={`translate(${x + j(1, 3)} ${y})`} stroke="#e2f6ff" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M-9 -6q2.2 -2.2 4.4 0t4.4 0" />
        <path d="M0 -1q2.2 -2.2 4.4 0t4.4 0" />
        <path d="M-7 3q2 -2 4 0" opacity="0.6" />
      </g>
    );
  }
  if (t === 'desert') {
    return (
      <g transform={`translate(${x + j(1, 3)} ${y})`} fill="none" strokeLinecap="round">
        <path d="M-11 -2q5.5 -6 11 0" stroke="#c47a1e" strokeWidth="1.3" />
        <path d="M-1 -7q4.5 -4.5 9 0" stroke="#c47a1e" strokeWidth="1.1" />
        <path d="M-8 -3.5q2.5 -2.6 5 -0.6" stroke="#fff4c4" strokeWidth="0.9" opacity="0.8" />
        {jitter(cell, 4) > 0.6 && <path d="M7 1v-5M7 -2.4h-2v-1.6M7 -1.4h2v-2" stroke="#3f8a3a" strokeWidth="1.3" />}
      </g>
    );
  }
  return (
    <g transform={`translate(${x + j(1, 2)} ${y})`} strokeLinejoin="round">
      <path d="M-11 0Q-5.5 -11 0 0Z" fill="#7a3f1c" stroke="#4f260f" strokeWidth="0.8" />
      <path d="M-3 0Q3 -13 9 0Z" fill="#8b4a22" stroke="#4f260f" strokeWidth="0.8" />
      <path d="M1.4 -6.4Q3 -9.4 4.6 -6.4" fill="none" stroke="#ffe0b8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M-7.2 -4.6Q-5.5 -7.4 -3.8 -4.6" fill="none" stroke="#ffe0b8" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/** where up to four marks sit on a cell, in seat order */
const SPOTS: Record<number, [number, number][]> = {
  1: [[0, 9]],
  2: [[-5.6, 9], [5.6, 9]],
  3: [[-9.8, 7.5], [0, 10.5], [9.8, 7.5]],
  4: [[-5.6, 4.4], [5.6, 4.4], [-5.6, 12.4], [5.6, 12.4]],
};

/** where jeeps sharing a cell stand, and how small */
const CROWD: Record<number, { at: [number, number][]; s: number }> = {
  1: { at: [[0, -4]], s: 1 },
  2: { at: [[-7, -6], [7, -1]], s: 0.78 },
  3: { at: [[-9, -7], [9, -7], [0, 2]], s: 0.66 },
  4: { at: [[-7, -9], [7, -9], [-7, 2], [7, 2]], s: 0.6 },
};

/** 5 to 8 on one cell: two rows, the top row takes the odd one */
function twoRows(n: number, dx: number, y0: number, y1: number): [number, number][] {
  const top = Math.ceil(n / 2);
  const row = (k: number, y: number) => Array.from({ length: k }, (_, i): [number, number] => [(i - (k - 1) / 2) * dx, y]);
  return [...row(top, y0), ...row(n - top, y1)];
}

/** marks on a cell (one per player, up to 8) and how small */
const spotsOf = (n: number): { at: [number, number][]; s: number } => (n <= 4 ? { at: SPOTS[Math.max(1, n)], s: 1 } : { at: twoRows(Math.min(8, n), 7.6, 2.6, 9.8), s: 0.7 });

/** jeeps sharing a cell (up to 8) */
const crowdOf = (n: number): { at: [number, number][]; s: number } => (n <= 4 ? CROWD[Math.max(1, n)] : { at: twoRows(Math.min(8, n), 8.6, -9, 1), s: 0.46 });

const ALL = Array.from({ length: CELLS }, (_, c) => c);
const PUFFS: [number, number][] = [[-12, -6], [-7, -12], [0, -14], [7, -12], [12, -6], [-10, 3], [10, 3]];

export interface KhazanaMapProps {
  map: KhazanaMapData;
  seats: string[];
  colorOf: (id: string) => string;
  /** my id: the ghost jeeps on drive spots are mine */
  me?: string;
  marks?: KhazanaMark[];
  /** jeeps by player (players still hunting) */
  jeeps?: Record<string, number>;
  stuck?: string[];
  turnId?: string | null;
  /** a quarter turn clockwise, for upright screens */
  tall?: boolean;
  /** only these cells, cropped to fit (the rules pictures) */
  crop?: number[];
  /** in reach of my (planned) jeep: a light wash */
  reach?: Set<number>;
  /** my drive range: dashed */
  drive?: Set<number>;
  /** where I could drive to: a ghost jeep */
  spots?: Set<number>;
  /** the helper's cells still possible for me: gold dashed rings */
  possible?: Set<number> | null;
  /** my leak step: cells my tip rules out, glowing */
  leak?: Set<number>;
  sel?: number | null;
  /** my drive before sending: my jeep drawn there, a ghost where it was */
  planned?: { id: string; at: number } | null;
  last?: { cell: number; color: string; key: string } | null;
  /** a failed dig: a puff of dust */
  dust?: { cell: number; key: number } | null;
  treasure?: number | null;
  /** the khazana was just found: the chest bursts out */
  burst?: boolean;
  onTap?: (cell: number) => void;
  label?: string;
  className?: string;
  children?: ReactNode;
}

export function KhazanaMap(p: KhazanaMapProps) {
  const uid = 'kz' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const tall = !!p.tall;
  const cells = p.crop ?? ALL;
  const inCrop = new Set(cells);
  const pt = (c: number) => centre(c, tall);
  const marks = p.marks ?? [];
  const markKey = (k: KhazanaMark) => `${k.cell}.${k.playerId}`;
  // marks there on the first draw sit still; later ones drop in
  const first = useRef<Set<string> | null>(null);
  if (!first.current) first.current = new Set(marks.map(markKey));
  const seatOf = (id: string) => Math.max(0, p.seats.indexOf(id));

  let vb: [number, number, number, number] = tall ? [-4, -4, MAP_H + 8, MAP_W + 8] : [-4, -4, MAP_W + 8, MAP_H + 8];
  if (p.crop) {
    const xs = cells.map((c) => pt(c)[0]);
    const ys = cells.map((c) => pt(c)[1]);
    const m = HEX + 3;
    vb = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m];
  }

  // the rail in runs of neighbouring cells on show
  const runs: number[][] = [];
  let run: number[] = [];
  for (const c of p.map.rail) {
    if (inCrop.has(c)) run.push(c);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);

  const byCell = new Map<number, KhazanaMark[]>();
  for (const k of marks) if (inCrop.has(k.cell)) byCell.set(k.cell, [...(byCell.get(k.cell) ?? []), k]);

  const jeepAt = { ...(p.jeeps ?? {}) };
  if (p.planned && jeepAt[p.planned.id] !== undefined) jeepAt[p.planned.id] = p.planned.at;
  const crowd = new Map<number, string[]>();
  for (const id of p.seats) {
    const at = jeepAt[id];
    if (at !== undefined && inCrop.has(at)) crowd.set(at, [...(crowd.get(at) ?? []), id]);
  }
  const ghost = p.planned && p.jeeps?.[p.planned.id] !== undefined && p.jeeps[p.planned.id] !== p.planned.at ? p.jeeps[p.planned.id] : null;
  const ring = (set: Set<number> | null | undefined, cls: string, scale: number) =>
    set && [...set].filter((c) => inCrop.has(c)).map((c) => <polygon key={`${cls}${c}`} className={cls} points={hexPoints(c, tall, scale)} />);

  return (
    <svg
      className={cx('kz-svg', p.className, p.onTap && 'live')}
      viewBox={vb.map((n) => n.toFixed(1)).join(' ')}
      style={{ aspectRatio: `${vb[2].toFixed(1)} / ${vb[3].toFixed(1)}` } as CSSProperties}
      role="img"
      aria-label={p.label ?? 'Treasure map'}
    >
      <defs>
        {(Object.keys(FILLS) as KhazanaTerrain[]).map((t) => (
          <radialGradient key={t} id={`${uid}-${t}`} cx="0.38" cy="0.3" r="0.85">
            <stop offset="0" stopColor={FILLS[t][0]} />
            <stop offset="0.55" stopColor={FILLS[t][1]} />
            <stop offset="1" stopColor={FILLS[t][2]} />
          </radialGradient>
        ))}
        <radialGradient id={`${uid}-gold`}>
          <stop offset="0" stopColor="#fff6c0" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffc93c" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb300" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="kz-cells">
        {cells.map((c) => (
          <polygon key={c} className="kz-hex" points={hexPoints(c, tall)} fill={`url(#${uid}-${p.map.terrain[c] ?? 'grass'})`} />
        ))}
      </g>
      <g className="kz-details">
        {cells.map((c) => {
          const [x, y] = pt(c);
          return p.map.forts.includes(c) || p.map.halts.includes(c) ? null : <Detail key={c} t={p.map.terrain[c] ?? 'grass'} cell={c} x={x} y={y} />;
        })}
      </g>
      <g className="kz-rail">
        {runs.map((r, i) => {
          const d = r.map((c) => pt(c).map((n) => n.toFixed(1)).join(',')).join(' ');
          return (
            <g key={i}>
              <polyline points={d} stroke="#3b2414" strokeOpacity="0.35" strokeWidth="11" strokeLinecap="round" />
              <polyline points={d} stroke="#8a5a2b" strokeWidth="9.5" strokeDasharray="2 3.2" strokeLinecap="butt" />
              <polyline points={d} stroke="#f3ead6" strokeWidth="4.6" strokeLinecap="round" />
              <polyline points={d} stroke="#6b4423" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      <g className="kz-marks-land">
        {p.map.halts.filter((c) => inCrop.has(c)).map((c) => (
          <g key={`h${c}`} transform={`translate(${pt(c)[0].toFixed(1)} ${(pt(c)[1] - 5).toFixed(1)})`}>
            <Halt />
          </g>
        ))}
        {p.map.forts.filter((c) => inCrop.has(c)).map((c) => (
          <g key={`f${c}`} transform={`translate(${pt(c)[0].toFixed(1)} ${(pt(c)[1] - 5).toFixed(1)})`}>
            <Fort />
          </g>
        ))}
      </g>
      <g className="kz-over">
        {ring(p.reach, 'kz-reach', 0.97)}
        {ring(p.drive, 'kz-drive', 0.8)}
        {ring(p.possible, 'kz-possible', 0.84)}
        {ring(p.leak, 'kz-leak', 0.9)}
        {ring(p.spots, 'kz-spot', 0.88)}
        {p.last && inCrop.has(p.last.cell) && <polygon key={p.last.key} className="kz-last" points={hexPoints(p.last.cell, tall, 0.93)} style={{ stroke: p.last.color }} />}
        {p.sel !== null && p.sel !== undefined && inCrop.has(p.sel) && (
          <g key={`sel${p.sel}`} className="kz-sel">
            <polygon className="kz-sel-out" points={hexPoints(p.sel, tall, 1.1)} />
            <polygon className="kz-sel-in" points={hexPoints(p.sel, tall, 0.9)} />
          </g>
        )}
      </g>
      {p.spots && p.me && p.spots.size <= 7 && (
        <g className="kz-spot-jeeps">
          {[...p.spots].filter((c) => inCrop.has(c) && c !== jeepAt[p.me!]).map((c) => (
            <g key={c} transform={`translate(${pt(c)[0].toFixed(1)} ${(pt(c)[1] - 3).toFixed(1)}) scale(0.7)`} opacity="0.5">
              <Jeep color={p.colorOf(p.me!)} />
            </g>
          ))}
        </g>
      )}
      <g className="kz-marks">
        {[...byCell.entries()].map(([cell, ks]) => {
          const [x, y] = pt(cell);
          const sorted = [...ks].sort((a, b) => seatOf(a.playerId) - seatOf(b.playerId));
          const spots = spotsOf(sorted.length);
          return sorted.slice(0, 8).map((k, i) => (
            <g key={markKey(k)} transform={`translate(${(x + spots.at[i][0]).toFixed(1)} ${(y + spots.at[i][1]).toFixed(1)})${spots.s === 1 ? '' : ` scale(${spots.s})`}`}>
              <g className={cx('kz-mark', k.kind, !first.current!.has(markKey(k)) && 'drop')}>{k.kind === 'yes' ? <Disc color={p.colorOf(k.playerId)} /> : <Cube color={p.colorOf(k.playerId)} />}</g>
            </g>
          ));
        })}
      </g>
      {ghost !== null && (
        <g transform={`translate(${pt(ghost)[0].toFixed(1)} ${(pt(ghost)[1] - 4).toFixed(1)})`} opacity="0.35">
          <Jeep color={p.colorOf(p.planned!.id)} />
        </g>
      )}
      <g className="kz-jeeps">
        {p.seats.map((id) => {
          const at = jeepAt[id];
          if (at === undefined || !inCrop.has(at)) return null;
          const here = crowd.get(at) ?? [id];
          const c = crowdOf(here.length);
          const [ox, oy] = c.at[Math.max(0, here.indexOf(id))] ?? [0, -4];
          const [x, y] = pt(at);
          const stuck = p.stuck?.includes(id) ?? false;
          return (
            <g key={id} className="kz-jeep-at" style={{ transform: `translate(${(x + ox).toFixed(1)}px, ${(y + oy).toFixed(1)}px)` }}>
              <g transform={`scale(${c.s})`}>
                <g className={cx('kz-jeep', id === p.turnId && 'turn', stuck && 'stuck')}>
                  <Jeep color={p.colorOf(id)} />
                </g>
                {stuck && (
                  <g className="kz-stuck" transform="translate(11 -10)">
                    <StuckBadge />
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </g>
      {p.treasure !== null && p.treasure !== undefined && inCrop.has(p.treasure) && (
        <g transform={`translate(${pt(p.treasure)[0].toFixed(1)} ${pt(p.treasure)[1].toFixed(1)})`}>
          <g className={cx('kz-treasure', p.burst && 'burst')}>
            <g className="kz-rays">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M-1.8 -9L0 -25L1.8 -9Z" transform={`rotate(${i * 30})`} />
              ))}
            </g>
            <circle r="17" fill={`url(#${uid}-gold)`} />
            <g className="kz-chest">
              <Chest />
            </g>
          </g>
        </g>
      )}
      {p.dust && inCrop.has(p.dust.cell) && (
        <g key={p.dust.key} transform={`translate(${pt(p.dust.cell)[0].toFixed(1)} ${pt(p.dust.cell)[1].toFixed(1)})`} className="kz-dust">
          {PUFFS.map(([dx, dy], i) => (
            <circle key={i} className="kz-puff" r={3 + (i % 3)} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${(i % 3) * 40}ms` } as CSSProperties} />
          ))}
        </g>
      )}
      {p.children}
      {p.onTap && (
        <g className="kz-hits">
          {cells.map((c) => (
            <polygon key={c} className="kz-hit" points={hexPoints(c, tall)} onClick={() => p.onTap?.(c)} />
          ))}
        </g>
      )}
    </svg>
  );
}
