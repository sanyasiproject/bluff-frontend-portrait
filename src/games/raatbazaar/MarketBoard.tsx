// Raat Bazaar's market (both apps): lanes, junctions, gates, stall lanterns with their rates, runners walking, my routes dashed
import type { CSSProperties, MouseEvent } from 'react';
import { cx } from '../../lib/cards';
import type { RaatNode, RaatRunner, RaatStall } from '../../types';
import { raatColor } from './logic';

/** a stall opened in the last minute, for the pop and the pay float */
export interface RaatFx {
  key: string;
  stall: number;
  each: number;
}

export interface RaatRoute {
  k: number;
  /** from the runner's junction to the target */
  path: number[];
}

interface Props {
  nodes: RaatNode[];
  lanes: [number, number][];
  stalls: RaatStall[];
  gates: number[];
  runners: RaatRunner[];
  /** each seat's initial on its runners */
  marks: string[];
  /** each seat's colour (2v2: its team's); seat colours when left out */
  colors?: readonly string[];
  /** each seat's name, for the labels */
  names?: string[];
  /** my seat (-1 watching) */
  me?: number;
  /** my orders by runner k (target junction or null) */
  orders?: (number | null)[] | null;
  routes?: RaatRoute[];
  /** the runner I'm steering */
  steer?: number | null;
  fx?: RaatFx[];
  /** taps allowed */
  onTap?: (node: number) => void;
  label?: string;
  small?: boolean;
}

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
// runners sharing a junction sit round it (px)
const SPOTS: [number, number][] = [[-11, 11], [11, 11], [-11, -11], [11, -11], [0, 15], [0, -15], [-15, 0], [15, 0], [0, 0], [-6, 18]];

export function MarketBoard({ nodes, lanes, stalls, gates, runners, marks, colors, names, me = -1, orders, routes = [], steer = null, fx = [], onTap, label, small }: Props) {
  const colorOf = (s: number) => colors?.[s] ?? raatColor(s);
  const nameOf = (s: number) => names?.[s] ?? `Player ${s + 1}`;
  const stallOf = new Map(stalls.map((s, i) => [s.node, i]));
  const gateOf = new Map(gates.map((g, s) => [g, s]));
  const targets = new Map<number, number[]>();
  (orders ?? []).forEach((to, k) => {
    if (to !== null) targets.set(to, [...(targets.get(to) ?? []), k]);
  });
  const atNode = new Map<number, number>();
  const spotOf = runners.map((r) => {
    const i = atNode.get(r.node) ?? 0;
    atNode.set(r.node, i + 1);
    return SPOTS[i % SPOTS.length];
  });
  // a tap on the felt picks the nearest junction close enough
  const felt = (e: MouseEvent<HTMLDivElement>) => {
    if (!onTap) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    let best = -1;
    let bd = 0.075;
    nodes.forEach((n, i) => {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) onTap(best);
  };
  const myCol = me >= 0 ? colorOf(me) : '#f6c453';
  return (
    <div className={cx('rb-board', small && 'small', onTap && 'live')} role="group" aria-label={label ?? 'Night market'} onClick={felt}>
      <svg className="rb-lanes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {lanes.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={nodes[a].x * 100} y1={nodes[a].y * 100} x2={nodes[b].x * 100} y2={nodes[b].y * 100} />
        ))}
        {routes.map((r) => (
          <polyline key={r.k} className={cx('rb-route', steer === r.k && 'on')} points={r.path.map((n) => `${nodes[n].x * 100},${nodes[n].y * 100}`).join(' ')} style={{ stroke: myCol }} />
        ))}
      </svg>
      {nodes.map((n, i) => {
        const si = stallOf.get(i);
        const gate = gateOf.get(i);
        const flag = targets.get(i);
        const pos = { left: pct(n.x), top: pct(n.y) };
        const tap = onTap
          ? (e: MouseEvent) => {
              e.stopPropagation();
              onTap(i);
            }
          : undefined;
        let el;
        if (si !== undefined) {
          const s = stalls[si];
          const open = s.openedBy.length > 0;
          // partners share a colour: one slice each colour
          const cols = [...new Set(s.openedBy.map(colorOf))];
          const bg = cols.length > 1 ? `conic-gradient(${cols.map((c, j) => `${c} ${(j * 360) / cols.length}deg ${((j + 1) * 360) / cols.length}deg`).join(', ')})` : (cols[0] ?? undefined);
          const by = s.openedBy.map(nameOf).join(' and ');
          const aria = open ? `Stall rate ${s.rate}, opened by ${by} for ${s.paid}` : `Stall rate ${s.rate}${s.setup ? ', setup stall' : ''}`;
          el = (
            <button
              type="button"
              className={cx('rb-stall', open && 'open', s.setup && 'setup', s.rate >= 7 && 'big', flag && 'target')}
              style={{ ...pos, '--glow': String(s.rate / 9), '--paint': bg } as CSSProperties}
              disabled={!onTap || open}
              aria-label={aria}
              onClick={tap}
            >
              <b>{open ? s.paid : s.rate}</b>
              {s.setup && !open && <i className="rb-x2">×2</i>}
            </button>
          );
        } else if (gate !== undefined) {
          el = <button type="button" className={cx('rb-gate', flag && 'target')} style={{ ...pos, '--pc': colorOf(gate) } as CSSProperties} disabled={!onTap} aria-label={`${nameOf(gate) === 'You' ? 'Your' : `${nameOf(gate)}'s`} gate`} onClick={tap} />;
        } else {
          el = <button type="button" className={cx('rb-node', flag && 'target')} style={pos} disabled={!onTap} aria-label="Junction" onClick={tap} />;
        }
        return (
          <span key={i} className="rb-spot">
            {el}
            {flag && (
              <i className="rb-flag" style={{ ...pos, '--pc': myCol } as CSSProperties} aria-hidden>
                {flag.map((k) => k + 1).join('')}
              </i>
            )}
          </span>
        );
      })}
      {runners.map((r, i) => {
        const n = nodes[r.node];
        const [dx, dy] = spotOf[i];
        return (
          <span key={`${r.seat}-${r.k}`} className="rb-run" style={{ transform: `translate(${pct(n.x)}, ${pct(n.y)})` }} aria-hidden>
            <i className={cx('rb-runner', r.seat === me && 'mine', r.seat === me && steer === r.k && 'steer', r.work > 0 && 'working')} style={{ '--pc': colorOf(r.seat), '--dx': `${dx}px`, '--dy': `${dy}px` } as CSSProperties}>
              {marks[r.seat] ?? '?'}
              <sub>{r.k + 1}</sub>
            </i>
          </span>
        );
      })}
      {fx.map((f) => {
        const s = stalls[f.stall];
        if (!s) return null;
        const n = nodes[s.node];
        return (
          <span key={f.key} className="rb-run rb-fxwrap" style={{ transform: `translate(${pct(n.x)}, ${pct(n.y)})` }} aria-hidden>
            <i className="rb-float">{`+${f.each}`}</i>
          </span>
        );
      })}
    </div>
  );
}
