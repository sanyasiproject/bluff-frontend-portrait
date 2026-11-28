import { formatCoins } from './coins';

// Small helpers several screens and tables share

/** how long a chat or throw bubble stays over a seat */
export const BUBBLE_MS = 4000;

export const DAY_MS = 86_400_000;

/** podium places: medals for the top three, then 4th */
export const MEDAL = ['🥇', '🥈', '🥉', '4th'];

/** "1 game", "1,200 games"; fmt shows the number */
export const plural = (n: number, one: string, many = `${one}s`, fmt: (n: number) => string = formatCoins) => `${fmt(n)} ${n === 1 ? one : many}`;
