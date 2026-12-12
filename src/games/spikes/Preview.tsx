import { useEffect, useRef, useState } from 'react';
import { GAME_LOOKS, type PluggedMove, type PublicPlayer, type RoomView } from '../../types';
import type { Auth } from '../../useAuth';
import type { Actions } from '../../useBluff';
import { SpikesTable } from './SpikesTable';
import { Arena, type Token } from './Arena';
import { reaches } from './geometry';
import { PARTY_COLORS } from '../../types';
import { accept, finished, IDS, start, tick, type Sim } from './sim';

// Dev only (?spikesPreview=1): a local Spike Attack against bots, no server needed.
// ?spikesPreview=6|8|10 (or &size=N) picks the arena, =fast the fast speed, =over shows the podium; &seed=N fixes the crates;
// &shift=N moves the crates N s into play (8 × 8 and up; default 40); =figs shows each little-person mood in one arena (&look=cat|robot|king|classic
// dresses them all alike, else each wears the next look); in a game each seat wears the next look, so all four are on show

const NAMES = ['Ravi', 'Asha', 'Bina', 'Meera'];
/** the server's views go out at most this often */
const PUSH_MS = 80;
/** the figure looks, in unlock order */
const FIGS = GAME_LOOKS.spikes?.[0].looks.map((l) => l.id) ?? [];
const player = (id: string, name: string, bot: boolean, look?: string): PublicPlayer =>
  ({ id, name, avatar: null, back: 'classic', table: 'classic', cardCount: 0, handValue: null, connected: true, place: null, registered: true, coins: 5000, username: null, level: 20, bot, ready: true, saza: null, look: look ? { player: look } : undefined }) as PublicPlayer;

export function SpikesPreview({ auth }: { auth: Auth }) {
  if (new URLSearchParams(location.search).get('spikesPreview') === 'figs') return <FigGallery />;
  return <SpikesGame auth={auth} />;
}

/** dev: idle, running, scared, hit and out side by side */
function FigGallery() {
  const q = new URLSearchParams(location.search);
  const n = Number(q.get('size') ?? 5) || 5;
  const base = { initial: 'A', lives: 3, me: false, ghost: false, safe: false, hits: 0, danger: null, moving: false, face: 1 };
  let k = 0;
  const t = (id: string, x: number, y: number, seat: number, more: Partial<Token>): Token => ({ ...base, id, x, y, seat, color: PARTY_COLORS[seat % 4], name: id, look: q.get('look') ?? FIGS[++k % FIGS.length], ...more });
  const tokens = [
    t('Idle', 1, 1, 0, { me: true }),
    t('Run', 2.5, 1, 1, { moving: true, speed: 1 }),
    t('Left', 4, 1, 2, { moving: true, speed: 0.4, face: -1 }),
    t('Scared', 1, 3, 3, { scared: true }),
    t('Hit', 2.5, 3, 0, { safe: true, hits: 1, lives: 2 }),
    t('Out', 4, 3, 1, { ghost: true, lives: 0 }),
  ];
  return (
    <main className="table ar-table sp-table">
      <div className="sp-play">
        <div className="sp-stage">
          <Arena size={n} now={0} boxes={[[2, 4]]} reach={reaches(n, [[2, 4]])} warnings={[]} strikes={[]} tokens={tokens} />
        </div>
      </div>
    </main>
  );
}

function SpikesGame({ auth }: { auth: Auth }) {
  const q = new URLSearchParams(location.search);
  const arg = q.get('spikesPreview') ?? '';
  const seed = q.has('seed') ? Number(q.get('seed')) : undefined;
  const asked = Number(q.get('size') ?? arg);
  const size = [6, 8, 10].includes(asked) ? asked : 5;
  const shiftMs = q.has('shift') ? Number(q.get('shift')) * 1000 : undefined;
  const [sim, setSim] = useState<Sim>(() => (arg === 'over' ? finished(size) : start(size, arg === 'fast', seed, shiftMs)));
  const ref = useRef(sim);
  ref.current = sim;

  useEffect(() => {
    const t = window.setInterval(() => setSim((s) => tick(s, PUSH_MS)), PUSH_MS);
    return () => window.clearInterval(t);
  }, []);

  const actions = new Proxy({} as Actions, {
    get: (_, key) =>
      key === 'gameMove' || key === 'gameMoveQuiet'
        ? async (m: PluggedMove) => {
            if (m.kind !== 'spikes') return false;
            const { x, y } = m.move;
            // a little network lag before the server sees it
            window.setTimeout(() => setSim((s) => (s.sp.phase === 'play' && s.sp.lives.me > 0 ? accept(s, 'me', [x, y], Date.now()) : s)), 60);
            return true;
          }
        : key === 'rematch'
          ? async () => setSim(start(size, arg === 'fast', seed, shiftMs))
          : async () => null,
  });
  const players = IDS.map((id, i) => player(id, NAMES[i], i > 0, FIGS[(i + 1) % FIGS.length]));
  const over = sim.sp.phase === 'over';
  const winners = over ? IDS.filter((id) => sim.sp.places[id] === 1) : [];
  const view = {
    code: 'SPIKE', meId: 'me', hostId: 'me', phase: over ? 'over' : 'playing', players, watchers: [], leftPlayers: [], turnId: null, turnMsLeft: null,
    config: { game: 'spikes', stake: 0, opts: { size, speed: arg === 'fast' ? 'fast' : 'normal' }, turnTimer: false, voice: false, teams: false },
    watchRequests: [], winnerIds: winners, loserIds: over ? IDS.filter((id) => !winners.includes(id)) : [], teams: null, slots: null, swapAsks: [], coinResults: null, stopped: false, awards: [],
    plugged: { kind: 'spikes', spikes: sim.sp }, crazy7: null, rang: null, hand: [], pileCount: 0, pileTopBy: [], passedIds: [], endedEarly: false,
  } as unknown as RoomView;
  return <SpikesTable view={view} actions={actions} bubbles={[]} auth={auth} />;
}
