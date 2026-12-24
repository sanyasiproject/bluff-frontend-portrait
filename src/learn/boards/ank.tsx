// Ank Nishana's sample board: a small copy of the slate, the answers of a round on the number line and the table of all rounds. Every sum and every point comes from the game's own rules (ankRun, ankPoints)
import '../../styles/learn-ank.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { ankApply, ankPoints, ankRun, ankStepText, ANK_FIRST_BONUS, ANK_ROUNDS, type AnkError, type AnkOp, type AnkStep } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const SIGN: Record<AnkOp, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };
/** the game's own words when a sum is not allowed */
const OOPS: Record<AnkError, string> = { index: 'Use each number once', negative: 'No negatives', fraction: 'Only whole-number division', steps: 'Too many steps' };

/** a player's answer this round: the number, and if it was the first exact one; null: none */
export type Answer = { value: number; first?: boolean } | null;

export interface AnkScene {
  view?: 'slate' | 'answers' | 'table';
  nums: number[];
  target: number;
  round?: number;
  /** seconds left, and how long a round is */
  sec?: number;
  time?: number;
  /** 3, 2, 1: the numbers are still hidden */
  count?: number;
  steps: AnkStep[];
  /** the sum being written: number, sign, and a second number that is not allowed */
  pick?: number;
  op?: AnkOp;
  wrong?: number;
  /** the tile held down: Lock gives this one */
  give?: number;
  locked?: boolean;
  /** who has locked: shown in place of the buttons */
  who?: boolean[];
  answers?: Answer[];
  /** whose points are written down */
  paid?: number[];
  /** the way to hit it that the game shows at the end of a round */
  best?: AnkStep[];
  /** what 10, 7 and 5 points are for, in words */
  key?: boolean;
  /** all rounds of each player: how far away, "!" the first exact one, "-" no answer, "." not played yet */
  rounds?: string[];
  /** seconds used in all rounds */
  times?: number[];
  left?: number[];
  /** the places are written down */
  places?: boolean;
}

/* ---------- playing ---------- */

export const slate = (nums: number[], target: number, more: Partial<AnkScene> = {}): AnkScene => ({ nums, target, steps: [], ...more });

const valuesOf = (s: AnkScene): number[] => {
  const run = ankRun(s.nums, s.steps);
  if (run.error) throw new Error(`${run.error} in ${JSON.stringify(s.steps)}`);
  return run.values;
};
const usedOf = (s: AnkScene) => new Set(s.steps.flatMap((x) => [x.a, x.b]));
/** the free tile with this number, the newest first */
function free(s: AnkScene, value: number, not = -1): number {
  const used = usedOf(s);
  const all = valuesOf(s).flatMap((v, k) => (v === value && !used.has(k) && k !== not ? [k] : []));
  if (!all.length) throw new Error(`no free ${value}`);
  return all[all.length - 1];
}
function read(s: AnkScene, sum: string): AnkStep {
  const m = /^(\d+)([+\-*/])(\d+)$/.exec(sum)!;
  const a = free(s, Number(m[1]));
  return { a, op: m[2] as AnkOp, b: free(s, Number(m[3]), a) };
}

/** "100*3": plays these sums one after the other; one that is not allowed throws */
export function make(s: AnkScene, ...sums: string[]): AnkScene {
  let now: AnkScene = { ...s, pick: undefined, op: undefined, wrong: undefined };
  for (const sum of sums) now = { ...now, steps: [...now.steps, read(now, sum)] };
  valuesOf(now);
  return now;
}
/** a number picked, and a sign */
export const pick = (s: AnkScene, value: number, op?: AnkOp): AnkScene => ({ ...s, pick: free(s, value), op, wrong: undefined });
/** "3-8": tried, but the rules say no */
export function wrong(s: AnkScene, sum: string): AnkScene {
  const { a, op, b } = read(s, sum);
  const v = valuesOf(s);
  if (typeof ankApply(v[a], op, v[b]) === 'number') throw new Error(`${sum} is allowed`);
  return { ...s, pick: a, op, wrong: b };
}
export const hold = (s: AnkScene, value: number): AnkScene => ({ ...s, give: free(s, value) });
/** what Lock gives: the tile held down, else the last new number */
export const given = (s: AnkScene): number => valuesOf(s)[s.give ?? s.nums.length + s.steps.length - 1];

export const far = (s: AnkScene, a: Answer): number => (a ? Math.abs(a.value - s.target) : NaN);
/** a round's points for an answer */
export const pts = (s: AnkScene, a: Answer): number => (a ? ankPoints(far(s, a)) + (a.first ? ANK_FIRST_BONUS : 0) : 0);

/** the end of a round: everyone's answer */
export const answers = (s: AnkScene, list: Answer[], more: Partial<AnkScene> = {}): AnkScene => ({ ...s, view: 'answers', answers: list, ...more });

/** one round of a player in the table */
interface Cell {
  far: number | null;
  points: number;
  first: boolean;
  open: boolean;
}
const cellsOf = (row: string): Cell[] =>
  row.trim().split(/\s+/).map((c) => {
    const n = c === '-' || c === '.' ? null : Number.parseInt(c, 10);
    const first = c.endsWith('!');
    return { far: n, first, open: c === '.', points: n === null ? 0 : ankPoints(n) + (first ? ANK_FIRST_BONUS : 0) };
  });
export const table = (rounds: string[], more: Partial<AnkScene> = {}): AnkScene => ({ nums: [], target: 0, steps: [], view: 'table', rounds, ...more });
export const totals = (s: AnkScene): number[] => (s.rounds ?? []).map((r) => cellsOf(r).reduce((a, c) => a + c.points, 0));
const exacts = (s: AnkScene): number[] => (s.rounds ?? []).map((r) => cellsOf(r).filter((c) => c.far === 0).length);
/** the final order: who stayed first, then more points, more exact answers, less time */
export function order(s: AnkScene): number[] {
  const p = totals(s);
  const x = exacts(s);
  const gone = (i: number) => (s.left?.includes(i) ? 1 : 0);
  return p.map((_, i) => i).sort((a, b) => gone(a) - gone(b) || p[b] - p[a] || x[b] - x[a] || (s.times?.[a] ?? 0) - (s.times?.[b] ?? 0) || a - b);
}

/* ---------- where to point ---------- */

/** the selectors of a number tile, a number you made, a sign, a button, and the parts of the other pictures */
export const num = (v: number): string => `[data-num="${v}"]`;
export const made = (v: number): string => `[data-made="${v}"]`;
export const sign = (op: AnkOp): string => `[data-op="${op}"]`;
export const button = (b: 'undo' | 'clear' | 'lock'): string => `[data-b="${b}"]`;
export const at = (what: string, i: number | string = ''): string => `[data-${what}="${i}"]`;

/* ---------- drawing ---------- */

const style = (o: Record<string, string | number>) => o as CSSProperties;
/** the colour of an answer: exact, within 5, within 10, further off */
const bandOf = (d: number | null) => (d === null || Number.isNaN(d) ? 'none' : d === 0 ? 'exact' : d <= 5 ? 'near' : d <= 10 ? 'close' : 'miss');

function Slate({ s }: { s: AnkScene }) {
  const values = valuesOf(s);
  const used = usedOf(s);
  const n = s.nums.length;
  const last = values.length - 1;
  const hidden = s.count !== undefined;
  const sec = s.sec ?? s.time ?? 60;
  const answer = s.give ?? (s.locked ? last : -1);
  const step = s.steps[s.steps.length - 1];
  const tile = (i: number, cap?: string) => {
    const v = values[i];
    const hit = i >= n && v === s.target && !used.has(i);
    return (
      <span
        key={`${i}-${v}`}
        {...{ [i < n ? 'data-num' : 'data-made']: v }}
        className={cx('lxank-tile', i >= n ? 'made' : v >= 25 && 'big', i >= n && i === last && 'fresh', hit && 'hit', used.has(i) && 'used', s.pick === i && 'picked', s.wrong === i && 'wrong', answer === i && 'give')}
      >
        <b>{v}</b>
        {cap && <small>{cap}</small>}
      </span>
    );
  };
  const slot = (v: string | number | undefined, c?: string) => <span className={cx('lxank-slot', c, v === undefined && 'empty')}>{v ?? ''}</span>;
  return (
    <>
      <div className={cx('lxank-slate', sec <= 10 && !s.locked && !hidden && 'hurry')}>
        <div className="lxank-head">
          <span className="lxank-round">
            <span>
              {Array.from({ length: ANK_ROUNDS }, (_, k) => (
                <i key={k} className={cx(k + 1 < (s.round ?? 1) && 'done', k + 1 === (s.round ?? 1) && 'now')} />
              ))}
            </span>
            <small>{`Round ${s.round ?? 1}/${ANK_ROUNDS}`}</small>
          </span>
          <span className="lxank-target" data-target="">
            <small>Target</small>
            <b>{hidden ? '???' : s.target}</b>
          </span>
          <span className="lxank-sec" data-sec="">
            {!hidden && (
              <>
                <b>{sec}</b> <small>sec</small>
              </>
            )}
          </span>
        </div>
        <div className="lxank-stick">
          <i style={style({ width: `${hidden ? 100 : (sec / (s.time ?? 60)) * 100}%` })} />
        </div>
        <div className="lxank-tiles" data-tiles="">
          {hidden ? s.nums.map((_, i) => <span key={i} className="lxank-tile back" />) : s.nums.map((_, i) => tile(i))}
        </div>
        <p className={cx('lxank-line', s.wrong !== undefined && 'bad')} data-line="">
          {s.pick !== undefined ? (
            <>
              {slot(values[s.pick])}
              {slot(s.op && SIGN[s.op], 'sign')}
              {slot(s.wrong === undefined ? undefined : values[s.wrong])}
              <i>=</i>
              {slot(s.wrong === undefined ? '?' : '✗', 'res')}
            </>
          ) : step || s.give !== undefined ? (
            <>
              <b>{s.give === undefined ? ankStepText(values, step) : given(s)}</b>
              <span className={cx('lxank-far', `b-${bandOf(Math.abs(given(s) - s.target))}`)} data-far="">
                {given(s) === s.target ? `Exact! · ${ankPoints(0)} pts` : `${Math.abs(given(s) - s.target)} away · ${ankPoints(Math.abs(given(s) - s.target))} pts`}
              </span>
            </>
          ) : hidden ? (
            ''
          ) : (
            'Tap a number to start'
          )}
        </p>
        <div className={cx('lxank-made', !s.steps.length && 'empty')}>
          {s.wrong !== undefined && s.op ? (
            <em>{OOPS[ankApply(values[s.pick!], s.op, values[s.wrong]) as AnkError]}</em>
          ) : s.steps.length ? (
            s.steps.map((x, k) => tile(n + k, `${values[x.a]}${SIGN[x.op]}${values[x.b]}`))
          ) : (
            <span>{hidden ? '' : 'New numbers you make land here'}</span>
          )}
        </div>
        {hidden && (
          <div className="lxank-count" data-count="">
            <b key={s.count}>{s.count}</b>
            <span>Same numbers for everyone. Get ready!</span>
          </div>
        )}
      </div>
      <div className={cx('lxank-ledge', (s.locked || hidden) && 'off')}>
        {(Object.keys(SIGN) as AnkOp[]).map((o) => (
          <span key={o} data-op={o} className={cx(s.op === o && 'on')}>
            {SIGN[o]}
          </span>
        ))}
      </div>
      {s.who ? (
        <div className="lxank-who" data-who="">
          {s.who.map((on, i) => (
            <span key={i} className={cx(on && 'on')}>
              <b>{NAMES[i]}</b> <i>{on ? '🔒' : '✏️'}</i>
            </span>
          ))}
          {/* where the Lock button was */}
          <u data-b="lock" />
        </div>
      ) : (
        <div className={cx('lxank-btns', (hidden || !s.steps.length) && s.give === undefined && 'off')}>
          <span data-b="undo">↩ Undo</span>
          <span data-b="clear">Clear</span>
          <span data-b="lock" className={cx('lock', !hidden && values[answer < 0 ? last : answer] === s.target && s.steps.length > 0 && 'gold')}>
            🔒 Lock answer
          </span>
        </div>
      )}
    </>
  );
}

/** where a number sits on the line: the target in the middle, 12 away at the ends; further off stays at the end */
const placeOn = (d: number) => 50 + Math.max(-12, Math.min(12, d)) * 3.7;
/** the zones of the line: from, to (how far from the target) and their points */
const ZONES = [[-13.5, -10.5], [-10.5, -5.5], [-5.5, 5.5], [5.5, 10.5], [10.5, 13.5]].map(([from, to]) => ({ from: 50 + from * 3.7, to: 50 + to * 3.7, points: ankPoints(from < 0 && to > 0 ? 1 : Math.min(Math.abs(from), Math.abs(to)) + 0.5) }));

function Answers({ s }: { s: AnkScene }) {
  const list = s.answers ?? [];
  // the best first, like in the game
  const rows = list.map((_, i) => i).sort((a, b) => pts(s, list[b]) - pts(s, list[a]) || (list[a] ? far(s, list[a]) : 1e9) - (list[b] ? far(s, list[b]) : 1e9) || a - b);
  const pins: { x: number; up: number }[] = [];
  const best = s.best && ankRun(s.nums, s.best).values;
  return (
    <div className={cx('lxank-slate full', rows.length === 2 && !s.best && !s.key && 'two')}>
      <div className="lxank-top">
        <span>{`Round ${s.round ?? 1}/${ANK_ROUNDS}`}</span>
        <span data-target="">
          <small>Target</small> <b>{s.target}</b>
        </span>
      </div>
      <div className="lxank-nl">
        {rows.map((i) => {
          const a = list[i];
          if (!a) return null;
          const x = placeOn(a.value - s.target);
          // pins side by side need room: the next one stands higher
          let up = 0;
          while (pins.some((p) => p.up === up && Math.abs(p.x - x) < 13.5)) up++;
          pins.push({ x, up });
          return (
            <span key={i} data-pin={i} className={cx('lxank-pin', `b-${bandOf(far(s, a))}`, i === 0 && 'me')} style={style({ left: `${x}%`, '--up': up })}>
              {NAMES[i]}
            </span>
          );
        })}
        <div className="lxank-zones">
          {ZONES.map((z, k) => (
            <span key={k} data-zone={k === 2 ? 'mid' : z.points} className={`b-${['miss', 'close', 'near', 'close', 'miss'][k]}`} style={style({ left: `${Math.max(0, z.from)}%`, right: `${Math.max(0, 100 - z.to)}%` })}>
              {k === 2 ? (
                <>
                  <b>{z.points}</b>
                  <b data-zone="10" className="b-exact">
                    {ankPoints(0)}
                  </b>
                  <b>{z.points}</b>
                </>
              ) : (
                <b>{z.points}</b>
              )}
            </span>
          ))}
        </div>
        {[-10, -5, 0, 5, 10].map((d) => (
          <small key={d} className={cx(d === 0 && 'mid')} style={style({ left: `${placeOn(d)}%` })}>
            {s.target + d}
          </small>
        ))}
      </div>
      {s.key && (
        <ul className="lxank-key">
          {([[0, 'Exact'], [5, '1 to 5 away'], [10, '6 to 10 away'], [11, 'More than 10 away']] as const).map(([d, words]) => (
            <li key={d} data-key={ankPoints(d)} className={`b-${bandOf(d)}`}>
              <b>{ankPoints(d)}</b> <span>{words}</span>
            </li>
          ))}
        </ul>
      )}
      {rows.map((i) => {
        const a = list[i];
        const d = far(s, a);
        return (
          <div key={i} data-row={i} className={cx('lxank-row', `b-${bandOf(d)}`, i === 0 && 'me')}>
            <span className="who">{NAMES[i]}</span>
            <b className="val">{a ? a.value : '–'}</b>
            <span className="off">{!a ? 'No answer' : d === 0 ? 'Exact!' : `${d} away`}</span>
            {a?.first && (
              <i className="first">
                {`First +${ANK_FIRST_BONUS}`}
                <u data-first={i} />
              </i>
            )}
            <strong data-pts={i}>{s.paid?.includes(i) ? `+${pts(s, a)}` : ''}</strong>
          </div>
        );
      })}
      {s.best && best && (
        <p className="lxank-best" data-best="">
          <span>⭐ Best:</span>
          {s.best.map((x, k) => (
            <b key={k}>{ankStepText(best, x)}</b>
          ))}
        </p>
      )}
    </div>
  );
}

function Table({ s }: { s: AnkScene }) {
  const list = (s.rounds ?? []).map(cellsOf);
  const total = totals(s);
  const exact = exacts(s);
  const played = Math.max(...list.map((r) => r.filter((c) => !c.open).length));
  const rows = s.places ? order(s) : list.map((_, i) => i);
  return (
    <div className="lxank-slate full mid">
      <div className="lxank-top">
        <span>{played >= ANK_ROUNDS ? 'Final scores' : `After round ${played}`}</span>
      </div>
      <table className="lxank-table">
        <thead>
          <tr>
            <th />
            {!s.times && Array.from({ length: ANK_ROUNDS }, (_, k) => <th key={k}>{k + 1}</th>)}
            <th>🎯</th>
            {s.times && <th>⏱️</th>}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((i, k) => (
            <tr key={i} data-seat={i} className={cx(i === 0 && 'me', s.left?.includes(i) && 'gone', s.places && k === 0 && 'top')}>
              <th>
                {s.places && <i>{k + 1}</i>}
                <span>{NAMES[i]}</span>
              </th>
              {!s.times &&
                list[i].map((c, r) => (
                  <td key={r}>
                    <span data-cell={`${i}-${r + 1}`} className={cx('lxank-badge', `b-${bandOf(c.far)}`, c.open && 'open')}>
                      {c.open ? '' : c.far === null ? '–' : c.points}
                    </span>
                  </td>
                ))}
              <td className="ex" data-exact={i}>
                {exact[i]}
              </td>
              {s.times && (
                <td className="ex" data-time={i}>
                  {`${s.times[i]} s`}
                </td>
              )}
              <td className="sum" data-total={i}>
                {total[i]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AnkScenes({ scene: s }: { scene: AnkScene }) {
  return (
    <div className="lxank">
      <div className={cx('lxank-in', s.view)}>{s.view === 'answers' ? <Answers s={s} /> : s.view === 'table' ? <Table s={s} /> : <Slate s={s} />}</div>
    </div>
  );
}
