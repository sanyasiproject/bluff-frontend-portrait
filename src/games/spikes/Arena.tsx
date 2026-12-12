import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { SpikeDir, SpikeWarning } from '../../types';
import { across, cellHit, cellShadow, G, GRID, type Box } from './geometry';
import { Launcher, SpikeWall } from './Walls';
import { Banda, type BandaMood } from './Banda';
import '../../styles/spikes-banda.css';

// The arena: a stone temple floor with thick walls round it where the spikes hide; crates, warnings, strikes and players on top


export interface Token {
  id: string;
  /** centre in arena units (0..size), y down */
  x: number;
  y: number;
  /** running: a little bob */
  moving: boolean;
  /** -1 facing left, 1 right */
  face: number;
  color: string;
  initial: string;
  /** shown on the tag under the character */
  name: string;
  lives: number;
  me: boolean;
  ghost: boolean;
  /** blinking after a hit */
  safe: boolean;
  /** bumps each time they're hit, for the broken-heart pop */
  hits: number;
  /** I'm standing where a warned wall reaches: seconds left, else null */
  danger: number | null;
  /** seat order, for the hat shape */
  seat?: number;
  /** the player's figure look (figureLooks); Classic when missing */
  look?: string;
  /** running speed, 0..1 of full speed */
  speed?: number;
  /** standing where a warned wall reaches: hands up */
  scared?: boolean;
}

const moodOf = (t: Token): BandaMood => (t.ghost ? 'out' : t.safe ? 'hurt' : t.scared || t.danger !== null ? 'scared' : t.moving ? 'run' : 'idle');
/** stride time from speed, in three steps so the legs don't stutter as it changes */
const strideOf = (speed = 1) => [0.46, 0.36, 0.28][Math.min(2, Math.floor(speed * 3))];
export interface StrikeFx { id: number; dir: SpikeDir }

export function Arena({
  size,
  now,
  boxes,
  reach,
  warnings,
  strikes,
  tokens,
  boxesNext,
  boxesAt,
  peek,
}: {
  size: number;
  now: number;
  boxes: Box[];
  /** a crate shift on the way: boxesNext[i] is where boxes[i] lands at boxesAt (server ms) */
  boxesNext?: Box[];
  boxesAt?: number;
  /** pressing the stick: show name tags on big arenas */
  peek?: boolean;
  reach: Record<SpikeDir, number[]>;
  warnings: SpikeWarning[];
  strikes: StrikeFx[];
  tokens: Token[];
}) {
  const cell = GRID / size;
  // ghost outlines where crates will land, with how much of the 2 s warning is left
  const shiftLeft = boxesNext && boxesAt ? Math.max(0, boxesAt - now) : 0;
  const ghosts = boxesNext && shiftLeft > 0 ? boxesNext.filter(([c, r], i) => !boxes[i] || boxes[i][0] !== c || boxes[i][1] !== r) : [];
  const live = warnings.filter((w) => w.strikeAt > now);
  const isBox = new Set(boxes.map(([c, r]) => `${c},${r}`));
  // how hot each square is (0 safe .. 1 about to be hit), and which squares hide in a crate's shadow
  const heat = new Map<number, number>();
  const shade = new Set<number>();
  for (const w of live) {
    const u = Math.min(1, Math.max(0.15, 1 - (w.strikeAt - now) / Math.max(1, w.strikeAt - w.warnAt)));
    for (let r = 0; r < size; r++)
      for (let c = 0; c < size; c++) {
        if (isBox.has(`${c},${r}`)) continue;
        const i = r * size + c;
        if (cellHit(c, r, w.dir, reach[w.dir], size)) heat.set(i, Math.max(heat.get(i) ?? 0, u));
        else if (cellShadow(c, r, w.dir, reach[w.dir], size)) shade.add(i);
      }
  }
  // crates a strike just slammed into, for the thud
  const thud = new Map<string, number>();
  for (const s of strikes)
    reach[s.dir].forEach((len, line) => {
      if (len >= size) return;
      const c = across(s.dir) ? (s.dir === 'left' ? len : size - 1 - len) : line;
      const r = across(s.dir) ? line : s.dir === 'top' ? len : size - 1 - len;
      thud.set(`${c},${r}`, s.id);
    });

  return (
    <div className={cx('sp-arena', live.length > 0 && 'alarm', size >= 8 && 'big', size >= 10 && 'tiny', peek && 'peek', ghosts.length > 0 && 'shifting')} style={{ '--n': size } as CSSProperties}>
      <div className="sp-floor">
        <span className="sp-slots" aria-hidden />
      </div>
      <div className="sp-grid">
        {Array.from({ length: size * size }, (_, i) => {
          const h = heat.get(i);
          return (
            <span
              key={i}
              className={cx('sp-cell', (i + Math.floor(i / size)) % 2 && 'alt', h !== undefined && 'warn', h === undefined && shade.has(i) && 'shade')}
              style={h !== undefined ? ({ '--heat': h } as CSSProperties) : undefined}
            />
          );
        })}
      </div>
      {/* crates: placed in arena units like the players and the walls, so what you see is what blocks */}
      <div className="sp-crates" aria-hidden>
        {/* keyed by index so a shift slides each crate from its old square to its new one */}
        {boxes.map(([c, r], i) => {
          const hit = thud.get(`${c},${r}`);
          return (
            <span key={i} className="sp-crate-slot" style={{ left: `${G}%`, top: `${G}%`, width: `${cell}%`, height: `${cell}%`, transform: `translate(${c * 100}%, ${r * 100}%)` }}>
              <span key={hit ?? 'still'} className={cx('sp-crate', hit !== undefined && 'thud')}>
                <i />
              </span>
            </span>
          );
        })}
        {ghosts.map(([c, r]) => (
          <span key={`g${c},${r}`} className="sp-ghost-slot" style={{ left: `${G + c * cell}%`, top: `${G + r * cell}%`, width: `${cell}%`, height: `${cell}%` }}>
            <span className="sp-ghost">
              <b>{Math.ceil(shiftLeft / 1000)}</b>
              <i style={{ transform: `scaleX(${Math.min(1, shiftLeft / 2000)})` }} />
            </span>
          </span>
        ))}
      </div>

      {live.map((w) => (
        <Launcher key={w.id} w={w} now={now} size={size} />
      ))}

      {tokens.map((t) => {
        return (
          <div
            key={t.id}
            className={cx('sp-token', t.me && 'me', t.ghost && 'ghost', t.safe && 'safe', t.moving && !t.ghost && 'run')}
            style={{ '--pc': t.color, '--face': t.face, '--stride': `${strideOf(t.speed)}s`, left: `${G}%`, top: `${G}%`, width: `${cell}%`, height: `${cell}%`, transform: `translate(${(t.x - 0.5) * 100}%, ${(t.y - 0.5) * 100}%)` } as CSSProperties}
          >
            <span className="sp-shadow" aria-hidden />
            <span className="sp-fig">
              <Banda seat={t.seat ?? 0} look={t.look} mood={moodOf(t)} color={t.color} />
            </span>
            {t.danger !== null && (
              <span key={t.danger} className="sp-danger" aria-hidden>
                {t.danger}
              </span>
            )}
            {t.hits > 0 && (
              <span key={t.hits} className="sp-ouch">
                💔
              </span>
            )}
          </div>
        );
      })}

      {strikes.map((s) => (
        <SpikeWall key={s.id} id={s.id} dir={s.dir} reach={reach[s.dir]} size={size} />
      ))}

      {/* hearts and name tags ride their own layer above the spike walls, so a wall never hides who is who */}
      {tokens.map((t) => {
        return (
          <div
            key={t.id}
            className={cx('sp-token', 'sp-label', t.me && 'me', t.ghost && 'ghost')}
            style={{ '--pc': t.color, left: `${G}%`, top: `${G}%`, width: `${cell}%`, height: `${cell}%`, transform: `translate(${(t.x - 0.5) * 100}%, ${(t.y - 0.5) * 100}%)` } as CSSProperties}
            aria-hidden={t.ghost || undefined}
          >
            {!t.ghost && (
              <span className="sp-lives" aria-hidden>
                {'❤'.repeat(Math.max(0, t.lives))}
              </span>
            )}
            <span className="sp-tag" data-no-translate>
              {t.me ? 'You' : t.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
