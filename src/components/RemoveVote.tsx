import { createContext, useContext, useEffect, useState } from 'react';
import { REMOVE_VOTE, type RoomView } from '../types';
import type { Actions } from '../useBluff';
import { serverNow } from '../lib/serverClock';

// The remove vote: "Vote to remove" in a player's sheet, and the banner with yes/needed, the 30 s countdown and Yes/No

/** the room and its vote actions, for sheets drawn deep inside the tables */
export const RoomVoteContext = createContext<{ view: RoomView; actions: Actions } | null>(null);

/** people (not bots) in the room, seated or watching */
const peopleIn = (view: RoomView) => [...view.players, ...view.watchers].filter((p) => !('bot' in p && p.bot)).length;

/** shown for another person or bot when a vote may start: I'm in the room, 3+ people here, none running */
export function VoteRemoveButton({ targetId, name, onDone }: { targetId: string; name: string; onDone: () => void }) {
  const ctx = useContext(RoomVoteContext);
  const [sure, setSure] = useState(false);
  if (!ctx) return null;
  const { view, actions } = ctx;
  const inRoom = [...view.players, ...view.watchers].some((p) => p.id === view.meId);
  if (!inRoom || targetId === view.meId || view.vote || peopleIn(view) < REMOVE_VOTE.minPeople) return null;
  return sure ? (
    <div className="confirm-inline">
      <p>{`Start a vote to remove ${name}? More than half of the others must say yes within 30 s.`}</p>
      <div className="confirm-actions">
        <button className="btn ghost" onClick={() => setSure(false)}>
          Cancel
        </button>
        <button
          className="btn danger"
          onClick={() => {
            onDone();
            void actions.voteRemove(targetId);
          }}
        >
          Start vote
        </button>
      </div>
    </div>
  ) : (
    <button className="btn block ghost danger-text vote-remove-btn" onClick={() => setSure(true)}>
      🗳️ Vote to remove
    </button>
  );
}

/** the running vote, on every room screen */
export function VoteBanner({ view, actions }: { view: RoomView; actions: Actions }) {
  const v = view.vote;
  const [, tick] = useState(0);
  useEffect(() => {
    if (!v) return;
    const t = window.setInterval(() => tick((n) => n + 1), 500);
    return () => window.clearInterval(t);
  }, [v?.endsAt]);
  if (!v) return null;
  const name = (id: string) => [...view.players, ...view.watchers].find((p) => p.id === id)?.name ?? 'Someone';
  const left = Math.max(0, Math.ceil((v.endsAt - serverNow()) / 1000));
  const me = v.target === view.meId;
  return (
    <div className="vote-banner" role="status">
      <p className="vote-title">{me ? 'A vote to remove you is running' : `🗳️ Remove ${name(v.target)}?`}</p>
      <p className="vote-count">
        <span>{`✅ ${v.yes} / ${v.needed} needed`}</span>
        <span className="vote-left">{`⏱ ${left}s`}</span>
      </p>
      {v.canVote && v.myVote === null && (
        <div className="vote-actions">
          <button className="btn small ghost" onClick={() => void actions.vote(false)}>
            No
          </button>
          <button className="btn small danger" onClick={() => void actions.vote(true)}>
            Yes, remove
          </button>
        </div>
      )}
      {v.myVote !== null && <p className="muted small">{v.myVote ? 'You voted yes' : 'You voted no'}</p>}
    </div>
  );
}
