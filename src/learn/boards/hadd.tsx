// Hadd's sample field: 4 by 4 squares, drawn by the game's own board; every turn and every point comes from the game's own rules (haddResolve, haddScores)
import type { CSSProperties } from 'react';
import { haddColor, initialOf } from '../../games/hadd/bits';
import { HaddBoard, type HaddFx } from '../../games/hadd/HaddBoard';
import { contestMate, contestTeamIndex, contestTeamSums, HADD_SIZE, haddReach, haddResolve, haddScores, haddStarts } from '../../types';
import type { LearnPop } from '../types';

const N = 4;
/** sacks of grain, A1 to D4 */
const SACKS = [3, 2, 4, 2, 5, 2, 4, 3, 4, 1, 5, 3, 2, 3, 1, 4];
export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmk';

export interface HaddScene {
  size: number;
  sacks: number[];
  /** whose square (seat, -1 nobody's), its level, and where each piece stands */
  owner: number[];
  level: number[];
  pos: number[];
  /** 2 vs 2: you and Ravi, Asha and Meera */
  teams?: boolean;
  /** gold squares: where you may go */
  reach?: boolean;
  /** your pick, locked in but not played yet */
  lock?: string;
  /** arrows: who picks what, and the way there */
  picks?: [seat: number, ...way: string[]][];
  /** the turn just played */
  fx?: HaddFx;
  /** the case it belongs to: a new case starts with the pieces in place */
  key?: string;
}

const at = (name: string) => (Number(name.slice(1)) - 1) * N + name.charCodeAt(0) - 65;
const nameOf = (i: number) => `${String.fromCharCode(65 + (i % N))}${Math.floor(i / N) + 1}`;
const cell = (i: number) => `.hd-board > :nth-child(${i + 1})`;
/** the selectors of a square ("C3"), of a player's piece and of the squares where a real game starts */
export const sq = (name: string): string => cell(at(name));
export const piece = (seat: number): string => `.hd-pieces > :nth-child(${seat + 1}) .hd-token`;
export const starts = (players: number): string[] => haddStarts(players).map(cell);
/** where signs go round a square's number, from its middle: across (in squares, at least so many pixels), then down */
const SPOTS = { top: [-0.27, 14, -0.28, 17], low: [-0.27, 14, 0.28, 17], bar: [0.44, 25, 0.32, 13], hit: [0.26, 14, -0.26, 14] } as const;
export type Spot = keyof typeof SPOTS;
export const spot = (name: string, where: Spot = 'top'): string => `.hd-signs > :nth-child(${at(name) * 4 + Object.keys(SPOTS).indexOf(where) + 1})`;

/** a field as you see it: "y2" is your square at level 2, "a1" Asha's at level 1 (r Ravi, m Meera), "." nobody's; then where the pieces stand ('' gone) */
export function field(land: string, pieces: string[], more: Partial<HaddScene> = {}): HaddScene {
  const cells = land.trim().split(/\s+/);
  return { size: N, sacks: SACKS, owner: cells.map((c) => LETTERS.indexOf(c[0])), level: cells.map((c) => Number(c[1] ?? 0)), pos: pieces.map((p) => (p ? at(p) : -1)), ...more };
}

/** one quarter of a real field: the other three are its mirror */
const QUARTER = [3, 2, 4, 1, 5, 2, 4, 1, 3, 2, 5, 3, 2, 5, 3, 1, 4, 2, 3, 5, 4, 1, 3, 2, 4];

/** a real field as the game starts with this many players */
export function realField(players: number): HaddScene {
  const size = HADD_SIZE[players];
  const half = Math.ceil(size / 2);
  const pos = haddStarts(players);
  const fold = (x: number) => Math.min(x, size - 1 - x);
  const sacks = Array.from({ length: size * size }, (_, i) => QUARTER[fold(Math.floor(i / size)) * half + fold(i % size)]);
  for (const dr of [-1, 0, 1]) {
    for (const dc of [-1, 0, 1]) {
      // three players: the start at the bottom has the same squares round it as the first; five: 1 sack each round the start in the middle
      if (players === 3) sacks[pos[2] + dr * size + dc] = sacks[pos[0] - dr * size + dc];
      if (players === 5) sacks[pos[4] + dr * size + dc] = 1;
    }
  }
  return { size, sacks, pos, owner: sacks.map((_, i) => pos.indexOf(i)), level: sacks.map((_, i) => (pos.includes(i) ? 1 : 0)) };
}

const teamOf = (s: HaddScene) => contestTeamIndex(s.teams, s.pos.length);

/** one turn, everybody at once: each player's pick in seat order ('' stays as it is) */
export function turn(s: HaddScene, ...picks: string[]): HaddScene {
  const to = s.pos.map((_, seat) => (picks[seat] ? at(picks[seat]) : -1));
  const r = haddResolve(s.owner, s.level, s.pos, to, teamOf(s));
  return { ...s, owner: r.owner, level: r.level, pos: r.pos, reach: undefined, lock: undefined, picks: undefined, fx: { turn: (s.fx?.turn ?? 0) + 1, picks: to, results: r.results } };
}

/** everyone's points now; 2 vs 2: each team's */
export function points(s: HaddScene): number[] {
  const own = haddScores(s.owner, s.level, s.sacks, s.pos.length).score;
  return s.teams ? contestTeamSums(own) : own;
}

const worth = (s: HaddScene | null, i: number, seat: number) => (s && s.owner[i] === seat ? s.sacks[i] * s.level[i] : 0);

/** "+5" or "−5" on every square that gives a player more or less than before, flying to their points; `only`: just these squares */
export function signs(from: HaddScene | null, to: HaddScene, only?: string[]): LearnPop[] {
  return to.owner.flatMap((_, i) =>
    only && !only.includes(nameOf(i))
      ? []
      : to.pos.flatMap((_, seat) => {
          const d = worth(to, i, seat) - worth(from, i, seat);
          return d === 0 ? [] : [{ at: spot(nameOf(i), d < 0 ? 'low' : 'top'), text: d > 0 ? `+${d}` : `−${-d}`, seat: to.teams ? seat % 2 : seat }];
        }),
  );
}

/** where a piece stands in its square, counted in squares from the corner of the field: a free lane above the numbers */
const stand = (size: number, i: number) => ({ x: (i % size) + 0.76, y: Math.floor(i / size) + 0.24 });

/** an arrow from a player's piece to the square they pick, clear of the pieces and the numbers */
function Arrow({ s, seat, way, color }: { s: HaddScene; seat: number; way: number[]; color: string }) {
  const pts = [s.pos[seat], ...way].map((i) => stand(s.size, i));
  const end = pts.length - 1;
  const turnOf = (a: number, b: number) => Math.atan2(pts[b].y - pts[a].y, pts[b].x - pts[a].x);
  const move = (p: { x: number; y: number }, dir: number, far: number) => ({ x: p.x + Math.cos(dir) * far, y: p.y + Math.sin(dir) * far });
  const dir = turnOf(end - 1, end);
  const tip = move(pts[end], dir, s.pos.includes(way[way.length - 1]) ? -0.3 : -0.09);
  const neck = move(tip, dir, -0.16);
  const line = [move(pts[0], turnOf(0, 1), 0.3), ...pts.slice(1, end), neck].map((p) => `${p.x},${p.y}`).join(' ');
  const head = [tip, move(neck, dir + Math.PI / 2, 0.13), move(neck, dir - Math.PI / 2, 0.13)].map((p) => `${p.x},${p.y}`).join(' ');
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={line} stroke="#0b1512" strokeWidth={0.17} />
      <polygon points={head} fill="#0b1512" stroke="#0b1512" strokeWidth={0.1} />
      <polyline points={line} stroke={color} strokeWidth={0.09} />
      <polygon points={head} fill={color} />
    </g>
  );
}

/** a place in the field: from the middle of a square, so far to one side */
const beside = (middle: number, far: number, px: number, side: number) => `calc(${middle * side}% ${far < 0 ? '-' : '+'} max(${Math.abs(far) * side}%, ${px}px))`;

const FRAME: CSSProperties = { width: '100%', padding: 4, borderWidth: 5, borderRadius: 16 };
const SIGNS: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' };
/** the players' colours, a little lighter: for the arrows */
const LIGHT = ['#ff8a80', '#7fd6ff', '#69f0ae'];

export function HaddScenes({ scene: s }: { scene: HaddScene }) {
  const team = teamOf(s);
  const side = 100 / s.size;
  return (
    <div className="hd-frame" style={FRAME}>
      <div style={{ position: 'relative' }}>
        <HaddBoard
          key={s.key}
          size={s.size}
          value={s.sacks}
          owner={s.owner}
          level={s.level}
          pos={s.pos}
          marks={NAMES.map(initialOf)}
          names={NAMES}
          me={0}
          reach={s.reach ? new Set(haddReach(s.owner, s.size, s.pos[0], 0, team ? contestMate(0) : -1)) : undefined}
          locked={s.lock ? at(s.lock) : null}
          fx={s.fx}
          colors={team?.map(haddColor)}
          label="Example field"
        />
        <svg viewBox={`0 0 ${s.size} ${s.size}`} style={SIGNS} aria-hidden>
          {s.picks?.map(([seat, ...way]) => (
            <Arrow key={seat} s={s} seat={seat} way={way.map(at)} color={LIGHT[team ? team[seat] : seat]} />
          ))}
        </svg>
        <div className="hd-signs" style={SIGNS} aria-hidden>
          {(s.size === N ? s.owner : []).flatMap((_, i) =>
            Object.entries(SPOTS).map(([name, [x, dx, y, dy]]) => (
              <i key={`${i}-${name}`} style={{ position: 'absolute', left: beside((i % s.size) + 0.5, x, dx, side), top: beside(Math.floor(i / s.size) + 0.5, y, dy, side), width: 1, height: 1 }} />
            )),
          )}
        </div>
      </div>
    </div>
  );
}
