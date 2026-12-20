// The chandelier for both apps: a brass ceiling bar, silk threads and beads on green felt in a walnut frame (SVG)
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { reducedMotion } from '../../lib/motion';
import type { JhoomarBead, JhoomarThread } from '../../types';
import { SEAT_MARKS, seatColor, threadLabel, type BeadMark } from './logic';

const GAP = 10;
const PAD = 6;
const TOP = 10;
const R = 2.7;

interface Props {
  cols: number;
  rows: number;
  beads: JhoomarBead[];
  threads: JhoomarThread[];
  /** my seat (a ring on my beads), -1 for watchers */
  mySeat?: number;
  /** threads I may snip now */
  legal?: ReadonlySet<number>;
  sel?: number | null;
  /** beads that would fall on the picked snip */
  ghost?: ReadonlySet<number>;
  /** the last snip, for the snap and the fall */
  last?: { thread: number; fell: number[]; key: string } | null;
  nameOfSeat?: (seat: number) => string;
  /** a bead owner's paint (2v2: the team's colour); default the seat colour */
  colorOf?: (owner: number) => string;
  onTap?: (thread: number) => void;
  label?: string;
}

const px = (c: number) => PAD + c * GAP;
const py = (r: number) => TOP + r * GAP;

function Mark({ mark, x, y }: { mark: BeadMark; x: number; y: number }) {
  const s = 1.3;
  const d = { stroke: 'rgba(16,19,26,0.85)', strokeWidth: 0.7, strokeLinecap: 'round' as const };
  if (mark === 'bar') return <line x1={x - s} y1={y} x2={x + s} y2={y} {...d} />;
  if (mark === 'pipe') return <line x1={x} y1={y - s} x2={x} y2={y + s} {...d} />;
  if (mark === 'cross') return <path d={`M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}`} {...d} />;
  if (mark === 'dot') return <circle cx={x} cy={y} r={0.75} fill="rgba(16,19,26,0.85)" />;
  return null;
}

export function JhoomarBoard({ cols, rows, beads, threads, mySeat = -1, legal, sel = null, ghost, last, nameOfSeat = (s) => `Seat ${s + 1}`, colorOf = seatColor, onTap, label = 'Chandelier' }: Props) {
  const w = PAD * 2 + (cols - 1) * GAP;
  const h = TOP + (rows - 1) * GAP + PAD;
  const at = (i: number) => ({ x: px(beads[i].cell % cols), y: py(Math.floor(beads[i].cell / cols)) });
  // the last snip shows its fall once
  const [drop, setDrop] = useState<{ thread: number; fell: number[]; key: string } | null>(null);
  const seen = useRef(last?.key ?? '');
  useEffect(() => {
    if (!last || last.key === seen.current) return;
    seen.current = last.key;
    if (reducedMotion()) return;
    setDrop(last);
    const t = window.setTimeout(() => setDrop(null), 1100);
    return () => window.clearTimeout(t);
  }, [last?.key]);

  const ends = (t: JhoomarThread) => {
    const b = at(t.b);
    if (t.a < 0) return { x1: b.x, y1: 3.2, x2: b.x, y2: b.y - R };
    const a = at(t.a);
    const dx = Math.sign(b.x - a.x) * R;
    const dy = Math.sign(b.y - a.y) * R;
    return { x1: a.x + dx, y1: a.y + dy, x2: b.x - dx, y2: b.y - dy };
  };
  const key = (e: KeyboardEvent, k: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTap?.(k);
    }
  };

  const bead = (b: JhoomarBead, i: number, cls: string) => {
    const { x, y } = at(i);
    const gold = b.owner < 0;
    const ghosted = ghost?.has(i) ?? false;
    return (
      <g key={`${cls}${i}`} className={cls} opacity={ghosted ? 0.45 : 1}>
        {b.owner === mySeat && mySeat >= 0 && <circle cx={x} cy={y} r={R + 0.9} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={0.45} />}
        {gold ? (
          <rect x={x - 2.2} y={y - 2.2} width={4.4} height={4.4} rx={0.5} transform={`rotate(45 ${x} ${y})`} fill="#f6c453" stroke="#fff3c4" strokeWidth={0.5} />
        ) : (
          <>
            <circle cx={x} cy={y} r={R} fill={colorOf(b.owner)} stroke="#10131a" strokeWidth={0.5} />
            <circle cx={x - 0.8} cy={y - 0.9} r={0.8} fill="rgba(255,255,255,0.45)" />
            <Mark mark={SEAT_MARKS[b.owner] ?? 'none'} x={x} y={y} />
          </>
        )}
        {ghosted && <circle cx={x} cy={y} r={R + 0.6} fill="none" stroke="#fff" strokeWidth={0.45} strokeDasharray="1 0.8" />}
      </g>
    );
  };

  return (
    <div className="jm-frame" style={{ '--jm-ratio': w / h } as CSSProperties}>
      <svg className="jm-svg" viewBox={`0 0 ${w} ${h}`} role="group" aria-label={label}>
        <rect className="jm-bar" x={1.5} y={1.2} width={w - 3} height={2} rx={1} />
        {threads.map((t, k) => {
          if (!t.alive) return null;
          const e = ends(t);
          const ok = legal?.has(k) ?? false;
          const on = sel === k;
          return <line key={k} {...e} className={on ? 'jm-thread on' : ok ? 'jm-thread ok' : 'jm-thread'} />;
        })}
        {drop && threads[drop.thread] && <line {...ends(threads[drop.thread])} className="jm-thread jm-snap" />}
        {beads.map((b, i) => (b.alive ? bead(b, i, 'jm-bead') : null))}
        {drop?.fell.map((i) => (beads[i] ? bead({ ...beads[i], alive: true }, i, 'jm-fall') : null))}
        {onTap &&
          threads.map((t, k) => {
            if (!t.alive || !legal?.has(k)) return null;
            const e = ends(t);
            return (
              <line
                key={`hit${k}`}
                {...e}
                className="jm-hit"
                role="button"
                tabIndex={0}
                aria-label={threadLabel(beads, t, nameOfSeat)}
                aria-pressed={sel === k}
                onClick={() => onTap(k)}
                onKeyDown={(ev) => key(ev, k)}
              />
            );
          })}
      </svg>
    </div>
  );
}
