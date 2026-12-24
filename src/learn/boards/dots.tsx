// Dots and Boxes's sample board: the paper with its dots, marker lines and coloured boxes (each app draws its own big one, so this is a small copy)
import '../../styles/learn-dots.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { dotsBoxesOf, dotsBoxLines, dotsLineAt, dotsLineCount, PARTY_COLORS_8 } from '../../types';
import type { LearnPop } from '../types';

export interface DotsScene {
  /** boxes along a side (3) */
  size?: number;
  players?: number;
  /** every line so far, in the order it was drawn: "A1-" from dot A1 to the right, "A1|" from A1 down. Who drew it and whose box it is follow from the turns */
  lines: string;
  /** this seat left after so many lines: its turns are skipped */
  gone?: { seat: number; at: number };
  /** the newest lines draw themselves */
  fresh?: number;
  /** a line from corner to corner, crossed out: it does not work */
  wrong?: [string, string];
  /** a finger that slides from dot to dot */
  slide?: [string, string];
  /** a bubble at the corner: the clock, somebody waving */
  note?: string;
}

/** a dot's place: "B3" is 1 to the right, 2 down */
const spot = (name: string): [number, number] => [name.charCodeAt(0) - 65, Number(name.slice(1, 2)) - 1];
const dotName = (col: number, row: number) => `${String.fromCharCode(65 + col)}${row + 1}`;
const lineName = (n: number, line: number) => {
  const { dir, row, col } = dotsLineAt(n, line);
  return dotName(col, row) + (dir === 'h' ? '-' : '|');
};

/** plays the lines one by one, as the game does: closing a box gives the point and the next line */
function replay(s: DotsScene) {
  const n = s.size ?? 3;
  const players = s.players ?? 2;
  const numbers = new Map(Array.from({ length: dotsLineCount(n) }, (_, l) => [lineName(n, l), l]));
  const lines: { line: number; seat: number }[] = [];
  const boxes = new Map<number, { seat: number; by: number }>();
  const points: number[] = Array(players).fill(0);
  let seat = 0;
  for (const [i, name] of (s.lines ? s.lines.split(' ') : []).entries()) {
    const line = numbers.get(name);
    if (line === undefined || lines.some((l) => l.line === line)) throw new Error(`Dots sample: ${name} cannot be drawn`);
    lines.push({ line, seat });
    const closed = dotsBoxesOf(n, line).filter((b) => dotsBoxLines(n, Math.floor(b / n), b % n).every((l) => lines.some((d) => d.line === l)));
    for (const b of closed) boxes.set(b, { seat, by: i });
    points[seat] += closed.length;
    if (closed.length) continue;
    do seat = (seat + 1) % players;
    while (s.gone?.seat === seat && i + 1 >= s.gone.at);
  }
  return { n, lines, boxes, points };
}

/** selectors: a line (or the gap for it), a box by its dot at the top left */
export const ln = (name: string) => `[data-ln="${name}"]`;
export const bx = (name: string) => `[data-bx="${name}"]`;

/** everyone's points in a scene */
export const points = (s: DotsScene): number[] => replay(s).points;

/** the scene after these lines too */
export const draw = (s: DotsScene, more: string, extra: Partial<DotsScene> = {}): DotsScene => ({ ...s, wrong: undefined, slide: undefined, lines: `${s.lines} ${more}`.trim(), fresh: more.split(' ').length, ...extra });

/** +1 from every box closed between two scenes, to whoever closed it */
export function signs(from: DotsScene, to: DotsScene): LearnPop[] {
  const before = replay(from).boxes;
  const { n, boxes } = replay(to);
  return [...boxes].filter(([b]) => !before.has(b)).map(([b, { seat }]) => ({ at: bx(dotName(b % n, Math.floor(b / n))), text: '+1', seat }));
}

/** each player's sign in a closed box: star, heart, diamond, triangle, as on the real board */
const ICONS = [
  'M0 -1 L0.24 -0.33 L0.95 -0.31 L0.39 0.13 L0.59 0.81 L0 0.41 L-0.59 0.81 L-0.39 0.13 L-0.95 -0.31 L-0.24 -0.33Z',
  'M0 0.88 C-1.25 0.05 -0.95 -1.05 0 -0.42 C0.95 -1.05 1.25 0.05 0 0.88Z',
  'M0 -1 L0.78 0 L0 1 L-0.78 0Z',
  'M0 -0.92 L0.92 0.72 L-0.92 0.72Z',
];
const paint = (seat: number, late = 0) => ({ '--c': PARTY_COLORS_8[seat], animationDelay: `${late}s` }) as CSSProperties;

export function DotsScenes({ scene: s }: { scene: DotsScene }) {
  const { n, lines, boxes } = replay(s);
  const old = lines.length - (s.fresh ?? 0);
  // the new lines come one after the other, each box right after its last line
  const late = (i: number) => Math.max(0, i - old) * 0.16;
  const drawn = new Set(lines.map((l) => l.line));
  const free = Array.from({ length: dotsLineCount(n) }, (_, l) => l).filter((l) => !drawn.has(l));
  const ends = (line: number) => {
    const { dir, row, col } = dotsLineAt(n, line);
    return { x1: col, y1: row, x2: dir === 'h' ? col + 1 : col, y2: dir === 'h' ? row : row + 1 };
  };
  // where the finger, the glow and the signs find a line, a box
  const place = (x: number, y: number, w: number, h: number) => ({ left: `${((x + 0.5 - w / 2) * 100) / (n + 1)}%`, top: `${((y + 0.5 - h / 2) * 100) / (n + 1)}%`, width: `${(w * 100) / (n + 1)}%`, height: `${(h * 100) / (n + 1)}%` });
  const small = n <= 4;
  const wrong = s.wrong?.map(spot);
  const slide = s.slide?.map(spot);
  return (
    <div className="lxdot" style={{ '--g': `${50 / (n + 1)}%` } as CSSProperties}>
      <svg viewBox={`-0.5 -0.5 ${n + 1} ${n + 1}`} aria-hidden>
        {[...boxes].map(([b, { seat, by }]) => (
          <g key={b} className={cx('lxdot-box', by >= old && 'new')} style={paint(seat, late(by) + 0.15)}>
            <rect x={(b % n) + 0.1} y={Math.floor(b / n) + 0.1} width={0.8} height={0.8} rx={0.08} />
            <path d={ICONS[seat % ICONS.length]} transform={`translate(${(b % n) + 0.5} ${Math.floor(b / n) + 0.52}) scale(0.24)`} />
          </g>
        ))}
        {free.map((l) => (
          <line key={l} className="lxdot-free" {...ends(l)} />
        ))}
        {lines.map(({ line, seat }, i) => (
          <line key={line} className={cx('lxdot-line', i >= old && 'new')} style={paint(seat, late(i))} pathLength={1} {...ends(line)} />
        ))}
        {wrong && (
          <g className="lxdot-wrong">
            <line x1={wrong[0][0]} y1={wrong[0][1]} x2={wrong[1][0]} y2={wrong[1][1]} />
            <g transform={`translate(${(wrong[0][0] + wrong[1][0]) / 2} ${(wrong[0][1] + wrong[1][1]) / 2})`}>
              <circle r={0.21} />
              <path d="M-0.09 -0.09 L0.09 0.09 M0.09 -0.09 L-0.09 0.09" />
            </g>
          </g>
        )}
        {Array.from({ length: (n + 1) ** 2 }, (_, i) => (
          <circle key={i} className="lxdot-dot" cx={i % (n + 1)} cy={Math.floor(i / (n + 1))} r={0.12} />
        ))}
      </svg>
      {small && (
        <>
          {Array.from({ length: dotsLineCount(n) }, (_, l) => {
            const { x1, y1, x2, y2 } = ends(l);
            return <i key={l} data-ln={lineName(n, l)} style={place((x1 + x2) / 2, (y1 + y2) / 2, x2 > x1 ? 0.86 : 0.36, x2 > x1 ? 0.36 : 0.86)} />;
          })}
          {Array.from({ length: n * n }, (_, b) => (
            <i key={b} data-bx={dotName(b % n, Math.floor(b / n))} style={place((b % n) + 0.5, Math.floor(b / n) + 0.5, 0.9, 0.9)} />
          ))}
        </>
      )}
      {slide && (
        <span className="lxdot-slide" style={{ ...place(slide[1][0] + 0.5, slide[1][1] + 0.5, 1, 1), '--dx': slide[0][0] - slide[1][0], '--dy': slide[0][1] - slide[1][1] } as CSSProperties}>
          👆
        </span>
      )}
      {s.note && <b className="lxdot-note">{s.note}</b>}
    </div>
  );
}
