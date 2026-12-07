import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { KancheDir } from '../../types';
import { DIR_ARROW, kancheColourName, kancheHex } from './lib';
import { Marble } from './Tray';

// Small pieces of the Kanche table: the round pill, the gift warning, the cross pad, the lock banner and flying points

/** "Chakkar 3/14", gold "Aakhri Chakkar" in the last round */
export function RoundPill({ round, supply }: { round: number; supply: number }) {
  const last = round >= supply;
  return (
    <p className={cx('kc-round', last && 'last')} key={last ? 'last' : 'round'}>
      {last ? '⏳ Aakhri Chakkar' : `🔮 Chakkar ${round}/${supply}`}
    </p>
  );
}

/** the red chip a tilt shows when it would lock someone else's marbles */
export function GiftChips({ gifts }: { gifts: [number, number][] }) {
  if (gifts.length === 0) return null;
  return (
    <div className="kc-gifts" role="status">
      {gifts.map(([c, k]) => (
        <span key={c} className="kc-gift" style={{ '--mc': kancheHex(c) } as CSSProperties}>
          <Marble colour={c} className="tiny" />
          {`GIFT +${k} ${kancheColourName(c)}`}
        </span>
      ))}
    </div>
  );
}

const PAD: [KancheDir, string][] = [
  ['up', 'Tilt up'],
  ['left', 'Tilt left'],
  ['right', 'Tilt right'],
  ['down', 'Tilt down'],
];

/** the cross pad under the tray: tap an arrow to see the tilt, then ✓ (or the same arrow) to tilt */
export function TiltPad({ pick, live, onTap, onGo }: { pick: KancheDir | null; live: boolean; onTap: (dir: KancheDir) => void; onGo: () => void }) {
  return (
    <div className={cx('kc-pad', live && 'live')}>
      {PAD.map(([d, label]) => (
        <button key={d} className={cx('kc-arrow', d, pick === d && 'on')} aria-label={label} aria-pressed={pick === d} disabled={!live} onClick={() => onTap(d)}>
          {DIR_ARROW[d]}
        </button>
      ))}
      <button className={cx('kc-go', pick && 'ready')} aria-label="Tilt now" disabled={!live || !pick} onClick={onGo}>
        ✓
      </button>
    </div>
  );
}

/** the big line over the tray: "JAM GAYA! +4" or a gift */
export interface KancheBanner {
  key: number;
  text: string;
  sub?: string;
  tone: 'gold' | 'gift';
}
export function Banner({ b }: { b: KancheBanner | null }) {
  if (!b) return null;
  return (
    <div key={b.key} className={cx('kc-banner', b.tone)} role="status">
      <b>{b.text}</b>
      {b.sub && <small data-no-translate>{b.sub}</small>}
    </div>
  );
}

/** "+n" bubbles that fly from a locked group to its owner's chip */
export interface Flyer {
  key: string;
  n: number;
  colour: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}
export function Flyers({ items }: { items: Flyer[] }) {
  return (
    <>
      {items.map((f) => (
        <span key={f.key} className="kc-fly" style={{ left: f.x, top: f.y, '--tx': `${f.dx}px`, '--ty': `${f.dy}px`, '--mc': kancheHex(f.colour) } as CSSProperties}>
          {`+${f.n}`}
        </span>
      ))}
    </>
  );
}
