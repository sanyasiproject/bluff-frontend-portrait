// Khota Sikka's buttons (byte-identical in both apps): heavy / light, two or three pans, Jugaad, and the step's main buttons
import { cx } from '../../lib/cards';
import type { KhotaSikkaView } from '../../types';
import type { KhotaState } from './useKhota';

/** heavy / light for a forge or a claim, with the control line beside (2v2: my partner's fake under mine) */
export function DirRow({ s, mine }: { s: KhotaState; mine: string }) {
  const on = s.forging || s.claiming;
  return (
    <div className="ks-dirrow">
      <button type="button" className={cx('ks-dir', on && s.dir === 1 && 'on')} disabled={!on} aria-pressed={on && s.dir === 1} onClick={() => s.setDir(1)}>
        ▲ Heavy
      </button>
      <button type="button" className={cx('ks-dir', on && s.dir === -1 && 'on')} disabled={!on} aria-pressed={on && s.dir === -1} onClick={() => s.setDir(-1)}>
        ▼ Light
      </button>
      <div className="ks-ctl">
        <span className="ks-ctl-main">{s.line}</span>
        {mine && <span className="ks-ctl-mine">{mine}</span>}
        {s.mateLine && <span className="ks-ctl-mate">{s.mateLine}</span>}
      </div>
    </div>
  );
}

/** two or three pans, and what to ask the three pans */
export function PanChoice({ s }: { s: KhotaState }) {
  if (!s.loading || !s.canThree) return null;
  return (
    <div className="ks-panchoice" role="group" aria-label="Pans">
      <button type="button" className={cx('ks-seg', !s.three && 'on')} aria-pressed={!s.three} onClick={() => s.pickThree(false)}>
        Two pans
      </button>
      <button type="button" className={cx('ks-seg', s.three && 'on')} aria-pressed={s.three} onClick={() => s.pickThree(true)}>
        {`Three pans, ${s.counts.scales} left`}
      </button>
      {s.three && (
        <>
          <button type="button" className={cx('ks-seg', s.ask === 'heaviest' && 'on')} aria-pressed={s.ask === 'heaviest'} onClick={() => s.setAsk('heaviest')}>
            Heaviest?
          </button>
          <button type="button" className={cx('ks-seg', s.ask === 'middle' && 'on')} aria-pressed={s.ask === 'middle'} onClick={() => s.setAsk('middle')}>
            Middle?
          </button>
        </>
      )}
    </div>
  );
}

/** my Jugaad, while it can still be armed */
export function JugaadButton({ s, kv }: { s: KhotaState; kv: KhotaSikkaView }) {
  if (kv.myJugaad === 'off' || kv.over || !s.live) return null;
  const caught = kv.myForgery !== null && kv.caught.some((c) => c.coin === kv.myForgery!.coin);
  const text = kv.myJugaad === 'used' ? '🪄 Jugaad used' : kv.myJugaad === 'armed' ? '🪄 Jugaad armed' : '🪄 Arm Jugaad';
  return (
    <button type="button" className={cx('ks-jugaad', kv.myJugaad)} disabled={kv.myJugaad === 'used' || (caught && kv.myJugaad === 'ready') || s.busy} aria-pressed={kv.myJugaad === 'armed'} onClick={() => void s.jugaad()} title="Flips your fake on the next weighing it is on">
      {text}
    </button>
  );
}

/** the step's two buttons: secondary (clear / pass / notes) and primary (lock in / weigh) */
export function MainButtons({ s }: { s: KhotaState }) {
  let pri = { text: 'Waiting…', on: false, run: () => {} };
  let sec = { text: s.noting ? '✓ Done' : '📓 Notes', on: true, run: () => s.setNoting(!s.noting) };
  if (s.noting) pri = { text: 'Tap coins to mark', on: false, run: () => {} };
  else if (s.forging) pri = { text: 'Lock in', on: s.sel !== null, run: () => void s.lockForge() };
  else if (s.claiming) {
    pri = { text: s.sel !== null ? 'Lock in claim' : 'Pick a coin', on: s.sel !== null, run: () => void s.lockClaim() };
    sec = { text: 'Pass', on: true, run: () => void s.pass() };
  } else if (s.loading) {
    pri = { text: 'Weigh', on: !s.why, run: () => void s.weigh() };
    if (Object.keys(s.load).length > 0) sec = { text: 'Clear pans', on: true, run: s.clear };
  }
  return (
    <div className="ks-btns">
      <button type="button" className={cx('btn ks-sec', s.noting && 'on')} disabled={!sec.on || s.busy} onClick={sec.run}>
        {sec.text}
      </button>
      <button type="button" className="btn primary ks-pri" disabled={!pri.on || s.busy} onClick={pri.run}>
        {pri.text}
      </button>
    </div>
  );
}

/** the lock step's seconds, red near the end */
export function LockClock({ s, kv }: { s: KhotaState; kv: KhotaSikkaView }) {
  if (s.secs === null || kv.over) return null;
  return (
    <span className={cx('ks-clock', s.secs <= 3 && 'hot')} role="timer" aria-label={`${s.secs} seconds left`}>
      {`⏱ ${s.secs}s`}
    </span>
  );
}
