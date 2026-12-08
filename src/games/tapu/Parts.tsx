import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';

// Tapu's small parts: the two-step bar (step, then sink) and the pop-up prompt over the island

/** the turn's two steps; the current one glows in the mover's colour, the done one is ticked */
export function StepBar({ step, color, mine }: { step: 'move' | 'sink'; color: string; mine: boolean }) {
  return (
    <div className={cx('tp-steps', mine && 'mine')} style={{ '--c': color } as CSSProperties} role="status">
      <span className={cx('tp-stepPill', step === 'move' ? 'on' : 'done')}>
        <b aria-hidden>{step === 'move' ? '1' : '✓'}</b>
        <span>👣 Step</span>
      </span>
      <i className="tp-stepArrow" aria-hidden />
      <span className={cx('tp-stepPill', step === 'sink' && 'on')}>
        <b aria-hidden>2</b>
        <span>🌊 Sink</span>
      </span>
    </div>
  );
}

/** a short prompt that pops over the island and fades */
export function TurnPop({ text }: { text: string }) {
  return (
    <div className="tp-pop" role="status">
      <span>{text}</span>
    </div>
  );
}
