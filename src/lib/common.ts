import { formatCoins } from './coins';

// Small helpers several screens and tables share

/** how long a chat or throw bubble stays over a seat */
export const BUBBLE_MS = 4000;
/** a line someone typed can be long, so it stays this much longer (styles/typed-lines.css has the same times) */
export const TYPED_EXTRA_MS = 2000;

export const DAY_MS = 86_400_000;

/** podium places: medals for the top three, then 4th */
export const MEDAL = ['🥇', '🥈', '🥉', '4th'];

/** podium order with real places: placed players by place (ties share, order kept), the rest after them by spot */
export function byPlace<T>(order: T[], placeOf: (x: T) => number | null | undefined): { item: T; place: number }[] {
  const placed = order.filter((x) => placeOf(x) != null).sort((a, b) => placeOf(a)! - placeOf(b)!);
  return [...placed, ...order.filter((x) => placeOf(x) == null)].map((item, i) => ({ item, place: placeOf(item) ?? i + 1 }));
}

/** "1 game", "1,200 games"; fmt shows the number */
export const plural = (n: number, one: string, many = `${one}s`, fmt: (n: number) => string = formatCoins) => `${fmt(n)} ${n === 1 ? one : many}`;
