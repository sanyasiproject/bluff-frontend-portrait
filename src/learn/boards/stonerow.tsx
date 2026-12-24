// Row of Piles' sample table: the game's own row (its piles, its limit, its Take button); at the end, the piles everyone took
import '../../styles/learn-stonerow.css';
import { useEffect, useRef, type CSSProperties } from 'react';
import { useBox } from '../../games/coinrow/coinArt';
import { pileLayout, PileRow } from '../../games/stonerow/PileRow';
import { cx } from '../../lib/cards';
import { PARTY_COLORS, type StoneRowView } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];

export interface StonerowScene {
  /** the piles still in the row, left to right */
  row: number[];
  /** the biggest take so far (1 at the start): the limit is twice this */
  m: number;
  /** the piles everyone has taken, by seat */
  took: number[][];
  /** whose turn it is, by seat */
  turn: number;
  last: StoneRowView['last'];
  /** you have picked this many piles, but not taken them yet */
  pick?: number;
  /** piles of up to 20 coins */
  big?: boolean;
  /** who left the game, first out first */
  out?: number[];
  /** only the piles: no limit, no numbers over them */
  plain?: boolean;
  /** the game is over: everyone's piles are counted */
  count?: boolean;
  /** big words on the table */
  line?: string;
}

const sumOf = (vs: number[]) => vs.reduce((a, b) => a + b, 0);

/** the places of a pile in the row, of a pile that was just taken, and of the Take button */
export const pile = (n: number): string => `[data-pile="${n}"]`;
export const was = (n: number): string => `[data-was="${n}"]`;
export const TAKE = '[data-tap="take"]';
export const BUTTON = '.stn-take';
/** a pile's number, the bar under the piles in reach, the line with the limit, and a player's piles at the end */
export const num = (n: number): string => `.stn-pile:nth-of-type(${n}) .stn-val`;
export const BAR = '.stn-band';
export const LIMIT = '.stn-limit';
export const ends = (seat: number): string => `[data-end="${seat}"]`;

/** a row as it lies at some moment; `took`: what everyone has so far (as many lists as players) */
export const row = (piles: number[], took: number[][] = [[], []], more: Partial<StonerowScene> = {}): StonerowScene => ({ row: piles, m: 1, took, turn: 0, last: null, ...more });

/** everyone's coins */
export const coins = (s: StonerowScene): number[] => s.took.map(sumOf);

/** the first piles go to the player whose turn it is, as on the server: at most twice the biggest take so far */
export function take(s: StonerowScene, count: number): StonerowScene {
  if (count < 1 || count > Math.min(2 * s.m, s.row.length)) throw new Error(`row of piles sample: ${count} piles`);
  const values = s.row.slice(0, count);
  let next = s.turn;
  do next = (next + 1) % s.took.length;
  while (s.out?.includes(next));
  return {
    row: s.row.slice(count),
    m: Math.max(s.m, count),
    took: s.took.map((vs, i) => (i === s.turn ? [...vs, ...values] : vs)),
    turn: next,
    last: { seq: (s.last?.seq ?? 0) + 1, playerId: NAMES[s.turn], auto: false, count, values },
    big: s.big,
    out: s.out,
  };
}

/** places by coins, equal coins share a place; who left stands below all others (server: standing.ts) */
export function places(s: StonerowScene): number[] {
  const got = coins(s);
  const out = s.out ?? [];
  const still = got.map((_, i) => i).filter((i) => !out.includes(i));
  return got.map((n, i) => (out.includes(i) ? still.length + out.length - out.indexOf(i) : 1 + still.filter((o) => got[o] > n).length));
}

/** the coins of the piles just taken fly to the taker's number */
export const gains = (s: StonerowScene): LearnPop[] => (s.last?.values ?? []).map((v, i) => ({ at: was(i + 1), text: `+${v}`, seat: NAMES.indexOf(s.last!.playerId) }));

/** the sum of the take: "5 + 8 = 13" */
export const sumText = (s: StonerowScene): string => `${s.last!.values.join(' + ')} = ${sumOf(s.last!.values)}`;

const PANEL = 92;
const nothing = () => undefined;

export function StonerowScenes({ scene: s }: { scene: StonerowScene }) {
  const root = useRef<HTMLDivElement>(null);
  const box = useBox(root);
  // the count hides the piles that are left when a game ends early
  const piles = s.count ? [] : s.row;
  const n = piles.length;
  // the piles you picked: tapped on the game's own row
  useEffect(() => {
    const t = window.setTimeout(() => {
      const el = root.current;
      const now = el?.querySelectorAll('.stn-pile.sel').length ?? 0;
      if (s.pick && now !== s.pick) el?.querySelector<HTMLElement>(`.stn-pile:nth-of-type(${s.pick})`)?.click();
      else if (!s.pick && now) el?.querySelector<HTMLElement>('.stn-x')?.click();
    }, 30);
    return () => window.clearTimeout(t);
  }, [s, box.w]);
  const max = s.big ? 20 : 9;
  const now = pileLayout(box.w, box.h, n, PANEL);
  const before = pileLayout(box.w, box.h, n + (s.last?.count ?? 0), PANEL);
  // thicker coins than in the game: the piles fill the table, and a finger covers no number
  const step = Math.max(1.2, Math.min(7, (now.lh - (now.lines > 1 ? 73 : 92) - now.pw * 0.13) / max));
  const plaque = Math.min(24, Math.max(14, now.pw * 0.36)) * 1.15 + 2;
  // a taken pile's coin rises to the place of its sign
  const signY = n ? 15 : before.lh / 2;
  const color = PARTY_COLORS[s.turn];
  const place = s.count ? places(s) : [];
  return (
    <div className="lxstn">
      <div ref={root} className={cx('lxstn-table', s.plain && 'plain')} style={{ '--lxstn-step': `${step}px`, '--lxstn-up': `${signY - before.lh * 0.55}px` } as CSSProperties}>
        <PileRow
          row={piles}
          max={max}
          maxTake={Math.min(2 * s.m, n)}
          m={s.m}
          last={s.last}
          live={n > 0 && s.turn === 0 && !s.plain}
          turnColor={color}
          myColor={PARTY_COLORS[0]}
          onTake={nothing}
          info={n > 0 && s.turn > 0 && <p className="lxstn-info" style={{ '--c': color } as CSSProperties}>{`${NAMES[s.turn]}’s turn`}</p>}
        />
        {s.count && (
          <div className={cx('lxstn-ends', s.took.length === 2 && 'two')}>
            {s.took.map((vs, i) => (
              <p key={i} data-end={i} className={cx('lxstn-end', place[i] === 1 && 'first')} style={{ '--c': PARTY_COLORS[i] } as CSSProperties}>
                <b>{NAMES[i]}</b>
                <span>
                  {vs.map((v, k) => (
                    <em key={k}>{v}</em>
                  ))}
                </span>
                {s.out?.includes(i) && <i>👋</i>}
                <strong>{sumOf(vs)}</strong>
                <i>{MEDALS[place[i] - 1]}</i>
              </p>
            ))}
          </div>
        )}
        {s.line && <p className={cx('lxstn-line', s.count && 'low')}>{s.line}</p>}
        {box.w > 0 && now.spots.map((p, i) => <i key={i} className="lxstn-at" data-pile={i + 1} style={{ left: p.x, top: p.y + now.lh - 17 - plaque - Math.max(20, piles[i] * step - 14) }} />)}
        {box.w > 0 && s.last?.values.map((_, i) => <i key={i} className="lxstn-at" data-was={i + 1} style={{ left: before.spots[i].x, top: before.spots[i].y + signY }} />)}
        <i className="lxstn-at" data-tap="take" style={{ left: '22%', bottom: 26 }} />
      </div>
    </div>
  );
}
