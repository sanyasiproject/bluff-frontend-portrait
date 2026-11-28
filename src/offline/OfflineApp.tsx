import { useEffect, useState } from 'react';
import type { Auth } from '../useAuth';
import { createEngine, restoreEngine } from './engineBridge';
import { stopChessBots } from './chessBot';
import { LocalRoom } from './localRoom';
import { OfflinePlay } from './OfflinePlay';
import { defaultSetup, loadGame, loadSetup, markOpen, saveGame, saveSetup } from './save';
import { OfflineSetupScreen } from './Setup';
import type { OfflineSetup } from './setupTypes';
import '../styles/offline.css';

// 📴 Play offline: setup, then the game on this phone; the game in progress is kept so closing the app resumes it

/** a saved game played back, or null when it can't be */
async function resumeRoom(): Promise<LocalRoom | null> {
  const saved = loadGame();
  if (!saved) return null;
  try {
    const engine = await restoreEngine(saved.setup, saved.state);
    if (!engine.over()) return new LocalRoom(saved.setup, engine);
  } catch (err) {
    console.warn('[offline] saved game could not resume', err);
  }
  saveGame(null);
  return null;
}

export function OfflineApp({ auth, resume, onExit, onPlaying }: { auth: Auth; resume: boolean; onExit: () => void; onPlaying: (on: boolean) => void }) {
  const [room, setRoom] = useState<LocalRoom | null>(null);
  /** a saved game playing back */
  const [loading, setLoading] = useState(resume && loadGame() !== null);
  const [setup, setSetup] = useState<OfflineSetup>(() => loadSetup() ?? defaultSetup('ludo', [auth.user?.displayName ?? 'Player 1']));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    markOpen(true);
    if (loading) void resume_();
    return () => stopChessBots();
  }, []);
  // the app drops the night chrome while a table is up
  useEffect(() => onPlaying(room !== null), [room !== null]);

  async function resume_() {
    setLoading(true);
    const r = await resumeRoom();
    setLoading(false);
    if (r) setRoom(r);
    else setError('That game could not be resumed');
  }

  const exit = () => {
    markOpen(false);
    onExit();
  };

  const start = (s: OfflineSetup) => {
    try {
      setError(null);
      saveSetup(s);
      setSetup(s);
      setRoom(new LocalRoom(s, createEngine(s)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'This game could not start');
    }
  };

  if (loading) return <main className="screen center-screen">Loading your game…</main>;
  if (!room) {
    const saved = loadGame();
    return (
      <>
        <OfflineSetupScreen
          key={setup.game + setup.seats.length}
          initial={setup}
          resume={saved?.setup ?? null}
          onStart={start}
          onResume={() => void resume_()}
          onBack={exit}
        />
        {error && (
          <p className="off-error" role="alert">
            {error}
          </p>
        )}
      </>
    );
  }

  return (
    <OfflinePlay
      key={room.key}
      room={room}
      auth={auth}
      hooks={{
        onPlayAgain: () => start(room.setup),
        onChangePlayers: () => {
          saveGame(null);
          setRoom(null);
        },
        // home keeps the game: Home and this screen offer Resume
        onLeave: exit,
        onChanged: (r) => {
          if (r.over()) return saveGame(null);
          const state = r.engine.save();
          if (state !== null) saveGame({ setup: r.setup, state, at: Date.now() });
        },
      }}
    />
  );
}
