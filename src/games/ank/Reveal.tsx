import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt } from '../../lib/motion';
import { sfx } from '../../lib/sounds';
import { ankRun, ankStepText, ANK_FIRST_BONUS, type AnkReveal, type AnkStep } from '../../types';
import { bandOf } from './Builder';

// Ank Nishana round end: everyone's answer on a number line round the target, a row each (value, how far, points, running total), steps on tap, the best solution

/** a step list as one line: "75 × 4 = 300 · 300 + 7 = 307" (a plain number: just it) */
export function stepsLine(nums: readonly number[], steps: readonly AnkStep[], answer?: number): string {
  const values = ankRun(nums, steps).values;
  if (steps.length === 0) return String(values[answer ?? 0] ?? '');
  const line = steps.map((s) => ankStepText(values, s)).join(' · ');
  const last = values.length - 1;
  return answer !== undefined && answer !== last ? `${line} · ${values[answer]}` : line;
}

const SPAN = 12;
/** where an answer sits on the line: 50% is the target, ±10 near the ends; further off pins to the edge */
const posOf = (v: number, target: number) => 50 + (Math.max(-SPAN, Math.min(SPAN, v - target)) / SPAN) * 46;

/** the target in the middle, chalk bands for within 5 and 10, a pin per player */
function NumberLine({ r, rows, meId, name }: { r: AnkReveal; rows: string[]; meId: string; name: (id: string) => string }) {
  const seen = new Map<number, number>();
  // more than 5 on one spot (6 to 8 players): two columns, so the stack is no taller than 5 pins
  const at = (id: string) => Math.round(posOf(r.answers[id]!.value, r.target));
  const count = new Map<number, number>();
  for (const id of rows) if (r.answers[id]) count.set(at(id), (count.get(at(id)) ?? 0) + 1);
  return (
    <div className="an-nl" aria-hidden>
      <div className="an-nl-bar">
        <i className="b10" />
        <i className="b5" />
        <i className="b0" />
      </div>
      {[-10, -5, 5, 10].map((d) => (
        <span key={d} className="an-nl-tick" style={{ left: `${posOf(r.target + d, r.target)}%` }} data-no-translate>
          {d > 0 ? `+${d}` : `−${-d}`}
        </span>
      ))}
      {rows.map((id, k) => {
        const a = r.answers[id];
        if (!a) return null;
        const x = Math.round(posOf(a.value, r.target));
        const up = seen.get(x) ?? 0;
        seen.set(x, up + 1);
        const pair = (count.get(x) ?? 0) > 5;
        return (
          <span key={id} className={cx('an-pin', `b-${bandOf(a.diff)}`, id === meId && 'me')} style={{ left: `${x}%`, '--up': pair ? Math.floor(up / 2) : up, '--dx': pair ? `${up % 2 ? 10 : -10}px` : '0px', '--k': k } as CSSProperties}>
            <b data-no-translate>{Array.from(name(id).trim())[0]?.toUpperCase() ?? '?'}</b>
          </span>
        );
      })}
    </div>
  );
}

export function AnkRevealPanel({ r, rounds, order, name, meId, totals, secsLeft, onNext }: {
  r: AnkReveal;
  rounds: number;
  order: string[];
  name: (id: string) => string;
  meId: string;
  totals: Record<string, number>;
  secsLeft: number;
  /** the last round: a button on to the final scores */
  onNext?: () => void;
}) {
  const later = useTimeouts();
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const mineExact = r.answers[meId]?.diff === 0;
  useEffect(() => {
    sfx.wordReveal();
    if (mineExact) {
      later(() => sfx.gomokuFive(), 250);
      later(() => confettiAt(box.current?.querySelector('.an-row.me') ?? box.current, { count: 50, spread: 1 }), 350);
    }
  }, [r.round]);

  const pts = (id: string) => r.answers[id]?.points ?? 0;
  const off = (id: string) => r.answers[id]?.diff ?? Infinity;
  const rows = order.filter((id) => id in r.answers).sort((a, b) => pts(b) - pts(a) || off(a) - off(b) || order.indexOf(a) - order.indexOf(b));
  // places before and after this round, for the ▲ on a climb
  const placeBy = (id: string, f: (x: string) => number) => 1 + rows.filter((o) => f(o) > f(id)).length;
  const now = (x: string) => totals[x] ?? 0;
  const before = (x: string) => now(x) - pts(x);
  const climbed = (id: string) => r.round > 1 && placeBy(id, now) < placeBy(id, before);
  const last = r.round >= rounds;
  return (
    <div className="an-reveal" ref={box} role="dialog" aria-label={`Round ${r.round} answers`}>
      <div className="an-reveal-top">
        <p className="an-reveal-title">{last ? 'Last round' : `Round ${r.round} of ${rounds}`}</p>
        <p className="an-reveal-target">
          <small>Target</small>
          <b data-no-translate>{r.target}</b>
        </p>
      </div>
      <NumberLine r={r} rows={rows} meId={meId} name={name} />
      <ul className="an-rows">
        {rows.map((id, k) => {
          const a = r.answers[id];
          const shown = open === id && !!a;
          return (
            <li key={id} className={cx('an-row', id === meId && 'me', `b-${a ? bandOf(a.diff) : 'none'}`)} style={{ '--k': k } as CSSProperties}>
              <button type="button" className="an-row-head" disabled={!a} onClick={() => setOpen(shown ? null : id)}>
                <span className="an-row-name" data-no-translate>
                  {name(id)}
                </span>
                {a ? (
                  <>
                    <b className="an-row-val" data-no-translate>
                      {a.value}
                    </b>
                    <small className="an-row-diff">{a.diff === 0 ? 'Exact' : `${a.diff} away`}</small>
                  </>
                ) : (
                  <small className="an-row-diff">No answer</small>
                )}
                {a?.first && <i className="an-first" aria-label="First exact">{`+${ANK_FIRST_BONUS} first`}</i>}
                <b className={cx('an-row-pts', a && a.points > 0 && 'got')}>{`+${a?.points ?? 0}`}</b>
                <span className="an-row-total" aria-label="Total">
                  {climbed(id) && <i className="an-up">▲</i>}
                  <b data-no-translate>{totals[id] ?? 0}</b>
                </span>
              </button>
              {shown && (
                <p className="an-row-steps" data-no-translate>
                  {stepsLine(r.nums, a.steps, a.answer)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="an-best">
        <small>{r.bestValue === r.target ? '⭐ Best' : '⭐ Closest'}</small>
        <b data-no-translate>{r.best.length ? stepsLine(r.nums, r.best) : String(r.bestValue)}</b>
        {r.bestValue !== r.target && <small>{`${Math.abs(r.bestValue - r.target)} away`}</small>}
      </p>
      <p className="an-reveal-hint">Tap a name to see the steps</p>
      {onNext ? (
        <button type="button" className="btn primary an-next-btn" onClick={onNext}>
          See final scores
        </button>
      ) : (
        <p className="an-next">{last ? 'Final scores next…' : `Next round in ${secsLeft}s`}</p>
      )}
    </div>
  );
}
