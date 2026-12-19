// Coins in a Row: the coins on a velvet rail bent into an arch; on my turn the ends glow, tap one (or two) then tap again or Take
// the second tap takes only with "Tap again to place" on (lib/tapPlace); off, only Take does
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import type { CoinRowView } from '../../types';
import { Coin, flightStyle, Marks, nextKeys, seatPoint, useBox, type Flight } from './coinArt';

type End = 'left' | 'right';
export interface CoinPick {
  end: End;
  count: 1 | 2;
}

/** the arch: up the left, over the top, down the right; n spots packed from the top middle */
export function archLayout(w: number, h: number, n: number) {
  const maxD = Math.max(30, Math.min(66, h * 0.2, w * 0.15));
  const m = maxD * 0.62;
  const x0 = m;
  const x1 = Math.max(x0 + 1, w - m);
  const y0 = m;
  const yB = Math.max(y0 + 1, h - m * 0.9);
  const R = Math.max(8, Math.min((x1 - x0) / 2, yB - y0) * 0.42);
  const leg = Math.max(0, yB - y0 - R);
  const arc = (Math.PI * R) / 2;
  const top = Math.max(0, x1 - x0 - 2 * R);
  const L = 2 * leg + 2 * arc + top;
  const s = n > 1 ? Math.min(maxD * 1.14, L / (n - 1)) : 0;
  const d = n > 1 ? Math.min(maxD, s * 0.9) : maxD;
  const at = (t: number): [number, number] => {
    let u = Math.max(0, Math.min(L, t));
    if (u <= leg) return [x0, yB - u];
    u -= leg;
    if (u <= arc) return [x0 + R - R * Math.cos(u / R), y0 + R - R * Math.sin(u / R)];
    u -= arc;
    if (u <= top) return [x0 + R + u, y0];
    u -= top;
    if (u <= arc) return [x1 - R + R * Math.sin(u / R), y0 + R - R * Math.cos(u / R)];
    return [x1, y0 + R + (u - arc)];
  };
  const pts = Array.from({ length: n }, (_, k) => at(L / 2 + (k - (n - 1) / 2) * s));
  const path = `M${x0} ${yB}V${y0 + R}A${R} ${R} 0 0 1 ${x0 + R} ${y0}H${x1 - R}A${R} ${R} 0 0 1 ${x1} ${y0 + R}V${yB}`;
  const pad = maxD * 0.62;
  return { d, maxD, pts, path, inner: { left: x0 + pad, right: w - x1 + pad, top: y0 + pad, bottom: Math.max(6, h - yB - maxD * 0.3) } };
}

/** the picks that end on coin i (its own end first) */
function picksAt(i: number, n: number, takeMax: 1 | 2): CoinPick[] {
  const out: CoinPick[] = [];
  if (i === 0) out.push({ end: 'left', count: 1 });
  if (i === n - 1) out.push({ end: 'right', count: 1 });
  if (takeMax === 2 && n >= 2) {
    if (i === 1) out.push({ end: 'left', count: 2 });
    if (i === n - 2) out.push({ end: 'right', count: 2 });
  }
  return out;
}

/** the coins a pick takes, by index */
export const pickIdx = (p: CoinPick, n: number): number[] => (p.end === 'left' ? [0, 1].slice(0, p.count) : [n - 1, n - 2].slice(0, p.count));

interface Props {
  row: number[];
  /** the top coin value (9 or 20) */
  max: number;
  takeMax: 1 | 2;
  last: CoinRowView['last'];
  /** my turn and nothing sent yet: the ends are live */
  live: boolean;
  /** my colour, for the glow on the ends */
  myColor: string;
  onTake?: (pick: CoinPick) => void;
  onNope?: () => void;
  onPick?: () => void;
  /** the plaque inside the arch when the ends aren't live */
  info?: ReactNode;
}

export function CoinRail({ row, max, takeMax, last, live, myColor, onTake, onNope, onPick, info }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const n = row.length;
  const seq = last?.seq ?? 0;
  const prev = useRef({ seq, keys: [] as string[], pts: new Map<string, [number, number]>(), d: 0 });
  const keys = useMemo(() => nextKeys(prev.current, seq, n, last ? { from: last.end, count: last.values.length } : null), [seq, n]);
  const lay = useMemo(() => archLayout(box.w, box.h, n), [box.w, box.h, n]);
  const [sel, setSel] = useState<CoinPick | null>(null);
  const [again] = useTapAgainToPlace();
  const [flights, setFlights] = useState<(Flight & { value: number; d: number })[]>([]);

  useEffect(() => setSel(null), [seq, live]);

  // the coins just taken fly from where they lay to the taker's seat
  useEffect(() => {
    const p = prev.current;
    const gone = p.keys.filter((k) => !keys.includes(k));
    let t = 0;
    if (gone.length && last && seq === p.seq + 1 && box.w && !reducedMotion()) {
      const to = seatPoint(ref.current, last.playerId) ?? [box.w / 2, -60];
      setFlights(
        gone.map((k, i) => {
          const [x, y] = p.pts.get(k) ?? [box.w / 2, box.h / 2];
          return { key: `${seq}.${k}`, x, y, dx: to[0] - x, dy: to[1] - y, delay: i * 110, value: last.values[i] ?? 0, d: p.d || lay.d };
        }),
      );
      t = window.setTimeout(() => setFlights([]), 1200);
    }
    prev.current = { seq, keys, pts: new Map(keys.map((k, i) => [k, lay.pts[i]] as [string, [number, number]])), d: lay.d };
    return () => window.clearTimeout(t);
  }, [keys, lay]);

  const chosen = new Set(sel ? pickIdx(sel, n) : []);
  const sum = sel ? pickIdx(sel, n).reduce((a, i) => a + (row[i] ?? 0), 0) : 0;
  const take = (p: CoinPick) => {
    setSel(null);
    onTake?.(p);
  };
  const tap = (i: number) => {
    if (!live) return;
    const opts = picksAt(i, n, takeMax);
    if (!opts.length) return onNope?.();
    if (sel && opts.some((o) => o.end === sel.end && o.count === sel.count)) return again ? take(sel) : undefined;
    onPick?.();
    setSel(opts.find((o) => o.end === sel?.end) ?? opts[0]);
  };
  const pickEnd = (end: End) => {
    onPick?.();
    setSel({ end, count: sel?.end === end ? sel.count : 1 });
  };
  const endSum = (end: End, count: 1 | 2) => pickIdx({ end, count }, n).reduce((a, i) => a + (row[i] ?? 0), 0);
  const can2 = takeMax === 2 && n >= 2;
  // the pick's sum sits just inside the arch from its end coin
  const sumAt = (() => {
    if (!sel || !box.w) return null;
    const [x, y] = lay.pts[pickIdx(sel, n)[0]] ?? [0, 0];
    const vx = box.w / 2 - x;
    const vy = box.h * 0.62 - y;
    const len = Math.hypot(vx, vy) || 1;
    return { left: x + (vx / len) * lay.d * 1.05, top: y + (vy / len) * lay.d * 1.05 };
  })();

  return (
    <div ref={ref} className={cx('cnr-board', live && 'live')} style={{ '--me': myColor } as CSSProperties}>
      <Marks />
      {box.w > 0 && (
        <svg className="cnr-track" width={box.w} height={box.h} aria-hidden>
          <path d={lay.path} className="cnr-groove" style={{ strokeWidth: lay.maxD * 1.22 }} />
          <path d={lay.path} className="cnr-felt" style={{ strokeWidth: lay.maxD * 1.02 }} />
          <path d={lay.path} className="cnr-stitch" />
        </svg>
      )}
      {box.w > 0 &&
        keys.map((k, i) => {
          const [x, y] = lay.pts[i] ?? [0, 0];
          const end = live && picksAt(i, n, 1).length > 0;
          const reach = live && !end && can2 && picksAt(i, n, 2).length > 0;
          const style = { width: lay.maxD, height: lay.maxD, '--cd': `${lay.maxD}px`, transform: `translate(${x - lay.maxD / 2}px, ${y - lay.maxD / 2}px) scale(${lay.d / lay.maxD})` } as CSSProperties;
          return (
            <button
              key={k}
              type="button"
              className={cx('cnr-spot', end && 'end', reach && 'reach', chosen.has(i) && 'sel')}
              style={style}
              disabled={!live || (!end && !reach)}
              aria-label={`Coin ${row[i]}`}
              onClick={() => tap(i)}
            >
              <Coin value={row[i]} max={max} />
            </button>
          );
        })}
      {sumAt && (
        <span key={`${sel?.end}${sel?.count}`} className="cnr-sum" style={sumAt}>
          {`+${sum}`}
        </span>
      )}
      {flights.map((f) => (
        <span key={f.key} className="cnr-fly" style={{ ...flightStyle(f, f.d), '--cd': `${f.d}px` } as CSSProperties} aria-hidden>
          <Coin value={f.value} max={max} />
        </span>
      ))}
      {box.w > 0 && (
        <div className="cnr-panel" style={{ left: lay.inner.left, right: lay.inner.right, top: lay.inner.top, bottom: lay.inner.bottom }}>
          {live && n > 0 ? (
            sel ? (
              <>
                {can2 && (
                  <div className="cnr-count" role="group" aria-label="How many coins">
                    {([1, 2] as const).map((c) => (
                      <button key={c} type="button" className={cx(sel.count === c && 'on')} onClick={() => setSel({ end: sel.end, count: c })}>
                        <b>{c === 1 ? '1 coin' : '2 coins'}</b>
                        <small>{`+${endSum(sel.end, c)}`}</small>
                      </button>
                    ))}
                  </div>
                )}
                <div className="cnr-go">
                  <button type="button" className="btn primary cnr-take" onClick={() => take(sel)}>
                    {`Take ${sum}`}
                  </button>
                  <button type="button" className="btn cnr-x" aria-label="Cancel" onClick={() => setSel(null)}>
                    ✕
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="cnr-hint">{can2 ? 'Take 1 or 2 coins from either end' : 'Take a coin from either end'}</p>
                <div className="cnr-ends">
                  <button type="button" className="btn cnr-end" onClick={() => pickEnd('left')}>
                    <span>◀ Left</span>
                    <b>{row[0]}</b>
                  </button>
                  {n > 1 && (
                    <button type="button" className="btn cnr-end" onClick={() => pickEnd('right')}>
                      <b>{row[n - 1]}</b>
                      <span>Right ▶</span>
                    </button>
                  )}
                </div>
              </>
            )
          ) : (
            info
          )}
        </div>
      )}
    </div>
  );
}
