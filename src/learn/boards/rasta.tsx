// Rasta Rok's sample yard: the game's own board, all of it or a part seen from near. Every step and wall goes through the game's own rules (an impossible one throws)
import '../../styles/learn-rasta.css';
import type { CSSProperties } from 'react';
import { PAD } from '../../games/rasta/CourtArt';
import { cellXY, edgeStrip, goalOf, pathOf, wallCost, wallRect, wallWhy } from '../../games/rasta/lib';
import { RastaBoard } from '../../games/rasta/RastaBoard';
import { cx } from '../../lib/cards';
import { PARTY_COLORS, RASTA_SIZE, rastaAtGoal, rastaCanWall, rastaDist, rastaOpen, rastaSideOf, rastaSteps, rastaWallsOf, type RastaView, type RastaWall } from '../../types';

const N = RASTA_SIZE;
const FULL = N + PAD * 2;
export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
/** who built a wall in the lists: You, Asha, Ravi, Meera */
const WHO = 'yarm';

type Part = [left: number, top: number, wide: number, high: number];

export interface RastaScene {
  v: RastaView;
  /** only this part, seen from near (in squares from the corner) */
  part?: Part;
  /** your steps glow */
  live?: boolean;
  /** whose shortest way is drawn in dots */
  ways?: number[];
  /** the game's buttons under the board */
  tools?: boolean;
  /** after 🧱 Wall: dots where a wall may lie; `ghost`: the wall you hold, "E4h" */
  building?: boolean;
  ghost?: string;
  /** squares with a red cross */
  no?: string[];
  /** the way the winner went */
  route?: string[];
  /** the numbers beside the names are walls, not steps */
  walls?: boolean;
  /** the case it belongs to: a new case starts with the gotis in place */
  key?: string;
}

/** squares are A1 (top left) to I9; a wall "E4h" lies under E4 and F4, "E4v" right of E4 and E5 */
const at = (name: string) => (Number(name[1]) - 1) * N + name.charCodeAt(0) - 65;
const nameOf = (i: number) => `${String.fromCharCode(65 + (i % N))}${Math.floor(i / N) + 1}`;
const wallAt = (name: string): RastaWall => ({ r: Number(name[1]) - 1, c: name.charCodeAt(0) - 65, o: name[2] === 'v' ? 'v' : 'h' });

/** selectors: a square, the crossing under its lower right corner, a wall, a player's far side, the place above a goti, a button */
export const sq = (name: string): string => `[data-c="${name}"]`;
export const spot = (name: string): string => `[data-x="${name}"]`;
export const wallOf = (name: string): string => `[data-w="${name}"]`;
export const side = (seat: number): string => `[data-goal="${seat}"]`;
export const over = (seat: number): string => `[data-over="${seat}"]`;
export const press = (name: 'wall' | 'place'): string => `[data-press="${name}"]`;

/** a yard: where each goti stands ('' gone) and the walls with their builder ("yE4h aC2v") */
export function yard(gotis: string[], walls = '', more: Partial<RastaScene> = {}): RastaScene {
  const n = gotis.length;
  const seats = NAMES.slice(0, n);
  const sides = seats.map((_, i) => rastaSideOf(i, n));
  const pawns = gotis.map((g) => (g ? at(g) : -1));
  const list: RastaView['walls'] = [];
  for (const name of walls.split(' ').filter(Boolean)) {
    const w = wallAt(name.slice(1));
    if (!rastaCanWall(list, w, pawns, sides)) throw new Error(`no wall can stand at ${name}`);
    list.push({ ...w, by: seats[WHO.indexOf(name[0])] });
  }
  const wallsLeft = Object.fromEntries(seats.map((id, i) => [id, rastaWallsOf(n, sides[i]) - list.filter((w) => w.by === id).length]));
  return { v: { seats, sides, pawns, walls: list, wallsLeft, starter: 'You', turnId: 'You', dist: {}, steps: [], moves: 0, last: null, winner: null, end: null, places: {} }, ...more };
}

/** what belongs to one picture only */
const FRESH: Partial<RastaScene> = { live: undefined, ways: undefined, building: undefined, ghost: undefined, no: undefined };
const nextOf = (v: RastaView, seat: number) => {
  for (let k = 1; k < v.seats.length; k++) if (v.pawns[(seat + k) % v.seats.length] >= 0) return v.seats[(seat + k) % v.seats.length];
  return v.seats[seat];
};

/** a player's goti goes to a square */
export function step(s: RastaScene, seat: number, to: string, more: Partial<RastaScene> = {}): RastaScene {
  const { v } = s;
  const from = v.pawns[seat];
  const cell = at(to);
  if (!rastaSteps(v.walls, v.pawns, seat).includes(cell)) throw new Error(`${NAMES[seat]} cannot go to ${to}`);
  const won = rastaAtGoal(v.sides[seat], cell);
  const last: RastaView['last'] = { seq: v.moves + 1, playerId: v.seats[seat], type: 'step', from, to: cell, wall: null, jump: !rastaOpen(v.walls, from).includes(cell), auto: false };
  return { ...s, ...FRESH, v: { ...v, pawns: v.pawns.map((p, i) => (i === seat ? cell : p)), last, moves: v.moves + 1, turnId: won ? null : nextOf(v, seat), winner: won ? v.seats[seat] : null, end: won ? 'goal' : null }, ...more };
}

/** a player puts a wall */
export function build(s: RastaScene, seat: number, name: string, more: Partial<RastaScene> = {}): RastaScene {
  const { v } = s;
  const id = v.seats[seat];
  const w = wallAt(name);
  if (v.wallsLeft[id] < 1 || !rastaCanWall(v.walls, w, v.pawns, v.sides)) throw new Error(`${id} cannot put a wall at ${name}`);
  const last: RastaView['last'] = { seq: v.moves + 1, playerId: id, type: 'wall', from: null, to: null, wall: w, jump: false, auto: false };
  return { ...s, ...FRESH, v: { ...v, walls: [...v.walls, { ...w, by: id }], wallsLeft: { ...v.wallsLeft, [id]: v.wallsLeft[id] - 1 }, last, moves: v.moves + 1, turnId: nextOf(v, seat) }, ...more };
}

/** steps to go and walls left, by seat */
export const toGo = ({ v }: RastaScene): number[] => v.pawns.map((p, i) => rastaDist(v.walls, p, v.sides[i]));
export const left = ({ v }: RastaScene): number[] => v.seats.map((id) => v.wallsLeft[id]);

const pc = (n: number) => `${n * 100}%`;
/** a place on the whole board, in squares */
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: pc((x + PAD) / FULL), top: pc((y + PAD) / FULL), width: pc(w / FULL), height: pc(h / FULL) });

/** the squares, crossings and walls the samples point at */
function Marks({ s }: { s: RastaScene }) {
  const { v } = s;
  const walls = [...v.walls.map((w) => ({ ...w })), ...(s.ghost ? [wallAt(s.ghost)] : [])];
  return (
    <div className="lxras-marks" aria-hidden>
      {Array.from({ length: N * N }, (_, i) => (
        <i key={i} data-c={nameOf(i)} style={box(i % N, Math.floor(i / N), 1, 1)} />
      ))}
      {Array.from({ length: N * N }, (_, i) => (i % N < N - 1 && i < N * (N - 1) ? <i key={i} data-x={nameOf(i)} style={box((i % N) + 0.75, Math.floor(i / N) + 0.75, 0.5, 0.5)} /> : null))}
      {walls.map((w) => {
        const r = wallRect(w, 0.42);
        return <i key={`${w.r}${w.c}${w.o}`} data-w={`${nameOf(w.r * N + w.c)}${w.o}`} style={box(r.x, r.y, r.width, r.height)} />;
      })}
      {v.sides.map((from, seat) => {
        const r = edgeStrip(goalOf(from), 0.12, 0.34);
        // the coloured edge and the squares before it
        const deep = goalOf(from) === 0 ? { ...r, y: r.y - 1.1, height: r.height + 1.1 } : goalOf(from) === 1 ? { ...r, width: r.width + 1.1 } : goalOf(from) === 2 ? { ...r, height: r.height + 1.1 } : { ...r, x: r.x - 1.1, width: r.width + 1.1 };
        return <i key={seat} data-goal={seat} style={box(deep.x, deep.y, deep.width, deep.height)} />;
      })}
      {v.pawns.map((p, seat) => (p < 0 ? null : <i key={seat} data-over={seat} style={box(cellXY(p).x - 0.3, cellXY(p).y - 1.05, 0.6, 0.6)} />))}
    </div>
  );
}

/** the game's buttons: 🧱 Wall, and while building Step, Turn and Place */
function Tools({ s, ok }: { s: RastaScene; ok: boolean }) {
  return (
    <div className="lxras-tools">
      {s.building ? (
        <>
          <span className="lxras-btn">👣 Step</span>
          <span className={cx('lxras-btn', !s.ghost && 'off')}>⟳ Turn</span>
          <span className={cx('lxras-btn', s.ghost ? (ok ? 'ready' : 'nope') : 'off')}>
            <span>{s.ghost && !ok ? '✕' : '✓'}</span>
            <span>Place</span>
          </span>
        </>
      ) : (
        <span className="lxras-btn wall">
          <span>🧱 Wall</span>
          <b>{s.v.wallsLeft.You}</b>
        </span>
      )}
      <i data-press="wall" style={{ left: '38%', width: '24%' }} />
      <i data-press="place" style={{ left: '74%', width: '18%' }} />
    </div>
  );
}

export function RastaScenes({ scene: s }: { scene: RastaScene }) {
  const [x, y, w, h] = s.part ?? [-PAD, -PAD, FULL, FULL];
  const ghost = s.ghost ? wallAt(s.ghost) : null;
  const ok = !!ghost && !wallWhy(s.v, ghost, 1);
  const walls = ghost && ok ? [...s.v.walls, ghost] : s.v.walls;
  const cost = ghost && ok ? wallCost(s.v, ghost) : [];
  const v: RastaView = { ...s.v, steps: s.live ? rastaSteps(s.v.walls, s.v.pawns, 0) : [] };
  return (
    <div className={cx('lxras', !s.walls && 'lxras-fewer')}>
      <div className="lxras-win" style={{ aspectRatio: `${w} / ${h}` }}>
        <div className="lxras-all" style={{ width: pc(FULL / w), left: pc(-(x + PAD) / w), top: pc(-(y + PAD) / h) }}>
          <RastaBoard
            key={s.key}
            v={v}
            colors={[...PARTY_COLORS]}
            rot={0}
            mine={0}
            live={!!s.live || !!s.building}
            mode={s.building ? 'wall' : 'step'}
            ghost={ghost}
            ghostOk={ok}
            costs={v.seats.map((id) => cost.find((c) => c.id === id)?.plus ?? 0)}
            paths={(s.ways ?? []).map((seat) => ({ seat, cells: pathOf(walls, v.pawns[seat], v.sides[seat]), strong: true }))}
            route={s.route?.map(at) ?? null}
            onStep={() => {}}
            onGhost={() => {}}
          />
          <svg className="lxras-no" viewBox={`${-PAD} ${-PAD} ${FULL} ${FULL}`} aria-hidden>
            {s.no?.map((name) => {
              const p = cellXY(at(name));
              return <path key={name} d={`M${p.x - 0.2} ${p.y - 0.2}l0.4 0.4M${p.x + 0.2} ${p.y - 0.2}l-0.4 0.4`} />;
            })}
          </svg>
          <Marks s={s} />
        </div>
      </div>
      {s.tools && <Tools s={s} ok={ok} />}
    </div>
  );
}
