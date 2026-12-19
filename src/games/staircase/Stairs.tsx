// Staircase Nim's board: wooden stairs rising to the right, coin towers on each step, the ground on the left where coins leave
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { CoinPile, EDGE, FACE, PITCH, towersOf, useBox, type CoinFx } from '../mindkit/coins';

/** the lowest step's block height (fits the count), and the most the ground shows */
const BASE = 44;
const GROUND_SHOWN = 20;
const CAP = 10;

interface Props {
  steps: number[];
  ground: number;
  /** picked step (0-based) and how many */
  sel: number | null;
  pick: number;
  can: boolean;
  /** the last move: from step (1-based), count, the mover's colour; `fresh` while it animates */
  last: { step: number; count: number; color: string; seq: number } | null;
  fresh: boolean;
  onStep: (i: number) => void;
  onCoin: (i: number, index: number) => void;
}

export function Stairs({ steps, ground, sel, pick, can, last, fresh, onStep, onCoin }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const k = steps.length;
  const colW = box.w / (k + 1);
  const most = Math.max(towersOf(Math.min(ground, GROUND_SHOWN), CAP), ...steps.map((n) => towersOf(n, CAP)));
  const tallest = Math.min(CAP, Math.max(1, ...steps, Math.min(ground, GROUND_SHOWN)));
  let cw = Math.min(46, (colW - 12) / (PITCH * most - (PITCH - 1)), (box.h - BASE - 22 - k * 12) / (EDGE * tallest + FACE + 0.3));
  cw = Math.max(12, Math.floor(cw));
  const rise = Math.max(10, Math.min(38, (box.h - BASE - 22 - cw * (EDGE * tallest + FACE + 0.3)) / Math.max(1, k - 1)));
  const landed = (to: number): CoinFx | null => (fresh && last && last.step - 1 === to ? { key: last.seq, count: last.count, dx: colW, dy: to === 0 ? -BASE : -rise } : null);
  return (
    <div ref={ref} className="mk-board mk-stairs" style={{ '--cw': `${cw}px`, '--rise': `${rise}px`, '--base': `${BASE}px` } as CSSProperties}>
      {box.w > 0 && (
        <div className="mk-stair-row">
          <div className="mk-col mk-ground">
            <CoinPile n={Math.min(ground, GROUND_SHOWN)} cw={cw} cap={CAP} arrive={landed(0)} />
            <span className="mk-floor">
              <b key={ground}>{ground}</b>
              <small>Ground</small>
            </span>
          </div>
          {steps.map((n, i) => {
            const on = can && n > 0;
            const src = last && last.step === i + 1;
            return (
              <div
                key={i}
                role="button"
                tabIndex={on ? 0 : -1}
                aria-disabled={!on}
                aria-pressed={sel === i}
                aria-label={`Step ${i + 1}: ${n === 1 ? '1 coin' : `${n} coins`}`}
                className={cx('mk-col mk-stair', sel === i && 'sel', on && 'can', !n && 'zero', i % 2 === 0 && 'odd')}
                style={{ '--s': i, '--mark': src ? last.color : 'transparent' } as CSSProperties}
                onClick={on ? () => onStep(i) : undefined}
                onKeyDown={(e) => {
                  if (on && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onStep(i);
                  }
                }}
              >
                {src && (
                  <span key={last.seq} className="mk-mark">
                    {`−${last.count}`}
                  </span>
                )}
                <CoinPile n={n} cw={cw} cap={CAP} pick={sel === i ? pick : 0} arrive={landed(i + 1)} onCoin={sel === i ? (index) => onCoin(i, index) : undefined} />
                <span className="mk-block">
                  <b key={n}>{n}</b>
                  <small>{`Step ${i + 1}`}</small>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
