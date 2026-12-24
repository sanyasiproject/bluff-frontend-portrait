// Spike Attack's sample board: the stone arena, its crates, a side that glows, the spikes and the little people. Which squares are safe and who is hit is worked out as on the server
import '../../styles/learn-spikes.css';
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Banda, type BandaMood } from '../../games/spikes/Banda';
import { cx } from '../../lib/cards';
import { PARTY_COLORS, SPIKES_LIVES, SPIKES_RADIUS, spikeReach, type SpikeDir } from '../../types';

/** a square [column, row] from 0; players may stand between two squares: [0.5, 3] */
export type Cell = [number, number];

export interface SpikesScene {
  /** another key puts everyone in place at once (a new case) */
  key?: string;
  size?: number;
  boxes?: Cell[];
  /** dashed: the crates land here next */
  next?: Cell[];
  /** where each player stands, by seat */
  at: Cell[];
  /** hearts left, by seat */
  lives: number[];
  /** the sides that glow, with their seconds */
  warn?: Partial<Record<SpikeDir, number>>;
  /** the sides whose spikes are out now, and who lost a heart */
  out?: SpikeDir[];
  hit?: number[];
  /** how players ran to where they stand now */
  path?: Record<number, Cell[]>;
  /** the thumb pulls the joystick this way (1: all the way) */
  joy?: Cell;
  won?: number[];
  /** left the game */
  gone?: number[];
  /** played by the computer */
  bots?: number[];
  /** a small sign on the top wall: the time */
  clock?: string;
  /** a big number in the middle: 3, 2, 1 */
  big?: string;
}

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
/** 4 crates as on a real 5 × 5 arena */
export const CRATES: Cell[] = [[0, 2], [2, 2], [4, 2], [2, 4]];

export const sq = (c: number, r: number): string => `[data-sq="${c},${r}"]`;
export const who = (seat: number): string => `[data-who="${seat}"]`;
export const hearts = (seat: number): string => `[data-hearts="${seat}"]`;
export const beside = (seat: number): string => `[data-side="${seat}"]`;

const inRows = (d: SpikeDir) => d === 'left' || d === 'right';
const sidesOf = (s: SpikesScene) => Object.keys(s.warn ?? {}) as SpikeDir[];
/** a body is hit when this much of it is in the red (the server's SPIKES_HIT_SHARE) */
const BODY = SPIKES_RADIUS * 0.85;

/** the spikes from this side reach a player standing here */
export function reaches(s: SpikesScene, dir: SpikeDir, [c, r]: Cell): boolean {
  const n = s.size ?? 5;
  const line = (inRows(dir) ? r : c) + 0.5;
  const along = (inRows(dir) ? c : r) + 0.5;
  const near = (dir === 'left' || dir === 'top' ? along : n - along) - BODY;
  return spikeReach(n, s.boxes ?? CRATES, dir).some((far, i) => Math.abs(line - i - 0.5) < 0.5 + BODY && near < far);
}

/** the count is at 0: whoever the spikes reach loses 1 heart, also when two sides reach them */
export function strike(s: SpikesScene): SpikesScene {
  const out = sidesOf(s);
  const hit = s.at.flatMap((p, seat) => (s.lives[seat] > 0 && !s.gone?.includes(seat) && out.some((d) => reaches(s, d, p)) ? [seat] : []));
  return { ...s, warn: undefined, path: undefined, joy: undefined, out, hit, lives: s.lives.map((n, seat) => (hit.includes(seat) ? n - 1 : n)) };
}

/** players run through these squares, from where they stand */
export function run(s: SpikesScene, to: Record<number, Cell[]>, more?: Partial<SpikesScene>): SpikesScene {
  const path = Object.fromEntries(Object.entries(to).map(([seat, way]) => [seat, [s.at[Number(seat)], ...way]]));
  return { ...s, out: undefined, hit: undefined, joy: undefined, ...more, path, at: s.at.map((p, seat) => to[seat]?.[to[seat].length - 1] ?? p) };
}

/** the wall round the floor, in % of the board */
const WALL = 9;
const px = (v: number, n: number) => WALL + (v * (100 - 2 * WALL)) / n;
const place = (n: number, c: number, r: number): CSSProperties => ({ left: `${px(c, n)}%`, top: `${px(r, n)}%`, width: `${px(1, n) - WALL}%`, height: `${px(1, n) - WALL}%` });

/** spears along one line, `u` squares long, tips to the crate: each has a light and a dark half */
function Spears({ dir, u }: { dir: SpikeDir; u: number }) {
  const pt = (a: number, b: number) => (dir === 'left' ? [a, b] : dir === 'right' ? [u - a, b] : dir === 'top' ? [b, a] : [b, u - a]).map((v) => v.toFixed(3)).join(',');
  const shapes = [{ d: `${pt(0, 0.45)} ${pt(u - 0.3, 0.45)} ${pt(u - 0.3, 0.55)} ${pt(0, 0.55)}`, lit: false }];
  for (let tip = u; tip > 0.1; tip -= 0.5) {
    const base = Math.max(0, tip - 0.48);
    shapes.push({ d: `${pt(base, 0.3)} ${pt(tip, 0.5)} ${pt(base, 0.5)}`, lit: true }, { d: `${pt(base, 0.5)} ${pt(tip, 0.5)} ${pt(base, 0.7)}`, lit: false });
  }
  return (
    <svg viewBox={inRows(dir) ? `0 0 ${u} 1` : `0 0 1 ${u}`} preserveAspectRatio="none">
      {shapes.map((s, i) => (
        <polygon key={i} points={s.d} fill={s.lit ? '#f4f8fa' : '#6d828d'} stroke="#263238" strokeWidth={0.03} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** a side's spikes, out of the slot in the wall up to the first crate of every line */
function SpikeWall({ s, n, dir }: { s: SpikesScene; n: number; dir: SpikeDir }) {
  const slot = 4.5;
  return (
    <>
      {spikeReach(n, s.boxes ?? CRATES, dir).map((far, line) => {
        if (far === 0) return null;
        const long = px(far, n) - slot;
        const thick = px(1, n) - WALL;
        const at = `${px(line, n)}%`;
        const style: CSSProperties = inRows(dir) ? { [dir]: `${slot}%`, top: at, width: `${long}%`, height: `${thick}%` } : { [dir]: `${slot}%`, left: at, height: `${long}%`, width: `${thick}%` };
        return (
          <span key={line} className={cx('lxspk-lane', `from-${dir}`)} style={style}>
            <Spears dir={dir} u={long / thick} />
          </span>
        );
      })}
    </>
  );
}

function Player({ s, n, seat }: { s: SpikesScene; n: number; seat: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [c, r] = s.at[seat];
  const lives = s.lives[seat];
  const way = s.path?.[seat];
  const alive = lives > 0;
  const gone = !!s.gone?.includes(seat);
  const won = !!s.won?.includes(seat);
  const red = alive && !gone ? sidesOf(s).filter((d) => reaches(s, d, [c, r])) : [];
  const mood: BandaMood = !alive ? 'out' : s.hit?.includes(seat) ? 'hurt' : won ? 'cheer' : red.length ? 'scared' : 'idle';
  // the face looks where the last step to a side went
  const turns = way?.slice(1).flatMap((p, i) => (Math.abs(p[0] - way[i][0]) > 0.1 ? [Math.sign(p[0] - way[i][0])] : [])) ?? [];
  const walk = way?.map((p) => p.join()).join(' ');

  // runs along the way it took
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !way || typeof el.animate !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const far = [0];
    for (let i = 1; i < way.length; i++) far.push(far[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
    const all = far[far.length - 1] || 1;
    const move = el.animate(
      way.map((p, i) => ({ left: `${px(p[0] + 0.5, n)}%`, top: `${px(p[1] + 0.5, n)}%`, offset: far[i] / all })),
      { duration: Math.min(2400, Math.max(600, all * 480)), fill: 'backwards' },
    );
    const stop = () => el.classList.remove('run');
    el.classList.add('run');
    move.onfinish = stop;
    return () => {
      move.cancel();
      stop();
    };
  }, [walk]);

  return (
    <div
      ref={ref}
      data-p={seat}
      className={cx('lxspk-p', !alive && 'ghost', gone && 'gone', mood === 'hurt' && 'hurt', c > n - 1.6 && 'at-right')}
      style={{ left: `${px(c + 0.5, n)}%`, top: `${px(r + 0.5, n)}%`, zIndex: 10 + Math.round(r * 10) + (seat ? 0 : 5), '--c': PARTY_COLORS[seat], '--face': turns[turns.length - 1] ?? 1 } as CSSProperties}
    >
      <i className="lxspk-shade" />
      <span className="lxspk-fig">
        <Banda seat={seat} mood={mood} />
      </span>
      {alive && !gone && (
        <span data-hearts={seat} className="lxspk-hp">
          {Array.from({ length: SPIKES_LIVES }, (_, i) => (
            <i key={i} className={cx(i >= lives && 'lost')}>
              ♥
            </i>
          ))}
        </span>
      )}
      <small className="lxspk-tag">
        {s.bots?.includes(seat) && '🤖 '}
        {NAMES[seat]}
      </small>
      {seat === 0 && red.length > 0 && <em className="lxspk-mine">{Math.min(...red.map((d) => s.warn![d]!))}</em>}
      <span className="lxspk-sign">{gone ? '🚪' : won ? '🏆' : !alive ? '👻' : ''}</span>
      <i data-side={seat} className="lxspk-side" />
      <i data-who={seat} className="lxspk-all" />
    </div>
  );
}

export function SpikesScenes({ scene: s }: { scene: SpikesScene }) {
  const n = s.size ?? 5;
  const boxes = s.boxes ?? CRATES;
  const sides = sidesOf(s);
  const isBox = (c: number, r: number) => boxes.some(([x, y]) => x === c && y === r);
  return (
    <div className="lxspk" role="img" aria-label="Arena">
      <div className="lxspk-in" style={{ '--n': n } as CSSProperties}>
        <i className="lxspk-slot" />
        <div className="lxspk-floor">
          {Array.from({ length: n * n }, (_, i) => {
            const c = i % n;
            const r = Math.floor(i / n);
            const open = sides.length > 0 && !isBox(c, r);
            const red = open && sides.some((d) => reaches(s, d, [c, r]));
            return <i key={i} data-sq={`${c},${r}`} className={cx('lxspk-sq', (c + r) % 2 === 1 && 'alt', red && 'red', open && !red && 'safe')} />;
          })}
        </div>
        {sides.map((d) => (
          <span key={d} data-wall={d} className={cx('lxspk-tips', `from-${d}`)}>
            {Array.from({ length: n }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        ))}
        {boxes.map(([c, r], i) => (
          <i key={i} data-box={`${c},${r}`} className={cx('lxspk-box', s.next && 'off')} style={place(n, c, r)}>
            <i />
          </i>
        ))}
        {s.next?.filter(([c, r]) => !isBox(c, r)).map(([c, r]) => <i key={`${c},${r}`} data-next={`${c},${r}`} className="lxspk-next" style={place(n, c, r)} />)}
        {s.out?.map((d) => <SpikeWall key={d} s={s} n={n} dir={d} />)}
        <div className="lxspk-men" key={s.key}>
          <svg className="lxspk-way" viewBox="0 0 100 100" aria-hidden>
            {Object.entries(s.path ?? {}).map(([seat, way]) => (
              <g key={seat} style={{ '--c': PARTY_COLORS[Number(seat)] } as CSSProperties}>
                <polyline points={way.map((p) => `${px(p[0] + 0.5, n)},${px(p[1] + 0.8, n)}`).join(' ')} />
                <circle cx={px(way[0][0] + 0.5, n)} cy={px(way[0][1] + 0.8, n)} r="1.7" />
              </g>
            ))}
          </svg>
          {s.at.map((_, seat) => (
            <Player key={seat} s={s} n={n} seat={seat} />
          ))}
        </div>
        {sides.map((d) => (
          <b key={d} data-count={d} className={cx('lxspk-count', `from-${d}`, s.warn![d]! % 1 > 0 && 'long')}>
            {s.warn![d]}
          </b>
        ))}
        {s.clock && <b className="lxspk-clock">{s.clock}</b>}
        {s.big && <b className="lxspk-big">{s.big}</b>}
        <i data-thumb className="lxspk-thumb" />
        {s.joy && (
          <span className="lxspk-joy" key={s.joy.join()} style={{ '--kx': s.joy[0], '--ky': s.joy[1] } as CSSProperties}>
            <i className="lxspk-knob" />
            {(s.joy[0] !== 0 || s.joy[1] !== 0) && <b>👆</b>}
          </span>
        )}
      </div>
    </div>
  );
}
