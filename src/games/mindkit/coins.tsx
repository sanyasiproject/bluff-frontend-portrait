// Gold coins in neat towers for the coin-pile mind games (Nim, Wythoff, Fibonacci Nim, Grundy Split, Staircase Nim)
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../lib/cards';

/** a coin's shape as parts of its width: face height, edge thickness (one level), tower pitch */
export const FACE = 0.42;
export const EDGE = 0.13;
export const PITCH = 1.12;

/** towers a pile of n coins needs (an empty pile keeps one spot) */
export const towersOf = (n: number, cap: number) => Math.max(1, Math.ceil(n / cap));

/** a tower's full height in px for `cap` coins */
export const towerH = (cw: number, cap: number) => cw * (EDGE * cap + FACE);

/** the coin width that fits piles (given as tower counts, the tallest tower `tall` coins) in rows inside w × h; `below` is the label space under each pile; steps of 2 px so it doesn't jitter */
export function fitCoins(w: number, h: number, towers: number[], tall: number, rows = 1, below = 46, most = 64): number {
  if (w <= 0 || h <= 0 || !towers.length) return 28;
  const per = Math.ceil(towers.length / rows);
  let cw = most;
  for (let r = 0; r < rows; r++) {
    const row = towers.slice(r * per, r * per + per);
    if (!row.length) continue;
    const t = row.reduce((a, b) => a + b, 0);
    const units = PITCH * t - (PITCH - 1) * row.length + 0.7 * (row.length - 1);
    // each pile spot also needs room for its count badge and padding
    cw = Math.min(cw, (w - 26 * row.length) / units);
  }
  cw = Math.min(cw, (h / rows - below) / (EDGE * tall + FACE + 0.25));
  return Math.max(12, Math.floor(cw / 2) * 2);
}

/** the size of a box, kept up to date */
export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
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
  return [ref, box] as const;
}

/** coins leaving (fly) or landing (arrive): how many and from or to where, in px */
export interface CoinFx {
  key: string | number;
  count: number;
  dx: number;
  dy: number;
}

interface PileProps {
  n: number;
  cw: number;
  /** coins per tower */
  cap: number;
  /** the top coins picked to go */
  pick?: number;
  fly?: CoinFx | null;
  arrive?: CoinFx | null;
  /** a tap on a coin: its index from the bottom */
  onCoin?: (index: number) => void;
  className?: string;
}

/** one pile: coins bottom to top, tower by tower; the top ones can be picked, fly off, or land */
export function CoinPile({ n, cw, cap, pick = 0, fly, arrive, onCoin, className }: PileProps) {
  const t = towersOf(n, cap);
  const ghosts = fly ? Math.min(fly.count, 24) : 0;
  const shown = Math.max(t, towersOf(n + ghosts, cap));
  const style = { '--cw': `${cw}px`, width: cw * (PITCH * shown - (PITCH - 1)), height: towerH(cw, Math.max(1, Math.min(cap, n + ghosts))) } as CSSProperties;
  const tap = (e: MouseEvent<HTMLDivElement>) => {
    if (!onCoin || !n) return;
    const r = e.currentTarget.getBoundingClientRect();
    const tower = Math.min(t - 1, Math.max(0, Math.floor((e.clientX - r.left) / (cw * PITCH))));
    const inTower = Math.min(cap, n - tower * cap);
    const level = Math.min(inTower - 1, Math.max(0, Math.floor((r.bottom - e.clientY) / (cw * EDGE))));
    onCoin(tower * cap + level);
  };
  const coins: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const landing = arrive && i >= n - arrive.count ? i - (n - arrive.count) : -1;
    coins.push(
      <i
        key={i}
        className={cx('mk-coin', i >= n - pick && 'pick', landing >= 0 && 'arrive')}
        style={{ '--t': Math.floor(i / cap), '--l': i % cap, '--k': landing } as CSSProperties}
      />,
    );
  }
  for (let j = 0; j < ghosts; j++) {
    const i = n + j;
    coins.push(<i key={`f${fly!.key}.${j}`} className="mk-coin ghost" style={{ '--t': Math.floor(i / cap), '--l': i % cap, '--k': ghosts - 1 - j } as CSSProperties} />);
  }
  return (
    <div
      className={cx('mk-pile', className, !n && 'empty')}
      style={{ ...style, '--fx': `${fly?.dx ?? 0}px`, '--fy': `${fly?.dy ?? 0}px`, '--ax': `${arrive?.dx ?? 0}px`, '--ay': `${arrive?.dy ?? 0}px` } as CSSProperties}
      onClick={onCoin ? tap : undefined}
      aria-hidden
    >
      <i className="mk-base" />
      {coins}
    </div>
  );
}

/** a pile on the felt: coins, its big count, a small name; tap to pick it; the last move's mark in the mover's colour */
export function PileSlot({
  n,
  cw,
  cap,
  name,
  pick,
  fly,
  arrive,
  sel,
  can,
  mark,
  onTap,
  onCoin,
  className,
  count,
  split,
  aria,
}: {
  n: number;
  cw: number;
  cap: number;
  name?: string;
  pick?: number;
  fly?: CoinFx | null;
  arrive?: CoinFx | null;
  sel?: boolean;
  can?: boolean;
  /** the last move here: "−3" in its mover's colour */
  mark?: { text: string; color: string; seq?: number } | null;
  onTap?: () => void;
  onCoin?: (index: number) => void;
  className?: string;
  /** the number shown under the pile (default: n) */
  count?: ReactNode;
  /** Grundy's preview: the pile drawn as two piles, this many on the left */
  split?: number;
  /** the screen-reader words (default: the name and the coins) */
  aria?: string;
}) {
  const parts = split && split > 0 && split < n ? [split, n - split] : null;
  return (
    <div
      role="button"
      tabIndex={can ? 0 : -1}
      aria-disabled={!can}
      aria-pressed={!!sel}
      aria-label={aria ?? `${name ? `${name}: ` : ''}${n === 1 ? '1 coin' : `${n} coins`}`}
      className={cx('mk-slot', className, sel && 'sel', can && 'can', !n && 'zero')}
      style={{ '--mark': mark?.color ?? 'transparent' } as CSSProperties}
      onClick={can ? onTap : undefined}
      onKeyDown={(e) => {
        if (can && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onTap?.();
        }
      }}
    >
      {mark?.text && (
        <span key={`${mark.text}.${mark.seq ?? ''}`} className="mk-mark">
          {mark.text}
        </span>
      )}
      {parts ? (
        <span className={cx('mk-split', parts[0] === parts[1] && 'even')}>
          <CoinPile n={parts[0]} cw={cw} cap={cap} />
          <i className="mk-cut" />
          <CoinPile n={parts[1]} cw={cw} cap={cap} />
        </span>
      ) : (
        <CoinPile n={n} cw={cw} cap={cap} pick={pick} fly={fly} arrive={arrive} onCoin={sel ? onCoin : undefined} />
      )}
      <span className="mk-count">
        <b key={parts ? parts.join('+') : n} className="bump">
          {count ?? (parts ? `${parts[0]} + ${parts[1]}` : n)}
        </b>
        {name && <small>{name}</small>}
      </span>
    </div>
  );
}
