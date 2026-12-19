// Row of Piles: coin piles in a row (wrapping onto more lines when narrow), the first maxTake bracketed; pick how many, then Take
// tapping the picked pile again takes only with "Tap again to place" on (lib/tapPlace)
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import type { StoneRowView } from '../../types';
import { Coin, coinTier, flightStyle, Marks, nextKeys, seatPoint, useBox, type Flight } from '../coinrow/coinArt';

const GAP = 8;

/** piles in reading order over 1 to 3 lines, as big as fits above the panel */
export function pileLayout(w: number, h: number, n: number, panelH: number) {
  const usable = Math.max(60, h - panelH);
  let best = { lines: 1, k: Math.max(1, n), pw: 0, lh: usable, score: -Infinity };
  for (let lines = 1; lines <= 3; lines++) {
    const k = Math.max(1, Math.ceil(n / lines));
    const pw = Math.min(66, (w - GAP * (k - 1) - 12) / k);
    const lh = usable / lines;
    // wide enough to tap (about 50 px) and tall enough to show the stacks (about 45 px above the plaque)
    const score = Math.min(pw / 50, (lh - 72) / 45);
    if (score > best.score + 0.01) best = { lines, k, pw, lh, score };
  }
  const { k, pw, lh } = best;
  const spots = Array.from({ length: n }, (_, i) => {
    const line = Math.floor(i / k);
    const inLine = Math.min(k, n - line * k);
    const col = i % k;
    return { x: w / 2 + (col - (inLine - 1) / 2) * (pw + GAP), y: line * lh, line };
  });
  return { pw, lh, spots, lines: best.lines };
}

interface Props {
  row: number[];
  /** the top pile value (9 or 20) */
  max: number;
  maxTake: number;
  m: number;
  last: StoneRowView['last'];
  live: boolean;
  /** the mover's colour (the bracket), and mine (the picked piles) */
  turnColor: string;
  myColor: string;
  onTake?: (count: number) => void;
  onPick?: () => void;
  /** the line under the limit when the piles aren't live */
  info?: ReactNode;
}

export function PileRow({ row, max, maxTake, m, last, live, turnColor, myColor, onTake, onPick, info }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const n = row.length;
  const seq = last?.seq ?? 0;
  const panelH = 92;
  const prev = useRef({ seq, keys: [] as string[], pts: new Map<string, [number, number]>(), d: 0 });
  const keys = useMemo(() => nextKeys(prev.current, seq, n, last ? { from: 'left', count: last.count } : null), [seq, n]);
  const lay = useMemo(() => pileLayout(box.w, box.h, n, panelH), [box.w, box.h, n, panelH]);
  const [sel, setSel] = useState(0);
  const [again] = useTapAgainToPlace();
  const [flights, setFlights] = useState<(Flight & { value: number; d: number })[]>([]);
  // the coin thickness: the tallest pile fits between the count badge and the plaque
  const step = Math.max(1.2, Math.min(4.6, (lay.lh - 72 - lay.pw * 0.13) / Math.max(1, max)));

  useEffect(() => setSel(0), [seq, live]);

  // the piles just taken fly, as coins of their value, to the taker's seat
  useEffect(() => {
    const p = prev.current;
    const gone = p.keys.filter((k) => !keys.includes(k));
    let t = 0;
    if (gone.length && last && seq === p.seq + 1 && box.w && !reducedMotion()) {
      const to = seatPoint(ref.current, last.playerId) ?? [box.w / 2, -60];
      setFlights(
        gone.map((k, i) => {
          const [x, y] = p.pts.get(k) ?? [box.w / 2, box.h / 2];
          return { key: `${seq}.${k}`, x, y, dx: to[0] - x, dy: to[1] - y, delay: i * 90, value: last.values[i] ?? 0, d: Math.min(48, p.d || 40) };
        }),
      );
      t = window.setTimeout(() => setFlights([]), 1300);
    }
    prev.current = { seq, keys, pts: new Map(keys.map((k, i) => [k, [lay.spots[i]?.x ?? 0, (lay.spots[i]?.y ?? 0) + lay.lh * 0.55]] as [string, [number, number]])), d: lay.pw * 0.8 };
    return () => window.clearTimeout(t);
  }, [keys, lay]);

  const limit = Math.min(maxTake, n);
  const sum = row.slice(0, sel).reduce((a, b) => a + b, 0);
  const pick = (x: number) => {
    if (!live || x < 1 || x > limit) return;
    if (x === sel) return void (again && onTake?.(x));
    onPick?.();
    setSel(x);
  };
  // the bracket under the first `limit` piles, one band per line
  const bands = lay.spots.slice(0, limit).reduce<Record<number, [number, number]>>((acc, s) => {
    const [a, b] = acc[s.line] ?? [s.x, s.x];
    acc[s.line] = [Math.min(a, s.x), Math.max(b, s.x)];
    return acc;
  }, {});

  return (
    <div ref={ref} className={cx('stn-board', live && 'live')} style={{ '--tc': turnColor, '--me': myColor, '--pw': `${lay.pw}px`, '--step': `${step}px` } as CSSProperties}>
      <Marks />
      {box.w > 0 &&
        Object.entries(bands).map(([line, [a, b]]) => (
          <i key={line} className="stn-band" style={{ left: a - lay.pw / 2 - 4, width: b - a + lay.pw + 8, top: Number(line) * lay.lh + lay.lh - 12 }} aria-hidden />
        ))}
      {box.w > 0 &&
        keys.map((k, i) => {
          const s = lay.spots[i];
          const v = row[i];
          const open = i < limit;
          return (
            <button
              key={k}
              type="button"
              className={cx('stn-pile', open && 'open', i < sel && 'sel')}
              style={{ width: lay.pw, height: lay.lh, transform: `translate(${s.x - lay.pw / 2}px, ${s.y}px)` }}
              disabled={!live || !open}
              aria-label={`Pile of ${v}`}
              onClick={() => pick(i + 1)}
            >
              {open && <span className="stn-nth">{i + 1}</span>}
              <span className={cx('stn-stack', `t-${coinTier(v, max)}`)} style={{ '--v': v } as CSSProperties} />
              <b className="stn-val">{v}</b>
            </button>
          );
        })}
      {flights.map((f) => (
        <span key={f.key} className="stn-fly" style={{ ...flightStyle(f, f.d), '--cd': `${f.d}px` } as CSSProperties} aria-hidden>
          <Coin value={f.value} max={max} />
        </span>
      ))}
      <div className="stn-panel" style={{ height: panelH }}>
        {/* no limit to show once the row is empty */}
        {limit > 0 && (
          <div className="stn-limit">
            <b>{limit === 1 ? 'Limit: 1 pile' : `Limit: up to ${limit} piles`}</b>
            <small>{limit < 2 * m ? 'All the piles that are left' : `Twice the biggest take so far (${m})`}</small>
          </div>
        )}
        {live ? (
          sel > 0 ? (
            <div className="stn-go">
              <button type="button" className="btn primary stn-take" onClick={() => onTake?.(sel)}>
                {sel === 1 ? `Take 1 pile · +${sum}` : `Take ${sel} piles · +${sum}`}
              </button>
              <button type="button" className="btn stn-x" aria-label="Cancel" onClick={() => setSel(0)}>
                ✕
              </button>
            </div>
          ) : (
            <p className="stn-hint">{limit === 1 ? 'Tap the first pile' : 'Tap a numbered pile: take that many'}</p>
          )
        ) : (
          info
        )}
      </div>
    </div>
  );
}
