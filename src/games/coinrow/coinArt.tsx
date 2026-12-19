// Shared by Coins in a Row and Row of Piles: minted coins by value, the board's size, stable keys and flights to a seat
import { useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';

/** metal by value: copper, silver, gold, then a rayed gold for the top values */
export function coinTier(v: number, max: number): 'cu' | 'ag' | 'au' | 'top' {
  const f = v / Math.max(1, max);
  return f >= 0.85 ? 'top' : f > 0.6 ? 'au' : f > 0.3 ? 'ag' : 'cu';
}

/** a coin seen face on, its value stamped big */
export function Coin({ value, max, className, style }: { value: number; max: number; className?: string; style?: CSSProperties }) {
  const tier = coinTier(value, max);
  return (
    <span className={cx('rc-coin', `t-${tier}`, className)} style={style}>
      {tier === 'top' && <i className="rc-rays" aria-hidden />}
      <span className="rc-face">
        <b>{value}</b>
      </span>
    </span>
  );
}

/** the element's inner size in px, kept up to date */
export function useBox(ref: RefObject<HTMLElement>): { w: number; h: number } {
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read);
      return () => window.removeEventListener('resize', read);
    }
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return box;
}

/** three corner marks a board renders so screen points map back to its own px (the phone shell may turn the app) */
export function Marks() {
  return (
    <>
      <i className="rc-mark" data-rc="o" style={{ left: 0, top: 0 }} aria-hidden />
      <i className="rc-mark" data-rc="x" style={{ left: '100%', top: 0 }} aria-hidden />
      <i className="rc-mark" data-rc="y" style={{ left: 0, top: '100%' }} aria-hidden />
    </>
  );
}

const centre = (el: Element) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2] as const;
};

/** where a player's seat number sits, in the board's own px; null when it isn't on screen */
export function seatPoint(board: HTMLElement | null, playerId: string): [number, number] | null {
  if (!board) return null;
  const seat = document.querySelector(`[data-rc-seat="${CSS.escape(playerId)}"]`);
  const o = board.querySelector('[data-rc="o"]');
  const x = board.querySelector('[data-rc="x"]');
  const y = board.querySelector('[data-rc="y"]');
  if (!seat || !o || !x || !y || !board.clientWidth || !board.clientHeight) return null;
  const [ox, oy] = centre(o);
  const [xx, xy] = centre(x);
  const [yx, yy] = centre(y);
  const [px, py] = centre(seat);
  // screen = o + a·(x − o) + b·(y − o); solve for a, b
  const ax = xx - ox, ay = xy - oy, bx = yx - ox, by = yy - oy;
  const det = ax * by - ay * bx;
  if (!det) return null;
  const dx = px - ox, dy = py - oy;
  const a = (dx * by - dy * bx) / det;
  const b = (ax * dy - ay * dx) / det;
  return [a * board.clientWidth, b * board.clientHeight];
}

/** keys for the items left in a row that only ever loses items at its ends; a fresh set when a step was missed */
export function nextKeys(prev: { seq: number; keys: string[] }, seq: number, len: number, took: { from: 'left' | 'right'; count: number } | null): string[] {
  if (seq === prev.seq && prev.keys.length === len) return prev.keys;
  if (took && seq === prev.seq + 1 && prev.keys.length === len + took.count) return took.from === 'left' ? prev.keys.slice(took.count) : prev.keys.slice(0, len);
  return Array.from({ length: len }, (_, i) => `${seq}.${i}`);
}

/** a flying copy of something taken: from (x, y) to the taker's seat */
export interface Flight {
  key: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  delay: number;
}

/** the style that sends a flyer on its way (the keyframes read --dx / --dy) */
export const flightStyle = (f: Flight, size: number): CSSProperties =>
  ({ left: f.x - size / 2, top: f.y - size / 2, width: size, height: size, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, animationDelay: `${f.delay}ms` }) as CSSProperties;

/** the value as it was before the last move, until `ms` after `key` changes (totals bump when the flight lands) */
export function useLagged<T>(value: T, key: unknown, ms: number): T {
  const [shown, setShown] = useState<{ key: unknown; value: T }>({ key, value });
  useEffect(() => {
    if (shown.key === key) return;
    const t = window.setTimeout(() => setShown({ key, value }), reducedMotion() ? 0 : ms);
    return () => window.clearTimeout(t);
  }, [key]);
  return shown.key === key ? value : shown.value;
}
