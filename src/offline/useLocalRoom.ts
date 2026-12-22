import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PluggedMove } from '../types';
import type { Actions, Note } from '../useBluff';
import type { LocalRoom } from './localRoom';

// Runs a local room: ticks its game, saves it, and gives the tables actions that play on this phone

/** what the offline screen does for the room-level buttons */
export interface LocalHooks {
  onPlayAgain: () => void;
  onChangePlayers: () => void;
  onLeave: () => void;
  /** after every change: keep the game on the phone */
  onChanged: (room: LocalRoom) => void;
}

const TICK_MS = 100;
let noteSeq = 0;

export function useLocalRoom(room: LocalRoom, hooks: LocalHooks) {
  const [, setVersion] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  /** the person the phone was just passed to, for the banner */
  const [passTo, setPassTo] = useState<{ id: string; key: number } | null>(() => (room.people().length > 1 && !room.over() && room.engine.turnId() === room.meId ? { id: room.meId, key: 0 } : null));
  const hooksRef = useRef(hooks);
  hooksRef.current = hooks;

  const note = useCallback((kind: Note['kind'], text: string) => setNotes((n) => [...n.slice(-3), { key: ++noteSeq, kind, text, at: Date.now() }]), []);

  /** after any change: face the next person, redraw, save */
  const changed = useCallback(() => {
    for (const l of room.engine.drainLines()) note(l.kind, l.text);
    const before = room.meId;
    if (room.face() && room.people().length > 1 && before !== room.meId) setPassTo({ id: room.meId, key: ++noteSeq });
    setVersion((v) => v + 1);
    hooksRef.current.onChanged(room);
  }, [room, note]);

  useEffect(() => {
    changed();
    const t = window.setInterval(() => {
      if (room.over()) return;
      let moved = false;
      try {
        moved = room.engine.tick(Date.now());
      } catch (err) {
        note('error', err instanceof Error ? err.message : 'Something went wrong');
      }
      if (moved) changed();
    }, TICK_MS);
    return () => window.clearInterval(t);
  }, [room, changed, note]);

  // going to the background or closing saves again: a chess clock runs between moves
  useEffect(() => {
    const save = () => hooksRef.current.onChanged(room);
    const hide = () => document.visibilityState === 'hidden' && save();
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [room]);

  // old toasts fade on their own in Toasts; drop them from the list after a while
  useEffect(() => {
    if (!notes.length) return;
    const t = window.setTimeout(() => setNotes((n) => n.filter((x) => Date.now() - x.at < 5000)), 5200);
    return () => window.clearTimeout(t);
  }, [notes]);

  const actions = useMemo(() => {
    const play = (m: PluggedMove): string | null => {
      try {
        room.move(m);
        changed();
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : 'Something went wrong';
      }
    };
    const own: Partial<Record<keyof Actions, unknown>> = {
      gameMove: async (m: PluggedMove) => {
        const err = play(m);
        if (err) note('error', err);
        return !err;
      },
      gameMoveQuiet: async (m: PluggedMove) => play(m) === null,
      gameMoveTry: async (m: PluggedMove) => play(m),
      rematch: async () => hooksRef.current.onPlayAgain(),
      // the menu's Stop mid-game; Change players once it is over
      toLobby: async () => {
        if (room.over()) return hooksRef.current.onChangePlayers();
        room.stopped = true;
        changed();
      },
      endGame: async () => {
        room.stopped = true;
        changed();
      },
      leave: async () => hooksRef.current.onLeave(),
      goHome: () => hooksRef.current.onLeave(),
      toast: (text: string) => note('info', text),
      ludoLook: () => undefined,
      dropFlyer: () => undefined,
      clearNudge: () => undefined,
      clearLost: () => undefined,
      dismissInvite: () => undefined,
    };
    // anything that needs a server (chat, throws, invites) quietly does nothing
    return new Proxy({} as Actions, { get: (_, key) => (key in own ? own[key as keyof Actions] : async () => null) });
  }, [room, changed, note]);

  return { view: room.view(), actions, notes, passTo, clearPass: () => setPassTo(null) };
}
