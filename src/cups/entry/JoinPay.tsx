// The question before coins go out for a cup: the price, where the entries go, my coins, then Pay or Not now; with too few coins, what's missing
// and where coins come from. Every way into a cup with an entry ends here, and the host's next cup too; a free cup never asks
import { useState } from 'react';
import { useMyCoins } from '../../coins/wallet';
import { CupModal, useCupOnline } from '../kit';
import { CoinPile } from '../prize/Coin';
import { ENTRY_UI } from './text';
import '../../styles/cups-open.css';

interface Props {
  /** the cup's name */
  name: string;
  /** the coins that go out */
  price: number;
  /** an open cup: the entry comes back until my first game, not until the start */
  open?: boolean;
  /** the host makes the next cup with the same rules, instead of coming into one */
  again?: boolean;
  /** pays; it says itself what went wrong */
  onPay: () => Promise<unknown>;
  /** after Not now, and after paying */
  onClose: () => void;
}

export function JoinPay({ name, price, open = false, again = false, onPay, onClose }: Props) {
  const have = useMyCoins();
  const online = useCupOnline();
  const [busy, setBusy] = useState(false);
  const short = have !== null && have < price;
  const pay = async () => {
    setBusy(true);
    await onPay();
    onClose();
  };
  const title = again ? (short ? ENTRY_UI.againShort(price) : ENTRY_UI.againTitle(price)) : short ? ENTRY_UI.shortTitle(price) : ENTRY_UI.joinTitle(price);
  return (
    <CupModal onClose={onClose}>
      <div className="cup-alert is-pay">
        <span className="cup-alert-rays" aria-hidden />
        <CoinPile level={0.45} size={78} className="cjp-pile" />
        <h3 className="cup-alert-title">{title}</h3>
        <p className="cup-alert-cup">
          🏆 <b data-no-translate>{name}</b>
        </p>
        {short ? (
          <>
            <p className="cjp-have is-short">{ENTRY_UI.need(have, price)}</p>
            <p className="cjp-why">{ENTRY_UI.earn}</p>
          </>
        ) : (
          <>
            <p className="cjp-why">{again ? ENTRY_UI.againWhy : open ? ENTRY_UI.joinWhyOpen : ENTRY_UI.joinWhy}</p>
            {have !== null && <p className="cjp-have">{ENTRY_UI.have(have)}</p>}
          </>
        )}
        <div className="cjp-acts">
          {!short && (
            <button type="button" className="btn primary shine cjp-pay" disabled={busy || !online} onClick={() => void pay()}>
              {busy ? ENTRY_UI.paying : again ? ENTRY_UI.payMake(price) : ENTRY_UI.pay(price)}
            </button>
          )}
          <button type="button" className="btn ghost" disabled={busy} onClick={onClose}>
            {ENTRY_UI.notNow}
          </button>
        </div>
      </div>
    </CupModal>
  );
}
