import { COIN_UI } from '../coins/text';
import { withRank } from '../rank/stop';
import type { RoomView } from '../types';
import { formatCoins } from './coins';

interface Words {
  title: string;
  body: string;
  action: string;
}

/** the Stop confirm's words: whoever stops a game comes last in rank; with a stake or in a cup Stop is the stopper's own forfeit and the rest play on */
export const stopWords = (view: RoomView): Words => withRank(view, plainWords(view), view.fee ? COIN_UI.priceBack : undefined);

/** the same without the rank */
function plainWords(view: RoomView): Words {
  // a staked table before anyone is 1st: Stop ends the game for everyone and every player loses the stake
  if (view.stopEndsAll)
    return {
      title: 'End the game for everyone?',
      body: `If you end now, ${formatCoins(view.config.stake)} coins are deducted from all players, you too. Nobody has won yet, so nobody gets them.${view.fee ? ` ${COIN_UI.priceBack}` : ''}`,
      action: 'End for everyone',
    };
  return view.strict
    ? {
        title: 'Stop and forfeit?',
        body: 'With a stake or in a cup, stopping counts as your forfeit: you lose and the others play on.',
        action: 'Stop and forfeit',
      }
    : {
        title: 'Stop this game for everyone?',
        body: view.fee ? COIN_UI.stopBody : 'Nobody wins or loses and no coins move. Everyone goes back to the lobby.',
        action: 'Stop game',
      };
}
