// What a message costs me now: the settings' prices and my coins (coins/prices.ts), for the chat tray, the pile and a player's sheet
import { talkCost, type TalkCost, type TalkKind } from '../coins/prices';
import { useMyCoins } from '../coins/wallet';
import { useOffline } from '../offline/context';
import { useAppSettings } from './appSettings';

/** the price of an emoji, a ready line or a typed one; free on one phone without a server */
export function useTalkCost(kind: TalkKind): TalkCost {
  const settings = useAppSettings();
  const coins = useMyCoins();
  return talkCost(useOffline() ? null : settings, kind, coins);
}

/** I can't send it now: too few coins, or a guest who must log in first */
export const cantPay = (c: TalkCost): boolean => c.short || c.login;
