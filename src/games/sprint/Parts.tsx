import type { CSSProperties, PointerEvent } from 'react';
import { cx } from '../../lib/cards';
import { SPRINT_HZ } from '../../types';

// Sadak Sprint pieces: the start lights, the speed dial and the big Nitro button, the banner over the road

/** a speed in cm per step as km/h */
export const kmh = (speed: number) => Math.round((speed * SPRINT_HZ * 3.6) / 100);
/** "1st", "2nd", "3rd", "4th" */
export const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
/** a finish step as seconds, "41.2" */
export const secs = (tick: number) => (tick / SPRINT_HZ).toFixed(2);

/** three red lamps that light one by one, then all green on GO */
export function SprintLights({ count }: { count: number }) {
  const lit = Math.max(0, 4 - count);
  return (
    <div className="sr-count" aria-live="polite">
      <div className={cx('sr-lights', count === 0 && 'go')} aria-hidden>
        {[0, 1, 2].map((i) => (
          <i key={i} className={count === 0 ? 'g' : i < lit ? 'r' : undefined} />
        ))}
      </div>
      <b key={count} className={cx('sr-count-num', count === 0 && 'go')}>
        {count === 0 ? 'GO!' : count}
      </b>
    </div>
  );
}

/** the speed dial: a needle turned by the speed */
function Dial({ speed, boosting }: { speed: number; boosting: boolean }) {
  const v = kmh(speed);
  const deg = -110 + Math.min(1, v / 180) * 220;
  return (
    <div className={cx('sr-dial', boosting && 'hot')} aria-label={`${v} km/h`}>
      <svg viewBox="0 0 80 50" aria-hidden>
        <path d="M8 44 A32 32 0 1 1 72 44" className="sr-dial-arc" />
        <path d="M58 16 A32 32 0 0 1 72 44" className="sr-dial-red" />
        <g className="sr-needle" style={{ transform: `rotate(${deg}deg)` } as CSSProperties}>
          <line x1="40" y1="44" x2="40" y2="16" />
        </g>
        <circle cx="40" cy="44" r="4" className="sr-dial-hub" />
      </svg>
      <b data-no-translate>{v}</b>
      <small>km/h</small>
    </div>
  );
}

/** the speed dial and a big Nitro button: hold it to burn fuel; the bar shows what's left */
export function SprintPedals({ speed, fuel, boosting, held, live, onBoost }: { speed: number; fuel: number; boosting: boolean; held: boolean; live: boolean; onBoost: (on: boolean) => void }) {
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onBoost(true);
  };
  const up = () => onBoost(false);
  return (
    <div className="sr-pedals">
      <Dial speed={speed} boosting={boosting} />
      <button
        type="button"
        className={cx('sr-nitro', held && live && 'held', boosting && 'on', fuel <= 0 && 'empty')}
        disabled={!live}
        aria-pressed={held}
        aria-label="Hold for nitro"
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="sr-fuel" aria-hidden>
          <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, fuel / 100))})` }} />
        </span>
        <b>💨 Nitro</b>
        <small>{fuel <= 0 ? 'Empty: grab a can' : `${fuel}%`}</small>
      </button>
    </div>
  );
}

/** a big line over the road: finished, or the race about to end */
export function SprintBanner({ text, sub, tone }: { text: string; sub?: string; tone: 'gold' | 'warn' | 'plain' }) {
  return (
    <div className={cx('sr-banner', tone)} role="status">
      <b key={text}>{text}</b>
      {sub && <small>{sub}</small>}
    </div>
  );
}
