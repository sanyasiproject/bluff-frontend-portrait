import type { CSSProperties } from 'react';
import { cx } from '../lib/cards';

// fixed positions so the background looks the same on every render
const SUITS = [
  { s: '♠', left: 6, size: 34, dur: 26, delay: -4 },
  { s: '♥', left: 22, size: 22, dur: 21, delay: -15 },
  { s: '♣', left: 38, size: 28, dur: 29, delay: -9 },
  { s: '♦', left: 55, size: 20, dur: 23, delay: -19 },
  { s: '♠', left: 70, size: 26, dur: 27, delay: -1 },
  { s: '♥', left: 84, size: 32, dur: 24, delay: -12 },
  { s: '♦', left: 93, size: 18, dur: 31, delay: -22 },
  { s: '♣', left: 13, size: 18, dur: 33, delay: -27 },
];

/** faint card suits floating up behind the home screen and lobby */
export function SuitDrift() {
  return (
    <div className="suit-drift" aria-hidden>
      {SUITS.map((x, i) => (
        <span
          key={i}
          className={cx(x.s === '♥' || x.s === '♦' ? 'red' : 'black')}
          style={{ left: `${x.left}%`, fontSize: x.size, animationDuration: `${x.dur}s`, animationDelay: `${x.delay}s` } as CSSProperties}
        >
          {x.s}
        </span>
      ))}
    </div>
  );
}
