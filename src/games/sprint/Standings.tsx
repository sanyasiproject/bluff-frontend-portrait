import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { ChatBubble } from '../../useBluff';
import { secs } from './Parts';

// Sadak Sprint standings: one small see-through list in the road's corner, by live place; chat bubbles and emoji throws land on the rows

export interface StandingsProps {
  /** car ids from first to last */
  ids: string[];
  meId: string;
  posOf: (id: string) => number;
  colorOf: (id: string) => string;
  /** "You" for me */
  nameOf: (id: string) => string;
  /** the finish step, or null while racing */
  finishOf: (id: string) => number | null;
  bubbleOf: (id: string) => ChatBubble | null;
  /** still at the table (a row can be tapped for an emoji throw) */
  seated: (id: string) => boolean;
  connected: (id: string) => boolean;
  /** rows answer taps (not while I'm steering: the road takes every tap then) */
  tappable: boolean;
  onTap: (id: string) => void;
  rowRef: (id: string, el: HTMLElement | null) => void;
}

export function SprintStandings({ ids, meId, posOf, colorOf, nameOf, finishOf, bubbleOf, seated, connected, tappable, onTap, rowRef }: StandingsProps) {
  return (
    <ol className={cx('sr-standings', tappable && 'tap')} aria-label="Standings">
      {ids.map((id) => {
        const me = id === meId;
        const f = finishOf(id);
        const bubble = bubbleOf(id);
        const canTap = tappable && !me && seated(id);
        return (
          <li
            key={id}
            ref={(el) => rowRef(id, el)}
            data-member={id}
            className={cx(me && 'me', (!seated(id) || !connected(id)) && 'off')}
            style={{ '--pc': colorOf(id) } as CSSProperties}
          >
            <button
              type="button"
              disabled={!canTap}
              aria-label={canTap ? `Throw an emoji at ${nameOf(id)}` : undefined}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => canTap && onTap(id)}
            >
              <b className={cx('sr-pos', me && 'me')}>{posOf(id)}</b>
              <span className="sr-name" data-no-translate={me ? undefined : true}>
                {nameOf(id)}
              </span>
              {f !== null && <small data-no-translate>{`🏁${secs(f)}`}</small>}
            </button>
            {bubble && (
              <span key={bubble.key} className={cx('sr-bubble', bubble.typed && 'typed')} data-no-translate>
                {bubble.typed ? <span className="typed-text">{bubble.text}</span> : bubble.text}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
