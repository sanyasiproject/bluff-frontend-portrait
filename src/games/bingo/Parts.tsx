import type { CSSProperties, ReactNode } from 'react';
import type { BingoView, RoomView } from '../../types';
import { useNow } from '../../lib/useNow';
import type { ChatBubble } from '../../useBluff';
import { cx } from '../../lib/cards';
import { MEDAL } from '../../lib/common';
import { Seat } from '../../components/tableParts';
import { BINGO_GOAL, BINGO_MAX, bingoDoneLines } from '../../types';
import type { PartyTable } from '../dots/party';
import { Ball, BingoGrid, BingoLetters } from './Grid';

// Bingo table parts: the seat chips (avatar, name, letters), the caller's bar, everyone's tickets at the end

/** every seated player's chip: one row up to 5, two rows for 6 to 8; ready ticks in setup, B-I-N-G-O letters in play */
export function BingoChips({ t, view, bv, bubbles }: { t: PartyTable; view: RoomView; bv: BingoView; bubbles: ChatBubble[] }) {
  const ids = bv.seats.filter((id) => view.players.some((p) => p.id === id));
  const setup = bv.phase === 'setup';
  return (
    <div className="bg-chips" data-n={Math.min(ids.length, 8)}>
      {ids.map((id) => {
        const p = view.players.find((x) => x.id === id)!;
        const turn = bv.phase === 'play' && bv.turnId === id;
        const lines = bv.lines[id] ?? 0;
        const bubble = [...t.fresh(bubbles)].reverse().find((b) => b.from === id) ?? null;
        return (
          <Seat
            key={id}
            player={p}
            turn={turn}
            passed={false}
            bubble={bubble}
            onClick={id === view.meId ? undefined : () => t.setTarget(id)}
            label={`Throw an emoji at ${p.name}`}
            extra={cx('bg-chip', id === view.meId && 'me', lines === BINGO_GOAL - 1 && !setup && 'close', bv.bingo.includes(id) && 'won')}
            turnEndsAt={null}
            seatRef={(el) => {
              if (el) t.seatEls.current.set(id, el);
              else t.seatEls.current.delete(id);
            }}
            tag={
              setup ? (
                <span className={cx('bg-ready', bv.ready[id] && 'on')}>{bv.ready[id] ? '✅ Ready' : '⏳'}</span>
              ) : (
                <BingoLetters n={lines} small />
              )
            }
          />
        );
      })}
    </div>
  );
}

/** the caller's bar over the ticket: the last ball big, the ones before it small, and the call clock */
export function CallBar({
  last,
  recent,
  count,
  mine,
  ring,
}: {
  last: { num: number; seq: number; who: string; auto: boolean; mine: boolean } | null;
  /** calls before the last one, newest first */
  recent: readonly number[];
  count: number;
  /** my turn: the bar glows */
  mine: boolean;
  ring: ReactNode;
}) {
  const said = !last ? 'No calls yet' : last.auto ? `${last.mine ? 'You' : last.who} (time up)` : last.mine ? 'You called' : `${last.who} called`;
  return (
    <div className={cx('bg-callbar', mine && 'mine')}>
      {last ? <Ball key={last.seq} n={last.num} size="lg" className="roll" /> : <span className="bg-ball-slot" aria-hidden />}
      <div className="bg-callbar-mid">
        <span className="bg-callbar-said">
          <b>{said}</b>
          <small data-no-translate>{`${count}/${BINGO_MAX}`}</small>
        </span>
        <span className="bg-recent" aria-label="Recent calls">
          {recent.slice(0, 5).map((n, i) => (
            <span key={n} className="bg-recent-ball" style={{ '--i': i } as CSSProperties}>
              <Ball n={n} size="sm" />
            </span>
          ))}
        </span>
      </div>
      {ring}
    </div>
  );
}

/** the end: everyone's ticket side by side in a strip you can swipe, the winners' lines glowing */
export function GridsStrip({ bv, order, name, meId, marker }: { bv: BingoView; order: string[]; name: (id: string) => string; meId: string; marker?: string }) {
  const called = new Set(bv.called);
  const ids = order.filter((id) => bv.grids[id]);
  if (!ids.length) return null;
  const place = (id: string) => bv.places[id] ?? (bv.winner === id ? 1 : 99);
  const sorted = [...ids].sort((a, b) => place(a) - place(b));
  return (
    <div className="bg-strip" role="list">
      {sorted.map((id, k) => {
        const grid = bv.grids[id];
        const lines = bingoDoneLines(grid, bv.called);
        const won = bv.winner === id || bv.bingo.includes(id);
        const pl = place(id);
        return (
          <div key={id} className={cx('bg-strip-card', won && 'won', id === meId && 'mine')} role="listitem" style={{ '--i': k } as CSSProperties}>
            <span className="bg-strip-name">
              <i>{pl < 99 ? (MEDAL[pl - 1] ?? `${pl}th`) : ''}</i>
              {id === meId ? <b>You</b> : <b data-no-translate>{name(id)}</b>}
              <small>{bv.winner === id ? 'BINGO!' : `${Math.min(lines.length, BINGO_GOAL)} lines`}</small>
            </span>
            <BingoGrid cells={grid} called={called} lines={lines} mini gold={won} lit={Math.min(lines.length, BINGO_GOAL)} label={`${name(id)}: ${lines.length} lines`} marker={id === meId ? marker : undefined} />
          </div>
        );
      })}
    </div>
  );
}

/** seconds left to call, a ring that drains; red for the last 5 */
export function CallRing({ endsAt, sec, mine }: { endsAt: number; sec: number; mine?: boolean }) {
  const now = useNow(250);
  const ms = Math.max(0, endsAt - now);
  const left = Math.ceil(ms / 1000);
  return (
    <span
      className={cx('bg-ring', left <= 5 && 'low', mine && 'mine')}
      style={{ '--p': Math.min(1, ms / Math.max(1, sec * 1000)) } as CSSProperties}
      role="timer"
      aria-label={`${left} seconds left`}
    >
      <b data-no-translate>{left}</b>
    </span>
  );
}
