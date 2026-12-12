import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { SPRINT_CRUISE, SPRINT_GAS, SPRINT_HZ, type SprintHeld } from '../../types';
import { POWER } from './cans';

// Sadak Sprint pieces: the start lights, the bottom bar (Power, Nitro, Gas), the speed readout, the banner over the road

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

/** the speed in the road's corner, amber on Gas and cyan on Nitro or Turbo */
export function SprintSpeed({ speed }: { speed: number }) {
  const v = kmh(speed);
  return (
    <span className={cx('sr-speed', speed > SPRINT_GAS ? 'boost' : speed > SPRINT_CRUISE && 'gas')} aria-label={`${v} km/h`}>
      <b data-no-translate>{v}</b>
      <small>km/h</small>
    </span>
  );
}

/** a pedal that works while held (the pointer is captured, so sliding off doesn't let go) */
function Hold({ className, on, live, label, onHold, children }: { className: string; on: boolean; live: boolean; label: string; onHold: (on: boolean) => void; children: ReactNode }) {
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onHold(true);
  };
  const up = () => onHold(false);
  return (
    <button
      type="button"
      className={cx('sr-pedal', className, on && live && 'held')}
      disabled={!live}
      aria-pressed={on}
      aria-label={label}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** a power running on my car: which, and 0..1 of its time left */
export interface ActivePower {
  kind: SprintHeld;
  left: number;
}

/** the Power button: the kept power's icon (dim when there's none), tap to use it; a bar runs down while a power works */
function PowerButton({ held, active, live, onUse }: { held: SprintHeld | null; active: ActivePower | null; live: boolean; onUse: () => void }) {
  const shown = held ?? active?.kind ?? null;
  return (
    <button
      type="button"
      className={cx('sr-pedal', 'sr-power', held ? 'ready' : 'empty', active && 'running')}
      style={shown ? ({ '--pw': POWER[shown].color } as CSSProperties) : undefined}
      disabled={!live || !held}
      aria-label={held ? `Use ${POWER[held].name}` : 'No power yet'}
      onPointerDown={(e) => {
        e.preventDefault();
        onUse();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span key={held ?? 'none'} className="sr-power-icon" aria-hidden>
        {shown ? POWER[shown].icon : '⚡'}
      </span>
      <small>{shown ? POWER[shown].name : 'No power'}</small>
      {active && (
        <span className="sr-power-time" aria-hidden>
          <i style={{ transform: `scaleX(${active.left})`, background: POWER[active.kind].color }} />
        </span>
      )}
    </button>
  );
}

/** the bottom bar at the thumbs: Power (tap) and Nitro (hold, with its fuel) in Super powers races, Gas (hold) in every race */
export function SprintPedals(p: {
  powers: boolean;
  live: boolean;
  gas: boolean;
  nitro: boolean;
  fuel: number;
  boosting: boolean;
  held: SprintHeld | null;
  active: ActivePower | null;
  onGas: (on: boolean) => void;
  onBoost: (on: boolean) => void;
  onUse: () => void;
}) {
  return (
    <div className={cx('sr-pedals', p.powers && 'powers')}>
      {p.powers && <PowerButton held={p.held} active={p.active} live={p.live} onUse={p.onUse} />}
      {p.powers && (
        <Hold className={cx('sr-nitro', p.boosting && 'on', p.fuel <= 0 && 'empty')} on={p.nitro} live={p.live} label="Hold for nitro" onHold={p.onBoost}>
          <span className="sr-fuel" aria-hidden>
            <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, p.fuel / 100))})` }} />
          </span>
          <b>💨 Nitro</b>
          <small>{p.fuel <= 0 ? 'Empty' : `${p.fuel}%`}</small>
        </Hold>
      )}
      <Hold className="sr-gas" on={p.gas} live={p.live} label="Hold for gas" onHold={p.onGas}>
        <b>⏩ Gas</b>
        <small>Hold to speed up</small>
      </Hold>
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
