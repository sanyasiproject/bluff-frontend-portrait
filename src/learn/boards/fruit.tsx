// Fruit Slice Duel's sample board: the plate with the item, everyone's sword, the Strike button and the times, drawn small. The swords are the game's own
import type { CSSProperties } from 'react';
import '../../styles/learn-fruit.css';
import { SwordBody } from '../../games/fruit/swordArt';
import { cx } from '../../lib/cards';

export type Fruit = 'apple' | 'orange' | 'banana' | 'grapes' | 'mango' | 'melon';
export interface FruitScene {
  /** another story: everything starts fresh */
  key?: string;
  /** how many play (2) */
  n?: 2 | 3 | 4;
  /** the item's number: "3 / 15" */
  nr?: string;
  /** what lies on the plate */
  item?: Fruit | 'magnet';
  /** whose sword took the fruit */
  cut?: number;
  /** who else struck this item */
  hit?: number[];
  /** the times in ms by seat, null = did not strike */
  times?: (number | null)[];
  /** seats with 0.35 s for the magnet in their time */
  plus?: number[];
  /** items each sword stays slow for */
  slow?: number[];
  /** words on the plate */
  words?: string;
  /** the Strike button: calm (if not said), ready to tap, or tapped too early */
  button?: 'calm' | 'ready' | 'early';
  /** all fruits with their points; `mine` = the ones you took */
  list?: true;
  mine?: Fruit[];
  won?: number[];
  gone?: number[];
  bots?: number[];
}

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
export const COLORS = ['#ff5252', '#40c4ff', '#69f0ae', '#ffd740'];
export const POINTS: Record<Fruit, number> = { apple: 1, orange: 1, banana: 1, grapes: 2, mango: 2, melon: 3 };
/** what a magnet adds to a time */
export const SLOW = 350;

export const ITEM = '[data-item]';
export const STRIKE = '[data-strike]';
export const card = (seat: number): string => `[data-card="${seat}"]`;
export const TIMES = '[data-times]';
export const fruitAt = (f: Fruit): string => `[data-fruit="${f}"]`;

const secs = (ms: number) => (ms / 1000).toFixed(2);

// ---- the fruits, as in the game ----
type Stop = [number, string];
const stops = (list: Stop[]) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
const ball = (id: string, list: Stop[]) => `<defs><radialGradient id="lxfr-${id}" cx="37%" cy="31%" r="72%">${stops(list)}</radialGradient></defs>`;
const shine = (x: number, y: number, s = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${11 * s}" ry="${6.5 * s}" fill="#fff" opacity=".42" transform="rotate(-32 ${x} ${y})"/><ellipse cx="${x - 2}" cy="${y + 1}" rx="${4 * s}" ry="${2.2 * s}" fill="#fff" opacity=".9" transform="rotate(-32 ${x} ${y})"/>`;
const leaf = (x: number, y: number, r: number) => `<path d="M0 0c6-9 18-11 26-6-6 9-18 12-26 6z" fill="#5f9f35" stroke="#2e5e1a" stroke-width="1" transform="translate(${x} ${y}) rotate(${r})"/>`;
const MANGO = 'M50 13c27 0 43 22 39 46-4 23-23 35-41 33-19-2-35-19-35-41 0-23 15-38 37-38z';

const WHOLE: Record<Fruit, string> = {
  apple: `${ball('a', [[0, '#ff9e8a'], [0.35, '#e8382c'], [0.75, '#b3161b'], [1, '#6e0a0e']])}<path d="M50 27c-9-7-31-8-37 13-6 23 8 47 23 51 6 2 10-1 14-1s8 3 14 1c15-4 29-28 23-51-6-21-28-20-37-13z" fill="url(#lxfr-a)"/><path d="M40 30c6 4 14 4 20 0" stroke="#5a0a0a" stroke-width="3" fill="none" opacity=".35"/><path d="M50 31c-1-8 1-15 5-20" stroke="#5d4037" stroke-width="3.4" fill="none" stroke-linecap="round"/>${leaf(54, 17, -18)}${shine(33, 40)}`,
  orange: `${ball('o', [[0, '#ffd08a'], [0.4, '#fb8c00'], [0.8, '#d86200'], [1, '#8a3b00']])}<circle cx="50" cy="53" r="38" fill="url(#lxfr-o)"/><circle cx="50" cy="16.5" r="3.2" fill="#6d4c1f"/>${leaf(52, 15, -24)}${shine(35, 38)}`,
  banana: `<defs><linearGradient id="lxfr-b" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fff59d'], [0.45, '#fdd835'], [0.8, '#e0a800'], [1, '#9a6b00']])}</linearGradient></defs><path d="M13 28c3 34 31 57 66 53 9-1 13-6 9-9-31 6-54-14-60-45-2-7-16-8-15 1z" fill="url(#lxfr-b)" stroke="#8a6200" stroke-width="1.4"/><path d="M17 33c6 26 27 43 56 44M20 30c8 22 27 38 52 40" stroke="#b08400" stroke-width="1.1" fill="none" opacity=".55"/><path d="M13 28l-3-11 9 3z" fill="#5d4a2a"/><path d="M86 72l6 1-3 5z" fill="#3e2a14"/><path d="M24 36c6 20 22 34 44 38" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>`,
  grapes: `${ball('p', [[0, '#d7a8e8'], [0.4, '#7b1fa2'], [0.85, '#3d0a5e'], [1, '#230535']])}<path d="M50 8v14M50 14c-6-2-10 0-12 3" stroke="#6d5a2a" stroke-width="3" fill="none" stroke-linecap="round"/>${leaf(51, 13, -15)}${[[38, 30], [62, 30], [50, 33], [28, 45], [50, 49], [72, 45], [38, 62], [62, 62], [50, 77]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#lxfr-p)" stroke="#2a0640" stroke-width=".6"/><circle cx="${x - 4}" cy="${y - 5}" r="3" fill="#fff" opacity=".75"/>`).join('')}`,
  mango: `${ball('g', [[0, '#fff59d'], [0.4, '#ffb300'], [0.8, '#ef6c00'], [1, '#a63d00']])}<defs><linearGradient id="lxfr-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#689f38" stop-opacity=".9"/><stop offset=".45" stop-color="#7cb342" stop-opacity="0"/></linearGradient></defs><path d="${MANGO}" fill="url(#lxfr-g)"/><path d="${MANGO}" fill="url(#lxfr-g2)"/><path d="M52 14c2-4 5-6 9-7" stroke="#5d4037" stroke-width="3" fill="none" stroke-linecap="round"/>${leaf(58, 9, -10)}${shine(34, 36)}`,
  melon: `${ball('m', [[0, '#8fd16a'], [0.45, '#2f7d32'], [0.85, '#164d1a'], [1, '#0a2e0d']])}<ellipse cx="50" cy="54" rx="44" ry="37" fill="url(#lxfr-m)"/><g stroke="#0b3410" stroke-width="5.5" fill="none" stroke-linejoin="round" opacity=".7"><path d="M18 28c-4 6 3 10-1 16s3 11-1 17 3 10 2 15"/><path d="M34 19c-4 8 3 12-1 20s4 14 0 22 3 13 1 19"/><path d="M52 17c-3 9 4 13 0 22s4 15 0 23 3 13 1 20"/><path d="M70 20c-3 8 4 12 1 20s4 14 0 22 2 11 1 17"/><path d="M85 31c-2 6 3 10 1 16s3 10 0 16"/></g><path d="M50 18c0-4 2-7 5-8" stroke="#6d5a2a" stroke-width="3" fill="none" stroke-linecap="round"/>${shine(32, 36, 1.2)}`,
};

const MAGNET = `<defs><linearGradient id="lxfr-r" x1="0" y1="0" x2="1" y2="0">${stops([[0, '#7f0000'], [0.22, '#ff6e6e'], [0.4, '#e53935'], [0.75, '#c62828'], [1, '#6d0000']])}</linearGradient><linearGradient id="lxfr-t" x1="0" y1="0" x2="1" y2="0">${stops([[0, '#78909c'], [0.35, '#fff'], [0.6, '#cfd8dc'], [1, '#546e7a']])}</linearGradient></defs><path d="M18 62V44a32 32 0 0 1 64 0V62H62V44a12 12 0 0 0-24 0V62Z" fill="url(#lxfr-r)" stroke="#4a0000" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 62h20v18H18zM62 62h20v18H62z" fill="url(#lxfr-t)" stroke="#37474f" stroke-width="2.6" stroke-linejoin="round"/><path d="M25 42a25 25 0 0 1 19-19" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`;

// the cut side of each fruit, and its juice
const pips = (n: number, r: number, color: string) => Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${50 - r}" rx="3" ry="5" fill="${color}" transform="rotate(${(360 / n) * i} 50 50)"/>`).join('');
const inside = (skin: string, flesh: string, more: string) => `<circle cx="50" cy="50" r="48" fill="${skin}"/><circle cx="50" cy="50" r="42" fill="${flesh}"/>${more}`;
const FACE: Record<Fruit, string> = {
  apple: inside('#c62828', '#fff4cf', pips(5, 13, '#4e2a12')),
  orange: inside('#ef6c00', '#ffb74d', Array.from({ length: 5 }, (_, i) => `<path d="M50 10V90" stroke="#fff3e0" stroke-width="3" transform="rotate(${i * 36} 50 50)"/>`).join('')),
  banana: inside('#f9d849', '#fff3c2', pips(3, 10, '#a1845a')),
  grapes: inside('#6a1b9a', '#dcedc8', pips(2, 12, '#8d6e3f')),
  mango: inside('#e65100', '#ffb300', '<ellipse cx="50" cy="50" rx="24" ry="15" fill="#fff3c4"/>'),
  melon: inside('#1b5e20', '#ff5252', pips(9, 27, '#1a1a1a')),
};
const JUICE: Record<Fruit, string> = { apple: '#fff59d', orange: '#ffa726', banana: '#fff176', grapes: '#ba68c8', mango: '#ffb300', melon: '#ff1744' };

const html = (body: string, fill = false) => ({ __html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${fill ? ' preserveAspectRatio="none"' : ''} aria-hidden="true">${body}</svg>` });

/** where each sword rests, in % of the board; all point at the item */
const REST: [number, number][] = [[11, 80], [89, 19], [11, 19], [89, 80]];
const MID: [number, number] = [50, 48];
const angleOf = (seat: number) => (Math.atan2(MID[1] - REST[seat][1], MID[0] - REST[seat][0]) * 180) / Math.PI;

function Item({ s }: { s: FruitScene }) {
  if (!s.item) return null;
  if (s.item === 'magnet')
    return (
      <div className={cx('lxfr-item magnet', !!s.hit?.length && 'hit')}>
        <span dangerouslySetInnerHTML={html(MAGNET)} />
      </div>
    );
  const whole = html(WHOLE[s.item]);
  if (s.cut === undefined) return <div className="lxfr-item whole" dangerouslySetInnerHTML={whole} />;
  const face = html(FACE[s.item], true);
  return (
    <div className="lxfr-item halves" style={{ '--a': `${angleOf(s.cut)}deg`, '--juice': JUICE[s.item] } as CSSProperties}>
      <i className="lxfr-splat" />
      {['a', 'b'].map((h) => (
        <span key={h} className={cx('lxfr-half', h, s.item)}>
          <span className="lxfr-skin" dangerouslySetInnerHTML={whole} />
          <span className="lxfr-face" dangerouslySetInnerHTML={face} />
        </span>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <i key={i} className="lxfr-drop" style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}

function Sword({ seat, s }: { seat: number; s: FruitScene }) {
  const [x, y] = REST[seat];
  const slow = (s.slow?.[seat] ?? 0) > 0;
  const pose = s.cut === seat ? 'cut' : !s.hit?.includes(seat) ? 'rest' : s.item === 'magnet' ? 'stuck' : 'late';
  return (
    <div data-sword={seat} className={cx('lxfr-sword', pose, slow && 'slow', x > 50 && 'right', s.gone?.includes(seat) && 'gone')} style={{ left: `${x}%`, top: `${y}%`, '--a': `${angleOf(seat)}deg` } as CSSProperties}>
      <span className="lxfr-arm">
        <svg viewBox="0 0 240 64" aria-hidden>
          <SwordBody look="talwar" id={`lxfr-w${seat}`} color={COLORS[seat]} />
        </svg>
        {slow && <b className="lxfr-mag">🧲</b>}
      </span>
    </div>
  );
}

/** a player's name in the corner: how long the sword stays slow, their time, a cup or a door */
function Card({ seat, s, times }: { seat: number; s: FruitScene; times: boolean }) {
  const slow = s.slow?.[seat] ?? 0;
  const ms = s.times?.[seat];
  const sign = s.gone?.includes(seat) ? '🚪' : s.won?.includes(seat) ? '🏆' : s.bots?.includes(seat) ? '🤖' : '';
  return (
    <div data-card={seat} className={cx('lxfr-card', `at${seat}`, s.gone?.includes(seat) && 'gone', times && s.cut === seat && 'best')} style={{ '--c': COLORS[seat] } as CSSProperties}>
      <span className="lxfr-name">
        <b>{NAMES[seat]}</b>
        {sign && <i>{sign}</i>}
        {slow > 0 && <em>{`🧲 ${slow}`}</em>}
      </span>
      {times && ms !== undefined && <span className="lxfr-ms">{ms === null ? '—' : `⏱ ${secs(ms)}`}</span>}
    </div>
  );
}

/** the times as bars: the shortest one is the fastest; the magnet's part is grey */
function Bars({ s }: { s: FruitScene }) {
  return (
    <div data-times className="lxfr-bars">
      {s.times!.map((ms, seat) => {
        const more = s.plus?.includes(seat) ? SLOW : 0;
        return (
          <div key={seat} className={cx('lxfr-bar', s.cut === seat && 'best')} style={{ '--c': COLORS[seat] } as CSSProperties}>
            <b>{NAMES[seat]}</b>
            <span className="lxfr-track">
              {ms !== null && <i style={{ width: `${(ms - more) / 8}%` }} />}
              {more > 0 && <i className="more" style={{ width: `${more / 8}%` }}>🧲</i>}
            </span>
            <em>{ms === null ? '—' : secs(ms)}</em>
          </div>
        );
      })}
    </div>
  );
}

export function FruitScenes({ scene: s }: { scene: FruitScene }) {
  const n = s.n ?? 2;
  const seats = NAMES.slice(0, n).map((_, i) => i);
  const bars = !!s.times && n === 2;
  const button = n < 4 && !s.gone?.includes(0) ? (s.button ?? 'calm') : null;
  return (
    <div className="lxfr">
      <div key={s.key} className="lxfr-in">
        {s.list ? (
          <div className="lxfr-list">
            {(Object.keys(POINTS) as Fruit[]).map((f) => (
              <div key={f} data-fruit={f} className={cx('lxfr-kind', s.mine && !s.mine.includes(f) && 'not')}>
                <span dangerouslySetInnerHTML={html(WHOLE[f])} />
                <b>{POINTS[f]}</b>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="lxfr-plate" />
            {s.nr && <span data-nr className="lxfr-nr">{`Item ${s.nr}`}</span>}
            {seats.map((seat) => (
              <Sword key={seat} seat={seat} s={s} />
            ))}
            <div data-item className="lxfr-slot">
              <Item key={`${s.nr}${s.item}${s.cut ?? ''}`} s={s} />
            </div>
            {s.item === 'magnet' && <span className="lxfr-dont">Don’t cut!</span>}
            {s.words && <span className={cx('lxfr-words', s.words.length === 1 && 'big')}>{s.words}</span>}
            {seats.map((seat) => (
              <Card key={seat} seat={seat} s={s} times={!!s.times && !bars} />
            ))}
            {bars && <Bars s={s} />}
            {button && (
              <div data-strike className={cx('lxfr-strike', button)}>
                <small>{button === 'early' ? 'Too early!' : 'Strike'}</small>
                <b>⚔️</b>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
