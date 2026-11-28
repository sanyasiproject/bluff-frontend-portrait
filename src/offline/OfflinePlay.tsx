import { Suspense, useMemo } from 'react';
import { GAME_UI } from '../games/registry';
import { Toasts } from '../components/Toasts';
import { ErrorBoundary } from '../components/ErrorBoundary';
import type { Auth } from '../useAuth';
import { OfflineContext } from './context';
import type { LocalRoom } from './localRoom';
import { PassBanner } from './PassBanner';
import { useLocalRoom, type LocalHooks } from './useLocalRoom';

// One offline game on this phone: the game's own online table, fed by the local room

export function OfflinePlay({ room, auth, hooks }: { room: LocalRoom; auth: Auth; hooks: LocalHooks }) {
  const { view, actions, notes, passTo, clearPass } = useLocalRoom(room, hooks);
  const { Table } = GAME_UI[room.setup.game];
  const people = room.people();
  const orientSeat = room.setup.game === 'chess' && !room.setup.flipBoard ? (people[0]?.id ?? null) : null;
  const ctx = useMemo(() => ({ orientSeat }), [orientSeat]);
  const passSeat = passTo ? room.setup.seats.find((s) => s.id === passTo.id) : undefined;

  return (
    <OfflineContext.Provider value={ctx}>
      <div className="off-play">
        <ErrorBoundary where="offline" resetKey={room.setup.game} onHome={hooks.onLeave}>
          <Suspense fallback={<main className="screen center-screen">Setting up the board…</main>}>
            <Table view={view} actions={actions} bubbles={[]} auth={auth} />
          </Suspense>
        </ErrorBoundary>
        {passSeat && !room.over() && <PassBanner key={passTo!.key} name={passSeat.name} color={passSeat.color} onDone={clearPass} />}
        <Toasts notes={notes} />
      </div>
    </OfflineContext.Provider>
  );
}
