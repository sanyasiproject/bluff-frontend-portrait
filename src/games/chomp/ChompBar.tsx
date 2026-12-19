// Chomp: a chocolate bar on a plate, the poison square top-left with a drawn skull; tap a square to see the bite, tap again or Eat
// the second tap eats only with "Tap again to place" on (lib/tapPlace); off, only Eat does
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import type { ChompView } from '../../types';
import { useBox } from '../coinrow/coinArt';

/** the skull on the poison square, drawn */
export function Skull({ className }: { className?: string }) {
  return (
    <svg className={cx('chp-skull', className)} viewBox="0 0 40 40" aria-hidden>
      <path d="M20 5C11.2 5 5.5 11 5.5 18.6c0 4.8 2.2 8.1 5.5 10V33a2 2 0 0 0 2 2h3v-3.4h2.2V35h3.6v-3.4h2.2V35h3a2 2 0 0 0 2-2v-4.4c3.3-1.9 5.5-5.2 5.5-10C34.5 11 28.8 5 20 5Z" fill="#f4efe6" stroke="#2a0f14" strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse cx="13.6" cy="19.4" rx="4" ry="4.4" fill="#2a0f14" />
      <ellipse cx="26.4" cy="19.4" rx="4" ry="4.4" fill="#2a0f14" />
      <path d="M20 23.2l-2.4 4.2h4.8Z" fill="#2a0f14" />
      <path d="M9 11.5c2-3 5.4-4.6 9-4.9" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** the squares a bite at (row, col) eats: every square still there right of and below it */
export function biteOf(widths: number[], row: number, col: number): Set<string> {
  const out = new Set<string>();
  widths.forEach((w, r) => {
    if (r < row) return;
    for (let c = col; c < w; c++) out.add(`${r}.${c}`);
  });
  return out;
}

/** only the poison is left */
export const poisonOnly = (widths: number[]) => widths[0] === 1 && widths.every((w, r) => r === 0 || w === 0);

interface Crumb {
  key: string;
  r: number;
  c: number;
  delay: number;
}

interface Props {
  rows: number;
  cols: number;
  widths: number[];
  last: ChompView['last'];
  /** whose bite was last, for the bite mark */
  lastColor?: string;
  live: boolean;
  myColor: string;
  /** the poison was eaten (the game's end) */
  poisoned: boolean;
  onEat?: (row: number, col: number) => void;
  onNope?: (poison: boolean) => void;
  onPick?: () => void;
  info?: ReactNode;
  /** a still picture (rules): no bar under it */
  mini?: boolean;
  /** the preview shown on a still picture */
  shade?: [number, number];
}

export function ChompBar({ rows, cols, widths, last, lastColor, live, myColor, poisoned, onEat, onNope, onPick, info, mini, shade }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [again] = useTapAgainToPlace();
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  const prev = useRef(widths);
  const seq = last?.seq ?? 0;
  const barH = mini ? 0 : 56;
  const cell = mini ? 0 : Math.max(10, Math.floor(Math.min((box.w - 8) / cols, (box.h - barH - 8) / rows)));

  useEffect(() => setSel(null), [seq, live]);

  // the squares just eaten crumble away, in a wave from the bite
  useEffect(() => {
    const before = prev.current;
    prev.current = widths;
    if (mini || before.length !== widths.length || reducedMotion()) return;
    const r0 = last?.row ?? 0;
    const c0 = last?.col ?? 0;
    const gone: Crumb[] = [];
    before.forEach((w, r) => {
      for (let c = widths[r]; c < w; c++) if (r || c) gone.push({ key: `${seq}.${r}.${c}`, r, c, delay: (Math.abs(r - r0) + Math.abs(c - c0)) * 45 });
    });
    if (!gone.length) return;
    setCrumbs(gone);
    const t = window.setTimeout(() => setCrumbs([]), 1100 + Math.max(...gone.map((g) => g.delay)));
    return () => window.clearTimeout(t);
  }, [widths.join(',')]);

  const bite = useMemo(() => {
    const at = sel ?? shade;
    return at ? biteOf(widths, at[0], at[1]) : new Set<string>();
  }, [sel, shade, widths]);
  const tap = (r: number, c: number) => {
    if (!live) return;
    if (r === 0 && c === 0) return onNope?.(true);
    if (sel && sel[0] === r && sel[1] === c) return again ? onEat?.(r, c) : undefined;
    onPick?.();
    setSel([r, c]);
  };
  const lone = poisonOnly(widths);
  const squares = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const here = c < (widths[r] ?? 0);
      const poison = r === 0 && c === 0;
      if (!here && !(poison && poisoned)) continue;
      squares.push(
        <button
          key={`${r}.${c}`}
          type="button"
          className={cx('chp-sq', poison && 'poison', poison && lone && !poisoned && 'lone', poison && poisoned && 'eaten', bite.has(`${r}.${c}`) && 'bite', sel && sel[0] === r && sel[1] === c && 'pick')}
          style={{ gridRow: r + 1, gridColumn: c + 1 }}
          disabled={!live}
          aria-label={poison ? 'Poison square' : `Square ${r + 1}, ${c + 1}`}
          onClick={() => tap(r, c)}
        >
          {poison && <Skull />}
        </button>,
      );
    }
  const plateSize: CSSProperties = cell ? { width: cell * cols + 12, height: cell * rows + 12 } : { aspectRatio: `${cols} / ${rows}` };
  const grid = (
    <div className={cx('chp-plate', poisoned && 'poisoned')} style={{ ...plateSize, '--rows': rows, '--cols': cols } as CSSProperties}>
      <div className="chp-grid">
        {Array.from({ length: rows * cols }, (_, i) => (
          <i key={i} className="chp-hole" style={{ gridRow: Math.floor(i / cols) + 1, gridColumn: (i % cols) + 1 }} aria-hidden />
        ))}
        {last && !poisoned && last.eaten > 0 && <i className="chp-mark" style={{ gridRow: last.row + 1, gridColumn: last.col + 1, '--bc': lastColor ?? '#fff' } as CSSProperties} aria-hidden />}
        {squares}
        {crumbs.map((k) => (
          <i key={k.key} className="chp-crumb" style={{ gridRow: k.r + 1, gridColumn: k.c + 1, animationDelay: `${k.delay}ms` } as CSSProperties} aria-hidden>
            <b />
            <b />
            <b />
          </i>
        ))}
      </div>
    </div>
  );
  if (mini) return <div className="chp-board mini">{grid}</div>;
  const count = bite.size;
  return (
    <div ref={ref} className={cx('chp-board', live && 'live')} style={{ '--me': myColor } as CSSProperties}>
      <div className="chp-mid" style={{ bottom: barH }}>
        {box.w > 0 && grid}
      </div>
      <div className="chp-bar" style={{ height: barH }}>
        {live ? (
          sel ? (
            <>
              <button type="button" className="btn primary chp-eat" onClick={() => onEat?.(sel[0], sel[1])}>
                {count === 1 ? 'Eat 1 square' : `Eat ${count} squares`}
              </button>
              <button type="button" className="btn chp-x" aria-label="Cancel" onClick={() => setSel(null)}>
                ✕
              </button>
            </>
          ) : (
            <p className="chp-hint">Tap a square: it and everything right and below it go</p>
          )
        ) : (
          info
        )}
      </div>
    </div>
  );
}
