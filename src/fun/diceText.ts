// The lines about Ludo with two dice, once for both apps (Hindi: lib/i18n/hi.funDice.ts). Each is one piece of text.
import { COIN_TEXT } from '../types';
import type { PaidChoice } from './prices';
import { c } from './text';

export const DICE_UI = {
  // ---- the lobby's Dice setting ----
  days: 'Friday to Sunday only',
  opens: 'Opens on Friday',
  extra: (n: number) => `+${c(n)} each`,
  sum: (game: number, dice: number) => `Ludo ${c(game)} + two dice ${c(dice)}`,
  // ---- at the table ----
  pick: 'Pick a die, then a goti',
  other: 'Now move with the other die',
  double: 'Double! You roll again',
  /** for screen readers */
  die: (n: number) => `Die showing ${n}`,
  used: 'Die used',
  cant: "No goti can move with this die",
  // ---- the rules page ----
  rulesTitle: 'Two dice',
  rules: [
    'Both dice roll together. Each one moves a goti: the same one or another, in any order',
    'A 6 on either die brings a goti out',
    'A double, a kill or a goti reaching home gives one more roll',
    'Three doubles in a row lose the turn',
    "A die that can't move any goti is skipped",
    'Open from Friday to Sunday. It costs coins on top of the game price',
  ],
} as const;

/** the lobby, on a paid choice: its price and its days, or when it opens; null: not on sale */
export const paidTag = (p: PaidChoice): string | null => (p.price > 0 ? `${DICE_UI.extra(p.price)} · ${p.closed ? DICE_UI.opens : DICE_UI.days}` : null);

/** what the game price is made of (feeParts); a free game: only the dice */
export const partsText = (parts: { game: number; choice: number }): string =>
  parts.game > 0 ? DICE_UI.sum(parts.game, parts.choice) : `${DICE_UI.rulesTitle} · ${DICE_UI.extra(parts.choice)}`;

/** the lobby, under a paid choice that is picked: why the host must pick another (warn), or what the price is made of; null: nothing to say */
export function pickedNote(p: PaidChoice, parts: { game: number; choice: number } | null): { text: string; warn: boolean } | null {
  if (p.price === 0) return { text: COIN_TEXT.twoDiceOff, warn: true };
  if (p.closed) return { text: COIN_TEXT.twoDiceDays, warn: true };
  return parts ? { text: partsText(parts), warn: false } : null;
}
