// The button of everything dear: the first tap asks, the second one pays, so nobody spends by accident. The same file in both apps.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Coin } from '../cups/prize/Coin';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import type { ExtraCost } from './prices';
import { PAY_UI } from './text';
import '../styles/fun.css';

/** the question stays this long (ms) */
export const ASK_MS = 4_000;
/** a second tap sooner than this is still the same quick double tap, so it doesn't pay. Measured by the taps' own times: a busy phone hands them over late */
export const SAME_TAP_MS = 500;

/** nothing when it isn't on sale (price 0). onPay gets the price on the button, which the server checks */
export function PayButton({ cost, onPay, children, label, disabled, className }: {
  cost: ExtraCost;
  onPay: (price: number) => Promise<unknown> | void;
  /** what it buys */
  children: ReactNode;
  /** for screen readers, when the children are only a picture */
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const gone = useRef(false);
  const askedAt = useRef(0);
  useEffect(() => {
    gone.current = false;
    return () => void (gone.current = true);
  }, []);
  useEffect(() => {
    if (!ask) return;
    const t = window.setTimeout(() => setAsk(false), ASK_MS);
    return () => window.clearTimeout(t);
  }, [ask]);
  // a new price: they must agree to it afresh
  useEffect(() => setAsk(false), [cost.price]);
  if (cost.price === 0) return null;
  const off = !!disabled || busy || cost.login || cost.short;
  const tap = async (at: number) => {
    if (!ask) {
      askedAt.current = at;
      return setAsk(true);
    }
    if (at - askedAt.current < SAME_TAP_MS) return;
    setAsk(false);
    setBusy(true);
    try {
      await onPay(cost.price);
    } finally {
      if (!gone.current) setBusy(false);
    }
  };
  return (
    <button type="button" className={cx('fun-pay', ask && !off && 'ask', (cost.login || cost.short) && 'cant', className)} aria-label={ask && !off ? undefined : label} aria-live="polite" disabled={off} onClick={(e) => void tap(e.timeStamp)}>
      {ask && !off ? (
        <b className="fun-pay-ask">{PAY_UI.again(cost.price)}</b>
      ) : (
        <>
          <span className="fun-pay-what">{children}</span>
          <span className="fun-pay-price">
            <Coin size={14} />
            <b data-no-translate>{formatCoins(cost.price)}</b>
          </span>
          {(cost.login || cost.short) && <small>{cost.login ? PAY_UI.login : PAY_UI.short(cost.price)}</small>}
        </>
      )}
    </button>
  );
}
