// Sikka Line's sample stand: drawn like the game's own (carved wood, brass rims, minted coins). Coins fall by the game's own rule (sikkaDropRow) and lines are counted by it (runAt)
import '../../styles/learn-sikka.css';
import type { CSSProperties } from 'react';
import { runAt, winningCols } from '../../games/sikka/lib';
import { cx } from '../../lib/cards';
import { PARTY_COLORS_8, sikkaDropRow, sikkaSizeOf } from '../../types';

export interface SikkaScene {
  cols: number;
  rows: number;
  /** coins in a line that win: 4 or 5 */
  line: number;
  /** row by row from the top: -1 free, else the seat that dropped the coin */
  cells: number[];
  /** 2 vs 2: partners share a colour, and your team's coins show who dropped them */
  teams?: boolean;
  /** the coin dropped now: it falls in */
  last?: number;
  /** your turn: the slots that take a coin shine in your colour */
  live?: boolean;
  /** a coin waits over a column, with a ring where it would land */
  hold?: [seat: number, col: number];
  /** orange rings, as on the real board: where this player's next coin makes a line */
  danger?: number;
  /** holes this player needs ("4-2"): faint coins */
  wish?: [seat: number, ...holes: string[]];
  /** numbers on coins, by hole ("2-1") */
  tags?: Record<string, string>;
}

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const LETTERS = 'yarmk';
/** 2 vs 2: seats 0 and 2 are your team, 1 and 3 the other */
const YOUR_TEAM = 0;

/** a stand as you see it, row by row from the top: y your coin, a Asha's, r Ravi's, m Meera's, "." a free hole */
export function stand(picture: string, more: Partial<SikkaScene> = {}): SikkaScene {
  const lines = picture.trim().split(/\s+/);
  return { cols: lines[0].length, rows: lines.length, line: 4, cells: [...lines.join('')].map((c) => LETTERS.indexOf(c)), ...more };
}

/** the player drops a coin in a column (1 is the left one): it lands on the lowest free hole */
export function drop(s: SikkaScene, seat: number, col: number): SikkaScene {
  const row = sikkaDropRow(s.cells, s.cols, s.rows, col - 1);
  if (row < 0) throw new Error(`column ${col} is full`);
  const at = row * s.cols + col - 1;
  return { ...s, cells: s.cells.map((c, i) => (i === at ? seat : c)), last: at, live: undefined, hold: undefined, danger: undefined, wish: undefined, tags: undefined };
}

/** the real board of a room as it starts, with everyone's first coin in the bottom row */
export function realStand(players: number, opts: { line?: number; big?: boolean } = {}): SikkaScene {
  const { cols, rows } = sikkaSizeOf(players, opts.line ?? 4, false, !!opts.big);
  const from = Math.floor((cols - players) / 2);
  const cells = Array.from({ length: cols * rows }, (_, i) => (i >= cols * (rows - 1) + from && i < cols * (rows - 1) + from + players ? (i % cols) - from : -1));
  return { cols, rows, line: opts.line ?? 4, cells };
}

const colours = (s: SikkaScene) => s.cells.map((c) => (s.teams && c >= 0 ? c % 2 : c));

/** the line that wins, through the coin dropped now */
export function winOf(s: SikkaScene): number[] | null {
  if (s.last === undefined) return null;
  const run = runAt(colours(s), s.cols, s.rows, s.last);
  return run.length >= s.line ? run : null;
}

/** everyone's longest line, as the number on their seat in the game */
export function longest(s: SikkaScene, players = 2): number[] {
  const colour = colours(s);
  return Array.from({ length: players }, (_, p) => Math.max(0, ...colour.map((c, i) => (c === p ? runAt(colour, s.cols, s.rows, i).length : 0))));
}

/** the selectors of a hole (column 1 is the left one, height 1 the bottom) and of a column's slot */
export const hole = (col: number, up: number): string => `[data-hole="${col}-${up}"]`;
export const slot = (col: number): string => `[data-slot="${col}"]`;

const ID = 'lxsik';
const HOLE = 0.4;
/** where a held coin waits, half in its slot */
const HELD = -0.86;

/** a #rrggbb colour mixed towards another by t (0..1) */
function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const y = p(b);
  return `#${p(a).map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

/** each colour's raised mark, as on the real coins: four dots, star, diamond, plus, triangle, square, ring, three bars */
const MARKS = [
  [ring(0, -0.1, 0.06), ring(0, 0.1, 0.06), ring(-0.1, 0, 0.06), ring(0.1, 0, 0.06)].join(''),
  'M0 -0.17L0.045 -0.055L0.165 -0.052L0.07 0.022L0.103 0.14L0 0.07L-0.103 0.14L-0.07 0.022L-0.165 -0.052L-0.045 -0.055Z',
  'M0 -0.17L0.13 0L0 0.17L-0.13 0Z',
  'M-0.14 -0.03h0.28v0.06h-0.28ZM-0.03 -0.14h0.06v0.28h-0.06Z',
  'M0 -0.16L0.15 0.11L-0.15 0.11Z',
  'M-0.11 -0.11h0.22v0.22h-0.22Z',
  `${ring(0, 0, 0.15)}${ring(0, 0, 0.07)}`,
  'M-0.14 -0.11h0.28v0.055h-0.28ZM-0.14 -0.0275h0.28v0.055h-0.28ZM-0.14 0.055h0.28v0.055h-0.28Z',
];

/** a minted coin: metal body, a raised ring, the colour's mark (or a number, or who dropped it) and a shine */
function Coin({ colour, tag, who }: { colour: number; tag?: string; who?: string }) {
  return (
    <>
      <circle r={HOLE - 0.03} fill={`url(#${ID}-c${colour})`} />
      <circle r={0.28} fill="none" stroke="rgba(0,0,0,0.24)" strokeWidth={0.035} transform="translate(0.012 0.018)" />
      <circle r={0.28} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={0.028} />
      {tag || who ? (
        <text className={cx('lxsik-tag', !tag && 'who')} y={tag ? 0.16 : 0.11} data-no-translate={tag ? true : undefined}>
          {tag ?? who}
        </text>
      ) : (
        <>
          <path d={MARKS[colour]} fillRule="evenodd" fill="rgba(0,0,0,0.28)" transform="translate(0.014 0.02)" />
          <path d={MARKS[colour]} fillRule="evenodd" fill="rgba(255,255,255,0.42)" />
        </>
      )}
      <ellipse rx={0.15} ry={0.07} cx={-0.12} cy={-0.19} fill="#fff" opacity={0.45} transform="rotate(-28 -0.12 -0.19)" />
    </>
  );
}

/** a linear or round run of colours from the real stand */
const stops = (list: [offset: number, colour: string, opacity?: number][]) => list.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />);

function Defs() {
  return (
    <defs>
      {PARTY_COLORS_8.map((c, i) => (
        <radialGradient key={c} id={`${ID}-c${i}`} cx="0.36" cy="0.3" r="0.82">
          {stops([[0, mix(c, '#ffffff', 0.72)], [0.3, mix(c, '#ffffff', 0.12)], [0.72, c], [1, mix(c, '#000000', 0.55)]])}
        </radialGradient>
      ))}
      <linearGradient id={`${ID}-wood`} x1="0" y1="0" x2="0.3" y2="1">
        {stops([[0, '#c27c3e'], [0.5, '#965626'], [1, '#6c3914']])}
      </linearGradient>
      <linearGradient id={`${ID}-dark`} x1="0" y1="0" x2="0" y2="1">
        {stops([[0, '#8a4c1f'], [1, '#4a240b']])}
      </linearGradient>
      <linearGradient id={`${ID}-post`} x1="0" y1="0" x2="1" y2="0">
        {stops([[0, '#4e270c'], [0.4, '#a8642c'], [0.6, '#8a4d1d'], [1, '#3e1e08']])}
      </linearGradient>
      <linearGradient id={`${ID}-brass`} x1="0" y1="0" x2="0" y2="1">
        {stops([[0, '#fff0b8'], [0.45, '#d9a845'], [1, '#85590f']])}
      </linearGradient>
      <linearGradient id={`${ID}-chan`} x1="0" y1="0" x2="1" y2="0">
        {stops([[0, '#0d0502'], [0.5, '#2c170a'], [1, '#0d0502']])}
      </linearGradient>
      <radialGradient id={`${ID}-pit`} cx="0.5" cy="0.64" r="0.62">
        {stops([[0.7, '#000', 0], [1, '#000', 0.62]])}
      </radialGradient>
      <pattern id={`${ID}-grain`} width="2.4" height="0.55" patternUnits="userSpaceOnUse">
        <path d="M0 0.12Q0.6 0.04 1.2 0.15T2.4 0.12M0 0.38Q0.7 0.46 1.3 0.36T2.4 0.4" fill="none" stroke="#2e1404" strokeWidth="0.022" opacity="0.4" />
      </pattern>
    </defs>
  );
}

export function SikkaScenes({ scene: s }: { scene: SikkaScene }) {
  const { cols, rows, cells, last } = s;
  const colour = colours(s);
  const paint = (seat: number) => (s.teams ? seat % 2 : seat);
  const win = winOf(s);
  const mid = (i: number) => ({ x: (i % cols) + 0.5, y: Math.floor(i / cols) + 0.5 });
  const place = (i: number) => `translate(${mid(i).x} ${mid(i).y})`;
  const nameOf = (i: number) => `${(i % cols) + 1}-${rows - Math.floor(i / cols)}`;
  const lands = (col: number) => sikkaDropRow(cells, cols, rows, col) * cols + col;
  const fallMs = last === undefined ? 0 : Math.round(300 + 150 * Math.sqrt(Math.floor(last / cols) + 1));
  const danger = s.danger === undefined ? [] : winningCols(colour, cols, rows, s.line, paint(s.danger)).map(lands);
  const [wisher, ...wished] = s.wish ?? [0];
  // names on the coins stay readable: no stroke through them
  const [a, b] = win && !s.teams ? [mid(win[0]), mid(win[win.length - 1])] : [];

  let face = `M-0.16 -0.16H${cols + 0.16}V${rows + 0.16}H-0.16Z`;
  cells.forEach((_, i) => (face += ring(mid(i).x, mid(i).y, HOLE)));
  // the crest: one arch over each slot
  let crest = 'M-0.24 -0.08V-0.5';
  for (let c = 0; c < cols; c++) crest += `Q${c + 0.5} -0.86 ${c + 1} -0.5`;
  crest += `H${cols + 0.24}V-0.08Z`;

  return (
    <svg className={cx('lxsik', win && 'has-win')} viewBox={`-0.5 -1.3 ${cols + 1} ${rows + 1.9}`} role="img" aria-label="Coin stand" style={{ '--win-ms': `${fallMs}ms`, '--my': PARTY_COLORS_8[paint(s.hold?.[0] ?? 0)] } as CSSProperties}>
      <Defs />
      <rect x={-0.16} y={-0.3} width={cols + 0.32} height={rows + 0.46} fill="#120601" />
      {Array.from({ length: cols }, (_, c) => (
        <rect key={c} x={c + 0.1} y={-0.3} width={0.8} height={rows + 0.3} rx={0.4} fill={`url(#${ID}-chan)`} />
      ))}
      {cells.map((seat, i) => {
        if (seat < 0) return null;
        const fresh = i === last;
        const style = { '--i': win?.indexOf(i) ?? 0, '--fall': `${HELD - mid(i).y}px`, '--fall-ms': `${fallMs}ms` } as CSSProperties;
        return (
          <g key={`${i}${fresh ? 'f' : ''}`} transform={place(i)}>
            <g className={cx('lxsik-coin', fresh && 'fresh', (win?.includes(i) || s.tags?.[nameOf(i)]) && 'won')} style={style}>
              <Coin colour={colour[i]} tag={s.tags?.[nameOf(i)]} who={s.teams && seat % 2 === YOUR_TEAM ? NAMES[seat] : undefined} />
            </g>
          </g>
        );
      })}

      <path className="lxsik-face" d={face} fill={`url(#${ID}-wood)`} fillRule="evenodd" />
      <path d={face} fill={`url(#${ID}-grain)`} fillRule="evenodd" />
      {cells.map((_, i) => (
        <circle key={i} data-hole={nameOf(i)} className="lxsik-pit" cx={mid(i).x} cy={mid(i).y} r={HOLE} fill={`url(#${ID}-pit)`} />
      ))}
      <rect className="lxsik-bevel" x={-0.14} y={-0.14} width={cols + 0.28} height={rows + 0.28} rx={0.05} />
      <path className="lxsik-crest" d={crest} fill={`url(#${ID}-dark)`} />
      {Array.from({ length: cols + 1 }, (_, c) => (
        <circle key={c} cx={c} cy={-0.47} r={0.05} fill={`url(#${ID}-brass)`} />
      ))}
      {[-0.46, cols + 0.16].map((x) => (
        <g key={x}>
          <rect x={x} y={-0.82} width={0.3} height={rows + 1} rx={0.1} fill={`url(#${ID}-post)`} />
          <rect x={x - 0.03} y={-0.6} width={0.36} height={0.08} rx={0.03} fill={`url(#${ID}-brass)`} />
          <rect x={x - 0.03} y={rows - 0.1} width={0.36} height={0.08} rx={0.03} fill={`url(#${ID}-brass)`} />
          <circle cx={x + 0.15} cy={-0.9} r={0.14} fill={`url(#${ID}-brass)`} />
        </g>
      ))}
      <rect x={-0.5} y={rows + 0.12} width={cols + 1} height={0.3} rx={0.08} fill={`url(#${ID}-dark)`} />
      {Array.from({ length: cols }, (_, c) => (
        <g key={c} className={cx('lxsik-col', cells[c] >= 0 && 'full', s.live && 'live', s.hold?.[1] === c + 1 && 'on')}>
          <rect className="lxsik-slot" x={c + 0.14} y={-0.42} width={0.72} height={0.15} rx={0.075} />
          <rect data-slot={c + 1} x={c + 0.06} y={-0.62} width={0.88} height={0.5} fill="transparent" />
        </g>
      ))}

      {cells.map(
        (_, i) =>
          wished.includes(nameOf(i)) && (
            <g key={`wish${i}`} transform={place(i)} className="lxsik-wish" style={{ '--c': PARTY_COLORS_8[paint(wisher)] } as CSSProperties}>
              <circle r={HOLE - 0.05} />
            </g>
          ),
      )}
      {danger.map((i) => (
        <g key={`d${i}`} transform={place(i)}>
          <circle className="lxsik-danger" r={HOLE + 0.02} />
        </g>
      ))}
      {last !== undefined && !win && (
        <g key={`l${last}`} transform={place(last)}>
          <circle className="lxsik-last" r={HOLE + 0.03} />
        </g>
      )}
      {win?.map((i, k) => (
        <g key={`w${i}`} transform={place(i)}>
          <circle className="lxsik-win" r={HOLE + 0.03} style={{ '--i': k } as CSSProperties} />
        </g>
      ))}
      {a && b && (
        <g key={`s${win!.join()}`} transform={`translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`}>
          <path className="lxsik-strike" d={`M0 0H${Math.hypot(b.x - a.x, b.y - a.y)}`} />
        </g>
      )}
      {s.hold && (
        <>
          <g transform={place(lands(s.hold[1] - 1))} className="lxsik-wish" style={{ '--c': PARTY_COLORS_8[paint(s.hold[0])] } as CSSProperties}>
            <circle r={HOLE - 0.05} />
          </g>
          <g transform={`translate(${s.hold[1] - 0.5} ${HELD})`}>
            <g className="lxsik-held">
              <Coin colour={paint(s.hold[0])} />
            </g>
          </g>
        </>
      )}
    </svg>
  );
}
