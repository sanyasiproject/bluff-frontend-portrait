// The lines every paid extra shares, once for both apps (Hindi: lib/i18n/hi.fun.ts). Each is one piece of text, so the translator sees it whole.
import { formatCoins } from '../lib/coins';

export const c = (n: number) => `🪙\u00a0${formatCoins(n)}`;

export const PAY_UI = {
  /** the second tap pays */
  again: (n: number) => `Tap again to pay ${c(n)}`,
  login: 'Log in to buy',
  short: (n: number) => `You need ${c(n)}`,
  price: (n: number) => c(n),
} as const;

/** the chat tray's Fun side */
export const FUN_UI = {
  chat: 'Chat',
  fun: 'Fun',
  isNew: 'NEW',
  /** a guest: nothing here is free */
  login: 'Log in to buy these',
  again: 'Tap again',
  /** the mark on a big message in the chat list (screen readers) */
  bigMark: 'Big message',
  bigHead: 'Big message',
  bigNote: 'Your words fill every screen for 2 seconds',
  bigHint: 'Type your big message',
  bigSend: 'Show it to everyone',
  soundHead: (n: number) => `Sounds everyone hears · ${c(n)} each`,
  soundNote: 'First tap: only you hear it',
  throwNone: 'Throw at everyone',
  throwHead: (people: number, total: number) => (people === 1 ? `Throw at everyone · 1 player, ${c(total)}` : `Throw at everyone · ${people} players, ${c(total)}`),
  throwNote: 'Pick one, then tap it again',
  throwAgain: (emoji: string, total: number) => `Tap ${emoji} again to pay ${c(total)}`,
} as const;
