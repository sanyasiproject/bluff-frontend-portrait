// The lines about the week's hard mission, once for both apps (Hindi: lib/i18n/hi.funHard.ts). Each is one piece of text.
import { formatCoins } from '../lib/coins';
import { HARD_MISSION_DAYS } from '../types';

export const HARD_UI = {
  tag: 'Hard mission of the week',
  prize: (xp: number) => `Prize: +${formatCoins(xp)} XP and a 🔥 on your profile`,
  // ---- before buying ----
  days: `It runs for ${HARD_MISSION_DAYS} days from the moment you buy it`,
  risk: "If you don't finish in time, your coins are gone",
  xpOnly: 'The prize is XP only, no coins',
  buy: 'Start this mission',
  // ---- while it runs ----
  left: (time: string) => `${time} left`,
  over: 'Time is up',
  // ---- finished ----
  done: 'You finished the hard mission!',
  paid: (xp: number) => `+${formatCoins(xp)} XP and a 🔥 are yours`,
  next: (time: string) => `You can buy the next one in ${time}`,
  // ---- the mark on a profile ----
  mark: (n: number) => (n === 1 ? '1 hard mission finished' : `${n} hard missions finished`),
} as const;

/** time left: "6d 4h", "4h 10m", "25m" */
export function hardTime(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  const [d, h, m] = [Math.floor(min / 1440), Math.floor(min / 60) % 24, min % 60];
  const parts = d > 0 ? [`${d}d`, h > 0 && `${h}h`] : [h > 0 && `${h}h`, m > 0 && `${m}m`];
  return parts.filter(Boolean).join(' ');
}
