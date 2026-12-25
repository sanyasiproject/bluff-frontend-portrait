// What a sample draws over the board: rings, a finger that taps, water or pieces that run, and points that fly to a player's name
import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { cx } from '../lib/cards';
import { Pace } from './player';
import type { LearnStep } from './types';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const calmMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** where an element is inside the player (middle and size); null when it isn't there */
function boxOf(root: HTMLElement, el: Element | null): Box | null {
  if (!el) return null;
  const a = root.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height };
}

interface Drawn {
  key: string;
  glow: Box[];
  tap: Box | null;
  runs: { d: string; icon?: string; color?: string }[];
  pops: { from: Box; to: Box | null; text: string; tone: 'good' | 'bad' }[];
}

/** a line through the middles of these squares, or `off` of a square to the lower right */
const lineOf = (pts: Box[], off = 0) => pts.map((p, i) => `${i ? 'L' : 'M'}${(p.x + p.w * off).toFixed(1)} ${(p.y + p.h * off).toFixed(1)}`).join(' ');

/** `early`: the finger is still tapping, so only it is drawn; `moved`: it has tapped and goes */
export function Overlay({ root, board, step, id, early, moved }: { root: RefObject<HTMLDivElement>; board: RefObject<HTMLDivElement>; step: LearnStep<unknown>; id: string; early: boolean; moved: boolean }) {
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const pace = useContext(Pace);

  useLayoutEffect(() => {
    const measure = () => {
      const r = root.current;
      const b = board.current;
      if (!r || !b) return;
      const at = (q: string) => boxOf(r, b.querySelector(q));
      const some = (list: string[] | undefined) => (list ?? []).flatMap((q) => [...b.querySelectorAll(q)].flatMap((el) => boxOf(r, el) ?? []));
      setDrawn({
        key: id,
        glow: early ? [] : some(step.glow),
        tap: step.tap ? at(step.tap) : null,
        runs: (early ? [] : (step.runs ?? [])).map((run) => ({ d: lineOf(run.path.flatMap((q) => at(q) ?? []), run.off), icon: run.icon, color: run.color })).filter((run) => run.d.includes('L')),
        pops: (early ? [] : (step.pops ?? [])).flatMap((p) => {
          const from = at(p.at);
          return from ? [{ from, to: p.seat === undefined ? null : boxOf(r, r.querySelector(`[data-lx-seat="${p.seat}"]`)), text: p.text, tone: p.tone ?? (p.text.startsWith('−') ? 'bad' : 'good') }] : [];
        }),
      });
    };
    measure();
    // the board's styles and pictures may still be coming in
    const late = window.setTimeout(measure, 260);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    if (ro && root.current) ro.observe(root.current);
    return () => {
      window.clearTimeout(late);
      ro?.disconnect();
    };
  }, [root, board, step, id, early]);

  if (!drawn || drawn.key !== id) return null;
  const still = calmMotion();
  return (
    <div className="lx-over" aria-hidden>
      {drawn.runs.length > 0 && (
        <svg className="lx-runs">
          {drawn.runs.map((run, i) => (
            <g key={`${id}-${i}`} style={{ '--rc': run.color ?? '#7fd6ff' } as CSSProperties}>
              <path className="lx-run back" d={run.d} />
              <path className="lx-run" d={run.d} />
              {run.icon && !still && (
                <text className="lx-run-icon" textAnchor="middle" dominantBaseline="central">
                  {run.icon}
                  <animateMotion dur={`${1.5 / pace}s`} begin={`${((i % 5) * 0.12) / pace}s`} repeatCount="indefinite" path={run.d} />
                </text>
              )}
            </g>
          ))}
        </svg>
      )}
      {drawn.glow.map((g, i) => (
        <i key={`${id}-g${i}`} className="lx-glow" style={{ left: g.x - g.w / 2, top: g.y - g.h / 2, width: g.w, height: g.h }} />
      ))}
      {drawn.pops.map((p, i) => (
        <Pop key={`${id}-p${i}`} {...p} order={i} still={still} />
      ))}
      {drawn.tap && (
        <span key={`${id}-t`} className={cx('lx-hand', moved && 'gone')} style={{ left: drawn.tap.x + drawn.tap.w * 0.24, top: drawn.tap.y + drawn.tap.h * 0.26 }}>
          <i />
          👆
        </span>
      )}
    </div>
  );
}

/** "+1" over a square; with a player it flies to their points */
function Pop({ from, to, text, tone, order, still }: Drawn['pops'][number] & { order: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const pace = useRef(1);
  pace.current = useContext(Pace);
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !to || typeof el.animate !== 'function') return;
    const fly = el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1.15)', opacity: 1, offset: 0.22 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.5 },
        { transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px)) scale(0.7)`, opacity: 0.35, offset: 0.97 },
        { transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px)) scale(0.6)`, opacity: 0 },
      ],
      { duration: 1500, delay: Math.min(order * 70, 700), easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' },
    );
    fly.playbackRate = pace.current;
    return () => fly.cancel();
  }, [from, to, order, still]);
  return (
    <span ref={ref} className={cx('lx-pop', tone, !to && 'stay', !/[0-9½⅓]/.test(text) && 'bare')} style={{ left: from.x, top: from.y }}>
      {text}
    </span>
  );
}
