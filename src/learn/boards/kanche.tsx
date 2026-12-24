// Kanche Jhatka's sample tray, drawn like the game's own. Every roll, lock, glow and point comes from the game's shared rules (kancheTilt, kancheLocks, kancheKhatra)
import '../../styles/learn-kanche.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { KANCHE_DIRS, KANCHE_EMPTY, KANCHE_GREY, KANCHE_PILLAR, kancheFreeEdges, kancheKhatra, kancheLocks, kanchePillarsOf, kancheTilt, PARTY_COLORS, type KancheDir, type KancheGrow } from '../../types';
import type { LearnPop } from '../types';

type Roll = [from: number, to: number];

export interface KancheScene {
  size: number;
  /** a seat's colour (0 you, 1 Asha …), grey, a pillar or empty */
  cells: number[];
  locked: boolean[];
  /** so many side by side lock */
  lockSize: number;
  grow: KancheGrow;
  players: number;
  /** this turn's marble: dropped, the tray not tilted yet */
  placed?: number;
  /** your turn to drop: the empty edge squares glow */
  edges?: boolean;
  /** the arrow tapped once: rings show where all would roll */
  pick?: KancheDir;
  /** the tilt just made: by whom, what rolled and what locked */
  roll?: { dir: KancheDir; by: number; moves: Roll[]; fresh: number[] };
  /** the orange khatra glow */
  khatra?: boolean;
  /** the game is over: loose marbles fade */
  over?: boolean;
  /** over the tray: the round, the clock or the marbles each player has */
  chip?: string;
  /** the Undo button: this turn's marble may still move */
  undo?: boolean;
  /** the arrows are ready though no marble was dropped */
  live?: boolean;
}

const LETTERS = 'rbgyx';
const SYMBOLS = ['k-dot', 'k-ring', 'k-stripe', 'k-star'];
const colourOf = (c: number) => (c === KANCHE_GREY ? '#9e9e9e' : PARTY_COLORS[c]);
const nameOf = (i: number, size: number) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;
const at = (name: string, size: number) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;

/** the selectors of a square ("B5": column B, row 5 from the top), of the finger's point on a tilt arrow and on Undo */
export const sq = (name: string): string => `[data-c="${name}"]`;
export const arrow = (dir: KancheDir): string => `[data-d="${dir}"] em`;
export const UNDO = '.lxkan-undo em';

/** a tray as you see it, row by row: r your loose marble, R a locked one (b Asha, g Ravi, y Meera, x grey), # a pillar, . empty */
export function tray(rows: string, more: Partial<KancheScene> = {}): KancheScene {
  const marks = rows.trim().split(/\s+/).join('');
  const cells = [...marks].map((m) => (m === '#' ? KANCHE_PILLAR : m === '.' ? KANCHE_EMPTY : LETTERS.indexOf(m.toLowerCase())));
  return { size: Math.sqrt(cells.length), cells, locked: [...marks].map((m) => /[A-Z]/.test(m)), lockSize: 4, grow: 'touch', players: 2, ...more };
}

/** an empty real tray with its pillars */
export const realTray = (size: number, pillars: boolean, more: Partial<KancheScene> = {}): KancheScene => {
  const stone = new Set(pillars ? kanchePillarsOf(size) : []);
  return tray(Array.from({ length: size * size }, (_, i) => (stone.has(i) ? '#' : '.')).join(''), more);
};

/** drops a marble on an empty edge square (another square throws) */
export function drop(s: KancheScene, name: string, seat = 0): KancheScene {
  const i = at(name, s.size);
  if (!kancheFreeEdges(s.cells, s.size).includes(i)) throw new Error(`${name} is not an empty edge square`);
  return { ...s, cells: s.cells.map((c, k) => (k === i ? seat : c)), placed: i, edges: false, roll: undefined };
}

/** tips the tray: all loose marbles roll, then groups lock */
export function tilt(s: KancheScene, dir: KancheDir, by = 0): KancheScene {
  const t = kancheTilt(s.cells, s.locked, s.size, dir);
  const fresh = kancheLocks(t.cells, s.locked, s.size, s.lockSize, s.grow);
  return { ...s, cells: t.cells, locked: s.locked.map((l, i) => l || fresh.includes(i)), placed: undefined, pick: undefined, edges: false, khatra: false, undo: false, live: false, roll: { dir, by, moves: t.moves, fresh } };
}

/** a whole turn in one picture */
export const turn = (s: KancheScene, name: string, dir: KancheDir, seat = 0): KancheScene => tilt(drop(s, name, seat), dir, seat);

/** the same tray at rest, for the next picture */
export const rest = (s: KancheScene, more: Partial<KancheScene> = {}): KancheScene => ({ ...s, roll: undefined, placed: undefined, pick: undefined, ...more });

/** locked marbles by seat: the points */
export const points = (s: KancheScene): number[] => Array.from({ length: s.players }, (_, seat) => s.cells.filter((c, i) => c === seat && s.locked[i]).length);

/** a +1 on every marble that locked now; it flies to its owner's points */
export const plus = (s: KancheScene): LearnPop[] => (s.roll?.fresh ?? []).filter((i) => s.cells[i] < s.players).map((i) => ({ at: sq(nameOf(i, s.size)), text: '+1', seat: s.cells[i] }));

const TURN = { up: 0, right: 90, down: 180, left: 270 } as const;

/** a tilt arrow at the tray's side; tapped once it is the Tilt button, red when it gives points away */
function Handle({ dir, scene, gift }: { dir: KancheDir; scene: KancheScene; gift: boolean }) {
  const picked = scene.pick === dir;
  const done = scene.roll?.dir === dir;
  const sideways = dir === 'left' || dir === 'right';
  return (
    <span data-d={dir} className={cx('lxkan-arrow', `k-${dir}`, (scene.live || scene.placed !== undefined) && 'k-live', picked && 'k-go', picked && gift && 'k-gift', done && 'k-done')} style={done ? ({ '--c': PARTY_COLORS[scene.roll!.by] } as CSSProperties) : undefined}>
      {picked && <b>{gift ? '🎁' : '✓'}</b>}
      {picked && !sideways && <i>Tilt</i>}
      <svg viewBox="0 0 20 20" aria-hidden>
        <path d="M10 2.5 17 10h-4v7H7v-7H3z" transform={`rotate(${TURN[dir]} 10 10)`} />
      </svg>
      <em />
    </span>
  );
}

export function KancheScenes({ scene }: { scene: KancheScene }) {
  const { size, cells, locked, roll, pick } = scene;
  const pct = 100 / size;
  const col = (i: number) => i % size;
  const row = (i: number) => Math.floor(i / size);
  const place = (i: number): CSSProperties => ({ left: `${col(i) * pct}%`, top: `${row(i) * pct}%`, width: `${pct}%`, height: `${pct}%` });
  const open = new Set(scene.edges ? kancheFreeEdges(cells, size) : []);
  const hot = new Set(scene.khatra ? kancheKhatra(cells, locked, size, scene.lockSize, scene.grow) : []);
  const came = new Map((roll?.moves ?? []).map(([a, b]) => [b, a]));
  const fresh = new Set(roll?.fresh ?? []);
  // the arrow tapped once: where everything would roll, and what would lock
  const next = pick ? kancheTilt(cells, locked, size, pick) : null;
  const will = new Set(next ? kancheLocks(next.cells, locked, size, scene.lockSize, scene.grow) : []);
  const gift = !!next && [...will].some((i) => next.cells[i] !== 0);
  const leaving = new Set((next?.moves ?? []).map(([a]) => a));
  const ways: [Roll, number][] = next ? next.moves.map((m) => [m, cells[m[0]]]) : (roll?.moves ?? []).map((m) => [m, cells[m[1]]]);
  const ring = (i: number, c: number) => will.has(i) && (c === 0 ? 'k-win' : 'k-give');

  const marble = (i: number, c: number, key: string, cls: unknown[], style?: CSSProperties) => (
    <span key={key} className={cx('lxkan-m', c === KANCHE_GREY ? 'k-grey' : SYMBOLS[c], ...cls)} style={{ ...place(i), '--c': colourOf(c), ...style } as CSSProperties}>
      <i>
        <u />
        <s />
      </i>
    </span>
  );
  /** locked marbles of one colour side by side are joined: first the gold rim, then the colour */
  const beds = (layer: string) =>
    cells.flatMap((c, i) => {
      if (!locked[i]) return [];
      const same = (j: number) => cells[j] === c && locked[j];
      const parts = ['k-bed', ...(col(i) < size - 1 && same(i + 1) ? ['k-h'] : []), ...(row(i) < size - 1 && same(i + size) ? ['k-v'] : [])];
      return parts.map((p) => <i key={`${layer}${i}${p}`} className={cx('lxkan-bed', layer, p, fresh.has(i) && 'k-fresh')} style={{ ...place(i), ...(p === 'k-h' && { left: `${(col(i) + 0.5) * pct}%` }), ...(p === 'k-v' && { top: `${(row(i) + 0.5) * pct}%` }), '--c': colourOf(c) } as CSSProperties} />);
    });

  return (
    <div className={cx('lxkan', scene.over && 'k-over')} role="img" aria-label="The tray with marbles">
      {scene.chip && <span className="lxkan-chip">{scene.chip}</span>}
      {scene.undo && <span className="lxkan-chip lxkan-undo"><span>↩ Undo</span><em /></span>}
      {KANCHE_DIRS.map((d) => (
        <Handle key={d} dir={d} scene={scene} gift={gift} />
      ))}
      {/* a new tilt draws the tray anew, so its marbles roll */}
      <div key={roll ? `${roll.dir}${cells.join()}` : 'still'} className={cx('lxkan-tray', roll && `k-tip k-tip-${roll.dir}`)}>
        <div className="lxkan-floor">
          {cells.map((c, i) => (
            <span key={i} data-c={nameOf(i, size)} className={cx('lxkan-well', c === KANCHE_PILLAR && 'k-pillar', open.has(i) && 'k-open')} style={place(i)} />
          ))}
          {beds('k-rim')}
          {beds('k-tint')}
          {ways.map(([[a, b], c]) => {
            const flat = row(a) === row(b);
            const from = Math.min(a, b);
            return <i key={`w${a}`} className={cx('lxkan-way', flat ? 'k-h' : 'k-v')} style={{ left: `${(col(from) + 0.5) * pct}%`, top: `${(row(from) + 0.5) * pct}%`, [flat ? 'width' : 'height']: `${(flat ? Math.abs(b - a) : Math.abs(b - a) / size) * pct}%`, '--c': colourOf(c) } as CSSProperties} />;
          })}
          {roll?.moves.map(([a, b]) => <i key={`s${a}`} className="lxkan-start" style={{ ...place(a), '--c': colourOf(cells[b]) } as CSSProperties} />)}
          {cells.map((c, i) => {
            if (c === KANCHE_EMPTY || c === KANCHE_PILLAR) return null;
            const from = came.get(i);
            return marble(i, c, `m${i}`, [locked[i] && 'k-locked', from !== undefined && 'k-roll', fresh.has(i) && 'k-fresh', hot.has(i) && 'k-hot', scene.placed === i && 'k-placed', leaving.has(i) && 'k-leaving', !!next && !leaving.has(i) && ring(i, c)], from === undefined ? undefined : ({ '--dx': `${(col(from) - col(i)) * 100}%`, '--dy': `${(row(from) - row(i)) * 100}%` } as CSSProperties));
          })}
          {next?.moves.map(([a, b]) => marble(b, cells[a], `g${b}`, ['k-ghost', ring(b, cells[a])]))}
        </div>
      </div>
    </div>
  );
}
