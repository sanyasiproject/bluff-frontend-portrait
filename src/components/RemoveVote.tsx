import { createContext, useContext, useEffect, useState } from 'react';
import { canStartRemoveVote, REMOVE_VOTE, type RoomView } from '../types';
import type { Actions } from '../useBluff';
import { serverNow } from '../lib/serverClock';
import { selfIdOf } from '../lib/seats';

// The remove vote: "Vote to remove" in a player's sheet, and the banner with yes/needed, the countdown, Yes/No and the host's Remove/Keep

/** the room and its vote actions, for sheets drawn deep inside the tables */
export const RoomVoteContext = createContext<{ view: RoomView; actions: Actions } | null>(null);

/** shown for another person when I may start a vote on them (seated, not the host; the host as target needs 3+ seated) */
export function VoteRemoveButton({ targetId, name, onDone }: { targetId: string; name: string; onDone: () => void }) {
  const ctx = useContext(RoomVoteContext);
  const [sure, setSure] = useState(false);
  if (!ctx) return null;
  const { view, actions } = ctx;
  // cup matches: the cup decides who plays, so no remove votes
  // the room's view (with mates) as me the person, never a table's shared-seat id
  if (view.cupMatch || !canStartRemoveVote({ ...view, meId: selfIdOf(view) }, targetId)) return null;
  const host = targetId === view.hostId;
  return sure ? (
    <div className="confirm-inline">
      <p>
        {host
          ? `Start a vote to remove the host ${name}? Everyone else playing must say yes within 30 s.`
          : `Start a vote to remove ${name}? Everyone playing must say yes, then the host decides.`}
      </p>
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
  const who = (id: string) => [...view.players, ...(view.mates ?? []), ...view.watchers].find((p) => p.id === id)?.name ?? 'Someone';
  const msLeft = Math.max(0, v.endsAt - serverNow());
  const left = Math.ceil(msLeft / 1000);
  const me = v.target === view.meId;
  const name = me ? 'you' : who(v.target);
  const host = view.meId === view.hostId;
  const count = (
    <p className="vote-count">
      <span>{`✅ ${v.yes} / ${v.needed} needed`}</span>
      <span className="vote-left">{`⏱ ${left}s`}</span>
    </p>
  );

  // everyone said yes: the host removes or keeps them
  if (v.awaitingHost) {
    const share = Math.min(1, msLeft / REMOVE_VOTE.approveMs);
    return (
      <div className="vote-banner" role="status">
        <p className="vote-title">{host ? `Remove ${name}?` : `Waiting for the host to remove ${name}`}</p>
        {count}
        <div className="vote-bar" aria-hidden>
          <span style={{ transform: `scaleX(${share})` }} />
        </div>
        {host && (
          <div className="vote-actions">
            <button className="btn small ghost" onClick={() => void actions.voteApprove(false)}>
              Keep
            </button>
            <button className="btn small danger" onClick={() => void actions.voteApprove(true)}>
              Remove
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="vote-banner" role="status">
      <p className="vote-title">{me ? 'A vote to remove you is running' : v.hostTarget ? `🗳️ Remove the host ${name}?` : `🗳️ Remove ${name}?`}</p>
      {count}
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
