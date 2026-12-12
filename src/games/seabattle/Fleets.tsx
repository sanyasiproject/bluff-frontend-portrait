import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { MEDAL } from '../../lib/common';
import type { SeaView } from '../../types';
import { initialOf } from '../dots/party';
import { Sea } from './Sea';

// Game over: every fleet revealed, one small sea per player in finishing order, in a strip you can swipe

/** "🚢 2 ships left", or "🌊 All sunk" */
export const shipsLeft = (n: number): string => (n > 0 ? `🚢 ${n} ${n === 1 ? 'ship' : 'ships'} left` : '🌊 All sunk');

export function FleetsStrip({
  sv,
  ranking,
  nameOf,
  colorOf,
  lookOf,
  meId,
  winners,
}: {
  sv: SeaView;
  /** players in finishing order */
  ranking: string[];
  /** a player's own name */
  nameOf: (id: string) => string;
  colorOf: (id: string) => string;
  /** each player's ship design */
  lookOf: (id: string) => string;
  meId: string;
  winners: string[];
}) {
  const ids = ranking.filter((id) => sv.seas[id]);
  if (!ids.length) return null;
  return (
    <div className="sb-fleets" role="list">
      {ids.map((id, k) => {
        const sea = sv.seas[id];
        const left = sea.afloat.length;
        const place = sv.places[id];
        return (
          <div key={id} role="listitem" className={cx('sb-fleet', winners.includes(id) && 'won', id === meId && 'mine')} style={{ '--pc': colorOf(id), '--i': k } as CSSProperties}>
            <span className="sb-fleet-name">
              <i className="sb-fleet-badge" aria-hidden>
                {initialOf(nameOf(id))}
              </i>
              {id === meId ? <b>You</b> : <b data-no-translate>{nameOf(id)}</b>}
              {place ? <em>{MEDAL[place - 1] ?? `${place}th`}</em> : null}
            </span>
            <Sea board={sea} ships={sea.ships} reveal size="mini" look={lookOf(id)} />
            <small className={cx('sb-fleet-left', left > 0 && 'afloat')}>{shipsLeft(left)}</small>
          </div>
        );
      })}
    </div>
  );
}
