// Mela Maidan's sample fair, drawn by the game's own map; open and closed plots and every coin come from the game's own rules (melaLegal, melaBoard, melaPlan)
import '../../styles/learn-mela.css';
import type { CSSProperties } from 'react';
import { coinsText, melaBoard, melaColor, melaMate, melaPaint, melaPlan, plotsText } from '../../games/mela/geom';
import { MelaMap, type MelaFresh } from '../../games/mela/MelaMap';
import { melaLegal, melaNeighbours, type MelaPlot, type MelaRule } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

export interface MelaScene {
  cols: number;
  rows: number;
  plots: MelaPlot[];
  /** the paths */
  edges: [number, number][];
  rule: MelaRule;
  /** start coins, one number for each player */
  start: number[];
  /** seats that still play */
  play: number[];
  /** 2 vs 2: partners never close a plot for each other */
  team?: boolean;
  /** 2 vs 2: stalls in the two teams' colours, as on the real map */
  paint?: boolean;
  /** whose turn it is: on yours the open plots have a gold ring */
  turn?: number;
  /** the plot you picked: ✕ on the plots it would close */
  pick?: string;
  /** plots with the red ✕: closed for you */
  shut?: string[];
  /** you may swap now */
  swap?: boolean;
  /** the stall that was just opened or swapped */
  fresh?: MelaFresh;
  /** paths drawn bright: "D1-C1" */
  lit?: string[];
  /** words under the map instead of whose turn it is */
  note?: string;
}

/** a small shift, so the plots stand a little crooked as on the real map */
const sway = (k: number) => (((k * 7) % 5) - 2) * 0.035;

/** a map: coins row by row ("." no plot), then in every square between 4 plots the slanted path: "v" down to the right, "/" down to the left */
export function fair(coins: string, slants: string, start: number[], more: Partial<MelaScene> = {}): MelaScene {
  const read = (s: string) => s.split('|').map((r) => r.trim().split(/\s+/));
  const grid = read(coins);
  const slant = read(slants);
  const rows = grid.length;
  const cols = grid[0].length;
  const plots: MelaPlot[] = [];
  const id = grid.map((r, y) =>
    r.map((c, x) => {
      if (c === '.') return -1;
      const k = y * cols + x;
      return plots.push({ x: (x + 0.5 + sway(k)) / cols, y: (y + 0.5 + sway(k + 3)) / rows, coin: Number(c), owner: -1 }) - 1;
    }),
  );
  const edges: [number, number][] = [];
  const link = (a = -1, b = -1) => {
    if (a >= 0 && b >= 0) edges.push([a, b]);
  };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      link(id[y][x], id[y][x + 1]);
      link(id[y][x], id[y + 1]?.[x]);
      if (slant[y]?.[x] === 'v') link(id[y][x], id[y + 1]?.[x + 1]);
      else if (slant[y]?.[x] === '/') link(id[y][x + 1], id[y + 1]?.[x]);
    }
  }
  return { cols, rows, plots, edges, rule: 'snort', start, play: start.map((_, seat) => seat), ...more };
}

/** the sample's small fair: 12 plots, A1 to D3 */
export const small = (players: number[], more?: Partial<MelaScene>): MelaScene => fair('2 3 1 4 | 1 2 3 2 | 3 1 2 1', 'v / v | / v /', players, more);

const at = (s: MelaScene, name: string): number => s.plots.findIndex((p) => String.fromCharCode(65 + Math.floor(p.x * s.cols)) + (Math.floor(p.y * s.rows) + 1) === name);
/** a plot's number on the small fair */
const nr = (name: string) => (Number(name.slice(1)) - 1) * 4 + name.charCodeAt(0) - 65;
/** selectors on the small fair: a plot, and the free places round its number for signs and the finger */
export const plot = (name: string): string => `.ml-field > :nth-child(${nr(name) + 2})`;
/** from the middle of a plot, in squares: across, down */
const PLACES = { over: [0, -0.36], left: [-0.44, -0.3], right: [0.44, -0.3], mark: [0.25, -0.25], tap: [0.37, 0.14] } as const;
export const near = (name: string | number, where: keyof typeof PLACES): string => `.lxml-over > i:nth-of-type(${(typeof name === 'number' ? name : nr(name)) * 5 + Object.keys(PLACES).indexOf(where) + 1})`;
/** in the line under the map: its button (Open stall, Swap), and two free places for signs */
export const KEY = '.lxml-bar > i:nth-of-type(1)';
export const line = (n: number): string => `.lxml-bar > i:nth-of-type(${n + 1})`;

const can = (s: MelaScene, seat: number) => melaLegal(s.plots, melaNeighbours(s.plots.length, s.edges), seat, s.rule, melaMate(!!s.team, seat));

/** the turn after this player's; nobody's when no one who still plays can open a stall */
function after(s: MelaScene, seat: number): number | undefined {
  if (s.play.every((p) => can(s, p).length === 0)) return undefined;
  const n = s.start.length;
  return Array.from({ length: n }, (_, k) => (seat + k + 1) % n).find((p) => s.play.includes(p));
}

function own(s: MelaScene, seat: number, i: number, swap?: boolean): MelaScene {
  const plots = s.plots.map((p, k) => (k === i ? { ...p, owner: seat } : p));
  const next = { ...s, plots, pick: undefined, shut: undefined, swap: undefined, lit: undefined, note: undefined, fresh: { plot: i, seq: (s.fresh?.seq ?? 0) + 1, swap } };
  return { ...next, turn: after(next, seat) };
}

/** a turn: this player opens a stall here */
export function open(s: MelaScene, seat: number, name: string): MelaScene {
  const i = at(s, name);
  if (!can(s, seat).includes(i)) throw new Error(`${name} is closed for ${NAMES[seat]}`);
  return own(s, seat, i);
}

/** 2 players: the second one takes the first stall */
export const swapped = (s: MelaScene, seat: number): MelaScene => own(s, seat, s.plots.findIndex((p) => p.owner >= 0), true);

/** a player has no open plot: the turn goes on */
export function skip(s: MelaScene, seat: number): MelaScene {
  if (can(s, seat).length) throw new Error(`${NAMES[seat]} has an open plot`);
  return { ...s, turn: after(s, seat), fresh: undefined, note: undefined };
}

/** everyone's own coins: start coins and the coins under their stalls */
export const points = (s: MelaScene): number[] => s.start.map((c, seat) => s.plots.reduce((a, p) => a + (p.owner === seat ? p.coin : 0), c));

/** what the last move gave, flying to the points; a swap also takes from the other one */
export function signs(s: MelaScene): LearnPop[] {
  if (!s.fresh) return [];
  const { plot: i, swap } = s.fresh;
  const { coin, owner } = s.plots[i];
  if (!swap) return [{ at: near(i, 'over'), text: `+${coin}`, seat: owner }];
  return [{ at: near(i, 'left'), text: `−${coin}`, seat: 1 - owner }, { at: near(i, 'right'), text: `+${coin}`, seat: owner }];
}

/** a bright path from the edge of one plot to the edge of the other, clear of the numbers */
function Lit({ s, pair }: { s: MelaScene; pair: string }) {
  const [a, b] = pair.split('-').map((name) => s.plots[at(s, name)]);
  const [x1, y1, x2, y2] = [a.x * s.cols, a.y * s.rows, b.x * s.cols, b.y * s.rows];
  const cut = 0.34 / Math.hypot(x2 - x1, y2 - y1);
  return <line className="lxml-lit" x1={x1 + (x2 - x1) * cut} y1={y1 + (y2 - y1) * cut} x2={x2 - (x2 - x1) * cut} y2={y2 - (y2 - y1) * cut} />;
}

/** the line under the map: what your picked plot does, or whose turn it is, and the game's buttons */
function Bar({ s }: { s: MelaScene }) {
  const plan = s.pick ? melaPlan(s.plots, melaNeighbours(s.plots.length, s.edges), s.rule, 0, s.play, at(s, s.pick), !!s.team) : null;
  const words = s.note ?? (s.turn === undefined ? 'Game over' : s.turn === 0 ? 'Your turn' : `${NAMES[s.turn]}’s turn`);
  return (
    <div className="lxml-bar">
      <i style={{ right: 46, top: '52%' }} />
      <i style={{ left: '78%', top: '50%' }} />
      <i style={{ left: '92%', top: '50%' }} />
      {plan ? (
        <span className="lxml-plan">
          <b>{`+${coinsText(plan.coin)} for you`}</b>
          {plan.toRivals > 0 && <span className="ml-close rivals">{`✕ Closes ${plotsText(plan.toRivals)} to rivals`}</span>}
          {plan.toMe > 0 && <span className="ml-close me">{`✕ Closes ${plotsText(plan.toMe)} to you`}</span>}
        </span>
      ) : (
        <>
          {!s.note && s.turn !== undefined && <span className="lxml-dot" style={{ '--pc': melaPaint(!!s.paint, s.turn) } as CSSProperties} />}
          <b>{words}</b>
        </>
      )}
      {(plan || s.swap) && <span className="lxml-key">{plan ? 'Open stall' : '🔁 Swap'}</span>}
    </div>
  );
}

export function MelaScenes({ scene: s }: { scene: MelaScene }) {
  const { nb, open: free } = melaBoard({ plots: s.plots, edges: s.edges, rule: s.rule, teams: s.team ? [[], []] : null }, s.play);
  const picked = s.pick ? at(s, s.pick) : null;
  return (
    <div className="lxml" style={{ '--across': s.cols, '--down': s.rows, '--turn-col': melaColor(0) } as CSSProperties}>
      <div className="lxml-map">
        <MelaMap
          plots={s.plots}
          edges={s.edges}
          cols={s.cols}
          rows={s.rows}
          open={free}
          legal={s.turn === 0 ? new Set(can(s, 0)) : null}
          live={s.turn === 0}
          pick={picked}
          closes={picked === null ? new Map(s.shut?.map((name) => [at(s, name), 'me'])) : melaPlan(s.plots, nb, s.rule, 0, s.play, picked, !!s.team).closes}
          fresh={s.fresh}
          onTap={() => {}}
          duo={!!s.paint}
          me={0}
          label="The fairground: plots joined by paths"
        />
        <div className="lxml-over" aria-hidden>
          <svg viewBox={`0 0 ${s.cols} ${s.rows}`} preserveAspectRatio="none">
            {s.lit?.map((pair) => <Lit key={pair} s={s} pair={pair} />)}
          </svg>
          {s.plots.flatMap((p, i) =>
            Object.values(PLACES).map(([dx, dy], k) => <i key={`${i}-${k}`} style={{ left: `${((p.x * s.cols + dx) / s.cols) * 100}%`, top: `${((p.y * s.rows + dy) / s.rows) * 100}%` }} />),
          )}
        </div>
      </div>
      <Bar s={s} />
    </div>
  );
}
