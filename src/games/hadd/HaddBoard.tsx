// Hadd's field (both apps): grain-sack values, owner tints, fence rings and pips for the level, the surveyor pieces and the reveal marks
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { HADD_MAX_LEVEL, type HaddResult } from '../../types';
import { haddColor as seatColor } from './bits';

/** one reveal by seat index, for the hop and the marks */
export interface HaddFx {
  turn: number;
  picks: number[];
  results: HaddResult[];
}

interface Props {
  size: number;
  value: number[];
  owner: number[];
  level: number[];
  pos: number[];
  /** each seat's initial on its piece */
  marks: string[];
  /** each seat's name, for the cell labels */
  names?: string[];
  reach?: Set<number>;
  sel?: number | null;
  /** my locked cell this turn */
  locked?: number | null;
  /** my seat index (-1 watching) */
  me?: number;
  fx?: HaddFx | null;
  onTap?: (cell: number) => void;
  label?: string;
  small?: boolean;
  /** colours by seat index (2v2: team colours); haddColor by default */
  colors?: readonly string[];
}

const FX_MARK: Partial<Record<HaddResult, string>> = { claim: '+', fortify: '+1', move: '', chip: '−1', capture: '⚑', bounce: '💥', blocked: '🛡️' };
const MOVES = new Set<HaddResult>(['claim', 'fortify', 'move', 'capture']);

export function HaddBoard({ size, value, owner, level, pos, marks, names, reach, sel, locked, me = -1, fx, onTap, label, small, colors }: Props) {
  const n = size * size;
  const haddColor = (s: number) => colors?.[s] ?? seatColor(s);
  const nameOf = (s: number) => names?.[s] ?? `Player ${s + 1}`;
  // the marks a reveal leaves, by cell
  const fxAt = new Map<number, { seat: number; r: HaddResult }[]>();
  fx?.picks.forEach((t, s) => {
    const r = fx.results[s];
    if (t < 0 || !r || r === 'none' || r === 'move') return;
    fxAt.set(t, [...(fxAt.get(t) ?? []), { seat: s, r }]);
  });
  return (
    <div className={cx('hd-board', small && 'small')} style={{ '--n': size } as CSSProperties} role="group" aria-label={label ?? 'Hadd field'}>
      {Array.from({ length: n }, (_, i) => {
        const o = owner[i];
        const lv = o >= 0 ? level[i] : 0;
        const ok = !!reach?.has(i);
        const by = pos.indexOf(i);
        const col = o >= 0 ? haddColor(o) : 'transparent';
        const aria = `Cell ${Math.floor(i / size) + 1}-${(i % size) + 1}, ${value[i]} sacks${o >= 0 ? `, ${nameOf(o)} level ${lv}` : ', empty'}${by >= 0 ? (nameOf(by) === 'You' ? ', your piece' : `, ${nameOf(by)}'s piece`) : ''}`;
        return (
          <button
            key={i}
            type="button"
            className={cx('hd-cell', o >= 0 && 'own', o === me && me >= 0 && 'mine', ok && 'ok', sel === i && 'sel', locked === i && 'lockd', `v${value[i]}`)}
            style={{ '--pc': col, '--tint': o >= 0 ? `${col}4d` : 'rgba(243, 227, 195, 0.09)', '--lv': lv } as CSSProperties}
            disabled={!ok || !onTap}
            tabIndex={onTap ? undefined : -1}
            aria-label={aria}
            aria-pressed={sel === i || locked === i ? true : undefined}
            onClick={() => ok && onTap?.(i)}
          >
            <span className="hd-in">
              <b className="hd-v">{value[i]}</b>
              {o >= 0 && (
                <span className="hd-pips" aria-hidden>
                  {Array.from({ length: HADD_MAX_LEVEL }, (_, k) => (
                    <i key={k} className={cx(k < lv && 'on')} />
                  ))}
                </span>
              )}
            </span>
            {locked === i && (
              <span className="hd-lockmark" aria-hidden>
                🔒
              </span>
            )}
            {fx &&
              fxAt.get(i)?.map(({ seat, r }) => (
                <i key={`${fx.turn}-${seat}`} className={cx('hd-fx', `fx-${r}`)} style={{ '--fc': haddColor(seat) } as CSSProperties} aria-hidden>
                  {FX_MARK[r]}
                </i>
              ))}
          </button>
        );
      })}
      <div className="hd-pieces" aria-hidden>
        {pos.map((p, s) => {
          if (p < 0) return null;
          const t = fx?.picks[s] ?? -1;
          const r = fx?.results[s];
          const hop = !!r && MOVES.has(r);
          const lunge = !!r && t >= 0 && (r === 'bounce' || r === 'blocked' || r === 'chip');
          const dx = lunge ? (t % size) - (p % size) : 0;
          const dy = lunge ? Math.floor(t / size) - Math.floor(p / size) : 0;
          return (
            <i key={s} className={cx('hd-piece', s === me && 'mine')} style={{ '--x': p % size, '--y': Math.floor(p / size), '--pc': haddColor(s) } as CSSProperties}>
              <span key={fx ? `${fx.turn}` : 'still'} className={cx('hd-token', hop && 'hop', lunge && 'lunge')} style={{ '--dx': Math.max(-1, Math.min(1, dx)), '--dy': Math.max(-1, Math.min(1, dy)) } as CSSProperties}>
                {marks[s] ?? '?'}
              </span>
            </i>
          );
        })}
      </div>
    </div>
  );
}
