// Mirchi Maidan controls for both apps: the plant bar, my diggers' orders, the action buttons and the lock button with its countdown
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { MirchiView } from '../../types';
import { BasketIcon, ChilliIcon, DiggerToken } from './Field';
import { orderLabel } from './logic';
import type { MirchiState } from './useMirchi';

export function MirchiControls({ v, s, color }: { v: MirchiView; s: MirchiState; color: string }) {
  if (!s.live) return null;
  const secs = s.left !== null ? ` · ${s.left}s` : '';
  if (v.phase === 'plant') {
    return (
      <div className="mz-controls">
        <p className="mz-plantcount">
          <ChilliIcon size={18} color="#40c4ff" />
          <b>{`${s.picks.size} of ${s.need} planted`}</b>
        </p>
        <div className="mz-row">
          <button type="button" className="mz-btn" disabled={s.locked || s.picks.size === 0} onClick={() => s.setPicks([])}>
            Clear
          </button>
          <button type="button" className={cx('mz-btn mz-lock', s.locked && 'done')} disabled={s.locked || s.busy || s.picks.size !== s.need} onClick={() => void s.lock()}>
            {s.locked ? 'Planted ✓' : `Plant${secs}`}
          </button>
        </div>
      </div>
    );
  }
  const sel = s.sel;
  const cur = sel !== null ? s.orders[sel] : null;
  const off = s.locked || s.busy;
  return (
    <div className="mz-controls">
      <div className="mz-tabs" role="group" aria-label="Your diggers">
        {s.diggers.map((d) => (
          <button key={d.k} type="button" className={cx('mz-tab', sel === d.k && 'on')} style={{ '--pc': color } as CSSProperties} aria-pressed={sel === d.k} onClick={() => s.setSel(d.k)}>
            <DiggerToken color={color} k={d.k} carry={d.carry} holding={!!v.myHolding[d.k]} size={24} />
            <span>{orderLabel(s.orders[d.k])}</span>
          </button>
        ))}
      </div>
      {sel !== null && !s.locked && (
        <div className="mz-row mz-acts">
          <button type="button" className={cx('mz-btn', cur?.kind === 'wait' && 'on')} disabled={off} onClick={() => s.setOrder(sel, { kind: 'wait' })}>
            ⏸️ Wait
          </button>
          <button type="button" className={cx('mz-btn', cur?.kind === 'pickup' && 'on')} disabled={off || !s.can.pickup} onClick={() => s.setOrder(sel, { kind: 'pickup' })}>
            🧺 Pick up
          </button>
          <button type="button" className={cx('mz-btn', s.plantMode && 'on')} disabled={off || !s.can.plant} aria-pressed={s.plantMode} onClick={() => s.setPlantMode(!s.plantMode)}>
            🌶️ Plant
          </button>
          <button type="button" className={cx('mz-btn', cur?.kind === 'sniff' && 'on')} disabled={off || !s.can.sniff} onClick={() => s.setOrder(sel, { kind: 'sniff' })}>
            👃 Sniff
          </button>
        </div>
      )}
      {!s.locked && <p className="mz-hint">{s.plantMode ? 'Tap a glowing cell to hide your chilli' : 'Tap a dashed cell to walk, a glowing one to dig'}</p>}
      <button type="button" className={cx('mz-btn mz-lock', s.locked && 'done')} disabled={off} onClick={() => void s.lock()}>
        {s.locked ? 'Locked in ✓' : `Lock in${secs}`}
      </button>
    </div>
  );
}

/** my secret things: spares left, the sniff, chillies hidden */
export function MirchiMine({ v, meId }: { v: MirchiView; meId: string }) {
  const carried = v.diggers.filter((d) => d.seat === v.seats.indexOf(meId)).reduce((a, d) => a + d.carry, 0);
  return (
    <p className="mz-mine">
      <span>
        <ChilliIcon size={14} color="#40c4ff" />
        {`${v.myChillies.length} hidden`}
      </span>
      {v.partnerChillies && (
        <span className="mz-mate-line">
          <ChilliIcon size={14} color="#fff3c4" />
          {`🤝 ${v.partnerChillies.length} hidden by partner`}
        </span>
      )}
      <span>{`🌶️ ${v.mySpares} spare`}</span>
      <span>{v.sniffLeft.includes(meId) ? '👃 Sniff ready' : '👃 Sniff used'}</span>
      <span>
        <BasketIcon size={14} />
        {`${carried} carried`}
      </span>
    </p>
  );
}
