import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../lib/cards';
import { gameInfo, pairsAllowed, PARTY_COLORS, type PublicPlayer, type RoomView } from '../types';
import type { Actions } from '../useBluff';
import '../styles/pairs.css';

// 👥 Pair up (shared seats): the host's setting and the lobby's sides of up to 2 people

/** why pairs can't play in this room right now, or null (the server's own rules) */
export function pairsBlock(view: RoomView): string | null {
  const c = view.config;
  const info = gameInfo(c.game);
  if (view.cupMatch) return 'Not in cup matches';
  if (!pairsAllowed(info)) return 'Not for real-time games';
  if (c.ranked === true && (c.game ?? 'bluff') === 'bluff') return 'Not on ranked tables';
  if (c.teams && c.game !== 'crazy7' && info.teams) return 'Off while 2 vs 2 teams is on';
  return null;
}

/** pairs on and allowed: the lobby shows sides and the game counts sides, not people */
export const pairsOn = (view: RoomView): boolean => view.config.pairs === true && pairsBlock(view) === null;

/** the host's "👥 Pair up" row: hidden where it can never apply, else Off / On with a short reason when it can't */
export function PairsRow({ view, onPick }: { view: RoomView; onPick: (on: boolean) => void }) {
  const on = view.config.pairs === true;
  const block = pairsBlock(view);
  // real-time games and cup matches never pair up (still shown while it's on, so the host can turn it off)
  if (!on && (view.cupMatch || !pairsAllowed(gameInfo(view.config.game)))) return null;
  return (
    <div className="setting-row pairs-row">
      <div className="grow">
        <b>👥 Pair up · 2 per side</b>
        <span>{block ?? 'Two people share a side; either one can play its move'}</span>
      </div>
      <div className="mini-seg" role="group" aria-label="Pair up">
        <button className={cx(!on && 'on')} aria-pressed={!on} onClick={() => on && onPick(false)}>
          Off
        </button>
        <button className={cx(on && 'on')} aria-pressed={on} disabled={!on && block !== null} onClick={() => !on && onPick(true)}>
          On
        </button>
      </div>
    </div>
  );
}

/** pairs on: a card per side (owner first, up to 2), ＋ Move here on a side with room, the host's 🔀 Shuffle pairs */
export function SideCards({ view, actions, isHost, row }: { view: RoomView; actions: Actions; isHost: boolean; row: (p: PublicPlayer) => ReactNode }) {
  const sides = view.sides ?? [];
  const byId = (id: string) => view.players.find((p) => p.id === id);
  const iPlay = view.players.some((p) => p.id === view.meId);
  const mine = sides.findIndex((s) => s.includes(view.meId));
  // anyone the server hasn't placed yet (shouldn't happen) still shows
  const placed = new Set(sides.flat());
  const rest = view.players.filter((p) => !placed.has(p.id));
  const canMove = iPlay && sides.some((s, i) => i !== mine && s.length < 2);
  return (
    <>
      <div className="side-cards">
        {sides.map((ids, i) => (
          <div key={i} className={cx('side-card', i === mine && 'mine')} style={{ '--side': PARTY_COLORS[i % PARTY_COLORS.length] } as CSSProperties}>
            <p className="side-title">
              {`Side ${i + 1}`} <span className="muted">{`${ids.length}/2`}</span>
            </p>
            <ul className="player-list">
              {ids.map((id) => {
                const p = byId(id);
                return p ? row(p) : null;
              })}
              {ids.length < 2 && (
                <li className="side-empty">
                  {iPlay && i !== mine ? (
                    <button type="button" className="link-btn" onClick={() => void actions.moveToSide(i)}>
                      ＋ Move here
                    </button>
                  ) : (
                    <span className="muted small">Room for 1 more</span>
                  )}
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
      {rest.length > 0 && <ul className="player-list side-rest">{rest.map(row)}</ul>}
      {canMove && <p className="muted small side-hint">Tap ＋ Move here to switch sides</p>}
      {isHost && view.players.length > 2 && (
        <button type="button" className="btn small ghost side-shuffle" onClick={() => void actions.shufflePairs()}>
          🔀 Shuffle pairs
        </button>
      )}
    </>
  );
}
