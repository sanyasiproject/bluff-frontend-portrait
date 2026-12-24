// Goti Kood's sample board: gotis on a small wooden board plus moves that hop from landing to landing. Drawn like the real board; every shown move was checked on the server's rules
import '../../styles/learn-goti.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { gotiDark, gotiStartCells, type GotiPiece, type GotiSide, type GotiStyle } from '../../types';

export interface GotiScene {
  /** your White gotis and Asha's Black ones: "c1 e3", a king is "Kc3"; without them: the real start */
  w?: string;
  b?: string;
  /** squares on a side: 6 in the samples, 8 or 10 in the game */
  size?: 6 | 8 | 10;
  style?: GotiStyle;
  /** the room's setting "Must capture" is No */
  force?: false;
  /** Black at the bottom */
  flip?: boolean;
  /** the moves played, with every landing: "c3 d4", "c1 e3 c5"; the last one hops in */
  play?: string[];
  /** the picked goti and where it may land */
  pick?: string;
  to?: string;
  /** gotis that may move glow green, gotis that must take glow orange */
  can?: string;
  must?: string;
  /** crosses: not allowed */
  no?: string;
  /** paths drawn as arrows, "!" in front: not allowed */
  arrows?: string[];
  /** a finished game: this side stays bright */
  won?: GotiSide;
  /** the question you get when Asha offers a draw */
  ask?: boolean;
}

/** the selector of a square, "c3" */
export const sq = (name: string): string => `[data-sq="${name}"]`;

export const sizeOf = (s: GotiScene): number => s.size ?? 6;
/** "c3" as an index from the top left, and back */
export const indexOf = (name: string, n: number): number => (n - Number(name.slice(1))) * n + name.charCodeAt(0) - 97;
const nameOf = (i: number, n: number): string => `${String.fromCharCode(97 + (i % n))}${n - Math.floor(i / n)}`;
const words = (s: string | undefined): string[] => (s ? s.split(' ') : []);
const sideOf = (p: GotiPiece | null): GotiSide | null => (p ? (p.toLowerCase() as GotiSide) : null);

/** the gotis before any move */
export function cellsOf(s: GotiScene): (GotiPiece | null)[] {
  const n = sizeOf(s);
  if (s.w === undefined || s.b === undefined) return gotiStartCells(n);
  const cells: (GotiPiece | null)[] = Array.from({ length: n * n }, () => null);
  const put = (list: string, side: GotiSide) => {
    for (const x of words(list)) cells[indexOf(x.replace('K', ''), n)] = x[0] === 'K' ? (side === 'w' ? 'W' : 'B') : side;
  };
  put(s.w, 'w');
  put(s.b, 'b');
  return cells;
}

/** the squares between two squares of one diagonal */
function between(a: number, b: number, n: number): number[] {
  const dr = Math.sign(Math.floor(b / n) - Math.floor(a / n));
  const dc = Math.sign((b % n) - (a % n));
  const out: number[] = [];
  for (let i = a + dr * n + dc; i !== b && out.length < n; i += dr * n + dc) out.push(i);
  return out;
}

interface Last {
  path: number[];
  /** the gotis it took, and which hop jumped over them */
  taken: { at: number; piece: GotiPiece; hop: number }[];
  crowned: boolean;
}

/** the board after the moves, and what the last one did */
export function replay(s: GotiScene): { cells: (GotiPiece | null)[]; last: Last | null } {
  const n = sizeOf(s);
  const cells = cellsOf(s);
  let last: Last | null = null;
  for (const move of s.play ?? []) {
    const path = words(move).map((x) => indexOf(x, n));
    const piece = cells[path[0]];
    if (!piece) throw new Error(`No goti for ${move}`);
    const taken = path.slice(1).flatMap((to, k) => between(path[k], to, n).flatMap((at) => (cells[at] ? [{ at, piece: cells[at]!, hop: k + 1 }] : [])));
    const far = piece === 'w' ? 0 : n - 1;
    // in the Russian style a goti is a king as soon as it touches the last row
    const crowned = piece === sideOf(piece) && (s.style === 'russian' ? path.slice(1) : path.slice(-1)).some((x) => Math.floor(x / n) === far);
    cells[path[0]] = null;
    for (const t of taken) cells[t.at] = null;
    cells[path[path.length - 1]] = crowned ? (piece === 'w' ? 'W' : 'B') : piece;
    last = { path, taken, crowned };
  }
  return { cells, last };
}

/** gotis left: yours and Asha's */
export function left(s: GotiScene): number[] {
  const { cells } = replay(s);
  return (['w', 'b'] as const).map((side) => cells.filter((p) => sideOf(p) === side).length);
}

/** the squares where the last move took a goti, and whose it was (0 yours, 1 Asha's) */
export function losses(s: GotiScene): { at: string; seat: number }[] {
  return (replay(s).last?.taken ?? []).map((t) => ({ at: sq(nameOf(t.at, sizeOf(s))), seat: sideOf(t.piece) === 'w' ? 0 : 1 }));
}

const RINGS: Record<GotiSide, [string, string]> = { w: ['#a07a45', '#fffaf0'], b: ['#000000', '#7d6656'] };

/** the coins' colours, as on the real board */
function Defs() {
  const face = (k: string, a: string, b: string, c: string) => (
    <radialGradient id={`lxgt-${k}`} cx="0.38" cy="0.32" r="0.78">
      <stop offset="0" stopColor={a} />
      <stop offset="0.55" stopColor={b} />
      <stop offset="1" stopColor={c} />
    </radialGradient>
  );
  const edge = (k: string, a: string, b: string) => (
    <linearGradient id={`lxgt-${k}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
  return (
    <defs>
      {face('w', '#fffef9', '#f2e2c0', '#c9a874')}
      {face('b', '#65524a', '#2b1f19', '#0c0806')}
      {edge('edge-w', '#e2c99c', '#8a6a3c')}
      {edge('edge-b', '#3b2c24', '#030201')}
      {edge('gold', '#fff6c2', '#c98a1e')}
    </defs>
  );
}

/** one goti: a carrom coin with carved rings; a king is two coins with a gold crown */
function Coin({ piece }: { piece: GotiPiece }) {
  const side = sideOf(piece)!;
  const king = piece !== side;
  const [cut, lip] = RINGS[side];
  const deep = king ? 13 : 6;
  return (
    <svg className="lxgt-coin" viewBox="-50 -50 100 100" aria-hidden>
      <ellipse cx="3" cy={deep / 2 + 6} rx="45" ry="41" fill="#000" opacity="0.32" />
      <g transform={`translate(0 ${-deep / 2})`}>
        {king && <circle cy={deep} r="42" fill={`url(#lxgt-edge-${side})`} />}
        {king && <circle cy={deep - 6} r="42" fill={side === 'w' ? '#6d5230' : '#000'} />}
        <circle cy={6} r="42" fill={`url(#lxgt-edge-${side})`} />
        <circle r="42" fill={`url(#lxgt-${side})`} stroke={side === 'w' ? '#b08f5e' : '#7d6656'} strokeWidth="1.6" />
        {[29, 17].map((r) => (
          <g key={r} fill="none">
            <circle r={r} cy="1.1" stroke={lip} strokeWidth="1.4" opacity="0.7" />
            <circle r={r} stroke={cut} strokeWidth="2.4" opacity={side === 'w' ? 0.55 : 0.75} />
          </g>
        ))}
        <ellipse cx="-13" cy="-19" rx="20" ry="9" fill="#fff" opacity={side === 'w' ? 0.6 : 0.24} transform="rotate(-28 -13 -19)" />
        {king && (
          <g className="lxgt-crown" stroke="#7a4a0c" strokeWidth="2.4" strokeLinejoin="round">
            <circle r="34" fill="none" stroke="url(#lxgt-gold)" strokeWidth="3" />
            <path d="M-20 10L-24 -13L-11 -2L0 -20L11 -2L24 -13L20 10Z" fill="url(#lxgt-gold)" />
            <rect x="-20" y="9" width="40" height="8" rx="2" fill="url(#lxgt-gold)" />
            <circle cy="-20" r="3.6" fill="#e53935" strokeWidth="1" />
          </g>
        )}
      </g>
    </svg>
  );
}

const TONE = { go: '#69f0ae', cap: '#ffab40', no: '#ff5252' } as const;

/** a path to draw: which hops are jumps, and whether it is not allowed */
interface Way {
  path: number[];
  jumps: boolean[];
  no: boolean;
}

/** paths as arrows: straight for a step, an arc for a jump, a round trip for "there and back"; the landings of a chain are numbered */
function Arrows({ ways, n, flip }: { ways: Way[]; n: number; flip: boolean }) {
  const mid = (i: number): [number, number] => {
    const [x, y] = [(i % n) + 0.5, Math.floor(i / n) + 0.5];
    return flip ? [n - x, n - y] : [x, y];
  };
  const hops = ways.flatMap(({ path, jumps, no }, w) => {
    const trip = path.length > 2 && path[0] === path[path.length - 1];
    return path.slice(1).map((to, k) => {
      const [[x1, y1], [x2, y2]] = [mid(path[k]), mid(to)];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
      const up = Math.min(0.55, 0.28 * len);
      // the arc of a jump rises on the screen; there and back pass each other
      const [bx, by] = trip ? [uy * 0.34, -ux * 0.34] : jumps[k] ? [Math.abs(uy) * (ux > 0 === uy < 0 ? -1 : 1) * up, -Math.abs(ux) * up] : [0, 0];
      const [qx, qy] = [(x1 + x2) / 2 + bx, (y1 + y2) / 2 + by];
      const [ex, ey] = [x2 - ux * 0.3 + bx * (trip ? 0.4 : 0), y2 - uy * 0.3 + by * (trip ? 0.4 : 0)];
      const next = k + 2 < path.length ? mid(path[k + 2]) : null;
      // the number stands in a corner that no arrow of this path uses
      const busy = [[-ux, -uy], ...(next ? [[next[0] - x2, next[1] - y2]] : [])].map(([x, y]) => `${Math.sign(x)}${Math.sign(y)}`);
      const [mx, my] = [[1, 1], [-1, 1], [1, -1], [-1, -1]].find(([x, y]) => !busy.includes(`${x}${y}`))!;
      return {
        key: `${w}-${k}`,
        d: `M${x1 + ux * 0.32 + bx * (trip ? 0.4 : 0)} ${y1 + uy * 0.32 + by * (trip ? 0.4 : 0)}Q${qx} ${qy} ${ex} ${ey}`,
        head: `translate(${ex} ${ey}) rotate(${(Math.atan2(ey - qy, ex - qx) * 180) / Math.PI})`,
        color: TONE[no ? 'no' : jumps[k] ? 'cap' : 'go'],
        dash: no ? '0.14 0.14' : undefined,
        mark: path.length > 2 && !trip ? { x: x2 + mx * 0.28, y: y2 + my * 0.28, text: k + 1 } : null,
      };
    });
  });
  return (
    <svg className="lxgt-arrows" viewBox={`0 0 ${n} ${n}`} aria-hidden>
      {hops.map((h) => (
        <g key={h.key} fill="none" strokeLinecap="round">
          <path d={h.d} stroke="rgba(20,8,0,0.6)" strokeWidth="0.17" />
          <path d={h.d} stroke={h.color} strokeWidth="0.09" strokeDasharray={h.dash} />
          <path d="M-0.14 -0.15L0.16 0L-0.14 0.15Z" transform={h.head} fill={h.color} stroke="rgba(20,8,0,0.6)" strokeWidth="0.03" />
        </g>
      ))}
      {hops.map(
        (h) =>
          h.mark && (
            <g key={h.key} transform={`translate(${h.mark.x} ${h.mark.y})`}>
              <circle r="0.22" fill={h.color} stroke="rgba(20,8,0,0.7)" strokeWidth="0.03" />
              <text dy="0.12" textAnchor="middle" fontSize="0.34" fontWeight="900" fill="#2a1606">
                {h.mark.text}
              </text>
            </g>
          ),
      )}
    </svg>
  );
}

export function GotiScenes({ scene }: { scene: GotiScene }) {
  const n = sizeOf(scene);
  const flip = !!scene.flip;
  const { cells, last } = replay(scene);
  const set = (list: string | undefined) => new Set(words(list).map((x) => indexOf(x, n)));
  const [to, can, must, no] = [set(scene.to), set(scene.can), set(scene.must), set(scene.no)];
  const from = scene.pick ? indexOf(scene.pick, n) : null;
  const full = (a: number, b: number) => between(a, b, n).filter((i) => cells[i]);
  // the gotis a picked goti would take
  const prey = new Set(from === null ? [] : [...to].flatMap((t) => full(from, t)));
  const end = last ? last.path[last.path.length - 1] : null;
  const hops = last ? last.path.length - 1 : 0;
  const gone = new Map((last?.taken ?? []).map((t) => [t.at, t]));
  const id = `${scene.w}|${scene.b}|${(scene.play ?? []).join('/')}`;
  // the hop starts at the first square and touches every landing
  const back: Record<string, number> = {};
  if (last && end !== null) {
    last.path.slice(0, -1).forEach((p, k) => {
      const turn = flip ? -1 : 1;
      back[`--x${k}`] = ((p % n) - (end % n)) * turn;
      back[`--y${k}`] = (Math.floor(p / n) - Math.floor(end / n)) * turn;
    });
  }
  return (
    <div className={cx('lxgt', n > 6 && 'full')} role="img" aria-label="Board">
      <svg className="lxgt-defs" width="0" height="0" aria-hidden>
        <Defs />
      </svg>
      <div className="lxgt-field" style={{ '--n': n } as CSSProperties}>
        {Array.from({ length: n * n }, (_, d) => {
          const i = flip ? n * n - 1 - d : d;
          const piece = cells[i];
          const lost = gone.get(i);
          const lands = to.has(i);
          const jump = lands && from !== null && full(from, i).length > 0;
          return (
            <div
              key={i}
              data-sq={nameOf(i, n)}
              className={cx('lxgt-sq', gotiDark(i, n) && 'dark', last?.path.includes(i) && 'trail', i === end && 'end', i === from && 'picked', lost && 'gone')}
            >
              {lost && (
                <span key={`x${id}`} className="lxgt-piece out" style={{ '--hop': lost.hop } as CSSProperties}>
                  <Coin piece={lost.piece} />
                </span>
              )}
              {piece && (
                <span
                  key={i === end ? id : 'p'}
                  className={cx('lxgt-piece', i === end && `move h${hops}`, can.has(i) && 'can', must.has(i) && 'must', i === from && 'sel', prey.has(i) && 'prey', scene.won && sideOf(piece) !== scene.won && 'dim')}
                  style={i === end ? ({ ...back, '--hop': hops } as CSSProperties) : undefined}
                >
                  <Coin piece={piece} />
                </span>
              )}
              {lands && <i className={jump ? 'lxgt-ring' : 'lxgt-dot'} />}
              {no.has(i) && <i className="lxgt-no">✕</i>}
            </div>
          );
        })}
        {scene.arrows && (
          <Arrows
            n={n}
            flip={flip}
            ways={scene.arrows.map((a) => {
              const path = words(a.replace('!', '')).map((x) => indexOf(x, n));
              return { path, jumps: path.slice(1).map((p, k) => full(path[k], p).length > 0), no: a[0] === '!' };
            })}
          />
        )}
        {scene.ask && (
          <div className="lxgt-ask">
            <b>Asha offers a draw 🤝</b>
            <span>
              <i data-ask="no">No</i>
              <i data-ask="yes" className="yes">
                Yes, draw
              </i>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
