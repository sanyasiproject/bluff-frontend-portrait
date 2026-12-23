import { COIN_UI } from '../coins/text';
import type { RoomView } from '../types';
import { formatCoins } from './coins';

/** the Stop confirm's words: on staked and ranked tables Stop is the stopper's own forfeit and the rest play on */
export function stopWords(view: RoomView): { title: string; body: string; action: string } {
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
        body: 'On staked and ranked tables, stopping counts as your forfeit: you lose this game and the others play on.',
        action: 'Stop and forfeit',
      }
    : {
        title: 'Stop this game for everyone?',
        body: view.fee ? COIN_UI.stopBody : 'Nobody wins or loses and no coins move. Everyone goes back to the lobby.',
        action: 'Stop game',
      };
}
