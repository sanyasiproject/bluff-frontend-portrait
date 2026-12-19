// Dhoop Chhaon's dock (byte-identical in Upright): day and phase, clock, my sunshine and the tariff, the preview, Clear and Lock in, the log
import { cx } from '../../lib/cards';
import type { DhoopView } from '../../types';
import { LockClock } from './clock';
import { dayOf, fallArrow, fallWord, phaseName } from './logic';
import type { DhoopState } from './useDhoop';

/** 12 phases in 4 days of morning, noon, evening */
function Phases({ dv }: { dv: DhoopView }) {
  return (
    <div className="dh-phases" aria-hidden>
      {Array.from({ length: dv.phases }, (_, k) => (
        <i key={k} className={cx(k % 3 === 0 && k > 0 && 'day', (dv.over || k < dv.phase) && 'done', !dv.over && k === dv.phase && 'now')} />
      ))}
    </div>
  );
}

export function DhoopDock({ dv, st, endsAt, className }: { dv: DhoopView; st: DhoopState; endsAt: number | null; className?: string }) {
  const head = dv.over ? 'Sunset' : `Day ${dayOf(dv.phase)} · ${phaseName(dv.phase)}`;
  return (
    <div className={cx('dh-dock', st.canLock && 'mine', className)}>
      <div className="dh-round">
        <b>{head}</b>
        {st.playing && <LockClock endsAt={endsAt} />}
      </div>
      <Phases dv={dv} />
      <p className="dh-meta">
        <span className="dh-fall">{`${fallArrow(dv.phase)} Shadows fall ${fallWord(dv.phase)}`}</span>
        <span>{`Tariff ${dv.tariff}`}</span>
        {st.inPlay && <span className="dh-sun-left">{`☀️ ${st.mySun - (st.canLock ? st.total : 0)} left`}</span>}
      </p>
      {st.preview && (
        <p className="dh-preview" role="status">
          <span>{st.preview}</span>
          {st.shadeLine && <small>{st.shadeLine}</small>}
        </p>
      )}
      {st.canLock && <p className="dh-plan">{st.line}</p>}
      {st.canLock && (
        <div className="dh-btns">
          <button type="button" className="dh-clear" disabled={!st.draft.length || st.busy} onClick={st.clear}>
            Clear
          </button>
          <button type="button" className="dh-lock" disabled={st.busy} onClick={() => void st.lock()}>
            {st.busy ? 'Locking…' : st.draft.length ? 'Lock in' : 'Lock in a wait'}
          </button>
        </div>
      )}
      {st.inPlay && !st.canLock && <p className="dh-locked">{dv.myLock && dv.myLock.length ? `🔒 Locked: ${dv.myLock.length === 1 ? '1 action' : '2 actions'}` : '🔒 Locked: you wait'}</p>}
      {st.log.length > 0 && (
        <ul className="dh-log">
          {st.log.slice(0, 3).map((l, k) => (
            <li key={`${k}.${l}`}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
