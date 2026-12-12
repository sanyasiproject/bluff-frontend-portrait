import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import type { KancheDir } from '../../types';
import { DIR_ARROW, kancheColourName, kancheHex } from './lib';
import { Marble } from './Tray';

// Small pieces of the Kanche table: the round meter, the tilt dock (arrows + Tilt button), the outcome chips, the lock banner and flying points

/** "Chakkar 3/14" with a bead per round, gold "Aakhri Chakkar" in the last round */
export function RoundPill({ round, supply }: { round: number; supply: number }) {
  const last = round >= supply;
  return (
    <div className={cx('kc-round', last && 'last')} key={last ? 'last' : 'round'} role="status">
      <span>{last ? '⏳ Aakhri Chakkar' : `🔮 Chakkar ${round}/${supply}`}</span>
      <i className="kc-pips" aria-hidden>
        {Array.from({ length: supply }, (_, k) => (
          <i key={k} className={cx(k < round - 1 && 'done', k === round - 1 && 'now')} />
        ))}
      </i>
    </div>
  );
}

/** what the looked-at tilt does: gold LOCK +n for me, red GIFT +n for someone else */
export function GiftChips({ gifts, own, looks }: { gifts: [number, number][]; own: number; looks?: readonly string[] }) {
  if (gifts.length === 0 && own === 0) return null;
  return (
    <div className="kc-gifts" role="status">
      {own > 0 && <span className="kc-gift good">{`🔒 LOCK +${own}`}</span>}
      {gifts.map(([c, k]) => (
        <span key={c} className="kc-gift" style={{ '--mc': kancheHex(c) } as CSSProperties}>
          <Marble colour={c} look={looks?.[c]} />
          {`GIFT +${k} ${kancheColourName(c)}`}
        </span>
      ))}
    </div>
  );
}

const ARROW_NAME: Record<KancheDir, string> = { up: 'Tilt up', down: 'Tilt down', left: 'Tilt left', right: 'Tilt right' };
const ROW: KancheDir[] = ['left', 'up', 'down', 'right'];

/** the dock under the tray: four arrows (a tap shows the tilt), the big Tilt button (red when it gifts), Undo place and the outcome */
export function TiltDock({ pick, live, gift, wait, onTap, onGo, undo, outcome }: { pick: KancheDir | null; live: boolean; gift: boolean; wait: string; onTap: (dir: KancheDir) => void; onGo: () => void; undo: ReactNode; outcome: ReactNode }) {
  const ready = live && !!pick;
  return (
    <div className={cx('kc-dock', live && 'live')}>
      <div className="kc-pad" role="group" aria-label="Tilt">
        {ROW.map((d) => (
          <button key={d} className={cx('kc-arrow', d, pick === d && 'on')} aria-label={ARROW_NAME[d]} aria-pressed={pick === d} disabled={!live} onClick={() => onTap(d)}>
            {DIR_ARROW[d]}
          </button>
        ))}
      </div>
      <button className={cx('kc-go', ready && 'ready', ready && gift && 'gift')} aria-label="Tilt now" disabled={!ready} onClick={onGo}>
        {ready ? (
          <>
            <b aria-hidden>{gift ? '🎁' : '✓'}</b>
            <span>Tilt</span>
            <i aria-hidden>{pick ? DIR_ARROW[pick] : ''}</i>
          </>
        ) : (
          <span className="kc-go-wait">{wait}</span>
        )}
      </button>
      <div className="kc-dock-undo">{undo}</div>
      <div className="kc-dock-out">{outcome}</div>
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
