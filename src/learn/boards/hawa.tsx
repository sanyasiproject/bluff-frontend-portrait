// Hawa's sample map: a small part of a round map, drawn by the game's own board; every flight, ring and point comes from the game's own rules. The lines under it show the three heights, how far everyone is, or the rounds
import { useRef } from 'react';
import { HawaBoard } from '../../games/hawa/HawaBoard';
import { CHOICE_ARROW, CHOICE_NAME, ghostOf, HAWA_CHOICES, hawaSeatColor, hawaTeam, LAYER_LETTER, LAYER_NAME, previewGain } from '../../games/hawa/logic';
import { HAWA_BALLOONS, HAWA_COLS, HAWA_REACH, HAWA_ROUNDS, HAWA_ROWS, HAWA_SHIFT_ROUND, hawaHolders, hawaStep, hawaWind, type HawaBalloon, type HawaView } from '../../types';
import type { LearnPop, LearnRun } from '../types';

type Wind = [number, number];
const ROWS = 5;
const COLS = 9;
/** the map goes on beside the picture (it is twice as wide); the picture starts at this column */
const START = 5;
/** row, column, points */
const VILLAGES: Record<string, [number, number, number]> = { A: [2, 5, 3], B: [1, 8, 2], C: [3, 0, 1] };

/** the low wind goes round village A, as the server's eddies do; everywhere else it drifts there */
const ROUND: Record<string, Wind> = { '-1,-1': [1, 0], '-1,0': [1, 0], '-1,1': [0, 1], '0,1': [0, 1], '1,1': [-1, 0], '1,0': [-1, 0], '1,-1': [0, -1], '0,-1': [0, -1], '0,0': [1, 0] };
function low(r: number, c: number): Wind {
  const dr = r - VILLAGES.A[0];
  const dc = c - VILLAGES.A[1];
  const up = Math.abs(dr) > 1 ? -Math.sign(dr) : 0;
  return ROUND[`${dr},${dc}`] ?? (up !== 0 && Math.abs(dc) <= 1 ? [0, up] : [-Math.sign(dc), up]);
}
/** the middle wind slants: down on the left of the picture, up on the right */
const middle = (r: number, c: number): Wind => [r <= 2 ? 1 : -1, c <= 4 ? 1 : -1];
/** the high wind: 2 squares to the right, 1 at the top and the bottom */
const high = (r: number): Wind => [r === 0 || r === ROWS - 1 ? 1 : 2, 0];
const windOf = (cols: number, from: number): Wind[][] =>
  [low, middle, high].map((w) => Array.from({ length: ROWS * cols }, (_, i) => w(Math.floor(i / cols), ((i % cols) - from + cols) % COLS)));
const WIND = windOf(COLS * 2, START);
const RING_WIND = windOf(COLS, 0);
const CALM: Wind[][] = [0, 1, 2].map(() => Array.from({ length: HAWA_ROWS * 30 }, (): Wind => [0, 0]));

export interface HawaScene {
  /** everyone's balloons; their columns are the picture's */
  balloons: HawaBalloon[];
  /** the villages in this sample ("AC"), all three when missing */
  villages?: string;
  round?: number;
  /** my choice for each balloon (1 up, 0 hold, −1 down): shows the buttons and the gold marks */
  pick?: number[];
  /** the balloon I choose for */
  sel?: number;
  /** the wind the arrows show: 0 low, 1 middle, 2 high; my balloon's when missing */
  layer?: number;
  /** where everyone was before this flight */
  came?: HawaBalloon[];
  /** a small map whose left and right side meet in the picture */
  ring?: boolean;
  /** the whole map of a real game with this many players */
  whole?: number;
  teams?: boolean;
  /** no lines under the map */
  bare?: boolean;
  /** no gold marks yet */
  plain?: boolean;
  /** the points on the buttons */
  gains?: boolean;
  lock?: 'open' | 'done';
  /** seconds left */
  secs?: number;
  /** under the map: how far everyone is from this village */
  near?: string;
  /** under the map: what each round gave, by seat */
  log?: number[][];
  /** under the map: the rounds and the high wind */
  turn?: boolean;
  /** under the map: everyone's points at the end, by seat */
  end?: number[];
  /** seats that left the game */
  left?: number[];
  /** under the map: the two teams, with what each partner gets */
  sides?: 'names' | 'points';
}

const HOMES: [number, number][] = [[2, 1], [2, 8], [3, 6], [1, 3]];
/** a balloon of a seat: row, column, height, which of theirs */
const of = (seat: number) => (row: number, col: number, layer = 1, k = 0): HawaBalloon => ({ seat, k, row, col, layer, out: false, homeRow: HOMES[seat][0], homeCol: HOMES[seat][1] });
export const you = of(0);
export const asha = of(1);
export const ravi = of(2);
export const meera = of(3);

/** the whole map of a real game: every part has the same villages, and balloons at the same places (as the server deals them) */
export function wholeMap(players: number): HawaScene {
  const part = HAWA_COLS[players] / players;
  const each = HAWA_BALLOONS[players];
  const rows = each === 3 ? [1, 4, 6] : [2, 5];
  const balloons = Array.from({ length: players * each }, (_, i): HawaBalloon => {
    const seat = Math.floor(i / each);
    const k = i % each;
    const at = { row: rows[k], col: seat * part + Math.floor((k * part) / each) };
    return { ...at, seat, k, layer: 1, out: false, homeRow: at.row, homeCol: at.col };
  });
  return { balloons, whole: players, bare: true };
}
const PART: [number, number, number][] = [[2, 0.3, 3], [6, 0.35, 1], [4, 0.75, 2], [1, 0.85, 1]];

/** the selector of a square of the picture (row −1: over the edge), of a village, a button, my balloon's box */
export const sq = (r: number, c: number): string => `[data-sq="${r}-${c}"]`;
export const village = (name: string): string => sq(VILLAGES[name][0], VILLAGES[name][1]);
export const button = (d: number): string => `[data-pick="${d}"]`;
export const LOCK = '[data-lock]';
export const BOX = '[data-box]';

const fromOf = (s: HawaScene) => (s.ring || s.whole ? 0 : START);
const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

export function viewOf(s: HawaScene): HawaView {
  const cols = s.whole ? HAWA_COLS[s.whole] : s.ring ? COLS : COLS * 2;
  const from = fromOf(s);
  const seats = NAMES.slice(0, s.whole ?? Math.max(2, s.end?.length ?? 0, ...s.balloons.map((b) => b.seat + 1)));
  const part = cols / seats.length;
  const at = (r: number, c: number, value: number) => ({ cell: r * cols + c, value });
  const villages = s.whole
    ? seats.flatMap((_, i) => PART.map(([r, share, value]) => at(r, i * part + Math.floor(share * part), value)))
    : [...(s.villages ?? 'ABC')].map((n) => at(VILLAGES[n][0], from + VILLAGES[n][1], VILLAGES[n][2]));
  const v: HawaView = {
    seats,
    scores: {},
    teams: s.teams ? [[seats[0], seats[2]], [seats[1], seats[3]]] : null,
    out: [],
    moves: 0,
    over: false,
    winnerIds: [],
    places: {},
    rows: s.whole ? HAWA_ROWS : ROWS,
    cols,
    sector: part,
    wind: s.whole ? CALM : s.ring ? RING_WIND : WIND,
    villages,
    balloons: s.balloons.map((b) => ({ ...b, col: b.col + from, homeCol: b.homeCol + from })),
    round: s.round ?? 1,
    rounds: HAWA_ROUNDS,
    shiftRound: HAWA_SHIFT_ROUND,
    holders: [],
    lock: { locked: [], endsAt: null, now: 0 },
    myDraft: null,
    myLock: null,
    last: null,
  };
  return { ...v, holders: hawaHolders(villages, v.balloons, cols, hawaTeam(v)) };
}

/** everyone flies at once, as on the server: choices by seat, then by balloon (missing: hold) */
export function fly(s: HawaScene, picks: number[][]): HawaScene {
  const v = viewOf(s);
  const from = fromOf(s);
  const balloons = v.balloons.map((b): HawaBalloon => {
    const homeCol = b.homeCol - from;
    if (b.out) return { ...b, row: b.homeRow, col: homeCol, homeCol, layer: 1, out: false };
    const to = hawaStep(b, picks[b.seat]?.[b.k] ?? 0, v.wind, v.round, v.cols);
    return { ...b, row: Math.max(0, to.row), col: to.col - from, homeCol, layer: to.layer, out: to.lost };
  });
  return { villages: s.villages, ring: s.ring, teams: s.teams, near: s.near, balloons, came: s.balloons, round: v.round + 1 };
}

/** what each player gets for the villages they are nearest to */
export function gain(s: HawaScene): number[] {
  const v = viewOf(s);
  return v.seats.map((_, seat) => v.holders.reduce((sum, h, i) => sum + (h === seat ? v.villages[i].value : 0), 0));
}

/** "+3" on every village that pays, flying to its player */
export function pays(s: HawaScene): LearnPop[] {
  const v = viewOf(s);
  return v.villages.flatMap((x, i) => (v.holders[i] >= 0 ? [{ at: sq(Math.floor(x.cell / v.cols), (x.cell % v.cols) - fromOf(s)), text: `+${x.value}`, seat: v.holders[i] }] : []));
}

/** the way of a balloon that stays in one wind (0 low, 1 middle, 2 high) */
export function drift(layer: number, r: number, c: number, rounds: number, round = 1): LearnRun {
  const path = [sq(r, c)];
  let b = { row: r, col: START + c, layer };
  for (let i = 0; i < rounds; i++) {
    b = hawaStep(b, 0, WIND, round, COLS * 2);
    path.push(sq(b.row, b.col - START));
  }
  return { path, icon: '🎈', color: '#bfe9ff' };
}

const CREAM = '#f6e9c8';
const GOLD = '#f6c453';
const DARK = '#2a1c00';
const GREEN = '#8df0b4';
const RED = '#ff9a94';
/** the board's own numbers: 10 a square, 7 above the first row */
const mid = (r: number, c: number): [number, number] => [c * 10 + 5, 7 + r * 10 + 5];

/** over the board: faint squares to count (and to point at), my balloon's box, and where everyone flew from */
function Squares({ scene, v }: { scene: HawaScene; v: HawaView }) {
  const cols = scene.whole ? v.cols : COLS;
  const mine = scene.balloons.find((b) => b.seat === 0 && b.k === (scene.sel ?? 0) && !b.out);
  const towns = v.villages.map((x) => mid(Math.floor(x.cell / v.cols), (x.cell % v.cols) - fromOf(scene)));
  const trails = (scene.came ?? []).flatMap((a) => {
    const b = scene.balloons.find((x) => x.seat === a.seat && x.k === a.k);
    if (!b || a.out) return [];
    const [x0, y0] = mid(a.row, a.col);
    // off the map: on over the top edge; round the map: on over the side
    const [x1, y1] = b.out ? mid(b.row - 1, b.col) : mid(b.row, b.col < a.col - cols / 2 ? b.col + cols : b.col);
    const long = Math.hypot(x1 - x0, y1 - y0);
    // dots from ring to balloon, none over a village's number
    const dots = Array.from({ length: Math.round((long - (b.out ? 0 : 4.6)) / 2) + 1 }, (_, i): [number, number] => [x0 + ((x1 - x0) * i * 2) / long, y0 + ((y1 - y0) * i * 2) / long]);
    return [{ key: `${a.seat}-${a.k}`, color: hawaSeatColor(v, a.seat), x0, y0, dots: dots.filter(([x, y]) => !towns.some(([tx, ty]) => Math.hypot(tx - x, ty - y) < 5.2)) }];
  });
  return (
    <svg viewBox={`0 0 ${cols * 10} ${v.rows * 10 + 14}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
      {Array.from({ length: v.rows * cols }, (_, i) => (
        <rect key={i} data-sq={`${Math.floor(i / cols)}-${i % cols}`} x={(i % cols) * 10} y={7 + Math.floor(i / cols) * 10} width={10} height={10} fill="none" stroke="#fff" strokeOpacity={0.13} strokeWidth={0.3} />
      ))}
      {Array.from({ length: cols }, (_, c) => (
        <rect key={c} data-sq={`-1-${c}`} x={c * 10 + 1} y={-0.5} width={8} height={8} fill="none" />
      ))}
      {mine && <rect data-box x={(mine.col - HAWA_REACH) * 10} y={7 + (mine.row - HAWA_REACH) * 10} width={(HAWA_REACH * 2 + 1) * 10} height={(HAWA_REACH * 2 + 1) * 10} fill="none" />}
      {trails.map((t) =>
        (scene.ring ? [0, -cols * 10] : [0]).map((o) => (
          <g key={`${t.key}${o}`} fill={t.color}>
            <circle cx={t.x0 + o} cy={t.y0} r={2.6} fill="none" stroke={t.color} strokeWidth={0.6} strokeDasharray="1 1.2" />
            {t.dots.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x + o} cy={y} r={0.6} />
            ))}
          </g>
        )),
      )}
    </svg>
  );
}

/** a line of the panel under the map: 100 wide, 8 high */
const lineY = (i: number) => i * 8.8;
const HEIGHTS = [2, 1, 0];
const TINT = ['rgba(46, 125, 80, 0.55)', 'rgba(30, 120, 140, 0.55)', 'rgba(60, 110, 200, 0.6)'];
const FAR = ['1 square', '1 square', '1 or 2 squares'];
const clamp = (l: number) => Math.max(0, Math.min(2, l));

function Line({ i, on, dash, w = 98.8, tint = 'rgba(0, 0, 0, 0.36)' }: { i: number; on?: boolean; dash?: boolean; w?: number; tint?: string }) {
  return <rect x={0.6} y={lineY(i) + 0.6} width={w} height={7.2} rx={2.4} fill={tint} stroke={on ? GOLD : dash ? '#fff' : 'rgba(255, 255, 255, 0.16)'} strokeWidth={on || dash ? 0.9 : 0.4} strokeDasharray={dash ? '2 1.4' : undefined} />;
}

function Say({ x, i, size = 4.8, fill = CREAM, at = 'start', children }: { x: number; i: number; size?: number; fill?: string; at?: 'start' | 'middle' | 'end'; children: string }) {
  return (
    <text x={x} y={lineY(i) + 4.2 + size * 0.36} fontSize={size} fontWeight={900} fill={fill} textAnchor={at}>
      {children}
    </text>
  );
}

function Who({ v, seat, i, x = 4.6 }: { v: HawaView; seat: number; i: number; x?: number }) {
  return (
    <>
      <circle cx={x} cy={lineY(i) + 4.2} r={1.7} fill={hawaSeatColor(v, seat)} />
      <Say x={x + 3} i={i} size={4.5}>
        {NAMES[seat]}
      </Say>
    </>
  );
}

/** a height's name and its wind, as the map draws it; the low one goes round */
function Height({ v, l, i, on, w }: { v: HawaView; l: number; i: number; on: boolean; w?: number }) {
  const y = lineY(i) + 4.2;
  const from = v.cols > COLS ? START : 0;
  const winds = (l === 2 ? [2, 2] : l === 1 ? [2, 6] : []).map((c) => hawaWind(v.wind, l, 2 * v.cols + from + c, v.round));
  return (
    <>
      <Line i={i} on={on} w={w} tint={TINT[l]} />
      <Say x={3} i={i}>
        {LAYER_NAME[l]}
      </Say>
      <g fill="none" stroke={CREAM} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round">
        {winds.map(([dx, dy], n) => {
          const len = 1.4 + Math.hypot(dx, dy);
          return <path key={n} d={`M ${-len} 0 L ${len} 0 M ${len - 1.5} -1.3 L ${len} 0 L ${len - 1.5} 1.3`} transform={`translate(${20 + n * 7.8} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} />;
        })}
        {l === 0 && <path d={`M 22.4 ${y - 2} A 2.6 2.6 0 1 1 19.8 ${y - 2.45} m -0.2 -1.1 l 1.5 0.9 l -1.4 1.4`} />}
      </g>
    </>
  );
}

/** the three heights with their winds, my balloons, and each button at the height it leads to (dim for a balloon that was blown off) */
function Heights({ scene, v, layer }: { scene: HawaScene; v: HawaView; layer: number }) {
  const mine = v.balloons.filter((b) => b.seat === 0);
  const cur = mine.find((b) => b.k === (scene.sel ?? 0));
  const [bx, x0, x1, w] = scene.lock ? [35.4, 45.4, 75.6, 76.4] : [38, 49.4, 97.8, 98.8];
  const label = scene.lock ? 4.2 : 4.5;
  return (
    <>
      {HEIGHTS.map((l, i) => {
        const to = scene.pick && cur ? HAWA_CHOICES.filter((d) => clamp(cur.layer + d) === l) : [];
        const wide = (x1 - x0 - (to.length - 1)) / Math.max(1, to.length);
        return (
          <g key={l}>
            <Height v={v} l={l} i={i} on={l === layer} w={w} />
            {mine.filter((b) => (b.out ? 1 : b.layer) === l).map((b, n) => (
              <g key={b.k} transform={`translate(${bx + n * 6.1} ${lineY(i) + 4})`} opacity={b.out || (scene.pick && b !== cur) ? 0.45 : 1}>
                <path d="M 0 2 V 3" stroke={CREAM} strokeWidth={0.4} />
                <rect x={-0.9} y={2.6} width={1.8} height={1} rx={0.3} fill="#a8733f" />
                <circle cy={-0.5} r={2.6} fill={hawaSeatColor(v, 0)} stroke="#fff" strokeWidth={0.6} />
                <text y={0.75} fontSize={3.4} fontWeight={900} fill="#10131a" textAnchor="middle">
                  {b.out ? '↺' : LAYER_LETTER[l]}
                </text>
              </g>
            ))}
            {to.map((d, n) => {
              const on = !cur!.out && (scene.pick?.[cur!.k] ?? 0) === d;
              const lost = ghostOf(v, cur!, d).lost;
              const x = x0 + n * (wide + 1);
              return (
                <g key={d} data-pick={d} opacity={cur!.out ? 0.4 : 1}>
                  <rect x={x} y={lineY(i) + 1} width={wide} height={6.4} rx={2} fill={on ? GOLD : 'rgba(0, 0, 0, 0.45)'} stroke={lost ? RED : GOLD} strokeWidth={0.5} />
                  <Say x={x + 1.8} i={i} size={label} fill={on ? DARK : CREAM}>
                    {`${CHOICE_ARROW[d]} ${CHOICE_NAME[d]}`}
                  </Say>
                  {(scene.gains || lost) && (
                    <Say x={x + wide - 1.6} at="end" i={i} size={4.6} fill={lost ? (on ? '#a3140a' : RED) : on ? '#0b5a2f' : GREEN}>
                      {lost ? '✕' : `+${previewGain(v, 0, Object.assign([...scene.pick!], { [cur!.k]: d }))}`}
                    </Say>
                  )}
                </g>
              );
            })}
            {to.length === 0 && !scene.lock && (
              <Say x={97} at="end" i={i} size={4.4} fill="rgba(246, 233, 200, 0.75)">
                {FAR[l]}
              </Say>
            )}
          </g>
        );
      })}
      {scene.lock && (
        <g data-lock>
          <rect x={78.2} y={0.6} width={21.2} height={scene.secs === undefined ? 24.8 : 16} rx={3} fill={scene.lock === 'done' ? '#2f7d4d' : GOLD} />
          <text x={88.8} y={(scene.secs === undefined ? 13 : 8.6) + (scene.lock === 'done' ? 2.5 : 1.6)} fontSize={scene.lock === 'done' ? 7 : 4.5} fontWeight={900} fill={DARK} textAnchor="middle">
            {scene.lock === 'done' ? '🔒' : 'Lock in'}
          </text>
        </g>
      )}
      {scene.secs !== undefined && (
        <g>
          <rect x={78.2} y={18.2} width={21.2} height={7.2} rx={3} fill={scene.secs <= 3 ? '#d83a2b' : 'rgba(255, 255, 255, 0.14)'} />
          <Say x={88.8} i={2} at="middle" size={4.2} fill="#fff">
            {`${scene.secs}s`}
          </Say>
        </g>
      )}
    </>
  );
}

/** how far everyone's nearest balloon is from a village, as a ruler would show it: the shortest gets it */
function Near({ scene, v }: { scene: HawaScene; v: HawaView }) {
  const [r, c] = VILLAGES[scene.near!];
  const team = hawaTeam(v);
  const rows = v.seats.flatMap((_, seat) => {
    const all = scene.balloons.filter((b) => b.seat === seat && !b.out).map((b) => ({ near: Math.abs(b.col - c) <= HAWA_REACH && Math.abs(b.row - r) <= HAWA_REACH, far: Math.hypot(b.col - c, b.row - r) }));
    const best = all.sort((a, b) => a.far - b.far)[0];
    return best && (best.near || seat === 0) ? [{ seat, ...best }] : [];
  });
  const holder = v.holders[[...(scene.villages ?? 'ABC')].indexOf(scene.near!)];
  const least = Math.min(...rows.filter((x) => x.near).map((x) => x.far));
  return (
    <>
      {rows.map(({ seat, near, far }, i) => {
        const best = near && far === least;
        const n = Math.round(far * 10) / 10;
        return (
          <g key={seat}>
            <Line i={i} on={best && (holder === seat || (holder >= 0 && team !== null && team[holder] === team[seat]))} dash={best && holder === -2} />
            <Who v={v} seat={seat} i={i} />
            {Array.from({ length: Math.ceil(far) }, (_, k) => (
              <rect key={k} x={26 + k * 12.5} y={lineY(i) + 2.4} width={Math.min(1, far - k) * 12.5 - 0.8} height={3.6} rx={0.9} fill={hawaSeatColor(v, seat)} opacity={near ? 1 : 0.5} />
            ))}
            <Say x={28 + far * 12.5} i={i} size={4.5} fill={near ? CREAM : RED}>
              {!near ? 'too far' : n === 1 ? '1 square' : `${n} squares`}
            </Say>
          </g>
        );
      })}
    </>
  );
}

/** the 12 rounds as in the game: from the sign on, the high wind blows left. Under them what each round gave, or the winds */
function Rounds({ scene, v }: { scene: HawaScene; v: HawaView }) {
  const now = scene.log ? Math.max(1, scene.log.length) : v.round;
  const x = (k: number) => 24.2 + k * 6.55;
  return (
    <>
      <Line i={0} />
      <Say x={3} i={0} size={4.3}>
        Round
      </Say>
      {Array.from({ length: HAWA_ROUNDS }, (_, k) => (
        <g key={k} data-round={k + 1}>
          <rect x={x(k) - 3} y={1.2} width={6} height={6} rx={1.4} fill={k + 1 === now ? GOLD : k + 1 < now ? 'rgba(246, 196, 83, 0.3)' : 'rgba(255, 255, 255, 0.1)'} />
          <Say x={x(k)} i={0} at="middle" size={3.9} fill={k + 1 === now ? DARK : k + 1 >= HAWA_SHIFT_ROUND ? '#9fdcff' : CREAM}>
            {k + 1 === HAWA_SHIFT_ROUND ? '⇐' : String(k + 1)}
          </Say>
        </g>
      ))}
      {scene.log
        ? v.seats.map((_, seat) => (
            <g key={seat}>
              <Line i={seat + 1} />
              <Who v={v} seat={seat} i={seat + 1} />
              {scene.log!.map((g, k) => (
                <Say key={k} x={x(k)} i={seat + 1} at="middle" size={5} fill={g[seat] > 0 ? GREEN : 'rgba(246, 233, 200, 0.6)'}>
                  {String(g[seat])}
                </Say>
              ))}
            </g>
          ))
        : HEIGHTS.slice(0, 2).map((l, i) => <Height key={l} v={v} l={l} i={i + 1} on={l === 2} />)}
    </>
  );
}

/** the end: most points first, equal points share the place, those who left come last (as the server ranks them) */
function Places({ scene, v }: { scene: HawaScene; v: HawaView }) {
  const points = scene.end!;
  const left = (seat: number) => scene.left?.includes(seat) ?? false;
  const seats = points.map((_, seat) => seat).sort((a, b) => Number(left(a)) - Number(left(b)) || points[b] - points[a]);
  return (
    <>
      {seats.map((seat, i) => {
        const place = 1 + seats.filter((s) => (left(s) === left(seat) ? points[s] > points[seat] : left(seat))).length;
        return (
          <g key={seat}>
            <Line i={i} on={place === 1} />
            <circle cx={5.6} cy={lineY(i) + 4.2} r={2.8} fill={place === 1 ? GOLD : 'rgba(255, 255, 255, 0.16)'} />
            <Say x={5.6} i={i} at="middle" size={4.4} fill={place === 1 ? DARK : CREAM}>
              {String(place)}
            </Say>
            <Who v={v} seat={seat} i={i} x={14} />
            {left(seat) && (
              <Say x={36} i={i} size={4.2} fill={RED}>
                left the game
              </Say>
            )}
            <Say x={95.6} i={i} at="end" size={5.2}>
              {String(points[seat])}
            </Say>
          </g>
        );
      })}
    </>
  );
}

/** 2 vs 2: partners side by side, and their points added */
function Sides({ scene, v }: { scene: HawaScene; v: HawaView }) {
  const points = gain(scene);
  return (
    <>
      {[0, 1].map((t) => (
        <g key={t}>
          <Line i={t} on={scene.sides === 'points' && points[t] + points[t + 2] > points[1 - t] + points[3 - t]} />
          <Who v={v} seat={t} i={t} />
          <Who v={v} seat={t + 2} i={t} x={31} />
          {scene.sides === 'points' && (
            <Say x={96} i={t} at="end" size={5}>
              {`${points[t]} + ${points[t + 2]} = ${points[t] + points[t + 2]}`}
            </Say>
          )}
        </g>
      ))}
    </>
  );
}

export function HawaScenes({ scene }: { scene: HawaScene }) {
  const v = viewOf(scene);
  const sel = scene.sel ?? 0;
  const mine = v.balloons.filter((b) => b.seat === 0);
  const cur = mine.find((b) => b.k === sel);
  const layer = scene.layer ?? (cur && !cur.out ? clamp(cur.layer + (scene.pick?.[sel] ?? 0)) : 1);
  const ghosts = scene.pick && !scene.plain ? mine.flatMap((b) => (b.out ? [ghostOf(v, b, 0)] : HAWA_CHOICES.map((d) => ghostOf(v, b, d)))) : [];
  // balloons only glide when this picture is the flight after the last one
  const last = useRef({ balloons: scene.balloons, cut: 0 });
  if (last.current.balloons !== scene.balloons) last.current = { balloons: scene.balloons, cut: last.current.cut + (scene.came === last.current.balloons ? 0 : 1) };
  const panel = scene.near ? <Near scene={scene} v={v} /> : scene.sides ? <Sides scene={scene} v={v} /> : scene.end ? <Places scene={scene} v={v} /> : scene.log || scene.turn ? <Rounds scene={scene} v={v} /> : <Heights scene={scene} v={v} layer={layer} />;
  return (
    <div className="hw-rule-pic" style={{ gap: 5, textRendering: 'geometricPrecision' }}>
      <div className="hw-frame">
        <div style={{ position: 'relative' }}>
          <HawaBoard key={last.current.cut} v={v} me={0} layer={layer} ghosts={ghosts} draft={scene.pick ?? []} sel={scene.pick ? sel : null} win={fromOf(scene) ? { start: START, width: COLS } : undefined} label="A small part of the map" />
          <Squares scene={scene} v={v} />
        </div>
      </div>
      {!scene.bare && (
        <svg viewBox="0 0 100 26" style={{ display: 'block', width: '100%' }}>
          {panel}
        </svg>
      )}
    </div>
  );
}
