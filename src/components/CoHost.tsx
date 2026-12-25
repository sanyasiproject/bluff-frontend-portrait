import type { ReactNode } from 'react';
import { BOT_LEVEL_NAMES, COHOST, COHOST_TEXT, isPlugged, type RoomView } from '../types';
import type { Actions } from '../useBluff';

// 🎮 The co-host: one person the host picked who may choose the game and its rules in the lobby (never the stake, bets, bots' level, voice, Start or other people)

/** am I the co-host here (and not the host) */
export const coHostMe = (view: RoomView): boolean => !!view.coHostId && view.coHostId === view.meId && view.meId !== view.hostId;

/** the mark on the co-host's row, where the host has "Host" */
export function CoHostTag({ view, id }: { view: RoomView; id: string }) {
  if (!view.coHostId || id !== view.coHostId || id === view.hostId) return null;
  return <span className="tag cohost-tag">{`${COHOST.icon} ${COHOST.name}`}</span>;
}

/** a person's sheet in the lobby: the host gives the role or takes it back; the co-host passes it on or stops. boxed: with its own line above, outside the host's tools */
export function CoHostButton({ view, actions, person, boxed, onDone }: { view: RoomView; actions: Actions; person: { id: string; name: string; bot?: boolean }; boxed?: boolean; onDone: () => void }) {
  // never for bots, never in a cup's match room
  if (view.cupMatch || person.bot) return null;
  const host = view.meId === view.hostId;
  if (!host && !coHostMe(view)) return null;
  const set = (memberId: string | null) => {
    onDone();
    void actions.setCoHost(memberId);
  };
  let button: ReactNode = null;
  if (host) {
    if (person.id === view.meId) return null;
    button =
      person.id === view.coHostId ? (
        <button className="btn block" onClick={() => set(null)}>
          Take co-host back
        </button>
      ) : (
        <button className="btn block cohost-btn" onClick={() => set(person.id)}>
          <span>{`${COHOST.icon} Make co-host`}</span>
          <small>Can pick the game and its rules</small>
        </button>
      );
  } else if (person.id === view.meId) {
    button = (
      <button className="btn block" onClick={() => set(null)}>
        Stop being co-host
      </button>
    );
  } else if (person.id !== view.hostId) {
    button = (
      <button className="btn block" onClick={() => set(person.id)}>
        {`Pass co-host to ${person.name}`}
      </button>
    );
  }
  if (!button) return null;
  return boxed ? <div className="host-tools cohost-tools">{button}</div> : button;
}

/** the co-host's line over the game picker, and the host-only settings as every other player sees them */
export function CoHostNote({ view, voiceOn }: { view: RoomView; /** false: an admin has live voice off for the whole app */ voiceOn: boolean }) {
  if (!coHostMe(view)) return null;
  const c = view.config;
  const cards = c.game === 'crazy7' || c.game === 'rang';
  // the same chips as the players' summary: bots' level (chess shows its own, Crazy 7 and Rang have none), Bluff's bets, voice off
  const bots = view.players.some((p) => p.bot) && !cards && c.game !== 'chess';
  const bets = c.bets && !cards && !isPlugged(c.game);
  const noVoice = c.voice === false || !voiceOn;
  return (
    <section className="panel cohost-note">
      <p className="cohost-line">{`${COHOST.icon} You are the co-host: you can pick the game and its rules`}</p>
      {(bots || bets || noVoice) && (
        <div className="summary-chips">
          {bots && <span>🤖 {BOT_LEVEL_NAMES[c.botLevel ?? 'expert']} bots</span>}
          {bets && <span>🎲 Bets on calls</span>}
          {noVoice && <span>🔇 No voice</span>}
        </div>
      )}
      <p className="muted small">{COHOST_TEXT.locked}</p>
    </section>
  );
}
