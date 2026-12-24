// Coins in a Row's sample: the game's own rail, and inside its arch a box with the coins each player has taken
import '../../styles/learn-coinrow.css';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Coin, useBox } from '../../games/coinrow/coinArt';
import { archLayout, CoinRail } from '../../games/coinrow/CoinRail';
import { cx } from '../../lib/cards';
import { PARTY_COLORS, type CoinRowView } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
export const COLORS = PARTY_COLORS;
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];

export interface CoinrowScene {
  /** the coins in the row, left to right, and which coin of the first row each one is (0 = the first) */
  row: number[];
  ids: number[];
  /** the coins everyone has taken, by seat */
  got: number[][];
  /** whose turn it is, by seat */
  turn: number;
  /** a turn may take 2 coins */
  two?: boolean;
  /** coins up to 20 */
  big?: boolean;
  /** the take just made, and which coins it took */
  last: CoinRowView['last'];
  took: number[];
  /** who left the game, first out first */
  out?: number[];
  /** the game is over: medals */
  over?: boolean;
  /** these coins are dark; these players' boxes are lit */
  dark?: number[];
  lit?: number[];
  /** the rail's own Take button for this coin, in place of the boxes */
  pick?: number;
  /** the case it belongs to */
  key?: string;
}

const sumOf = (vs: number[]) => vs.reduce((a, b) => a + b, 0);

/** a row as it lies now; `got`: what everyone has taken so far (as many lists as players) */
export function row(coins: number[], got: number[][] = [[], []], more: Partial<CoinrowScene> = {}): CoinrowScene {
  return { row: coins, ids: coins.map((_, i) => i), got, turn: 0, last: null, took: [], ...more };
}

/** the player whose turn it is takes 1 or 2 coins from an end; then it is the next one's turn */
export function take(s: CoinrowScene, end: 'left' | 'right', count: 1 | 2 = 1, more: Partial<CoinrowScene> = {}): CoinrowScene {
  const cut = (xs: number[]) => (end === 'left' ? [xs.slice(count), xs.slice(0, count)] : [xs.slice(0, -count), xs.slice(-count)]);
  const [left, values] = cut(s.row);
  const [ids, took] = cut(s.ids);
  const n = s.got.length;
  let turn = s.turn;
  do turn = (turn + 1) % n;
  while (s.out?.includes(turn));
  return {
    ...s,
    row: left,
    ids,
    got: s.got.map((g, seat) => (seat === s.turn ? [...g, ...values] : g)),
    turn,
    last: { seq: (s.last?.seq ?? 0) + 1, playerId: `lx${s.turn}`, auto: false, end, values },
    took,
    over: left.length === 0,
    dark: undefined,
    lit: undefined,
    pick: undefined,
    ...more,
  };
}

/** everyone's points now */
export const points = (s: CoinrowScene): number[] => s.got.map(sumOf);

/** "+8" where the taken coins lay, flying to the points of the player who took them */
export const signs = (s: CoinrowScene): LearnPop[] => s.took.map((id, i) => ({ at: coin(id), text: `+${s.last!.values[i]}`, seat: Number(s.last!.playerId.slice(2)) }));

/** places at the end, as the server gives them: by points, equal points share; who left is behind everyone who stayed */
export function places(s: CoinrowScene): number[] {
  const sum = points(s);
  const out = s.out ?? [];
  const still = sum.filter((_, i) => !out.includes(i));
  return sum.map((v, i) => (out.includes(i) ? still.length + [...out].reverse().indexOf(i) + 1 : 1 + still.filter((o) => o > v).length));
}

/** selectors: a coin of the first row (its empty place once it is taken), a player's box, the Take button */
export const coin = (id: number): string => `[data-coin="${id}"]`;
export const box = (seat: number): string => `[data-box="${seat}"]`;
export const TAKE = '.cnr-take, .lxcr-take';

/** where the coins lie, the empty places of those just taken, and the free room inside the arch */
function layOf(s: CoinrowScene, w: number, h: number) {
  const n = s.row.length;
  const lay = archLayout(w, h, n);
  const k = s.took.length;
  const wide = archLayout(w, h, n + 2 * k);
  const fromLeft = s.last?.end === 'left';
  const spots = [...s.ids.map((id, i) => ({ id, at: lay.pts[i], gone: false })), ...s.took.map((id, i) => ({ id, at: wide.pts[fromLeft ? i : n + k + i], gone: true }))];
  return { spots, d: lay.d, inner: lay.inner };
}

const place = ([x, y]: [number, number], d: number): CSSProperties => ({ left: x - d / 2, top: y - d / 2, width: d, height: d });

export function CoinrowScenes({ scene: s }: { scene: CoinrowScene }) {
  const ref = useRef<HTMLDivElement>(null);
  const size = useBox(ref);
  const live = s.turn === 0 && !s.over;
  const max = s.big ? 20 : 9;
  const panel = s.pick !== undefined;
  const { spots, d, inner } = layOf(s, size.w, size.h);
  const medal = s.over ? places(s) : [];

  // the finger's tap reaches the game's own rail, so its Take button shows; going back lets the coin go
  useEffect(() => {
    if (s.pick === undefined) return ref.current?.querySelector<HTMLElement>('.cnr-x')?.click();
    const tap = () => {
      const b = ref.current?.querySelector<HTMLElement>(`.cnr-board > button:nth-of-type(${s.ids.indexOf(s.pick!) + 1})`);
      if (b && !b.classList.contains('sel')) b.click();
      return !!b;
    };
    if (tap()) return;
    // a rail that has just come up measures itself first
    const t = window.setTimeout(tap, 20);
    return () => window.clearTimeout(t);
  }, [s]);

  return (
    <div className={cx('lxcr', panel && 'lxcr-tapped')}>
      <div ref={ref} className="lxcr-in">
        <CoinRail key={s.key} row={s.row} max={max} takeMax={s.two ? 2 : 1} last={s.last} live={live} myColor={COLORS[0]} />
        {size.w > 0 && (
          <>
            {spots.map((p) => (
              <i key={p.id} data-coin={p.id} className={cx('lxcr-at', p.gone && 'gone', s.dark?.includes(p.id) && 'dark')} style={place(p.at, d)} />
            ))}
            <i className="lxcr-take" />
            {!panel && (
              <div className={cx('lxcr-boxes', s.got.length > 2 && 'many')} style={{ left: inner.left, right: inner.right, top: inner.top }}>
                {s.got.map((coins, seat) => (
                  <div key={seat} data-box={seat} className={cx('lxcr-box', seat === s.turn && !s.over && 'on', s.out?.includes(seat) && 'out', s.lit?.includes(seat) && 'lit')} style={{ '--sc': COLORS[seat] } as CSSProperties}>
                    <b>{NAMES[seat]}</b>
                    {(s.out?.includes(seat) || medal.length > 0) && <i className="lxcr-tag">{`${s.out?.includes(seat) ? '👋' : ''}${medal.length ? MEDALS[medal[seat] - 1] : ''}`}</i>}
                    <span>
                      {coins.map((v, i) => {
                        const fresh = s.last?.playerId === `lx${seat}` && i >= coins.length - s.took.length;
                        return (
                          <span key={i} className={cx('lxcr-mini', fresh && 'new')} data-rc-seat={fresh ? `lx${seat}` : undefined}>
                            <Coin value={v} max={max} />
                          </span>
                        );
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
