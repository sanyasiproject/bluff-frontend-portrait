// Sea Battle's sample board: one sea big (its corner, or whole) or a few small ones, drawn like the game's. Shots, salvos, torpedoes and radar work as on the server; a fleet the game would refuse throws
import '../../styles/learn-seabattle.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { PARTY_COLORS_8, SEA_COLS, SEA_SIZE, seaFleetError, seaShipCells, type SeaPower, type SeaShip } from '../../types';

const N = SEA_SIZE;
const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

/** one player's sea: whose, the ships, the shots (0 none, 1 miss, 2 hit, 3 sunk) and the squares of the last shot */
export interface Sea {
  of: number;
  fleet: SeaShip[];
  shots: number[];
  last: number[];
}
/** a radar's 9 squares (top left one) and how many ship squares hide there; without a number it is only aimed */
export interface Radar {
  x: number;
  y: number;
  count?: number;
}

export interface SeabattleScene {
  /** one sea, or two to four small ones */
  seas: Sea[];
  /** all 100 squares; else only the corner at the top left */
  whole?: boolean;
  /** every ship is shown, not only yours and the sunk ones */
  open?: boolean;
  /** placing the ships: `ready` was pressed or not */
  place?: 'now' | 'ready';
  /** the length on each ship */
  lens?: boolean;
  /** this ship was just dragged (from so far away) or turned */
  moved?: { ship: number; from?: [number, number] };
  /** who fires now, the seconds left, your powers and the one you use */
  turn?: number;
  clock?: number;
  held?: SeaPower[];
  use?: SeaPower;
  /** squares picked for a salvo, a torpedo's row (1 to 10), radars, squares where no ship can be */
  aim?: string[];
  row?: number;
  radars?: Radar[];
  no?: string[];
  /** small seas: a sign on each, and the one aimed at */
  signs?: string[];
  target?: number;
}

const ix = (name: string) => (Number(name.slice(1)) - 1) * N + SEA_COLS.indexOf(name[0]);
export const nameOf = (i: number): string => `${SEA_COLS[i % N]}${Math.floor(i / N) + 1}`;
const cellsOf = (s: SeaShip) => seaShipCells(s).map(([x, y]) => y * N + x);
/** the selectors of a square ("C2"), of a player's whole sea and of a power's button */
export const sq = (name: string, seat?: number): string => `${seat === undefined ? '' : `[data-sea="${seat}"] `}[data-c="${name}"]`;
export const whole = (seat: number): string => `[data-sea="${seat}"]`;
export const btn = (name: string): string => `[data-b="${name}"]`;

/** ships by their first square and length: "B2-3" lies to the right, "F4|2" goes down */
const parse = (ships: string): SeaShip[] =>
  ships.split(' ').map((t) => {
    const [at, len] = t.split(/[-|]/);
    const i = ix(at);
    return { x: i % N, y: Math.floor(i / N), len: Number(len), v: t.includes('|') };
  });

/** a sea with a fleet the game allows; `wrong`: one that it does not */
export function sea(of: number, ships: string, wrong = false): Sea {
  const fleet = parse(ships);
  const err = seaFleetError(fleet);
  if (!!err !== wrong) throw new Error(`${ships}: ${err ?? 'this fleet is fine'}`);
  return { of, fleet, shots: new Array(N * N).fill(0), last: [] };
}

/** shots at these squares, one by one: a ship with every square hit sinks */
export function fire(s: Sea, ...squares: string[]): Sea {
  const shots = [...s.shots];
  const last = squares.map(ix);
  for (const c of last) {
    if (shots[c]) throw new Error(`${nameOf(c)}: already fired there`);
    const ship = s.fleet.map(cellsOf).find((cells) => cells.includes(c));
    shots[c] = ship ? 2 : 1;
    if (ship?.every((x) => shots[x] === 2)) for (const x of ship) shots[x] = 3;
  }
  return { ...s, shots, last };
}

/** earlier shots, without the splash of the last one */
export const calm = (s: Sea): Sea => ({ ...s, last: [] });
/** the ships a player has left */
export const left = (s: Sea): number => s.fleet.filter((f) => cellsOf(f).some((c) => s.shots[c] < 3)).length;
/** every ship sunk but these squares */
export const sinkBut = (s: Sea, ...keep: string[]): Sea => calm(fire(s, ...s.fleet.flatMap(cellsOf).map(nameOf).filter((c) => !keep.includes(c) && !s.shots[ix(c)])));

/** the first ship square not hit yet, from the left; null when the row has none */
export function torpedoHits(s: Sea, row: number): string | null {
  for (let x = 0; x < N; x++) {
    const c = (row - 1) * N + x;
    if (s.shots[c] < 2 && s.fleet.some((f) => cellsOf(f).includes(c))) return nameOf(c);
  }
  return null;
}

/** the 9 squares round this one, kept inside the sea, and the ship squares in them that are not hit yet */
export function radarAt(s: Sea, square: string): Required<Radar> {
  const i = ix(square);
  const x = Math.max(0, Math.min(N - 3, (i % N) - 1));
  const y = Math.max(0, Math.min(N - 3, Math.floor(i / N) - 1));
  const cells = s.fleet.flatMap(cellsOf).filter((c) => s.shots[c] < 2 && c % N >= x && c % N < x + 3 && Math.floor(c / N) >= y && Math.floor(c / N) < y + 3);
  return { x, y, count: cells.length };
}

/** the squares round a ship: no other ship can be there */
export function around(s: Sea, ship: number): string[] {
  const own = new Set(cellsOf(s.fleet[ship]));
  const out = new Set<number>();
  for (const c of own)
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const x = (c % N) + dx;
        const y = Math.floor(c / N) + dy;
        if (x >= 0 && y >= 0 && x < N && y < N && !own.has(y * N + x)) out.add(y * N + x);
      }
  return [...out].sort((a, b) => a - b).map(nameOf);
}

/** ships that touch or cover another: red while placing */
const clash = (fleet: SeaShip[]) => {
  const at = fleet.map(seaShipCells);
  return new Set(at.flatMap((a, i) => (at.some((b, j) => i !== j && a.some(([x, y]) => b.some(([u, w]) => Math.abs(u - x) <= 1 && Math.abs(w - y) <= 1))) ? [i] : [])));
};

/** the grey warship lying over its squares, bow to the right (or down) */
function Warship({ s, sunk, bad, len }: { s: SeaShip; sunk: boolean; bad: boolean; len: boolean }) {
  const L = s.len;
  const hull = `M0.14 0.2H${L - 0.6}Q${L - 0.08} 0.32 ${L - 0.06} 0.5Q${L - 0.08} 0.68 ${L - 0.6} 0.8H0.14Q0.06 0.8 0.06 0.66V0.34Q0.06 0.2 0.14 0.2Z`;
  return (
    <g transform={s.v ? `translate(${s.x + 1} ${s.y}) rotate(90)` : `translate(${s.x} ${s.y})`} className={cx('lxsb-ship', sunk && 'sunk', bad && 'bad')}>
      <path d={hull} transform="translate(0.05 0.07)" fill="#000" opacity="0.35" />
      <path d={hull} className="lxsb-hull" />
      <path d={`M0.2 0.5H${L - 0.5}`} stroke="#cfd8dc" strokeWidth="0.03" strokeOpacity="0.6" />
      {Array.from({ length: Math.max(1, L - 2) }, (_, i) => (
        <rect key={i} x={0.5 + i * 0.95} y="0.33" width="0.62" height="0.34" rx="0.06" className="lxsb-house" />
      ))}
      <path d={`M${L - 0.8} 0.5h0.4`} stroke="#37474f" strokeWidth="0.07" strokeLinecap="round" />
      <circle cx={L - 0.8} cy="0.5" r="0.14" fill="#455a64" />
      <circle cx="0.3" cy="0.5" r="0.07" fill="#eceff1" />
      {sunk && <path d={`M${L * 0.3} 0.2l0.12 0.2l-0.1 0.12l0.14 0.28M${L * 0.7} 0.2l-0.1 0.2l0.12 0.12l-0.08 0.28`} fill="none" stroke="#0a0a0a" strokeWidth="0.06" />}
      {len && (
        <g transform={`translate(${L / 2} 0.5)${s.v ? ' rotate(-90)' : ''}`} className="lxsb-len">
          <circle r="0.46" />
          <text y="0.24">{L}</text>
        </g>
      )}
    </g>
  );
}

/** a sea with its grid, ships, shots, radars and aims, in squares */
function Water({ s, sea, cols, rows, small }: { s: SeabattleScene; sea: Sea; cols: number; rows: number; small?: boolean }) {
  const cut = cols < N;
  const m = small ? 0.12 : 0.78;
  const w = cols + (cut ? 0.5 : 0);
  const h = rows + (cut ? 0.5 : 0);
  const id = `lxsb${small ? 'm' : 'b'}${cols}${rows}`;
  const bad = s.place ? clash(sea.fleet) : new Set<number>();
  const fresh = `${sea.of}-${sea.last.join('.')}-${s.row ?? ''}`;
  const inside = (c: number) => c % N < cols && Math.floor(c / N) < rows;
  return (
    <svg className={cx('lxsb-sea', small && 'small')} viewBox={`${-m} ${-m} ${w + m + 0.12} ${h + m + 0.12}`} role="img" aria-label="Sea">
      <defs>
        <linearGradient id={`${id}x`}>
          <stop offset={(cols - 0.1) / w} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <linearGradient id={`${id}y`} x2="0" y2="1">
          <stop offset={(rows - 0.1) / h} stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x="-1" y="-1" width={w + 2} height={h + 2}>
          <rect x="-1" y="-1" width="1" height={h + 2} fill="#fff" />
          <rect y="-1" width={w} height="1" fill="#fff" />
          <rect width={w} height={h} fill={`url(#${id}x)`} />
          <rect width={w} height={h} fill={`url(#${id}y)`} />
        </mask>
      </defs>
      <g mask={cut ? `url(#${id})` : undefined}>
        <rect width={w} height={h} className="lxsb-water" />
        {!small && (
          <g className="lxsb-waves">
            {Array.from({ length: Math.ceil(rows / 2) }, (_, i) => (
              <path key={i} d={`M0 ${1.2 + i * 2.1}${'q0.5 -0.22 1 0'.repeat(Math.floor(w))}`} />
            ))}
          </g>
        )}
        <path className="lxsb-lines" d={Array.from({ length: cols + 1 }, (_, i) => `M${i} 0V${h}`).join('') + Array.from({ length: rows + 1 }, (_, i) => `M0 ${i}H${w}`).join('')} />
      </g>
      {!small && (
        <g className={cx('lxsb-names', !cut && 'whole')}>
          {Array.from({ length: cols }, (_, i) => (
            <text key={i} x={i + 0.5} y="-0.2" textAnchor="middle">
              {SEA_COLS[i]}
            </text>
          ))}
          {Array.from({ length: rows }, (_, i) => (
            <text key={i} x="-0.18" y={i + 0.68} textAnchor="end">
              {i + 1}
            </text>
          ))}
        </g>
      )}
      {sea.fleet.map((f, i) => {
        const cells = cellsOf(f);
        const sunk = cells.every((c) => sea.shots[c] === 3);
        if (!cells.every(inside) || !(sunk || s.open || sea.of === 0)) return null;
        const from = s.moved?.ship === i ? s.moved.from : undefined;
        const turned = s.moved?.ship === i && !from;
        return (
          <g key={`${i}${fresh}${f.x}${f.y}${f.v}`} className={cx(from && 'lxsb-slide', turned && 'lxsb-turn')} style={from ? ({ '--dx': `${from[0]}px`, '--dy': `${from[1]}px` } as CSSProperties) : turned ? { transformOrigin: `${f.x + 0.5}px ${f.y + 0.5}px` } : undefined}>
            <Warship s={f} sunk={sunk} bad={bad.has(i)} len={!!s.lens} />
          </g>
        );
      })}
      {(s.no ?? []).map(ix).filter(inside).map((c) => (
        <path key={`n${c}`} d="M-0.17 -0.17L0.17 0.17M-0.17 0.17L0.17 -0.17" transform={`translate(${(c % N) + 0.5} ${Math.floor(c / N) + 0.5})`} className="lxsb-no" />
      ))}
      {s.row && <Row row={s.row} w={w} />}
      {sea.shots.map((v, c) => {
        if (!v || !inside(c)) return null;
        const now = sea.last.includes(c);
        return (
          <g key={now ? `${c}${fresh}` : c} transform={`translate(${(c % N) + 0.5} ${Math.floor(c / N) + 0.5})`}>
            {now && <rect x="-0.47" y="-0.47" width="0.94" height="0.94" rx="0.12" className="lxsb-last" />}
            {v === 1 ? (
              <circle r="0.19" className="lxsb-miss" />
            ) : (
              <g className={cx('lxsb-hit', v === 3 && 'sunk')}>
                <circle r="0.38" className="lxsb-glow" />
                <path d="M-0.16 0.22Q-0.26 -0.06 -0.06 -0.3Q-0.06 -0.06 0.06 0Q0.12 -0.16 0.04 -0.3Q0.3 -0.06 0.14 0.22Z" transform="translate(0 0.04) scale(1.15)" className="lxsb-flame" />
              </g>
            )}
            {now && <circle r="0.4" className={v === 1 ? 'lxsb-splash' : 'lxsb-boom'} />}
          </g>
        );
      })}
      {(s.aim ?? []).map(ix).filter(inside).map((c) => (
        <g key={`a${c}`} transform={`translate(${(c % N) + 0.5} ${Math.floor(c / N) + 0.5})`} className="lxsb-aim">
          <circle r="0.34" />
          <path d="M-0.2 0H0.2M0 -0.2V0.2" />
        </g>
      ))}
      {(s.radars ?? []).map((r) => (
        <g key={`r${r.x}-${r.y}`} className="lxsb-radar">
          <rect x={r.x + 0.04} y={r.y + 0.04} width="2.92" height="2.92" rx="0.18" />
          {r.count !== undefined && (
            <>
              <circle cx={r.x + 2.42} cy={r.y + 0.58} r="0.62" />
              <text x={r.x + 2.42} y={r.y + 0.94}>
                {r.count}
              </text>
            </>
          )}
        </g>
      ))}
      <g data-sea={sea.of}>
        <rect width={cols} height={rows} fill="transparent" />
        {Array.from({ length: cols * rows }, (_, i) => (
          <rect key={i} data-c={`${SEA_COLS[i % cols]}${Math.floor(i / cols) + 1}`} x={i % cols} y={Math.floor(i / cols)} width="1" height="1" fill="transparent" />
        ))}
      </g>
    </svg>
  );
}

/** a torpedo's row, with an arrow where it starts */
function Row({ row, w }: { row: number; w: number }) {
  return (
    <g className="lxsb-row" transform={`translate(0 ${row - 1})`}>
      <rect x="0.02" y="0.04" width={w} height="0.92" rx="0.1" />
      <path d="M0.16 0.5H0.8M0.54 0.24L0.8 0.5L0.54 0.76" />
    </g>
  );
}

/** the power buttons' pictures and words, as in the game */
const POWER: Record<SeaPower, [icon: string, name: string]> = { radar: ['📡', 'Radar'], salvo: ['💥', 'Salvo'], torpedo: ['🚀', 'Torpedo'] };

const ofSeat = (seat: number) => ({ '--pc': PARTY_COLORS_8[seat] }) as CSSProperties;
const seaName = (seat: number) => (seat === 0 ? 'Your sea' : `${NAMES[seat]}’s sea`);
const turnName = (seat: number) => (seat === 0 ? 'Your turn' : `${NAMES[seat]}’s turn`);

function Bar({ s }: { s: SeabattleScene }) {
  if (s.place) {
    return (
      <div className="lxsb-bar">
        <b className="lxsb-btn" data-b="shuffle">
          🔀 Shuffle
        </b>
        {s.clock !== undefined && <b className={cx('lxsb-clock', s.clock <= 5 && 'low')}>{`⏱️ ${s.clock}`}</b>}
        <b className="lxsb-btn go" data-b="ready">
          {s.place === 'ready' && <i>✓</i>} <span>Ready</span>
        </b>
      </div>
    );
  }
  return (
    <div className="lxsb-bar">
      {s.seas.length === 1 && (
        <b className="lxsb-name" style={ofSeat(s.seas[0].of)}>
          {seaName(s.seas[0].of)}
        </b>
      )}
      {s.clock !== undefined && <b className={cx('lxsb-clock', s.clock <= 5 && 'low')}>{`⏱️ ${s.clock}`}</b>}
      {s.held?.map((p, i) => (
        <b key={`${p}${i}`} className={cx('lxsb-btn', 'power', s.use === p && 'on')} data-b={p}>
          <i aria-hidden>{POWER[p][0]}</i> <span>{POWER[p][1]}</span>
        </b>
      ))}
      {s.held?.length === 0 && <b className="lxsb-none">No power</b>}
      {s.turn !== undefined && !s.held && (
        <b className="lxsb-turn-of" style={ofSeat(s.turn)} data-b="turn">
          <i>🎯</i> <span>{turnName(s.turn)}</span>
        </b>
      )}
    </div>
  );
}

export function SeabattleScenes({ scene: s }: { scene: SeabattleScene }) {
  if (s.seas.length === 1) {
    return (
      <div className="lxsb">
        <Water s={s} sea={s.seas[0]} cols={s.whole ? N : 7} rows={s.whole ? N : 6} />
        <Bar s={s} />
      </div>
    );
  }
  return (
    <div className="lxsb many">
      <div className="lxsb-grid">
        {s.seas.map((x, i) => (
          <figure key={x.of} className={cx('lxsb-mini', s.target === x.of && 'aimed', s.signs?.[i] === '🚪' && 'gone')} style={ofSeat(x.of)}>
            <figcaption>
              <b>{seaName(x.of)}</b>
              {s.signs?.[i] && <i>{s.signs[i]}</i>}
            </figcaption>
            <Water s={{ ...s, row: undefined, aim: undefined, radars: undefined, no: undefined }} sea={x} cols={s.whole ? N : 6} rows={s.whole ? N : 4} small />
          </figure>
        ))}
      </div>
      <Bar s={s} />
    </div>
  );
}
