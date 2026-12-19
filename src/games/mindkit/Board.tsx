// The felt's pile area: measures itself, sizes the coins to fit, lays the piles out in one or more rows
import { Fragment, useRef, type ComponentProps, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { fitCoins, PileSlot, towerH, towersOf, useBox } from './coins';

export type PileSpec = Omit<ComponentProps<typeof PileSlot>, 'cw' | 'cap'> & { key: string | number };

/** towers a pile spot needs: ghosts flying off it, or both halves of a split preview */
export function slotTowers(p: Pick<PileSpec, 'n' | 'fly' | 'split'>, cap: number): number {
  if (p.split && p.split > 0 && p.split < p.n) return towersOf(p.split, cap) + towersOf(p.n - p.split, cap) + 0.6;
  return towersOf(p.n + (p.fly ? Math.min(24, p.fly.count) : 0), cap);
}

/** `cap` coins a tower (default: one tower a pile, sized by the biggest pile seen); `mid` sits after the first pile (Wythoff's Both button) with `reserve` px of width kept for it */
export function PileBoard({ piles, cap: fixed, rows = 1, most = 64, className, children, mid, reserve = 0 }: { piles: PileSpec[]; cap?: number; rows?: number; most?: number; className?: string; children?: ReactNode; mid?: ReactNode; reserve?: number }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const seen = useRef(0);
  seen.current = Math.max(seen.current, ...piles.map((p) => p.n));
  const cap = fixed ?? Math.min(25, Math.max(8, seen.current));
  // the tallest pile so far (per row count) sets the coin size, so coins keep their size as piles shrink
  const tallest = useRef({ rows, n: 0 });
  if (tallest.current.rows !== rows) tallest.current = { rows, n: 0 };
  tallest.current.n = Math.max(tallest.current.n, ...piles.map((p) => p.n + (p.fly ? Math.min(24, p.fly.count) : 0)));
  const tall = Math.min(cap, Math.max(1, tallest.current.n));
  // big boards (laptops) may use bigger coins
  const top = Math.max(most, Math.min(96, Math.floor(box.h / 5)));
  const cw = fitCoins(box.w - reserve, box.h, piles.map((p) => slotTowers(p, cap)), tall, rows, 70, top);
  const per = Math.ceil(piles.length / rows);
  const lines = Array.from({ length: rows }, (_, r) => piles.slice(r * per, r * per + per)).filter((l) => l.length);
  return (
    <div ref={ref} className={cx('mk-board', className)} style={{ ['--cw' as string]: `${cw}px` }}>
      {box.w > 0 && (
        <div className="mk-rows" style={{ ['--row-h' as string]: `${Math.round(towerH(cw, tall) + 66)}px` }}>
          {lines.map((line, r) => (
            <div key={r} className="mk-row">
              {line.map(({ key, ...p }, i) => (
                <Fragment key={key}>
                  <PileSlot {...p} cw={cw} cap={cap} />
                  {r === 0 && i === 0 && mid}
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
