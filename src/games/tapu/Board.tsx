// Tapu island (Upright): one landmass of grass and beach on a lagoon, sunk tiles seen under water, gotis that hop, a crumbling sink
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { decoOf, GOTI_MARKS, grassClass, landClass, rc, tileShape, type TileShape } from './island';
import { tapuPawnArt } from './pawnArt';

export interface TapuTrail {
  seq: number;
  from: number;
  to: number;
  sunk: number | null;
  color: string;
}

/** a goti washed off the island (its player is out), shown once where it stood */
export interface TapuGone {
  key: string;
  seat: number;
  at: number;
}

interface Props {
  size: number;
  tiles: readonly boolean[];
  /** each seat's piece cell, -1 when off the board */
  pieces: readonly number[];
  /** each seat's colour */
  colors: readonly string[];
  /** each seat's pawn look (tapuLooks); Classic when missing */
  looks?: readonly string[];
  /** cells that glow as step targets */
  steps?: ReadonlySet<number>;
  /** tiles that may be sunk now */
  sinkable?: ReadonlySet<number>;
  /** cell → rival seats that could step there (small pips while I sink) */
  reach?: ReadonlyMap<number, number[]>;
  /** each seat's free moves, shown on the goti */
  moves?: readonly number[];
  /** whose goti is up (the player to move) */
  active?: number;
  /** my seat, for a ring on my goti */
  mine?: number;
  /** the winner's seat: crown and light */
  champ?: number;
  trail?: TapuTrail | null;
  /** play the crumbling sink on the trail's sunk tile */
  splash?: boolean;
  /** wait before the sink plays (ms), so the step lands first */
  splashDelay?: number;
  gone?: readonly TapuGone[];
  /** my live step, for the board's look */
  mode?: 'move' | 'sink' | null;
  mini?: boolean;
  onTap?: (cell: number) => void;
}

const Deco = ({ kind }: { kind: 'palm' | 'tuft' | 'shell' | 'pebble' }) => (
  <svg className={cx('tp-deco', kind)} viewBox="0 0 20 20" aria-hidden>
    {kind === 'palm' && (
      <>
        <ellipse className="shade" cx="11" cy="17" rx="6" ry="1.8" />
        <path className="trunk" d="M10.2 17c.4-3.6 0-7-1.4-10.4" />
        <path className="leaf" d="M8.8 6.6C6.5 4.4 3.6 4.6 1.6 6.6c2.5-.4 4.6.2 7.2 0Zm0 0c1.4-2.8 4.4-3.8 7.2-2.6-2.6.4-4.6 1.2-7.2 2.6Zm0 0c-2.6.6-4.4 2.6-4.8 5.4 1.4-2.2 2.8-3.6 4.8-5.4Zm0 0c2.6 0 4.8 1.6 5.6 4.4-1.6-1.8-3.4-3-5.6-4.4Zm0 0C8.2 4 9.4 1.8 11.6 1c-1.2 1.8-2 3.6-2.8 5.6Z" />
      </>
    )}
    {kind === 'tuft' && <path d="M4 17c1-5 2-8 3-10M9 17c0-5 1-9 2-12M13 17c0-4 2-7 4-8" />}
    {kind === 'shell' && <path d="M10 16 4 9a7 7 0 0 1 12 0Zm0 0V7m0 9L7 8.5m3 7.5 3-7.5" />}
    {kind === 'pebble' && (
      <>
        <ellipse cx="8" cy="12" rx="4" ry="2.8" />
        <ellipse cx="14" cy="14.5" rx="2.6" ry="1.9" />
      </>
    )}
  </svg>
);

/** a goti in a seat colour with its seat mark: round (Classic) or its player's pawn look */
export function TapuGoti({ seat, color, className, look }: { seat: number; color: string; className?: string; look?: string }) {
  const art = tapuPawnArt({ look, seat });
  return (
    <i className={cx('tp-goti', art && `tl-look tl-${look}`, className)} style={{ '--pc': color } as CSSProperties}>
      {art ?? (
        <svg viewBox="0 0 10 10" aria-hidden>
          <path d={GOTI_MARKS[seat % GOTI_MARKS.length]} />
        </svg>
      )}
    </i>
  );
}

/** a land tile: beach all over, grass on top inland, and its decoration */
const Land = ({ shape, deco, className }: { shape: TileShape; deco: ReturnType<typeof decoOf> | false; className?: string }) => (
  <span className={cx(landClass(shape), className)}>
    {!shape.coast && <i className={grassClass(shape)} />}
    {deco && <Deco kind={deco} />}
  </span>
);

/** footprints: where my goti can step */
const Foot = () => (
  <svg className="tp-foot" viewBox="0 0 24 24" aria-hidden>
    <path d="M8.5 3c1.7 0 2.6 2 2.6 4.4 0 2.6-1 4.6-2.6 4.6S6 10 6 7.4C6 5 6.8 3 8.5 3Zm-1.6 10.6h3.3l.2 2.4a1.9 1.9 0 0 1-3.8 0ZM15.5 7.5c1.7 0 2.5 2 2.5 4.4 0 2.6-1 4.6-2.5 4.6s-2.6-2-2.6-4.6c0-2.4.9-4.4 2.6-4.4Zm-1.6 10.6h3.3l.2 2.4a1.9 1.9 0 0 1-3.8 0Z" />
  </svg>
);

/** a cell: a real button while it can be tapped */
function Cell({ live, className, label, onClick, children }: { live: boolean; className: string; label: string; onClick?: () => void; children: ReactNode }) {
  if (live) {
    return (
      <button type="button" className={className} aria-label={label} onClick={onClick}>
        {children}
      </button>
    );
  }
  return (
    <div className={className} onClick={onClick}>
      {children}
    </div>
  );
}

export function TapuBoard(props: Props) {
  const { size, tiles, pieces, colors, looks, steps, sinkable, reach, moves, active = -1, mine = -1, champ = -1, trail, splash, splashDelay = 0, gone = [], mode, mini, onTap } = props;
  const cells = Array.from({ length: size * size }, (_, i) => i);
  const xy = (i: number) => [(i % size) + 0.5, Math.floor(i / size) + 0.5];
  const fresh = splash && trail && trail.sunk !== null ? trail.sunk : null;
  // the sunk tile's shape just before it went
  const before = fresh !== null ? tiles.map((t, i) => t || i === fresh) : null;
  return (
    <div className={cx('tp-sea', mini && 'mini', mode && `mode-${mode}`, champ >= 0 && 'won')} style={{ '--n': size } as CSSProperties}>
      <i className="tp-deep" aria-hidden />
      <div className="tp-layer tp-under" aria-hidden>
        {cells.map((i) =>
          tiles[i] ? (
            <i key={i} className={landClass(tileShape(tiles, size, i)).replace('tp-land', 'tp-shoal')} style={rc(i, size) as CSSProperties} />
          ) : (
            <i key={i} className={cx('tp-ghost', trail?.sunk === i && 'last')} style={{ ...rc(i, size), '--tc': trail?.color } as CSSProperties} />
          ),
        )}
      </div>
      <div className="tp-grid" role="group" aria-label={`Island ${size} × ${size}`}>
        {cells.map((i) => {
          const step = !!steps?.has(i);
          const sink = !!sinkable?.has(i);
          const live = !!onTap && (step || sink);
          const shape = tiles[i] ? tileShape(tiles, size, i) : null;
          const deco = shape && !mini ? decoOf(i, shape) : null;
          const pips = reach?.get(i);
          return (
            <Cell
              key={i}
              live={live}
              className={cx('tp-cell', shape ? 'tile' : 'water', step && 'step', sink && 'sink', trail && trail.from === i && 'was')}
              label={step ? 'Step here' : 'Sink this tile'}
              onClick={onTap ? () => onTap(i) : undefined}
            >
              {shape && <Land shape={shape} deco={deco} />}
              {step && <Foot />}
              {sink && (
                <svg className="tp-wave" viewBox="0 0 24 12" aria-hidden>
                  <path d="M2 8c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-3 5 0" />
                </svg>
              )}
              {pips && (
                <span className="tp-pips" aria-hidden>
                  {pips.map((s) => (
                    <i key={s} style={{ '--pc': colors[s] } as CSSProperties} />
                  ))}
                </span>
              )}
            </Cell>
          );
        })}
      </div>
      <div className="tp-layer tp-fx" aria-hidden>
        {trail && trail.from >= 0 && (
          <svg className="tp-trail" viewBox={`0 0 ${size} ${size}`}>
            <line key={`l${trail.seq}`} x1={xy(trail.from)[0]} y1={xy(trail.from)[1]} x2={xy(trail.to)[0]} y2={xy(trail.to)[1]} stroke={trail.color} className="tp-trail-line" />
            <circle cx={xy(trail.from)[0]} cy={xy(trail.from)[1]} r={0.13} fill={trail.color} className="tp-trail-dot" />
          </svg>
        )}
        {fresh !== null && before && trail && (
          <div key={`f${trail.seq}`} className="tp-sinkfx" style={{ ...rc(fresh, size), '--delay': `${splashDelay}ms`, '--tc': trail.color } as CSSProperties}>
            <span className="tp-sinking">
              <Land shape={tileShape(before, size, fresh)} deco={false} />
              <svg className="tp-crack" viewBox="0 0 20 20">
                <path d="M10 2 9 7l3 2-2 4 1 5M9 7 5 6M12 9l4-1M10 13l-4 2" />
              </svg>
            </span>
            <i className="tp-splash" />
            <i className="tp-splash two" />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <i key={k} className="tp-drop" style={{ '--a': `${k * 60 + 20}deg` } as CSSProperties} />
            ))}
            <i className="tp-bubble" />
            <i className="tp-bubble b2" />
          </div>
        )}
        {gone.map((g) => (
          <div key={g.key} className="tp-gone" style={rc(g.at, size) as CSSProperties}>
            <i className="tp-splash" />
            <TapuGoti seat={g.seat} color={colors[g.seat] ?? '#fff'} look={looks?.[g.seat]} />
          </div>
        ))}
      </div>
      <div className="tp-layer tp-pieces">
        {pieces.map((at, seat) =>
          at < 0 ? null : (
            <div
              key={seat}
              className={cx('tp-piece', seat === active && 'active', seat === mine && 'mine', seat === champ && 'champ', moves && moves[seat] <= 2 && 'danger')}
              style={{ ...rc(at, size), '--pc': colors[seat] } as CSSProperties}
              aria-label={`Piece ${seat + 1}`}
            >
              {seat === champ && <i className="tp-rays" />}
              {seat === active && <i className="tp-halo" />}
              <TapuGoti key={trail && at === trail.to ? trail.seq : 0} seat={seat} color={colors[seat] ?? '#fff'} look={looks?.[seat]} />
              {seat === champ && (
                <svg className="tp-crown" viewBox="0 0 24 16" aria-hidden>
                  <path d="M2 14 1 4l6 4 5-7 5 7 6-4-1 10Z" />
                </svg>
              )}
              {moves && seat !== champ && <b className="tp-badge">{moves[seat]}</b>}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
