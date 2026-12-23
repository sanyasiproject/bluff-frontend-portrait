import { useEffect, useRef, useState } from 'react';
import { RoomVoteContext } from '../../components/RemoveVote';
import { setMyCoins } from '../../coins/wallet';
import { type DartsView, type PluggedMove, type PublicPlayer, type RoomView } from '../../types';
import type { Auth } from '../../useAuth';
import type { Actions } from '../../useBluff';
import { DartsTable } from './DartsTable';
import { FLIGHT_LOOKS } from './flights';
import { PREVIEW_NAMES } from '../previewKit';
import { bullOffDone, bullOffView, IDS, settleBullOff, startQuery, startView, throwDart } from './fakeDarts';

// Dev only (?dartsPreview=1): a local Darts game against 3 bots (&n=2..8 seats), no server, with rounds, waiting and bull-offs (fakeDarts.ts);
// &darts=1|2|3 darts a turn (default 1). ?dartsPreview=bulloff: a bull-off in progress, my dart decides it. ?dartsPreview=over: the podium.
// window.dartsLeft = 40 sets my points left, to try checkouts and busts. Every seat throws a different flight design
// (&look=1..3 turns which one is mine). &extra=1: I can pay to throw my last dart again, once (needs its price, from a server or a kept copy of the settings)

/** a finished bull-off picture stays this long before it settles (the server's hold) */
const SETTLE_MS = 1600;
/** &extra=1: my finished turn stays this long, as the server's does after a poor dart */
const AGAIN_MS = 4000;
const player = (id: string, name: string, bot: boolean): PublicPlayer =>
  ({
    id,
    name,
    avatar: null,
    back: 'classic',
    table: 'classic',
    cardCount: 0,
    handValue: null,
    connected: true,
    place: null,
    registered: true,
    coins: 5000,
    username: null,
    level: 20,
    bot,
    ready: true,
    saza: null,
  }) as PublicPlayer;

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

/** my next dart starts from window.dartsLeft when set */
function withTestLeft(dv: DartsView): DartsView {
  const w = window as unknown as { dartsLeft?: number };
  if (w.dartsLeft === undefined || dv.turnId !== 'me' || dv.bullOff) return dv;
  const left = w.dartsLeft;
  delete w.dartsLeft;
  return { ...dv, left: { ...dv.left, me: left }, turnStart: left };
}

/** a bot aims at treble 20, or at what finishes it */
function botAim(left: number): [number, number] {
  if (left === 50) return [0, 0];
  const t20: [number, number] = [0, 0.605];
  if (left > 60) return t20;
  return [0.3 * gauss(), 0.4 + 0.2 * Math.random()];
}

export function DartsPreview({ auth }: { auth: Auth }) {
  const q = startQuery();
  const mode = q.get('dartsPreview');
  const perTurn = Math.max(1, Math.min(3, Number(q.get('darts')) || 1));
  const [dv, setDv] = useState(() => (mode === 'bulloff' ? bullOffView() : startView(perTurn)));
  const ref = useRef(dv);
  ref.current = dv;
  const over = mode === 'over';
  // &extra=1: my last dart and the table before it. held: it ended my turn, so the next one waits
  const canPay = q.get('extra') === '1';
  const [undo, setUndo] = useState<{ before: DartsView; held: DartsView | null; at: number } | null>(null);
  const [used, setUsed] = useState(false);
  useEffect(() => void (canPay && setMyCoins(5000)), []);
  const throwMine = (x: number, y: number) => {
    const before = withTestLeft(ref.current);
    const next = throwDart(before, x, y);
    const ended = next.turnId !== 'me';
    if (!canPay || used || before.bullOff || next.left.me === 0) return setDv(next);
    setUndo({ before, held: ended ? next : null, at: Date.now() });
    setDv(ended ? { ...before, left: next.left, last: next.last, thrown: [...before.thrown, next.last!] } : next);
  };
  const throwAgain = () => {
    if (!undo) return;
    setUsed(true);
    setUndo(null);
    // the dart's number goes on, as on the server
    setDv({ ...undo.before, last: null });
  };
  useEffect(() => {
    if (!undo?.held) return;
    const t = window.setTimeout(() => (setDv(undo.held!), setUndo(null)), AGAIN_MS);
    return () => window.clearTimeout(t);
  }, [undo]);

  useEffect(() => {
    if (over || !dv.turnId) return;
    // a finished bull-off settles after the server's hold
    if (bullOffDone(dv)) {
      const t = window.setTimeout(() => setDv((v) => settleBullOff(v)), SETTLE_MS);
      return () => window.clearTimeout(t);
    }
    if (dv.turnId === 'me') return;
    const t = window.setTimeout(() => {
      const v = ref.current;
      const [x, y] = v.bullOff ? [0, 0] : botAim(v.left[v.turnId!]);
      setDv(throwDart(v, x + gauss() * 0.14, y + gauss() * 0.14));
    }, 1100);
    return () => window.clearTimeout(t);
  }, [dv]);

  const actions = new Proxy({} as Actions, {
    get: (_, key) =>
      key === 'buyExtra'
        ? async () => (throwAgain(), true)
        : key === 'gameMove'
        ? async (m: PluggedMove) => {
            if (ref.current.turnId === 'me' && m.kind === 'darts' && !undo?.held && !bullOffDone(ref.current)) throwMine(m.move.x, m.move.y);
            return true;
          }
        : async () => null,
  });
  const shift = Math.abs(Number(q.get('look')) || 0);
  const players = IDS.map((id, i) => player(id, PREVIEW_NAMES[i], id !== 'me')).map((p, i) => ({ ...p, look: { flights: FLIGHT_LOOKS[(i + shift) % FLIGHT_LOOKS.length] } }));
  const finished = over || (dv.turnId === null && dv.last !== null);
  const shown: DartsView = over
    ? {
        ...dv,
        turnId: null,
        left: Object.fromEntries(IDS.map((id, i) => [id, [0, 37, 0, 112][i] ?? 40 + i * 11])),
        places: { me: 1, b2: 2 },
      }
    : dv;
  const places = shown.places;
  if (finished) players.forEach((p) => (p.place = places[p.id] ?? 4));
  const winner = Object.keys(places).find((id) => places[id] === 1);
  const view = {
    code: 'DARTS',
    meId: 'me',
    ...(undo && dv.turnId === 'me' && { extra: { kind: 'rethrow', ms: undo.held ? Math.max(0, undo.at + AGAIN_MS - 700 - Date.now()) : null } }),
    hostId: 'me',
    phase: finished ? 'over' : 'playing',
    players,
    watchers: [],
    leftPlayers: [],
    turnId: shown.turnId,
    turnMsLeft: null,
    config: {
      game: 'darts',
      stake: 500,
      opts: { start: 301, darts: shown.perTurn },
      turnTimer: false,
      voice: false,
      teams: false,
    },
    watchRequests: [],
    winnerIds: finished && winner ? [winner] : [],
    loserIds: finished ? IDS.filter((id) => id !== winner) : [],
    teams: null,
    slots: null,
    swapAsks: [],
    coinResults: null,
    stopped: false,
    awards: [],
    plugged: { kind: 'darts', darts: shown },
    crazy7: null,
    rang: null,
    hand: [],
    pileCount: 0,
    pileTopBy: [],
    passedIds: [],
    endedEarly: false,
  } as unknown as RoomView;
  return (
    <RoomVoteContext.Provider value={{ view, actions }}>
      <DartsTable view={view} actions={actions} bubbles={[]} auth={auth} />
    </RoomVoteContext.Provider>
  );
}
