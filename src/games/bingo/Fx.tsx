import { cx } from '../../lib/cards';
import { Ball } from './Grid';

// Bingo's big moments over the ticket: the called ball popping out, and the BINGO! stamp with light rays

/** a called number, big over the ticket for a moment; keyed by the call so each one plays once */
export function CallFlash({ num, who, mine }: { num: number; who: string; mine: boolean }) {
  return (
    <div className={cx('bg-flash', mine && 'mine')} aria-hidden>
      <Ball n={num} size="xl" />
      <span className="bg-flash-who">{mine ? 'You called' : `${who} called`}</span>
    </div>
  );
}

/** the end of the game: a rubber stamp BINGO! slams onto the ticket, rays turning behind it */
export function BingoBurst({ win, who }: { win: boolean; who: string }) {
  return (
    <div className={cx('bg-burst', win && 'win')} role="status">
      <i className="bg-rays" aria-hidden />
      <div className="bg-burst-stamp">
        <b data-no-translate>BINGO!</b>
        <small>{win ? 'You win!' : `${who} wins`}</small>
      </div>
    </div>
  );
}
