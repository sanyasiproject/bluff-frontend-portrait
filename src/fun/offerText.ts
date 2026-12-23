// The lines about extras inside Bomb Pass, Darts and Sea Battle, once for both apps (Hindi: lib/i18n/hi.funOffer.ts). Each is one piece of text.
export const OFFER_UI = {
  /** what the button buys, by kind */
  what: {
    comeback: 'Come back with ❤️',
    rethrow: 'Throw that dart again',
    radar: 'Buy a radar 📡',
  },
  out: "You're out!",
  once: 'Once a game',
  no: 'No thanks',
  /** Bomb Pass: the banner when someone is back (EXTRA_NOTES.comeback under it) */
  back: 'Back in the game!',
  /** Bomb Pass: what the others see while someone decides */
  waiting: (name: string) => `${name} can still come back`,
  /** one line for each game's rules page */
  rules: {
    comeback: 'Out? Once a game you can pay coins to come back with one heart, while two others are still in. Not in cups or games with a stake',
    rethrow: 'Once a game you can pay coins to throw your last dart again. Not in cups or games with a stake',
    radar: 'Once a game, on your turn, you can buy a radar with coins. Not in cups or games with a stake',
  },
} as const;
