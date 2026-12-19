import { useContext } from 'react';
import { cx } from '../lib/cards';
import type { RoomView } from '../types';
import type { Actions } from '../useBluff';
import { RoomVoteContext } from './RemoveVote';
import { selfIdOf } from '../lib/seats';

/** host only: "🗣️ Watchers can talk" On / Off, in the lobby and the table menu (hidden on older servers) */
export function WatchTalkToggle({ view, actions }: { view: RoomView; actions: Actions }) {
  if (selfIdOf(view) !== view.hostId || view.watchTalk === undefined) return null;
  const on = view.watchTalk;
  return (
    <div className="setting-row watch-talk-row">
      <div className="grow">
        <b>🗣️ Watchers can talk</b>
        <span>{on ? 'Watchers can chat, send emoji and use live voice' : 'Watchers can only watch'}</span>
      </div>
      <div className="mini-seg" role="group" aria-label="Watchers can talk">
        <button className={cx(on && 'on')} aria-pressed={on} onClick={() => !on && void actions.setWatchTalk(true)}>
          On
        </button>
        <button className={cx(!on && 'on')} aria-pressed={!on} onClick={() => on && void actions.setWatchTalk(false)}>
          Off
        </button>
      </div>
    </div>
  );
}

/** the same toggle for sheets deep in the tables (reads the room from context) */
export function WatchTalkMenuRow() {
  const ctx = useContext(RoomVoteContext);
  return ctx ? <WatchTalkToggle view={ctx.view} actions={ctx.actions} /> : null;
}
