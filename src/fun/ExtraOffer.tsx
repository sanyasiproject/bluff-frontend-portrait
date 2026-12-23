// What I can buy in the game on right now (RoomView.extra): back with one heart, that dart again, a radar. The same file in both apps.
import { useEffect, useMemo, useRef, useState } from 'react';
import { cx } from '../lib/cards';
import type { ExtraOffer as Offer } from '../types';
import { useFunRoom, type FunActions } from './kit';
import { OFFER_UI } from './offerText';
import { PayButton } from './PayButton';
import { useExtraCost } from './prices';
import '../styles/fun-offer.css';

/** the button wakes this long after it shows (ms), so a tap meant for the game never lands on it */
const SETTLE_MS = 450;

/** nothing while there is no offer for me; the game's table places it (comeback: a card in the middle of the nearest positioned box) */
export function ExtraOffer({ className }: { className?: string }) {
  const room = useFunRoom();
  const offer = room?.view.extra ?? null;
  // bought, or "No thanks": away until a view comes without the offer
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!offer && done) setDone(false);
  }, [offer, done]);
  if (!room || !offer || done) return null;
  return <OfferNow key={offer.kind} offer={offer} buyExtra={room.actions.buyExtra} onDone={() => setDone(true)} className={className} />;
}

function OfferNow({ offer, buyExtra, onDone, className }: { offer: Offer; buyExtra: FunActions['buyExtra']; onDone: () => void; className?: string }) {
  const cost = useExtraCost(offer.kind);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(t);
  }, []);
  // every view brings a fresh offer: its ms count from now, on this phone's clock; full: the whole line
  const full = useRef(0);
  const endsAt = useMemo(() => {
    full.current = offer.ms === null ? 0 : Math.max(full.current, offer.ms);
    return offer.ms === null ? null : Date.now() + offer.ms;
  }, [offer]);
  const [, tick] = useState(0);
  useEffect(() => {
    if (endsAt === null) return;
    const t = window.setInterval(() => {
      tick((n) => n + 1);
      if (Date.now() >= endsAt) window.clearInterval(t);
    }, 200);
    return () => window.clearInterval(t);
  }, [endsAt]);
  const left = endsAt === null ? null : Math.max(0, endsAt - Date.now());
  // not on sale, or the time is over
  if (cost.price === 0 || left === 0) return null;

  const pay = async (price: number) => {
    if (await buyExtra(offer.kind, price)) onDone();
  };
  const button = (
    <PayButton cost={cost} onPay={pay} disabled={!settled} className="fun-offer-pay">
      {OFFER_UI.what[offer.kind]}
    </PayButton>
  );
  const line = left !== null && (
    <span className="fun-offer-line" aria-hidden>
      <i style={{ transform: `scaleX(${Math.min(1, left / Math.max(1, full.current))})` }} />
    </span>
  );
  if (offer.kind !== 'comeback') {
    return (
      <div className={cx('fun-offer', offer.kind, className)}>
        {button}
        {line}
      </div>
    );
  }
  return (
    <div className={cx('fun-offer comeback', className)} role="group" aria-label={OFFER_UI.out}>
      <b className="fun-offer-out" role="alert">
        {OFFER_UI.out}
      </b>
      {left !== null && (
        <span className="fun-offer-sec" aria-hidden data-no-translate>
          {Math.ceil(left / 1000)}
        </span>
      )}
      {button}
      {line}
      <span className="fun-offer-foot">
        <small>{OFFER_UI.once}</small>
        <button type="button" className="fun-offer-no" onClick={onDone}>
          {OFFER_UI.no}
        </button>
      </span>
    </div>
  );
}
