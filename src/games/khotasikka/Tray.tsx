// The coin tray on walnut-framed felt (byte-identical in both apps): numbered coins, my dealt ones ringed, loaded ones tinted by pan
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { MARK_ICON, type NoteMark } from './logic';

export interface CoinLook {
  coin: number;
  /** pan it sits on while loading (0..2) */
  pan?: number;
  /** a caught (or revealed) forgery: its forger's colour and weight */
  fake?: { color: string; dir: 1 | -1; caught: boolean };
  /** one of my dealt coins; mine: the one I forged */
  dealt?: boolean;
  mine?: boolean;
  /** 2v2: my partner's fake, ringed in our team colour */
  mate?: string;
  /** picked for a forge or a claim */
  sel?: boolean;
  /** my private note */
  note?: NoteMark;
  /** small word under the number */
  tag?: string;
  off: boolean;
  aria: string;
}

export function Tray({ looks, cols, onTap, label }: { looks: CoinLook[]; cols: number; onTap: (coin: number) => void; label: string }) {
  return (
    <div className="ks-felt">
      <div className="ks-tray" role="group" aria-label={label} style={{ '--cols': cols } as CSSProperties}>
        {looks.map((l) => (
          <button
            key={l.coin}
            type="button"
            className={cx('ks-coin', l.pan !== undefined && `p${l.pan}`, l.fake && 'fake', l.fake?.caught && 'caught', l.dealt && 'dealt', l.mine && 'mine', l.mate && 'mate', l.sel && 'sel')}
            style={l.fake ? ({ '--fc': l.fake.color } as CSSProperties) : l.mate ? ({ '--mc': l.mate } as CSSProperties) : undefined}
            disabled={l.off}
            aria-label={l.aria}
            aria-pressed={l.sel || l.pan !== undefined ? true : undefined}
            onClick={() => onTap(l.coin)}
          >
            <b>{l.coin}</b>
            {l.tag && <small>{l.tag}</small>}
            {l.note && <i className={cx('ks-note', l.note)} aria-hidden>{MARK_ICON[l.note]}</i>}
          </button>
        ))}
      </div>
    </div>
  );
}
