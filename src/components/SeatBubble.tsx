// What someone says, by their seat. Drawn on top of the page, not inside the seat, so no board, card or neighbour can cut it off or cover it
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../lib/cards';
import type { ChatBubble } from '../useBluff';

/** px kept free at the sides of the table and at the top and bottom of the screen */
const EDGE = 4;
/** how often it looks where the seat is now (ms) */
const FOLLOW_MS = 200;

type Spot = { left: number; top: number; arrow: number; up: boolean };

const within = (n: number, min: number, max: number) => Math.round(Math.max(min, Math.min(n, max)));

/** where the bubble (w × h) goes for a seat: under it, or above when the screen ends there, and never past the table's sides */
function spotOf(seat: Element, w: number, h: number): Spot | null {
  const at = seat.getBoundingClientRect();
  if (!at.width) return null;
  const { clientWidth, clientHeight } = document.documentElement;
  const table = seat.closest('.table')?.getBoundingClientRect();
  const mid = at.left + at.width / 2;
  const up = at.bottom + 8 + h > clientHeight - EDGE;
  const left = within(mid - w / 2, (table?.left ?? 0) + EDGE, (table?.right ?? clientWidth) - EDGE - w);
  const top = within(up ? at.top - 8 - h : at.bottom + 8, EDGE, clientHeight - EDGE - h);
  return { left, top, up, arrow: within(mid - left, 12, w - 12) };
}

export function SeatBubble({ bubble }: { bubble: ChatBubble }) {
  const mark = useRef<HTMLElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const seat = mark.current?.parentElement;
      const el = box.current;
      if (!seat || !el) return;
      const next = spotOf(seat, el.offsetWidth, el.offsetHeight);
      setSpot((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
    };
    place();
    const follow = setInterval(place, FOLLOW_MS);
    return () => clearInterval(follow);
  }, []);
  const style = (spot ? { left: spot.left, top: spot.top, '--arrow': `${spot.arrow}px` } : { visibility: 'hidden' }) as CSSProperties;
  return (
    <>
      <i ref={mark} hidden />
      {createPortal(
        <span ref={box} className={cx('seat-bubble', bubble.typed && 'typed', spot?.up && 'up')} style={style} data-no-translate>
          {bubble.typed ? <span className="typed-text">{bubble.text}</span> : bubble.text}
        </span>,
        document.body,
      )}
    </>
  );
}
