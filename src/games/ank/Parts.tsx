import { useRef, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { Seat } from '../../components/tableParts';
import type { RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PartyTable } from '../dots/party';

// Ank Nishana pieces: the player chips (up to 8, avatar + name), the round pips, the chalk-stick timer and a number tile

/** every player still at the table: avatar, name, running total and a lock tick this round */
export function AnkChips({ t, view, bubbles, order, scores, locked, lead }: {
  t: PartyTable;
  view: RoomView;
  bubbles: ChatBubble[];
  order: string[];
  scores: Record<string, number>;
  locked: Record<string, boolean>;
  lead: number;
}) {
  const ids = order.filter((id) => view.players.some((p) => p.id === id));
  return (
    <div className={cx('an-chips', ids.length > 4 && 'many')} data-n={ids.length}>
      {ids.map((id) => {
        const p = view.players.find((x) => x.id === id)!;
        const bubble = [...t.fresh(bubbles)].reverse().find((b) => b.from === id) ?? null;
        const pts = scores[id] ?? 0;
        const done = !!locked[id];
        return (
          <Seat
            key={id}
            player={p}
            turn={false}
            passed={false}
            bubble={bubble}
            onClick={id === view.meId ? undefined : () => t.setTarget(id)}
            label={`Throw an emoji at ${p.name}`}
            extra={cx('an-chip', id === view.meId && 'me', done && 'locked')}
            tag={
              <span className="an-chip-tag">
                <b key={pts} className={cx('an-pts bump', pts > 0 && pts === lead && 'lead')}>
                  {pts}
                </b>
                <i key={done ? 'y' : 'n'} className={cx('an-lock', done && 'on')} aria-label={done ? 'Locked' : 'Thinking'}>
                  {done ? '✓' : '…'}
                </i>
              </span>
            }
            seatRef={(el) => {
              if (el) t.seatEls.current.set(id, el);
              else t.seatEls.current.delete(id);
            }}
          />
        );
      })}
    </div>
  );
}

/** five chalk circles: done rounds filled, this one ringed */
export function AnkPips({ round, rounds }: { round: number; rounds: number }) {
  return (
    <span className="an-pips" aria-hidden>
      {Array.from({ length: rounds }, (_, k) => (
        <i key={k} className={cx(k + 1 < round && 'done', k + 1 === round && 'now')} />
      ))}
    </span>
  );
}

/** time left as a stick of chalk that wears down; red for the last 10 seconds */
export function AnkTimeBar({ left, total }: { left: number; total: number }) {
  const f = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
  const secs = Math.ceil(left / 1000);
  return (
    <div className={cx('an-time', secs <= 10 && 'low')} role="timer" aria-label={`${secs} seconds left`}>
      <span className="an-time-track">
        <i className="an-time-fill" style={{ transform: `scaleX(${f})` } as CSSProperties} />
      </span>
    </div>
  );
}

/** seconds left in chalk; it beats for the last 10 */
export function AnkSecs({ left }: { left: number }) {
  const secs = Math.ceil(left / 1000);
  const low = secs <= 10;
  return (
    <span className={cx('an-secs', low && 'low')}>
      <b key={low ? secs : 'n'} data-no-translate>
        {secs}
      </b>
      <small>sec</small>
    </span>
  );
}

/** a number tile; dim and struck once used, gold when it is the one I give, made tiles show how they were made */
export function AnkTile({ value, used, picked, give, made, cap, fresh, hit, live, k = 0, onTap, onHold }: {
  value: number;
  used: boolean;
  picked: boolean;
  give: boolean;
  made?: boolean;
  cap?: string;
  fresh?: boolean;
  hit?: boolean;
  live: boolean;
  k?: number;
  onTap: () => void;
  onHold: () => void;
}) {
  const timer = useRef(0);
  const held = useRef(false);
  const clear = () => window.clearTimeout(timer.current);
  return (
    <button
      type="button"
      className={cx('an-tile', made && 'made', used && 'used', picked && 'picked', give && 'give', fresh && 'fresh', hit && 'hit', value >= 25 && !made && 'big')}
      style={{ '--k': k } as CSSProperties}
      disabled={!live || used}
      data-no-translate
      aria-label={String(value)}
      onPointerDown={() => {
        held.current = false;
        clear();
        timer.current = window.setTimeout(() => {
          held.current = true;
          onHold();
        }, 450);
      }}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (held.current) return;
        onTap();
      }}
    >
      <b>{value}</b>
      {cap && <small className="an-cap">{cap}</small>}
    </button>
  );
}
