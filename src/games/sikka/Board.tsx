// Sikka Line stand: a carved wooden takht with brass-rimmed holes, a crest of coin slots, pillars and a plinth
import '../../styles/sikka-board.css';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPE } from 'react';
import { cx } from '../../lib/cards';
import { sikkaDropRow } from '../../types';
import { Coin, HOLE, holePath, SikkaDefs } from './Art';
import type { CoinLook } from './designs';

interface Props {
  cols: number;
  rows: number;
  /** rows × cols: -1 empty, else the colour index */
  cells: number[];
  /** the colours by index (PARTY_COLORS_8) */
  palette: readonly string[];
  /** each cell's coin design: the design of whoever dropped it (Plain when missing) */
  looks?: readonly (CoinLook | undefined)[];
  /** my coin design, for the held coin */
  myLook?: CoinLook;
  last: { seq: number; col: number; row: number } | null;
  win: number[] | null;
  /** my turn: taps drop coins */
  live: boolean;
  myColor: number;
  /** cells where a rival lines up next drop (shown on my turn) */
  threats?: number[];
  onDrop: (col: number) => void;
  /** a tap on a full column */
  onFull?: () => void;
  /** the held coin moved to a column */
  onPick?: (col: number) => void;
}

/** frame sizes in cell units */
const SK_SIDE = 0.5;
const SK_TOP = 1.3;
const SK_BOT = 0.6;
/** where a held coin waits, half in its slot */
const HELD_Y = -0.86;

/** the stand's width / height, for sizing the stage */
export const sikkaRatio = (cols: number, rows: number) => (cols + SK_SIDE * 2) / (rows + SK_TOP + SK_BOT);
/** how long a coin takes to fall to a row */
export const fallMs = (row: number) => Math.round(300 + 150 * Math.sqrt(row + 1));

const ID = 'sk';

export function SikkaBoard({ cols, rows, cells, palette, looks, myLook, last, win, live, myColor, threats = [], onDrop, onFull, onPick }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const press = useRef<number | null>(null);
  const W = cols + SK_SIDE * 2;
  const H = rows + SK_TOP + SK_BOT;
  const full = (c: number) => cells[c] !== -1;

  useEffect(() => {
    if (!live) setHover(null);
  }, [live]);

  /** the column under a screen point, or null off the board */
  const colAt = (clientX: number): number | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    const c = Math.floor(((clientX - r.left) / r.width) * W - SK_SIDE);
    return c >= 0 && c < cols ? c : null;
  };
  const show = (c: number | null) => {
    if (c !== null && c !== hover && !full(c)) onPick?.(c);
    setHover(c);
  };
  const tryDrop = (c: number) => {
    if (!live) return;
    if (full(c)) return onFull?.();
    onDrop(c);
  };
  const down = (e: RPE<SVGSVGElement>) => {
    if (!live) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const c = colAt(e.clientX);
    press.current = c;
    show(c);
  };
  const move = (e: RPE<SVGSVGElement>) => {
    if (!live || (e.pointerType !== 'mouse' && press.current === null)) return;
    const c = colAt(e.clientX);
    if (press.current !== null) press.current = c;
    show(c);
  };
  const up = (e: RPE<SVGSVGElement>) => {
    const c = press.current;
    press.current = null;
    if (e.pointerType !== 'mouse') setHover(null);
    if (c !== null && c === colAt(e.clientX)) tryDrop(c);
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!live) return;
    const at = hover ?? Math.floor(cols / 2);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      setHover(Math.max(0, Math.min(cols - 1, at + (e.key === 'ArrowLeft' ? -1 : 1))));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tryDrop(at);
    }
  };

  // the front plate: one carved plate with a round hole per cell
  let face = `M-0.16 -0.16H${cols + 0.16}V${rows + 0.16}H-0.16Z`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) face += holePath(c + 0.5, r + 0.5, HOLE);
  // the crest: a scalloped rail with one arch over each slot
  let crest = 'M-0.24 -0.08V-0.5';
  for (let c = 0; c < cols; c++) crest += `Q${c + 0.5} -0.86 ${c + 1} -0.5`;
  crest += `H${cols + 0.24}V-0.08Z`;

  const winSet = new Set(win ?? []);
  const fallFor = last ? fallMs(last.row) : 0;
  const coins = cells.map((v, i) => {
    if (v < 0) return null;
    const r = Math.floor(i / cols);
    const c = i % cols;
    const fresh = !!last && last.row === r && last.col === c;
    const style = { '--i': win ? win.indexOf(i) : 0, ...(fresh && { '--fall': `${HELD_Y - (r + 0.5)}px`, '--fall-ms': `${fallFor}ms` }) } as CSSProperties;
    return (
      <g key={fresh ? `${i}-${last!.seq}` : i} transform={`translate(${c + 0.5} ${r + 0.5})`}>
        <g className={cx('sk-coin', fresh && 'fresh', winSet.has(i) && 'won')} style={style}>
          <Coin id={ID} color={v} look={looks?.[i]} />
        </g>
      </g>
    );
  });

  const ghostCol = live && hover !== null && !full(hover) ? hover : null;
  const landRow = ghostCol !== null ? sikkaDropRow(cells, cols, rows, ghostCol) : -1;
  const ctr = (i: number) => ({ x: (i % cols) + 0.5, y: Math.floor(i / cols) + 0.5 });
  const winA = win?.length ? ctr(win[0]) : null;
  const winB = win?.length ? ctr(win[win.length - 1]) : null;

  return (
    <svg
      ref={svg}
      className={cx('sk-svg', live && 'live', win && 'has-win')}
      viewBox={`${-SK_SIDE} ${-SK_TOP} ${W} ${H}`}
      role="img"
      aria-label={`Coin stand, ${cols} columns by ${rows} rows`}
      tabIndex={live ? 0 : -1}
      style={{ '--win-ms': `${fallFor}ms`, '--my': palette[myColor % palette.length] } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => ((press.current = null), setHover(null))}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
      onKeyDown={key}
    >
      <SikkaDefs id={ID} palette={palette} />

      {/* floor shadow, the dark back with a groove per column, then the coins behind the plate */}
      <ellipse className="sk-shadow" cx={cols / 2} cy={rows + 0.5} rx={cols / 2 + 0.9} ry={0.2} fill={`url(#${ID}-floor)`} />
      <rect className="sk-back" x={-0.16} y={-0.3} width={cols + 0.32} height={rows + 0.46} fill="#120601" />
      {Array.from({ length: cols }, (_, c) => (
        <rect key={c} className="sk-back" x={c + 0.1} y={-0.3} width={0.8} height={rows + 0.3} rx={0.4} fill={`url(#${ID}-chan)`} />
      ))}
      {coins}

      <path className="sk-face" d={face} fill={`url(#${ID}-wood)`} fillRule="evenodd" />
      <path className="sk-grain" d={face} fill={`url(#${ID}-grain)`} fillRule="evenodd" />
      <g className="sk-pits">
        {cells.map((_, i) => (
          <circle key={i} cx={ctr(i).x} cy={ctr(i).y} r={HOLE} fill={`url(#${ID}-pit)`} />
        ))}
      </g>
      <rect className="sk-bevel" x={-0.14} y={-0.14} width={cols + 0.28} height={rows + 0.28} rx={0.05} />

      {/* crest with a slot per column, pillars with brass caps, the plinth */}
      <path className="sk-crest" d={crest} fill={`url(#${ID}-dark)`} />
      {Array.from({ length: cols + 1 }, (_, c) => (
        <circle key={c} className="sk-stud" cx={c} cy={-0.47} r={0.05} fill={`url(#${ID}-brass)`} />
      ))}
      {[-0.46, cols + 0.16].map((x) => (
        <g key={x} className="sk-pillar">
          <rect x={x} y={-0.82} width={0.3} height={rows + 1} rx={0.1} fill={`url(#${ID}-post)`} />
          <rect x={x - 0.03} y={-0.6} width={0.36} height={0.08} rx={0.03} fill={`url(#${ID}-brass)`} />
          <rect x={x - 0.03} y={rows - 0.1} width={0.36} height={0.08} rx={0.03} fill={`url(#${ID}-brass)`} />
          <circle cx={x + 0.15} cy={-0.9} r={0.14} fill={`url(#${ID}-brass)`} />
        </g>
      ))}
      <rect className="sk-plinth" x={-SK_SIDE - 0.02} y={rows + 0.12} width={W + 0.04} height={0.3} rx={0.08} fill={`url(#${ID}-dark)`} />
      <rect className="sk-plinth-lip" x={-SK_SIDE + 0.04} y={rows + 0.13} width={W - 0.08} height={0.04} rx={0.02} />

      {/* columns: a slot mouth each (lit on my turn, shut when full), a light down the picked one */}
      {Array.from({ length: cols }, (_, c) => (
        <g key={c} className={cx('sk-col', full(c) && 'full', ghostCol === c && 'on', last?.col === c && 'last')}>
          <rect className="sk-col-hit" x={c} y={-SK_TOP} width={1} height={rows + SK_TOP + 0.14} />
          <rect className="sk-col-light" x={c + 0.04} y={-0.14} width={0.92} height={rows + 0.28} rx={0.12} />
          <rect className="sk-slot" x={c + 0.14} y={-0.42} width={0.72} height={0.15} rx={0.075} />
        </g>
      ))}

      {ghostCol !== null && landRow >= 0 && (
        <g transform={`translate(${ghostCol + 0.5} ${landRow + 0.5})`} className="sk-land">
          <circle r={HOLE - 0.06} />
        </g>
      )}
      {threats.map((i) => (
        <g key={`t${i}`} transform={`translate(${ctr(i).x} ${ctr(i).y})`}>
          <circle className="sk-threat" r={HOLE + 0.02} />
        </g>
      ))}
      {last && (
        <g key={`l${last.seq}`} transform={`translate(${last.col + 0.5} ${last.row + 0.5})`}>
          <circle className="sk-ripple" r={HOLE} />
          {!win && <circle className="sk-last" r={HOLE + 0.03} />}
        </g>
      )}
      {win?.map((i, k) => (
        <g key={`w${i}`} transform={`translate(${ctr(i).x} ${ctr(i).y})`}>
          <circle className="sk-win" r={HOLE + 0.03} style={{ '--i': k } as CSSProperties} />
        </g>
      ))}
      {winA && winB && (
        <g key={`s${win!.join()}`} transform={`translate(${winA.x} ${winA.y}) rotate(${(Math.atan2(winB.y - winA.y, winB.x - winA.x) * 180) / Math.PI})`}>
          <path className="sk-strike" d={`M0 0H${Math.hypot(winB.x - winA.x, winB.y - winA.y)}`} style={{ '--n': win!.length } as CSSProperties} />
        </g>
      )}

      {ghostCol !== null && (
        <g transform={`translate(${ghostCol + 0.5} ${HELD_Y})`}>
          <g className="sk-ghost">
            <Coin id={ID} color={myColor} look={myLook} />
          </g>
        </g>
      )}
    </svg>
  );
}
