// Someone's own words in huge letters across the screen for a moment (BIG_MS). The same file in both apps.
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { confetti } from '../lib/motion';
import { BIG_MS } from '../types';

const MIN_PX = 14;
const MAX_PX = 170;

/** the biggest letters that fit the box, whole */
function fit(el: HTMLElement, w: number, h: number): number {
  let lo = MIN_PX;
  let hi = MAX_PX;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    el.style.fontSize = `${mid}px`;
    if (el.scrollWidth <= w && el.offsetHeight <= h) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** words stay whole; a very long one breaks when that makes the letters a lot bigger */
function fill(el: HTMLElement): void {
  const w = el.clientWidth;
  const h = window.innerHeight * 0.5;
  el.style.overflowWrap = 'normal';
  const whole = fit(el, w, h);
  el.style.overflowWrap = 'anywhere';
  const broken = fit(el, w, h);
  const keep = whole >= broken * 0.6;
  el.style.overflowWrap = keep ? 'normal' : 'anywhere';
  el.style.fontSize = `${keep ? whole : broken}px`;
}

/** taps go through it; screen readers have it in the chat list */
export function BigMessage({ text, name }: { text: string; name: string }) {
  const words = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = words.current;
    if (!el) return;
    fill(el);
    const again = () => fill(el);
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, [text]);

  useEffect(() => {
    const y = window.innerHeight / 2;
    confetti(window.innerWidth * 0.18, y, { count: 12 });
    confetti(window.innerWidth * 0.82, y, { count: 12 });
  }, []);

  return (
    <div className="fun-big" style={{ '--big-ms': `${BIG_MS}ms` } as CSSProperties} aria-hidden data-no-translate>
      <div className="fun-big-band">
        <b ref={words} className="fun-big-words">{text}</b>
        <small className="fun-big-who">{name}</small>
      </div>
    </div>
  );
}
