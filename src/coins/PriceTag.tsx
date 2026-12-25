// Prices on the play screens: the tag on a game's picture, the Play panel's price box, and the small price heads in the chat tray. The same file in both apps.
import { Coin } from '../cups/prize/Coin';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import type { GameKind, PublicSettings } from '../types';
import { anyPriced, giveOf, guestMustLogIn, priceOf, type TalkCost } from './prices';
import { COIN_UI, tagCoins } from './text';
import '../styles/coin-prices.css';

/** on a game's picture: what one game costs each player, what it gives them (green), or "Free" beside those; nothing while every game is free */
export function PriceTag({ s, kind, className }: { s: PublicSettings | null; kind: GameKind; className?: string }) {
  if (!anyPriced(s)) return null;
  const price = priceOf(s, kind);
  const give = giveOf(s, kind);
  if (price === 0 && give > 0)
    return (
      <span key={-give} className={cx('cn-tag is-give', className)}>
        <Coin size={13} />
        <b data-no-translate>+{tagCoins(give)}</b>
      </span>
    );
  if (price === 0) return <span className={cx('cn-tag is-free', className)}>{COIN_UI.free}</span>;
  return (
    // keyed by the price, so a change pops once
    <span key={price} className={cx('cn-tag', className)}>
      <Coin size={13} />
      <b data-no-translate>{tagCoins(price)}</b>
    </span>
  );
}

/** on the lobby's Ready button: the coins that tap agrees to, in full (10,00,000, never 10L) */
export function ReadyCoins({ cost }: { cost: number }) {
  if (cost === 0) return null;
  return (
    // keyed by the amount, so a change by the host pops once
    <b key={cost} className="cn-ready" data-no-translate>
      <Coin size={17} />
      {formatCoins(cost)}
    </b>
  );
}

/** the Play panel: what a game costs each player, or gives them, and why; what to do when I can't pay or am a guest */
export function PriceBox({ s, kind, coins, className }: { s: PublicSettings | null; kind: GameKind; /** my coins; null: a guest */ coins: number | null; className?: string }) {
  if (!anyPriced(s)) return null;
  const price = priceOf(s, kind);
  const give = giveOf(s, kind);
  if (price === 0 && give > 0) {
    return (
      <div className={cx('cn-box is-give', className)}>
        <b>{COIN_UI.gives(give)}</b>
        <small>{coins === null ? COIN_UI.givesGuest : COIN_UI.givesWhy}</small>
      </div>
    );
  }
  if (price === 0) {
    return (
      <div className={cx('cn-box is-free', className)}>
        <b>{COIN_UI.freeToPlay}</b>
        <small>{COIN_UI.whyFree}</small>
      </div>
    );
  }
  const guest = coins === null && guestMustLogIn(s, kind);
  const short = coins !== null && coins < price;
  return (
    <div className={cx('cn-box', (guest || short) && 'warn', className)}>
      <b>{COIN_UI.panel(price)}</b>
      <small>{guest ? COIN_UI.guest : short ? COIN_UI.need(coins, price) : COIN_UI.why}</small>
      {short && <small>{COIN_UI.earn}</small>}
    </div>
  );
}

/** over a row of emoji or ready lines: its price, and why it is dimmed; nothing when it's free */
export function TalkHead({ cost, line, className }: { cost: TalkCost; line: (n: number) => string; className?: string }) {
  if (cost.price === 0) return null;
  return (
    <p className={cx('cn-talk', (cost.short || cost.login) && 'warn', className)}>
      <span>{line(cost.price)}</span>
      {cost.short && <small>{COIN_UI.talkNeed(cost.price)}</small>}
    </p>
  );
}

/** the tray's top line when messages cost coins: my coins, or that a guest must log in */
export function TalkCoins({ coins, costs, className }: { /** null: a guest */ coins: number | null; costs: TalkCost[]; className?: string }) {
  if (costs.every((x) => x.price === 0)) return null;
  if (costs.some((x) => x.login)) return <p className={cx('cn-have warn', className)}>{COIN_UI.talkLogin}</p>;
  return <p className={cx('cn-have', className)}>{COIN_UI.have(coins ?? 0)}</p>;
}
