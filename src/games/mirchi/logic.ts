// Mirchi Maidan helpers for both apps: seat colours, what each digger may do, order words and countdowns
import { useEffect, useRef, useState } from 'react';
import { gridNear8, mirchiReach, MIRCHI_CLOSED, MIRCHI_PLANT, PARTY_COLORS, type MirchiDigger, type MirchiOrder, type MirchiView } from '../../types';

/** five seat colours (the party four and a violet) */
export const MIRCHI_COLORS = [...PARTY_COLORS, '#c58cff'];
export const seatColor = (seat: number): string => MIRCHI_COLORS[Math.max(0, seat) % MIRCHI_COLORS.length];

/** digger names on the field: 1, 2, 3 */
export const diggerName = (k: number): string => String(k + 1);

export const rowOf = (v: MirchiView, cell: number): number => Math.floor(cell / v.size);
export const isHome = (v: MirchiView, cell: number): boolean => rowOf(v, cell) === v.homeRow;

/** the open 3 x 3 centre */
export function centreOf(v: MirchiView): number[] {
  const mid = Math.floor(v.size / 2);
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) out.push((mid + dr) * v.size + mid + dc);
  return out;
}

/** a chilli may go here: closed, not the home row, the centre or gold */
export const plantable = (v: MirchiView, cell: number): boolean => v.open[cell] === MIRCHI_CLOSED && !isHome(v, cell) && !v.gold[cell] && !centreOf(v).includes(cell);

export const plantCount = (v: MirchiView): number => MIRCHI_PLANT[v.seats.length] ?? 4;

/** my diggers in k order */
export const myDiggers = (v: MirchiView, seat: number): MirchiDigger[] => v.diggers.filter((d) => d.seat === seat).sort((a, b) => a.k - b.k);

/** cells this digger can walk to, dig, or plant into */
export function targetsOf(v: MirchiView, d: MirchiDigger) {
  const near = gridNear8(v.size, d.cell);
  return {
    walk: new Set(mirchiReach(v.size, v.open, d.cell)),
    dig: new Set(near.filter((c) => v.open[c] === MIRCHI_CLOSED)),
    plant: new Set(near.filter((c) => plantable(v, c))),
  };
}

/** a short word for an order, with its icon */
export function orderLabel(o: MirchiOrder | null | undefined): string {
  switch (o?.kind) {
    case 'walk':
      return '🚶 Walk';
    case 'dig':
      return '⛏️ Dig';
    case 'pickup':
      return '🧺 Pick up';
    case 'plant':
      return '🌶️ Plant';
    case 'sniff':
      return '👃 Sniff';
    default:
      return '⏸️ Wait';
  }
}

/** the cell an order points at, if any */
export const orderCell = (o: MirchiOrder | null | undefined): number | null => (o?.kind === 'walk' ? o.to : o?.kind === 'dig' || o?.kind === 'plant' ? o.cell : null);

/** a cell's name: column letter and row from the top, "C4" */
export const cellName = (v: MirchiView, cell: number): string => `${'ABCDEFGHIJ'[cell % v.size]}${rowOf(v, cell) + 1}`;

/** seconds left in the open step, ticking (the server's clock lined up by lock.now) */
export function useLockLeft(v: MirchiView): number | null {
  const { endsAt, now } = v.lock;
  const seen = useRef({ now, at: Date.now() });
  if (seen.current.now !== now) seen.current = { now, at: Date.now() };
  const [, tick] = useState(0);
  useEffect(() => {
    if (endsAt === null) return;
    const t = window.setInterval(() => tick((x) => x + 1), 250);
    return () => window.clearInterval(t);
  }, [endsAt]);
  if (endsAt === null || v.over) return null;
  // server time now: the view's time plus what has passed here since it came
  const serverNow = seen.current.now + (Date.now() - seen.current.at);
  return Math.max(0, Math.ceil((endsAt - serverNow) / 1000));
}

const COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Violet'];
/** a seat colour's name ("You are Violet") */
export const seatColorName = (seat: number): string => COLOR_NAMES[Math.max(0, seat) % COLOR_NAMES.length];
