// Tapu's sample island: 5 by 5 tiles that look like the game's own; steps, sinks and who is out follow the game's own rules (tapuMoves, tapuSinkable). An impossible move throws
import '../../styles/learn-tapu.css';
import type { CSSProperties } from 'react';
import { GOTI_MARKS, grassClass, landClass, movesBySeat, rc, tileShape } from '../../games/tapu/island';
import { cx } from '../../lib/cards';
import { PARTY_COLORS_8, tapuMoves, tapuSinkable, tapuSizeOf, tapuStarts } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmk';

export interface TapuScene {
  size: number;
  /** true while the tile is there */
  tiles: boolean[];
  /** each player's tile, -1 when out */
  pieces: number[];
  /** footprints: where this player may step */
  foot?: number;
  /** the tiles this player may step to, counted 1, 2, 3 */
  nums?: number;
  /** blue edges: every tile that may sink now */
  sink?: boolean;
  /** red crosses: not here */
  no?: string[];
  /** the number of free tiles on each goti */
  count?: boolean;
  /** dots in each player's colour on the land they can still reach */
  land?: boolean;
  /** the turn just played: the step, and the tile that sank */
  trail?: { seat: number; from: number; to: number };
  sunk?: { seat: number; at: number };
  /** who went out just now, and where they stood */
  gone?: { seat: number; at: number }[];
  /** the winner */
  champ?: number;
  /** the position it began with: a new one is not a move, so nobody slides there */
  key?: string;
}

const N = 5;
const at = (name: string, size = N) => (Number(name.slice(1)) - 1) * size + name.charCodeAt(0) - 65;
const nameOf = (i: number, size: number) => `${String.fromCharCode(65 + (i % size))}${Math.floor(i / size) + 1}`;

/** the selectors of a tile ("C3"), of a player's goti and of the number on it */
export const tile = (name: string): string => `[data-t="${name}"]`;
export const goti = (seat: number): string => `[data-g="${seat}"]`;
export const badge = (seat: number): string => `[data-b="${seat}"]`;
/** where a sign goes: the upper left corner of a tile, clear of the finger, or under a goti */
export const sign = (name: string): string => `[data-top="${name}"]`;
export const under = (seat: number): string => `[data-u="${seat}"]`;

/** an island as you see it: "o" land, "." water, "y" you, "a" Asha, "r" Ravi, "m" Meera */
export function isle(map: string, more: Partial<TapuScene> = {}): TapuScene {
  const cells = map.trim().split(/\s+/);
  const pieces = [...LETTERS].map((c) => cells.indexOf(c));
  while (pieces[pieces.length - 1] < 0) pieces.pop();
  return { size: Math.sqrt(cells.length), tiles: cells.map((c) => c !== '.'), pieces, key: cells.join(''), ...more };
}

/** the island as a real game starts with this many players */
export function realIsle(players: number, picked = 7, more: Partial<TapuScene> = {}): TapuScene {
  const size = tapuSizeOf(picked, players);
  return { size, tiles: Array<boolean>(size * size).fill(true), pieces: tapuStarts(size, players), key: `${size}-${players}`, ...more };
}

/** the same island without its marks */
const plain = ({ size, tiles, pieces, count, key }: TapuScene): TapuScene => ({ size, tiles, pieces, count, key });

/** part 1 of a turn: the goti steps */
export function step(s: TapuScene, seat: number, to: string): TapuScene {
  const from = s.pieces[seat];
  if (!tapuMoves(s.tiles, s.pieces, s.size, from).includes(at(to, s.size))) throw new Error(`seat ${seat} cannot step to ${to}`);
  return { ...plain(s), pieces: s.pieces.map((p, i) => (i === seat ? at(to, s.size) : p)), trail: { seat, from, to: at(to, s.size) } };
}

/** part 2: a tile sinks */
export function sink(s: TapuScene, seat: number, name: string): TapuScene {
  const gone = at(name, s.size);
  if (!tapuSinkable(s.tiles, s.pieces).includes(gone)) throw new Error(`${name} cannot sink`);
  return { ...plain(s), tiles: s.tiles.map((t, i) => t && i !== gone), sunk: { seat, at: gone } };
}

/** a goti goes off the island, its tile stays; `stuck`: only when it has no tile to step to */
export function out(s: TapuScene, seat: number, stuck = true): TapuScene {
  if (stuck && free(s)[seat] > 0) throw new Error(`seat ${seat} can still step`);
  return { ...plain(s), pieces: s.pieces.map((p, i) => (i === seat ? -1 : p)), gone: [...(s.gone ?? []), { seat, at: s.pieces[seat] }] };
}

/** how many tiles each player can step to now */
export const free = (s: TapuScene): number[] => movesBySeat(s.tiles, s.pieces, s.size);

/** all the land a player can still walk to (gotis are not in the way for long) */
export function reach(s: TapuScene, seat: number): number[] {
  const seen = new Set([s.pieces[seat]]);
  for (const i of seen) for (const j of tapuMoves(s.tiles, [], s.size, i)) seen.add(j);
  return [...seen].filter((i) => !s.pieces.includes(i));
}

const Foot = () => (
  <svg className="lxtap-foot" viewBox="0 0 24 24" aria-hidden>
    <path d="M8.5 3c1.7 0 2.6 2 2.6 4.4 0 2.6-1 4.6-2.6 4.6S6 10 6 7.4C6 5 6.8 3 8.5 3Zm-1.6 10.6h3.3l.2 2.4a1.9 1.9 0 0 1-3.8 0ZM15.5 7.5c1.7 0 2.5 2 2.5 4.4 0 2.6-1 4.6-2.5 4.6s-2.6-2-2.6-4.6c0-2.4.9-4.4 2.6-4.4Zm-1.6 10.6h3.3l.2 2.4a1.9 1.9 0 0 1-3.8 0Z" />
  </svg>
);

/** a tile of land: beach, with grass on top where land is all round it */
function Land({ tiles, size, i, className }: { tiles: boolean[]; size: number; i: number; className?: string }) {
  const shape = tileShape(tiles, size, i);
  return (
    <span className={cx(landClass(shape).replace('tp-land', 'lxtap-land'), className)}>
      {!shape.coast && <i className={grassClass(shape).replace('tp-grass', 'lxtap-grass')} />}
    </span>
  );
}

const Goti = ({ seat }: { seat: number }) => (
  <i className="lxtap-goti">
    <svg viewBox="0 0 10 10" aria-hidden>
      <path d={GOTI_MARKS[seat]} />
    </svg>
  </i>
);

export function TapuScenes({ scene: s }: { scene: TapuScene }) {
  const all = s.tiles.map((_, i) => i);
  const place = (i: number, more?: object) => ({ ...rc(i, s.size), ...more }) as CSSProperties;
  const color = (seat: number) => ({ '--pc': PARTY_COLORS_8[seat] });
  const seat = s.foot ?? s.nums;
  const steps = seat === undefined ? [] : tapuMoves(s.tiles, s.pieces, s.size, s.pieces[seat]);
  const sinks = new Set(s.sink ? tapuSinkable(s.tiles, s.pieces) : []);
  const lands = s.land ? s.pieces.map((p, i) => new Set(p < 0 ? [] : reach(s, i))) : [];
  const moves = free(s);
  const mid = (i: number) => [(i % s.size) + 0.5, Math.floor(i / s.size) + 0.5];
  const before = s.sunk ? s.tiles.map((t, i) => t || i === s.sunk!.at) : [];
  return (
    <div key={s.key} className="lxtap" role="img" aria-label="Tapu" style={{ '--n': s.size } as CSSProperties}>
      <div className="lxtap-in">
        {all.map((i) =>
          s.tiles[i] ? (
            <i key={i} className={landClass(tileShape(s.tiles, s.size, i)).replace('tp-land', 'lxtap-shoal')} style={place(i)} />
          ) : (
            <i key={i} className={cx('lxtap-ghost', s.sunk?.at === i && 'last')} style={place(i, s.sunk && color(s.sunk.seat))} />
          ),
        )}
        {all.map((i) => {
          const name = nameOf(i, s.size);
          const k = steps.indexOf(i);
          const owner = lands.findIndex((l) => l.has(i));
          return (
            <div key={i} data-t={name} className={cx('lxtap-tile', sinks.has(i) && 'sink')} style={place(i, seat === undefined ? undefined : color(seat))}>
              {s.tiles[i] && <Land tiles={s.tiles} size={s.size} i={i} />}
              {k >= 0 && <span className="lxtap-step">{s.nums === undefined ? <Foot /> : <b>{k + 1}</b>}</span>}
              {sinks.has(i) && (
                <svg className="lxtap-wave" viewBox="0 0 24 12" aria-hidden>
                  <path d="M2 8c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-3 5 0" />
                </svg>
              )}
              {owner >= 0 && <i className="lxtap-dot" style={color(owner) as CSSProperties} />}
              <i className="lxtap-sign" data-top={name} />
            </div>
          );
        })}
        {s.sunk && (
          <div key={`s${s.sunk.at}`} className="lxtap-tile lxtap-sinking" style={place(s.sunk.at)}>
            <Land tiles={before} size={s.size} i={s.sunk.at} />
          </div>
        )}
        {s.trail && (
          <svg className="lxtap-trail" viewBox={`0 0 ${s.size} ${s.size}`} style={color(s.trail.seat) as CSSProperties} aria-hidden>
            <line x1={mid(s.trail.from)[0]} y1={mid(s.trail.from)[1]} x2={mid(s.trail.to)[0]} y2={mid(s.trail.to)[1]} />
            <circle cx={mid(s.trail.from)[0]} cy={mid(s.trail.from)[1]} r={0.13} />
          </svg>
        )}
        {s.gone?.map((g) => (
          <div key={`g${g.seat}`} className="lxtap-tile lxtap-gone" style={place(g.at, color(g.seat))}>
            <Goti seat={g.seat} />
          </div>
        ))}
        {s.pieces.map((p, i) =>
          p < 0 ? null : (
            <div key={`p${i}`} data-g={i} className={cx('lxtap-piece', i === 0 && 'mine', i === s.champ && 'champ')} style={place(p, color(i))}>
              <Goti seat={i} />
              <i className="lxtap-sign under" data-u={i} />
              {i === s.champ && (
                <svg className="lxtap-crown" viewBox="0 0 24 16" aria-hidden>
                  <path d="M2 14 1 4l6 4 5-7 5 7 6-4-1 10Z" />
                </svg>
              )}
              {s.count && i !== s.champ && (
                <b data-b={i} className={cx('lxtap-badge', moves[i] <= 2 && 'low')}>
                  {moves[i]}
                </b>
              )}
            </div>
          ),
        )}
        {s.no?.map((name) => (
          <span key={name} className={cx('lxtap-tile lxtap-no', s.pieces.includes(at(name, s.size)) && 'on')} style={place(at(name, s.size))} aria-hidden>
            <b>✕</b>
          </span>
        ))}
      </div>
    </div>
  );
}
