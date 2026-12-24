// Navakankari's sample board: the game's own lines, cups and gotis on a small wooden board. Every goti put, moved or taken goes through the game's own rules (an impossible one throws)
import '../../styles/learn-nava.css';
import type { CSSProperties } from 'react';
import { BoardInlay, CoinShape, Cup, NavaDefs } from '../../games/nava/NavaArt';
import { cx } from '../../lib/cards';
import { NAVA_GOTIS, NAVA_POINTS, navaMillsAt, navaMoves, navaRemovable, navaXY } from '../../types';

/** points go from A1 (top left) to G7: A1 D1 G1, B2 D2 F2, C3 D3 E3 … */
const nameOf = (p: number) => {
  const [x, y] = navaXY(p);
  return `${String.fromCharCode(65 + x)}${y + 1}`;
};
const POINTS = Array.from({ length: NAVA_POINTS }, (_, p) => nameOf(p));
const at = (name: string): number => {
  const p = POINTS.indexOf(name);
  if (p < 0) throw new Error(`${name} is not a point of the board`);
  return p;
};
const list = (names: string) => names.split(' ').filter(Boolean).map(at);
/** a list with one entry changed */
const put = <T,>(all: T[], i: number, value: T): T[] => all.map((x, k) => (k === i ? value : x));

type Mode = 'place' | 'slide' | 'fly' | 'take';

export interface NavaScene {
  /** whose goti stands on each point: -1 empty, 0 yours, 1 Asha's */
  cells: number[];
  /** a name for the goti on each point, so that it slides when it moves */
  ids: string[];
  /** gotis still to put on the board, and gotis lost */
  hand: number[];
  lost: number[];
  /** the word in the middle: what the player to move does */
  mode?: Mode;
  /** the lines just made, in gold */
  gold?: number[][];
  /** the last ways of gotis */
  ways?: [from: number, to: number][];
  /** green rings: gotis that can move, or empty points to go to; `fly` in blue */
  ring?: number[];
  /** the goti in your fingers */
  picked?: number;
  /** may be taken (red), may not (shield), was just taken */
  risk?: number[];
  safe?: number[];
  gone?: number;
  /** drawn to explain: good lines and no lines */
  good?: number[][];
  bad?: number[][];
  /** the case it belongs to: a new case starts with the gotis in place */
  key?: string;
}

/** the selector of a point */
export const pt = (name: string): string => `[data-p="${name}"]`;
export const pts = (names: string): string[] => names.split(' ').map(pt);

/** a board: your gotis, Asha's gotis, and how many each still has to put */
export function board(yours: string, hers: string, hand: [number, number] = [0, 0], more: Partial<NavaScene> = {}): NavaScene {
  const cells = Array(NAVA_POINTS).fill(-1) as number[];
  const ids = Array(NAVA_POINTS).fill('') as string[];
  [yours, hers].forEach((names, seat) =>
    list(names).forEach((p, i) => {
      if (cells[p] >= 0) throw new Error(`two gotis on ${POINTS[p]}`);
      cells[p] = seat;
      ids[p] = `${seat}-${i}`;
    }),
  );
  const lost = [0, 1].map((seat) => NAVA_GOTIS - hand[seat] - cells.filter((c) => c === seat).length);
  if (lost.some((n) => n < 0)) throw new Error('more than 9 gotis');
  return { cells, ids, hand, lost, ...more };
}

const count = (s: NavaScene, seat: number) => s.cells.filter((c) => c === seat).length;
/** gotis left (on the board and still to put), and gotis still to put */
export const left = (s: NavaScene): number[] => [0, 1].map((seat) => count(s, seat) + s.hand[seat]);

/** what belongs to one picture only */
const FRESH: Partial<NavaScene> = { mode: undefined, gold: undefined, ways: undefined, ring: undefined, picked: undefined, risk: undefined, safe: undefined, gone: undefined, good: undefined, bad: undefined };

/** a new line: the other player's gotis that may be taken, and those that may not */
function taking(s: NavaScene, seat: number, to: number): Partial<NavaScene> {
  const gold = navaMillsAt(s.cells, to);
  if (!gold.length) return {};
  const risk = navaRemovable(s.cells, 1 - seat);
  return { gold, risk, safe: s.cells.flatMap((c, p) => (c === 1 - seat && !risk.includes(p) ? [p] : [])), mode: 'take' };
}

/** a player puts a goti on an empty point */
export function place(s: NavaScene, seat: number, name: string, more: Partial<NavaScene> = {}): NavaScene {
  const p = at(name);
  if (s.cells[p] >= 0 || s.hand[seat] < 1) throw new Error(`no goti can be put on ${name}`);
  const next = { ...s, ...FRESH, cells: put(s.cells, p, seat), ids: put(s.ids, p, `${seat}-h${s.hand[seat]}`), hand: put(s.hand, seat, s.hand[seat] - 1) };
  return { ...next, ...taking(next, seat, p), ...more };
}

/** a player's goti goes to a next point, or anywhere with 3 left when flying is on */
export function slide(s: NavaScene, seat: number, from: string, to: string, more: Partial<NavaScene> = {}, flying = true): NavaScene {
  const a = at(from);
  const b = at(to);
  if (s.hand[seat] || !targets(s, seat, a, flying).includes(b)) throw new Error(`no goti can go from ${from} to ${to}`);
  const next = { ...s, ...FRESH, ways: [[a, b]] as [number, number][], cells: put(put(s.cells, a, -1), b, seat), ids: put(put(s.ids, a, ''), b, s.ids[a]) };
  return { ...next, ...taking(next, seat, b), ...more };
}

/** after a line: a player takes one of the other's gotis */
export function take(s: NavaScene, seat: number, name: string, more: Partial<NavaScene> = {}): NavaScene {
  const p = at(name);
  if (!s.gold || !navaRemovable(s.cells, 1 - seat).includes(p)) throw new Error(`${name} cannot be taken`);
  return { ...s, ...FRESH, cells: put(s.cells, p, -1), ids: put(s.ids, p, ''), lost: put(s.lost, 1 - seat, s.lost[1 - seat] + 1), gone: p, ...more };
}

const flies = (s: NavaScene, seat: number, flying: boolean) => flying && s.hand[seat] === 0 && count(s, seat) === 3;
/** where a goti may go */
const targets = (s: NavaScene, seat: number, from: number, flying: boolean) => navaMoves(s.cells, seat, flies(s, seat, flying)).filter((m) => m[0] === from).map((m) => m[1]);

/** your turn: rings on the gotis that can move */
export function movable(s: NavaScene, seat = 0, flying = true): NavaScene {
  return { ...s, ...FRESH, mode: flies(s, seat, flying) ? 'fly' : 'slide', ring: [...new Set(navaMoves(s.cells, seat, flies(s, seat, flying)).map((m) => m[0]))] };
}
/** a goti is picked: rings on the points where it may go */
export function pick(s: NavaScene, name: string, seat = 0, flying = true): NavaScene {
  return { ...s, ...FRESH, mode: flies(s, seat, flying) ? 'fly' : 'slide', picked: at(name), ring: targets(s, seat, at(name), flying) };
}
/** your turn to put a goti: rings on all empty points */
export const placeable = (s: NavaScene): NavaScene => ({ ...s, ...FRESH, mode: 'place', ring: s.cells.flatMap((c, p) => (c < 0 ? [p] : [])) });
/** lines drawn to explain */
export const lines = (...names: string[]): number[][] => names.map(list);

const XY = (p: number) => {
  const [x, y] = navaXY(p);
  return { x: x + 0.5, y: y + 0.5 };
};
/** the real board's words (the zero-width space gives "Place" its own Hindi: in a cup it is a rank) */
const WORDS: Record<Mode, string> = { place: 'Place\u200b', slide: 'Slide', fly: 'Fly', take: 'Take' };

/** a bar behind the points of a line */
function Bar({ m, className }: { m: number[]; className: string }) {
  return <polyline className={className} points={m.map((p) => `${XY(p).x},${XY(p).y}`).join(' ')} />;
}

/** the way of the last goti: along the line, or in a bow when it flew */
function Way({ from, to }: { from: number; to: number }) {
  const a = XY(from);
  const b = XY(to);
  const far = Math.hypot(b.x - a.x, b.y - a.y);
  const side = navaMoves(put(Array(NAVA_POINTS).fill(-1) as number[], from, 0), 0, false).some((m) => m[1] === to) ? 0 : 0.22;
  // the bow leans to the middle of the board, so it stays on it
  const lean = ((a.x + b.x) / 2 - 3.5) * (b.y - a.y) - ((a.y + b.y) / 2 - 3.5) * (b.x - a.x) > 0 ? -1 : 1;
  const mid = { x: (a.x + b.x) / 2 + (b.y - a.y) * side * lean, y: (a.y + b.y) / 2 - (b.x - a.x) * side * lean };
  const turn = Math.atan2(b.y - mid.y, b.x - mid.x);
  const tip = { x: b.x - Math.cos(turn) * 0.46, y: b.y - Math.sin(turn) * 0.46 };
  const wing = (d: number) => `${tip.x - Math.cos(turn + d) * 0.3} ${tip.y - Math.sin(turn + d) * 0.3}`;
  return (
    <g className={cx('lxnav-way', side > 0 && 'fly')}>
      <circle cx={a.x} cy={a.y} r="0.34" />
      <path d={`M${a.x} ${a.y}Q${mid.x} ${mid.y} ${far > 1 ? tip.x : b.x} ${far > 1 ? tip.y : b.y}`} />
      {far > 1 && <path className="tip" d={`M${wing(0.5)}L${tip.x} ${tip.y}L${wing(-0.5)}`} />}
    </g>
  );
}

const place3 = (p: number): CSSProperties => ({ transform: `translate(${XY(p).x}px, ${XY(p).y}px)` });

/** a goti in its player's colour */
const Goti = ({ seat }: { seat: number }) => (
  <g transform="scale(0.0092)">
    <CoinShape seat={seat} />
  </g>
);

export function NavaScenes({ scene: s }: { scene: NavaScene }) {
  const gotis = s.cells.flatMap((seat, p) => (seat < 0 ? [] : [{ id: s.ids[p], seat, p }])).sort((a, b) => (a.id < b.id ? -1 : 1));
  const blue = s.mode === 'fly';
  return (
    <div className="lxnav">
      <NavaDefs />
      <svg key={s.key} className="lxnav-svg" viewBox="-0.3 -0.3 7.6 7.6" role="img" aria-label="Example board">
        <rect className="lxnav-frame" x="-0.3" y="-0.3" width="7.6" height="7.6" rx="0.3" />
        {['M-0.18 0.6V-0.18H0.6', 'M7.18 0.6V-0.18H6.4', 'M-0.18 6.4V7.18H0.6', 'M7.18 6.4V7.18H6.4'].map((d) => (
          <path key={d} className="lxnav-brass" d={d} />
        ))}
        <rect className="lxnav-face" x="-0.02" y="-0.02" width="7.04" height="7.04" rx="0.12" />
        <BoardInlay />
        {s.good?.map((m) => <Bar key={m.join()} m={m} className="lxnav-bar" />)}
        {s.bad?.map((m) => <Bar key={m.join()} m={m} className="lxnav-bar no" />)}
        {POINTS.map((name, p) => (
          <Cup key={name} {...XY(p)} />
        ))}
        {s.gold?.map((m) => <Bar key={m.join()} m={m} className="lxnav-bar" />)}
        {s.ways?.map((w) => <Way key={w.join()} from={w[0]} to={w[1]} />)}
        {s.ring?.map((p) => (s.cells[p] < 0 ? <circle key={p} className={cx('lxnav-ring', blue && 'fly')} cx={XY(p).x} cy={XY(p).y} r="0.32" /> : null))}
        {gotis.map((g) => (
          <g key={g.id} className={cx('lxnav-goti', s.picked === g.p && 'picked')} style={place3(g.p)}>
            {s.ring?.includes(g.p) && <circle className={cx('lxnav-ring', blue && 'fly')} r="0.48" />}
            {s.picked === g.p && <circle className="lxnav-ring gold" r="0.5" />}
            {s.risk?.includes(g.p) && <circle className="lxnav-risk" r="0.49" />}
            <Goti seat={g.seat} />
            {s.safe?.includes(g.p) && <path className="lxnav-shield" d="M0 -0.24Q0.12 -0.15 0.22 -0.15V0.03Q0.2 0.2 0 0.28Q-0.2 0.2 -0.22 0.03V-0.15Q-0.12 -0.15 0 -0.24Z" />}
          </g>
        ))}
        {s.mode && (
          <g className={cx('lxnav-medal', s.mode)} transform="translate(3.5 3.5)">
            <circle r="0.6" />
            <text transform="scale(0.01)" y="11">
              {WORDS[s.mode]}
            </text>
          </g>
        )}
        {s.gone !== undefined && (
          <g className="lxnav-gone" style={place3(s.gone)}>
            <circle r="0.4" />
            <path d="M-0.2 -0.2L0.2 0.2M0.2 -0.2L-0.2 0.2" />
          </g>
        )}
        {POINTS.map((name, p) => (
          <rect key={name} data-p={name} x={XY(p).x - 0.47} y={XY(p).y - 0.47} width="0.94" height="0.94" fill="none" />
        ))}
      </svg>
    </div>
  );
}
