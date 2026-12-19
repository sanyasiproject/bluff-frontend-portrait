// The move dock under the felt: cancel, a − count + stepper (with Max), and one confirm button
import type { ReactNode } from 'react';
import { cx } from '../../lib/cards';

interface Props {
  /** the number picked */
  count: number;
  min?: number;
  max: number;
  onCount: (n: number) => void;
  /** the confirm button's words, e.g. "Take 3" */
  go: string;
  onGo: () => void;
  onCancel?: () => void;
  /** the confirm is off (with the reason shown instead) */
  block?: string | null;
  busy?: boolean;
  /** small words under the number, e.g. "of 6" */
  sub?: string;
  /** extra controls before the stepper (Wythoff's A / Both / B) */
  lead?: ReactNode;
  /** the stepper skips this number (shown but not chosen by − / +) */
  skip?: number;
  /** no Max button */
  noMax?: boolean;
}

export function CountDock({ count, min = 1, max, onCount, go, onGo, onCancel, block, busy, sub, lead, skip, noMax }: Props) {
  const step = (d: number) => {
    let n = count + d;
    if (n === skip) n += d;
    if (n >= min && n <= max) onCount(n);
  };
  return (
    <div className="mk-dock-row" role="group" aria-label="Your move">
      {onCancel && (
        <button type="button" className="mk-btn mk-x" aria-label="Cancel" onClick={onCancel}>
          ✕
        </button>
      )}
      {lead}
      <div className="mk-stepper">
        <button type="button" className="mk-btn" aria-label="One less" disabled={count <= min || (count - 1 === skip && count - 2 < min)} onClick={() => step(-1)}>
          −
        </button>
        <span className="mk-num">
          <b key={count} className="bump">
            {count}
          </b>
          {sub && <small>{sub}</small>}
        </span>
        <button type="button" className="mk-btn" aria-label="One more" disabled={count >= max || (count + 1 === skip && count + 2 > max)} onClick={() => step(1)}>
          +
        </button>
      </div>
      {max > 2 && !noMax && (
        <button type="button" className={cx('mk-btn mk-max', count === max && 'on')} disabled={count === max || max === skip} onClick={() => onCount(max)}>
          Max
        </button>
      )}
      <button type="button" className={cx('mk-go', !!block && 'blocked')} disabled={!!block || busy} onClick={onGo}>
        {block ?? go}
      </button>
    </div>
  );
}

/** a row of choice chips (Wythoff's pile A / Both / pile B) */
export function ChoiceChips<T extends string>({ items, value, onPick }: { items: { id: T; text: string; off?: boolean }[]; value: T | null; onPick: (id: T) => void }) {
  return (
    <div className="mk-chips" role="radiogroup">
      {items.map((it) => (
        <button key={it.id} type="button" role="radio" aria-checked={value === it.id} className={cx('mk-chip', value === it.id && 'on')} disabled={it.off} onClick={() => onPick(it.id)}>
          {it.text}
        </button>
      ))}
    </div>
  );
}
