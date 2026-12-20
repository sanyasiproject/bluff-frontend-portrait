// Barsaat's board (byte-identical in Upright): squares coloured by height on walnut-framed felt, lakes, the coast in seat colours, drain stripes, fields, rock and the previews
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { BarsaatView } from '../../types';
import { cellName, isRock, paintOf, stripeOf, type BarsaatBoardState } from './logic';

export interface BoardPop {
  key: string;
  cell: number;
  text: string;
  color: string;
}

interface Props {
  bv: BarsaatView;
  /** what to draw: the board now, or my plan */
  shown: BarsaatBoardState;
  /** heights as they really are (squares that differ are drawn as the plan) */
  real: readonly number[];
  names: (seat: number) => string;
  sel?: number | null;
  /** squares whose drain owner the plan changes */
  flips?: ReadonlySet<number>;
  /** small badges: my planned or locked action, block counts */
  badges?: ReadonlyMap<number, { text: string; locked?: boolean }>;
  /** last reveal: the colours of who touched each square */
  rings?: ReadonlyMap<number, string[]>;
  pops?: BoardPop[];
  can?: (i: number) => boolean;
  onTap?: (i: number) => void;
  label: string;
  className?: string;
  /** my seat index: 2v2 marks my own fields apart from my partner's */
  me?: number;
}

const ringOf = (cols: string[] | undefined) => (cols?.length ? cols.map((c, k) => `0 0 0 ${2 + k * 2}px ${c}`).join(', ') : undefined);

export function BarsaatBoard({ bv, shown, real, names, sel, flips, badges, rings, pops = [], can, onTap, label, className, me = -1 }: Props) {
  const n = bv.size;
  const seatColor = (s: number) => paintOf(bv, s);
  const nadi = bv.mode === 'nadi';
  return (
    <div className={cx('bs-frame', className)}>
      <div className="bs-felt">
        <div className="bs-grid" role="group" aria-label={label} style={{ '--n': n } as CSSProperties}>
          {shown.height.map((h, i) => {
            if (h < 0) {
              const c = bv.coast[i];
              return <i key={i} className="bs-sea" style={{ '--sc': c >= 0 ? seatColor(c) : '#2d6a96' } as CSSProperties} aria-hidden />;
            }
            const lake = shown.level[i] > h;
            const depth = lake ? shown.level[i] - h : 0;
            const rock = isRock(bv, i);
            const field = bv.fields[i];
            const own = nadi ? shown.own[i] : [];
            const planned = h !== real[i];
            const tap = !!onTap && !!can?.(i);
            const badge = badges?.get(i);
            const parts = [`Square ${cellName(n, i)}, height ${h}`];
            if (lake) parts.push('lake');
            if (rock) parts.push('rock');
            if (field >= 0) parts.push(`field of ${names(field)}`);
            if (own.length === 1) parts.push(`drains to ${names(own[0])}`);
            return (
              <button
                key={i}
                type="button"
                className={cx('bs-cell', `h${h}`, lake && 'lake', rock && 'rock', field >= 0 && 'field', !!bv.teams && field >= 0 && field === me && 'mine', planned && 'planned', sel === i && 'sel', flips?.has(i) && 'flip', tap && 'live')}
                style={{ '--own': stripeOf(own, seatColor), '--fc': field >= 0 ? seatColor(field) : undefined, '--depth': Math.min(1, depth / 4), boxShadow: ringOf(rings?.get(i)) } as CSSProperties}
                disabled={!tap}
                aria-label={parts.join(', ')}
                aria-pressed={sel === i || undefined}
                onClick={tap ? () => onTap?.(i) : undefined}
              >
                <b className="bs-h">{h}</b>
                {own.length > 0 && <i className="bs-own" aria-hidden />}
                {nadi && !rock && bv.changes[i] > 0 && <i className={`bs-pips k${bv.changes[i]}`} aria-hidden />}
                {field >= 0 && <i className="bs-flag" aria-hidden />}
                {badge && <i className={cx('bs-badge', badge.locked && 'locked')}>{badge.text}</i>}
              </button>
            );
          })}
          {pops.map((p) => (
            <i key={p.key} className="bs-pop" style={{ '--r': Math.floor(p.cell / n), '--c': p.cell % n, '--pc': p.color } as CSSProperties} aria-hidden>
              {p.text}
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}
