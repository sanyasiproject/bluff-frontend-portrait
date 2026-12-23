// What the paid extras cost me now (PublicSettings.coins). No price (0, an older server, one without accounts): not on sale, so its button isn't shown. The same file in both apps.
import { useMyCoins } from '../coins/wallet';
import { extraOpen, extraPrice, type ExtraKind, type GameOptionSpec, type PublicSettings } from '../types';
import { useFunSettings } from './kit';

/** price 0: not on sale; login: a guest must log in first; short: I don't have enough */
export interface ExtraCost {
  price: number;
  login: boolean;
  short: boolean;
}

/** what an extra costs me (my coins; null: a guest); times: for so many at once (throwing at everyone) */
export function extraCost(s: PublicSettings | null | undefined, kind: ExtraKind, coins: number | null, times = 1): ExtraCost {
  const price = extraPrice(s?.coins, kind) * times;
  return { price, login: price > 0 && coins === null, short: price > 0 && coins !== null && coins < price };
}

/** the same, live */
export const useExtraCost = (kind: ExtraKind, times = 1): ExtraCost => extraCost(useFunSettings(), kind, useMyCoins(), times);

type Choice = GameOptionSpec['choices'][number];

/** a paid choice in a room's option picker (Ludo's two dice): what each player pays for it, and whether it's closed today */
export interface PaidChoice {
  kind: ExtraKind;
  price: number;
  closed: boolean;
}

/** null: an ordinary, free choice */
export const paidChoice = (s: PublicSettings | null | undefined, c: Choice, now: number): PaidChoice | null =>
  c.extra ? { kind: c.extra, price: extraPrice(s?.coins, c.extra), closed: !extraOpen(c.extra, now) } : null;

/** the choices a room's picker shows: a paid one that isn't on sale goes, unless it's the one picked. Fewer than two left: hide the whole setting */
export const roomChoices = (s: PublicSettings | null | undefined, spec: GameOptionSpec, value: string | number | boolean): Choice[] =>
  spec.choices.filter((c) => !c.extra || c.value === value || extraPrice(s?.coins, c.extra) > 0);

/** the choices without a price: offline play, cups and the admin's defaults. Fewer than two left: hide the whole setting */
export const freeChoices = (spec: GameOptionSpec): Choice[] => spec.choices.filter((c) => !c.extra);
