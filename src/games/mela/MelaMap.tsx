// The fairground on walnut-framed felt (both apps, byte-identical): paths between touching plots, coin plots, stalls in their owner's colour
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { MelaPlot } from '../../types';
import { melaPaint, type CloseFor } from './geom';

export interface MelaFresh {
  plot: number;
  seq: number;
  swap?: boolean;
}

interface Props {
  plots: MelaPlot[];
  edges: [number, number][];
  cols: number;
  rows: number;
  /** turned a quarter turn: columns run down the screen (Upright) */
  upright?: boolean;
  /** empty plots someone still in play could take; the rest are dark */
  open?: boolean[];
  /** my turn: the plots I may take */
  legal?: Set<number> | null;
  /** taps are live (my turn, nothing on its way) */
  live?: boolean;
  pick?: number | null;
  /** the picked plot's neighbours it would close */
  closes?: Map<number, CloseFor>;
  /** the last stall placed or swapped */
  fresh?: MelaFresh | null;
  onTap?: (plot: number) => void;
  /** "your" / "Asha's" for a seat, for screen readers */
  whose?: (seat: number) => string;
  mini?: boolean;
  label: string;
  /** 2v2: stalls in team colours, partners' touching stalls joined like your own */
  duo?: boolean;
  /** my seat index: 2v2 marks my own stalls apart from my partner's */
  me?: number;
}

const coinWord = (n: number) => (n === 1 ? '1 coin' : `${n} coins`);

export function MelaMap({ plots, edges, cols, rows, upright, open, legal, live, pick, closes, fresh, onTap, whose, mini, label, duo = false, me = -1 }: Props) {
  const melaColor = (seat: number) => melaPaint(duo, seat);
  const W = upright ? rows : cols;
  const H = upright ? cols : rows;
  const at = (p: MelaPlot): [number, number] => (upright ? [p.y * rows, p.x * cols] : [p.x * cols, p.y * rows]);
  const mineTurn = !!legal;
  return (
    <div className={cx('ml-felt', mini && 'ml-mini', mineTurn && 'ml-live')} aria-label={label} role="group">
      <div className="ml-fit">
        <div className="ml-field" style={{ '--w': W, '--h': H } as CSSProperties}>
          <svg className="ml-paths" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            {edges.map(([a, b]) => {
              const A = plots[a];
              const B = plots[b];
              if (!A || !B) return null;
              const [x1, y1] = at(A);
              const [x2, y2] = at(B);
              const same = A.owner >= 0 && (A.owner === B.owner || (duo && B.owner >= 0 && A.owner % 2 === B.owner % 2));
              return <line key={`${a}-${b}`} className={cx('ml-path', same && 'own')} x1={x1} y1={y1} x2={x2} y2={y2} style={same ? ({ '--pc': melaColor(A.owner) } as CSSProperties) : undefined} />;
            })}
          </svg>
          {plots.map((p, i) => {
            const [x, y] = at(p);
            const owned = p.owner >= 0;
            const ok = !!legal?.has(i);
            const dead = !owned && open ? !open[i] : false;
            const shut = closes?.get(i);
            const isFresh = fresh?.plot === i;
            let state = 'open';
            if (owned) state = `${whose ? whose(p.owner) : 'a'} stall`;
            else if (dead) state = 'closed to everyone';
            else if (mineTurn) state = ok ? 'open for you' : 'closed to you';
            const style = { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, '--pc': owned ? melaColor(p.owner) : undefined } as CSSProperties;
            const cls = cx('ml-plot', owned ? 'owned' : dead ? 'dead' : mineTurn && (ok ? 'ok' : 'no'), duo && owned && p.owner === me && 'me', pick === i && 'picked', isFresh && 'fresh', shut && `shut-${shut}`);
            const body = owned ? (
              <span key={isFresh ? `f${fresh?.seq}` : 's'} className={cx('ml-stall', isFresh && (fresh?.swap ? 'swapped' : 'dropped'))}>
                <i className="ml-awning" aria-hidden />
                <b>{p.coin}</b>
              </span>
            ) : (
              <span className="ml-disc">
                <b>{p.coin}</b>
              </span>
            );
            if (mini || !onTap)
              return (
                <span key={i} className={cls} style={style} aria-hidden>
                  {body}
                </span>
              );
            return (
              <button
                key={i}
                type="button"
                className={cls}
                style={style}
                disabled={owned || dead || !live}
                aria-pressed={pick === i}
                aria-label={`Plot ${i + 1}, ${coinWord(p.coin)}, ${state}`}
                onClick={() => onTap(i)}
              >
                {body}
                {shut && (
                  <i className="ml-x" aria-hidden>
                    ✕
                  </i>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
