// Khota Sikka's sample board: the brass balance (drawn bigger than the table's, so its numbers stay readable) over the game's own coin tray. Results and points come from the game's own rules
import '../../styles/learn-khotasikka.css';
import type { CSSProperties } from 'react';
import { dirWord, KS_COLORS, loadWhy, PAN_NAMES, plus, resultWord, type NoteMark } from '../../games/khotasikka/logic';
import { pansLine } from '../../games/khotasikka/Notebook';
import { Tray, type CoinLook } from '../../games/khotasikka/Tray';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { cx } from '../../lib/cards';
import { KHOTA_CATCH, KHOTA_CATCH_SHARED, KHOTA_WRONG, khotaReading, khotaThreePan } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

/** a fake coin: whose it is, and 1 too heavy or -1 too light */
export interface Fake {
  coin: number;
  dir: 1 | -1;
  seat: number;
}
/** an answer: who names which coin; points once all answers are open */
export interface Answer extends Fake {
  points?: number;
}
type Ask = 'tilt' | 'heaviest' | 'middle';
type Key = 'heavy' | 'light' | 'pass' | 'lock' | 'claim' | 'weigh' | 'jugaad' | 'armed' | 'heaviest' | 'middle';

export interface KhotasikkaScene {
  /** coins on the tray */
  coins: number;
  /** every fake there is */
  fakes: Fake[];
  /** your 3 coins, with a blue ring */
  dealt: number[];
  /** your own fake shows its star; in 2 vs 2 your partner's too */
  star?: boolean;
  /** fakes that lie open: found, or shown at the end */
  open?: number[];
  teams?: boolean;
  /** coins on the pans: 2 or 3 of them */
  pans: number[][];
  ask?: Ask;
  weighed?: boolean;
  /** this coin weighs the other way now (Jugaad) */
  flip?: number;
  /** the pans show which coins are fake: only here, to learn */
  seen?: boolean;
  /** marks on the coins, as the game's Notes */
  notes?: Record<number, NoteMark>;
  /** the picked coin, and the buttons under the tray (lit ones) */
  sel?: number;
  keys?: Key[];
  on?: Key[];
  /** the buttons were just pressed */
  done?: boolean;
  clock?: number;
  answers?: Answer[];
  /** the weighing book in the balance's place, newest on top; `hot` the line to look at */
  book?: { by: number; pans: number[][] }[];
  hot?: number;
  /** 2 vs 2: the points of both teams */
  bank?: [number, number];
}

export const coin = (n: number): string => `.ks-tray > :nth-child(${n})`;
/** where the finger taps a coin: beside its number */
export const tap = (n: number): string => `[data-tap="${n}"]`;
/** where a sign stands, outside the coin; two signs: left and right */
export const over = (n: number, side: '' | 'l' | 'r' = ''): string => `[data-over="${n}${side}"]`;
export const pan = (i: number): string => `[data-pan="${i}"]`;
export const key = (k: Key): string => `[data-key="${k}"]`;

/** how a fake weighs now */
const dirNow = (s: KhotasikkaScene, f: Fake) => (f.coin === s.flip ? -f.dir : f.dir) as 1 | -1;
const live = (s: KhotasikkaScene) => s.fakes.map((f) => ({ coin: f.coin, dir: dirNow(s, f) }));
/** what the balance says about these pans, by the game's own rules */
export function weigh(s: KhotasikkaScene, pans = s.pans): { ask: Ask; reading: number; result: number[] } {
  const ask = s.ask ?? 'tilt';
  return ask === 'tilt' ? { ask, reading: khotaReading(pans[0], pans[1], live(s)), result: [] } : { ask, reading: 0, result: khotaThreePan(pans, live(s), ask) };
}
/** the points of answers that open together: right alone, right with others, wrong */
export function settle(fakes: Fake[], answers: Fake[]): Answer[] {
  const same = (a: Fake, b: Fake) => a.coin === b.coin && a.dir === b.dir;
  return answers.map((a) => {
    const right = fakes.some((f) => same(f, a) && f.seat !== a.seat);
    return { ...a, points: !right ? KHOTA_WRONG : answers.filter((x) => same(x, a)).length > 1 ? KHOTA_CATCH_SHARED : KHOTA_CATCH };
  });
}

const PIVOT = { x: 150, y: 34 };
const ARM = 78;
/** degrees a notch */
const STEP = 8;
const GAP = 27;

function Pan({ i, coins, hx, tone, s }: { i: number; coins: number[]; hx: number; tone: string; s: KhotasikkaScene }) {
  const half = Math.min(s.pans.length === 3 ? 47 : 64, Math.max(36, 10 + (coins.length * GAP) / 2));
  const y = PIVOT.y;
  return (
    <g className={cx('ks-pan', tone)} data-pan={i}>
      <path className="ks-string" d={`M${hx} ${y} L${hx - half + 5} ${y + 40} M${hx} ${y} L${hx + half - 5} ${y + 40}`} />
      <path className="ks-bowl" d={`M${hx - half} ${y + 40} Q${hx} ${y + 92} ${hx + half} ${y + 40} Z`} />
      {coins.map((c, k) => {
        const f = s.seen ? s.fakes.find((x) => x.coin === c) : undefined;
        const mine = s.star && s.fakes.some((x) => x.coin === c && x.seat === 0);
        // the words of two fakes side by side keep clear of each other
        const side = coins.length === 1 ? 0 : k === 0 ? -1 : k === coins.length - 1 ? 1 : 0;
        return (
          <g key={c} transform={`translate(${hx - ((coins.length - 1) * GAP) / 2 + k * GAP} ${y + 44})`}>
            <g className={cx('ks-pcoin', f ? 'fake' : mine && 'mine')} style={f && ({ '--fc': colorOf(s, f.seat) } as CSSProperties)}>
              <circle r={13} />
              <text y={5} textAnchor="middle">
                {c}
              </text>
              {f && (
                <text className="lxks-dir" x={side * -9} y={-17} textAnchor={side < 0 ? 'end' : side > 0 ? 'start' : 'middle'}>
                  {dirWord(dirNow(s, f))}
                </text>
              )}
            </g>
          </g>
        );
      })}
      {tone.startsWith('p') && (
        <text className="ks-pan-letter" x={hx} y={y - 9} textAnchor="middle">
          {PAN_NAMES[i]}
        </text>
      )}
    </g>
  );
}

/** the same balance as on the table, with bigger coins */
function Scale({ s }: { s: KhotasikkaScene }) {
  const { reading, result } = weigh(s);
  const three = s.pans.length === 3;
  const deg = -Math.max(-3, Math.min(3, s.weighed ? reading : 0)) * STEP;
  const rad = (deg * Math.PI) / 180;
  const dx = (1 - Math.cos(rad)) * ARM;
  const dy = -Math.sin(rad) * ARM;
  return (
    <svg className="lxks-scale" viewBox="0 0 300 118" aria-hidden>
      <defs>
        <linearGradient id="ksBrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe8a3" />
          <stop offset="0.5" stopColor="#d9b25a" />
          <stop offset="1" stopColor="#8a6a2c" />
        </linearGradient>
      </defs>
      <rect className="ks-post" x={PIVOT.x - 4} y={PIVOT.y} width={8} height={76} rx={3} />
      <rect className="ks-base" x={PIVOT.x - 32} y={107} width={64} height={9} rx={4.5} />
      {three ? (
        <>
          <rect className="ks-beam-bar" x={34} y={PIVOT.y - 3} width={232} height={6} rx={3} />
          {s.pans.map((p, i) => (
            <Pan key={i} i={i} coins={p} hx={50 + i * 100} tone={cx(`p${i}`, s.weighed && result.includes(i) && 'named')} s={s} />
          ))}
        </>
      ) : (
        <>
          <g className="ks-dial">
            {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
              const a = ((-k * STEP - 90) * Math.PI) / 180;
              const far = k === 0 ? 33 : 31;
              return <line key={k} x1={PIVOT.x + Math.cos(a) * 26} y1={PIVOT.y + Math.sin(a) * 26} x2={PIVOT.x + Math.cos(a) * far} y2={PIVOT.y + Math.sin(a) * far} />;
            })}
          </g>
          <g className="lxks-beam" style={{ transform: `rotate(${deg}deg)` }}>
            <rect className="ks-beam-bar" x={PIVOT.x - ARM - 7} y={PIVOT.y - 3} width={2 * ARM + 14} height={6} rx={3} />
            <path className="ks-needle" d={`M${PIVOT.x - 2.5} ${PIVOT.y} L${PIVOT.x} ${PIVOT.y - 29} L${PIVOT.x + 2.5} ${PIVOT.y} Z`} />
          </g>
          <g className="lxks-hang" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
            <Pan i={0} coins={s.pans[0]} hx={PIVOT.x - ARM} tone="left" s={s} />
          </g>
          <g className="lxks-hang" style={{ transform: `translate(${-dx}px, ${-dy}px)` }}>
            <Pan i={1} coins={s.pans[1]} hx={PIVOT.x + ARM} tone="right" s={s} />
          </g>
        </>
      )}
      <circle className="ks-pivot" cx={PIVOT.x} cy={PIVOT.y} r={6} />
    </svg>
  );
}

const KEYS: Record<Key, [text: string, look: string]> = {
  heavy: ['▲ Heavy', 'ks-dir'],
  light: ['▼ Light', 'ks-dir'],
  pass: ['Pass', 'ks-dir'],
  lock: ['Lock in', 'lxks-go'],
  claim: ['Lock in claim', 'lxks-go'],
  weigh: ['Weigh', 'lxks-go'],
  jugaad: ['🪄 Arm Jugaad', 'ks-jugaad'],
  armed: ['🪄 Jugaad armed', 'ks-jugaad armed'],
  heaviest: ['Heaviest?', 'ks-seg'],
  middle: ['Middle?', 'ks-seg'],
};

function colorOf(s: KhotasikkaScene, seat: number): string {
  return s.teams ? TEAM_COLORS[seat % 2] : KS_COLORS[seat];
}

function looksOf(s: KhotasikkaScene): CoinLook[] {
  const loading = !s.weighed && !s.seen;
  return Array.from({ length: s.coins }, (_, i) => {
    const c = i + 1;
    const f = s.fakes.find((x) => x.coin === c);
    const open = f && s.open?.includes(c);
    const mine = !!s.star && f?.seat === 0;
    const mate = !!s.star && !!s.teams && f?.seat === 2;
    const at = loading ? s.pans.findIndex((p) => p.includes(c)) : -1;
    const sign = f && (f.dir > 0 ? '▲' : '▼');
    return {
      coin: c,
      pan: at < 0 || open ? undefined : at,
      fake: open ? { color: colorOf(s, f.seat), dir: f.dir, caught: true } : undefined,
      dealt: s.dealt.includes(c),
      mine: mine && !open,
      mate: mate && !open ? colorOf(s, 2) : undefined,
      sel: s.sel === c,
      note: s.notes?.[c] || undefined,
      tag: open ? sign : at >= 0 ? (s.pans.length === 3 ? PAN_NAMES[at] : 'LR'[at]) : mine ? `★${sign}` : mate ? `☆${sign}` : undefined,
      off: true,
      aria: `Coin ${c}`,
    };
  });
}

export function KhotasikkaScenes({ scene: s }: { scene: KhotasikkaScene }) {
  const cols = s.coins > 12 ? 5 : 6;
  return (
    <div className="lxks">
      <div className="lxks-in">
        {s.book ? (
          <div className="ks-book lxks-book">
            <b>Weighings so far</b>
            <ol className="ks-hist">
              {s.book.map((b, i) => {
                const h = weigh({ ...s, ask: 'tilt' }, b.pans);
                return (
                  <li key={i} className={i === s.hot ? 'hot' : undefined} style={{ '--pc': colorOf(s, b.by) } as CSSProperties}>
                    <i className="ks-dot" aria-hidden />
                    <b>{NAMES[b.by]}</b>
                    <span className="ks-hp">{pansLine(b)}</span>
                    <span className="ks-hr">{resultWord(h)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : (
          <>
            {s.bank && (
              <div className="lxks-bank">
                {s.bank.map((n, t) => (
                  <span key={t} style={{ '--pc': TEAM_COLORS[t] } as CSSProperties}>
                    <b>{t ? 'Asha + Meera' : 'You + Ravi'}</b> <b className="lxks-sum">{n}</b>
                  </span>
                ))}
              </div>
            )}
            {s.clock !== undefined && <span className="ks-clock">{`⏱ ${s.clock}s`}</span>}
            <Scale s={s} />
            <span className={cx('ks-read', s.weighed && 'shown')}>{s.weighed ? resultWord(weigh(s)) : s.pans.every((p) => p.length === 0) ? 'Pans empty' : (loadWhy(s.pans) ?? 'Ready to weigh')}</span>
          </>
        )}
        {s.answers && (
          <div className="ks-claims">
            {s.answers.map((a, i) => (
              <span key={i} data-answer={i} className={cx('ks-claim', a.points !== undefined && (a.points > 0 ? 'right' : 'wrong'))} style={{ '--pc': colorOf(s, a.seat) } as CSSProperties}>
                <b>{NAMES[a.seat]}</b>
                <span>{`${a.points === undefined ? '' : a.points > 0 ? '✓ ' : '✗ '}coin ${a.coin} ${dirWord(a.dir)}${a.points === undefined ? '' : ` ${plus(a.points)}`}`}</span>
              </span>
            ))}
          </div>
        )}
        <div className={cx('lxks-tray', cols === 5 && 'five')} style={{ '--cols': cols } as CSSProperties}>
          <Tray looks={looksOf(s)} cols={cols} onTap={() => {}} label="Coins" />
          <div className="lxks-over" aria-hidden>
            {Array.from({ length: s.coins }, (_, i) => (
              <span key={i}>
                {(['', 'l', 'r'] as const).map((side) => (
                  <i key={side} data-over={`${i + 1}${side}`} className={cx(i < cols ? 'top' : i < s.coins - cols && 'mid', side)} />
                ))}
                <i data-tap={i + 1} className="tap" />
              </span>
            ))}
          </div>
        </div>
        {s.keys && (
          <div className={cx('lxks-keys', s.done && 'done')}>
            {s.keys.map((k) => {
              // as in the game: first a coin, then the claim can be locked in
              const wait = k === 'claim' && s.sel === undefined && !s.done;
              return (
                <span key={k} data-key={k === 'armed' ? 'jugaad' : k} className={cx('lxks-key', KEYS[k][1], s.on?.includes(k) && 'on', wait && 'wait')}>
                  {wait ? 'Pick a coin' : KEYS[k][0]}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
