// The week's hard mission on the Missions page, and the mark for finished ones on a profile. The same file in both apps.
import { useState } from 'react';
import { errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { useNow } from '../lib/useNow';
import { missionOf, type HardMissionView } from '../types';
import { HARD_UI, hardTime } from './hardText';
import { serverNow } from './kit';
import { PayButton } from './PayButton';
import { useExtraCost } from './prices';
import '../styles/fun-hard.css';

/** nothing when it's switched off (hard missing). onBuy pays and brings the new missions */
export function HardMissionCard({ hard, onBuy, className }: { hard: HardMissionView | undefined; onBuy: (price: number) => Promise<unknown>; className?: string }) {
  const cost = useExtraCost('hardMission');
  const [error, setError] = useState('');
  useNow(30_000);
  const def = missionOf(hard?.id);
  const oops = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  );
  // switched off just as I tapped: the reason still shows
  if (!hard || !def) return oops || null;

  const bought = hard.endsAt !== null;
  // nothing to show for one that can't be bought
  if (!bought && (hard.price <= 0 || cost.price <= 0)) return oops || null;
  const leftMs = bought ? Date.parse(hard.endsAt!) - serverNow() : 0;
  const count = hard.done ? def.goal : Math.min(Math.max(0, hard.progress), def.goal);

  const buy = async (price: number) => {
    setError('');
    try {
      await onBuy(price);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <section className={cx('hard-card', hard.done && 'done', className)}>
      <p className="hard-tag">{HARD_UI.tag}</p>
      <div className="hard-body">
        <div className="hard-what">
          <span className="hard-emoji" aria-hidden>
            {def.emoji}
          </span>
          <div className="hard-main">
            <h3 className="hard-title">{def.title}</h3>
            {hard.done && <p className="hard-won">{HARD_UI.done}</p>}
            <p className="hard-prize">{hard.done ? HARD_UI.paid(def.xp) : HARD_UI.prize(def.xp)}</p>
          </div>
        </div>
        {bought ? (
          <div className="hard-run">
            <div className="hard-bar" role="progressbar" aria-label={def.title} aria-valuemin={0} aria-valuemax={def.goal} aria-valuenow={count}>
              <i style={{ width: `${(count / def.goal) * 100}%` }} />
            </div>
            <p className="hard-meta">
              <b data-no-translate>{`${count}/${def.goal}`}</b>
              {hard.done
                ? hard.price > 0 && leftMs > 0 && <span>{HARD_UI.next(hardTime(leftMs))}</span>
                : <span>{leftMs > 0 ? HARD_UI.left(hardTime(leftMs)) : HARD_UI.over}</span>}
            </p>
          </div>
        ) : (
          <div className="hard-buy">
            <ul className="hard-rules">
              <li>{HARD_UI.days}</li>
              <li className="risk">{HARD_UI.risk}</li>
              <li>{HARD_UI.xpOnly}</li>
            </ul>
            <PayButton className="hard-pay" cost={cost} onPay={buy}>
              {HARD_UI.buy}
            </PayButton>
            {oops}
          </div>
        )}
      </div>
    </section>
  );
}

/** hard missions they finished; nothing for none */
export function HardMark({ n, className }: { n: number | undefined; className?: string }) {
  if (!n || n < 1) return null;
  return (
    <span className={cx('hard-mark', className)} role="img" aria-label={HARD_UI.mark(n)} title={HARD_UI.mark(n)}>
      <span aria-hidden>🔥</span>
      <b>{n}</b>
    </span>
  );
}
