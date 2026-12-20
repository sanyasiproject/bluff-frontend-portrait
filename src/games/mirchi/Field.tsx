// The Mirchi Maidan field for both apps: felt cells on a walnut frame, numbers, gold, burnt chillies, dropped baskets,
// diggers with what they carry, my secret chillies and sniffs (2v2: my partner's chillies too), and the selected digger's targets
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { MIRCHI_BURNT, MIRCHI_CLOSED, type MirchiOrder, type MirchiView } from '../../types';
import { cellName, centreOf, diggerName, isHome, mateSeatOf, orderCell } from './logic';

/** a chilli pod */
export function ChilliIcon({ color = '#e53935', size = 18 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="mz-chilli-ic">
      <path d="M4 20c7 1 13-4 14-11 .2-1.6-.6-2.6-1.8-2.6-1.1 0-1.8.8-2 2-.6 4.8-4.6 8.6-10 10.2-.9.3-.9 1.3-.2 1.4z" fill={color} />
      <path d="M16.2 6.4c.2-1.6 1-2.8 2.6-3.4" stroke="#43a047" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** a basket of crop */
export function BasketIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="mz-basket-ic">
      <path d="M3 10h18l-2.2 9.2a2 2 0 0 1-2 1.6H7.2a2 2 0 0 1-2-1.6z" fill="#c68a3c" stroke="#7a4a17" strokeWidth="1.2" />
      <path d="M7 10c0-3 2.2-5.5 5-5.5s5 2.5 5 5.5" stroke="#7a4a17" strokeWidth="1.6" fill="none" />
      <circle cx="9" cy="9" r="2" fill="#e53935" />
      <circle cx="13" cy="8.4" r="2" fill="#7cb342" />
      <circle cx="16" cy="9.2" r="1.8" fill="#ffb300" />
    </svg>
  );
}

/** a digger token: seat colour, its number, baskets carried as dots; you: mine in 2v2, where partners share a colour */
export function DiggerToken({ color, k, carry, holding, sel, you, size = 22 }: { color: string; k: number; carry: number; holding?: boolean; sel?: boolean; you?: boolean; size?: number }) {
  return (
    <span className={cx('mz-digger', sel && 'sel', you && 'you')} style={{ '--pc': color, '--ds': `${size}px` } as CSSProperties}>
      <b>{diggerName(k)}</b>
      {carry > 0 && <i className="mz-carry" data-n={carry} />}
      {holding && <em className="mz-holding">🌶️</em>}
    </span>
  );
}

export interface FieldProps {
  v: MirchiView;
  colorOf: (seat: number) => string;
  /** my seat index, -1 when watching */
  mySeat: number;
  /** plant phase: the cells I picked */
  picks?: Set<number>;
  /** my selected digger (k) */
  sel?: number | null;
  /** where the selected digger may go: walk, dig and plant cells */
  hot?: { walk: Set<number>; dig: Set<number>; plant: Set<number> } | null;
  plantMode?: boolean;
  /** my orders so far by digger k */
  orders?: (MirchiOrder | null)[];
  /** burnt this reveal: the cells shake */
  fresh?: Set<number>;
  /** cells to light up (plant phase: where chillies may go) */
  allowed?: Set<number> | null;
  onCell?: (cell: number) => void;
  label: string;
}

export function Field({ v, colorOf, mySeat, picks, sel, hot, plantMode, orders, fresh, allowed, onCell, label }: FieldProps) {
  const mine = new Set(v.myChillies);
  // 2v2: my partner's live chillies (partners see both plantings)
  const mates = new Set(v.partnerChillies ?? []);
  const mateSeat = mySeat >= 0 ? mateSeatOf(v, mySeat) : -1;
  const sniff = new Map(v.mySniffed.map((s) => [s.cell, s.chilli]));
  const centre = new Set(centreOf(v));
  const burntBy = new Map(v.burnt.map((b) => [b.cell, b.planter]));
  const dropped = new Map(v.dropped.map((p) => [p.cell, p.baskets]));
  const marks = new Map<number, { k: number; o: MirchiOrder }[]>();
  (orders ?? []).forEach((o, k) => {
    const c = orderCell(o);
    if (o && c !== null) marks.set(c, [...(marks.get(c) ?? []), { k, o }]);
  });
  const cells: ReactNode[] = [];
  for (let i = 0; i < v.size * v.size; i++) {
    const o = v.open[i];
    const closed = o === MIRCHI_CLOSED;
    const burnt = o === MIRCHI_BURNT;
    const here = v.diggers.filter((d) => d.cell === i);
    const target = hot ? (plantMode ? hot.plant.has(i) : hot.dig.has(i) || hot.walk.has(i)) : false;
    const picked = picks?.has(i) ?? false;
    const can = !!onCell && (target || here.some((d) => d.seat === mySeat) || (allowed ? allowed.has(i) || picked : false));
    const parts: string[] = [];
    if (burnt) parts.push(burntBy.get(i)! < 0 ? 'burnt wild chilli' : 'burnt chilli');
    else if (closed) parts.push(v.gold[i] ? 'gold, closed' : 'closed');
    else parts.push(o === 1 ? '1 chilli around' : `${o} chillies around`);
    if (closed && mine.has(i)) parts.push('your chilli');
    if (closed && mates.has(i)) parts.push("your partner's chilli");
    if (picked) parts.push('your chilli');
    if (sniff.has(i) && closed) parts.push(sniff.get(i) ? 'sniffed: chilli' : 'sniffed: safe');
    if (dropped.has(i)) parts.push(`${dropped.get(i)} baskets dropped`);
    for (const d of here) parts.push(d.seat === mySeat ? `your digger ${diggerName(d.k)}` : 'a digger');
    cells.push(
      <button
        key={i}
        type="button"
        className={cx(
          'mz-cell',
          closed ? 'closed' : burnt ? 'burnt' : 'open',
          v.gold[i] && 'gold',
          isHome(v, i) && 'home',
          centre.has(i) && 'centre',
          closed && mine.has(i) && 'mine',
          closed && mates.has(i) && 'mate',
          picked && 'picked',
          target && (plantMode ? 'hot-plant' : hot?.dig.has(i) ? 'hot-dig' : 'hot-walk'),
          allowed && !allowed.has(i) && !picked && 'dim',
          fresh?.has(i) && 'fresh',
          !closed && !burnt && o > 0 && `n${o}`,
        )}
        disabled={!can}
        aria-label={`${cellName(v, i)}, ${parts.join(', ')}`}
        onClick={() => onCell?.(i)}
      >
        {!closed && !burnt && o > 0 && <span className="mz-num">{o}</span>}
        {closed && v.gold[i] && <span className="mz-gold" aria-hidden />}
        {!closed && !burnt && v.gold[i] && <span className="mz-gold dug" aria-hidden />}
        {burnt && <ChilliIcon color={burntBy.get(i)! < 0 ? '#e57373' : colorOf(burntBy.get(i)!)} />}
        {((closed && mine.has(i)) || picked) && <span className="mz-mine-ic"><ChilliIcon size={14} color="#40c4ff" /></span>}
        {closed && mates.has(i) && <span className="mz-mine-ic mz-mate-ic"><ChilliIcon size={14} color="#fff3c4" /></span>}
        {closed && sniff.has(i) && <span className={cx('mz-sniff', sniff.get(i) ? 'hot' : 'safe')} aria-hidden>{sniff.get(i) ? '!' : '✓'}</span>}
        {dropped.has(i) && (
          <span className="mz-drop">
            <BasketIcon size={14} />
            <b>{dropped.get(i)}</b>
          </span>
        )}
        {here.length > 0 && (
          <span className="mz-diggers" data-n={here.length}>
            {here.map((d) => (
              <DiggerToken key={`${d.seat}-${d.k}`} color={colorOf(d.seat)} k={d.k} carry={d.carry} holding={d.seat === mySeat && !!v.myHolding[d.k]} sel={d.seat === mySeat && sel === d.k} you={mateSeat >= 0 && d.seat === mySeat} />
            ))}
          </span>
        )}
        {(marks.get(i) ?? []).map(({ k, o: ord }) => (
          <span key={k} className={cx('mz-mark', ord.kind)} style={{ '--pc': mySeat >= 0 ? colorOf(mySeat) : '#fff' } as CSSProperties} aria-hidden>
            {ord.kind === 'dig' ? '⛏️' : ord.kind === 'plant' ? '🌶️' : '👣'}
            <b>{diggerName(k)}</b>
          </span>
        ))}
      </button>,
    );
  }
  return (
    <div className="mz-frame">
      <div className="mz-field" role="group" aria-label={label} style={{ '--n': v.size } as CSSProperties}>
        {cells}
      </div>
    </div>
  );
}
