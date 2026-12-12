// Dev only: Navakankari on a fake room with a tiny engine and a random bot (mount it with mountNavaPreview; ?navaPreview=1|mid|fly|take|btake|over&flying=0&two=1&pause=1&looks=shell,gem);
// Light (me) and Dark (the bot) wear the designs in &looks (default Seep and Gem); ?navaPreview=looks shows every design
import '../../styles/nava.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GAME_LOOKS, NAVA_GOTIS, NAVA_POINTS, NAVA_QUIET_LIMIT, navaMillsAt, navaMoves, navaRemovable, type NavaMoveInput, type NavaView, type PluggedMove, type PublicPlayer, type RoomView } from '../../types';
import type { Actions } from '../../useBluff';
import type { Auth } from '../../useAuth';
import { TutorialPage } from '../../components/tutorial/TutorialPage';
import { NavaCoin, NavaDefs } from './NavaArt';
import { NavaTable } from './NavaTable';

const IDS = ['me', 'b1'];

/** the legal choices for whoever moves now */
function withLegal(v: NavaView): NavaView {
  if (!v.turnId || v.end) return { ...v, legal: { place: [], move: [], remove: [] } };
  const s = IDS.indexOf(v.turnId);
  if (v.step === 'remove') return { ...v, legal: { place: [], move: [], remove: navaRemovable(v.cells, 1 - s) } };
  if (v.phase === 'place') return { ...v, legal: { place: v.cells.flatMap((c, i) => (c < 0 ? [i] : [])), move: [], remove: [] } };
  const fly = v.flying && v.onBoard[v.turnId] === 3;
  return { ...v, legal: { place: [], move: navaMoves(v.cells, s, fly), remove: [] } };
}

function finish(v: NavaView, winner: string | null, end: NavaView['end']): NavaView {
  const places = Object.fromEntries(IDS.map((id) => [id, !winner || id === winner ? 1 : 2]));
  return { ...v, turnId: null, phase: 'over', end, winner, draw: !winner, places, legal: { place: [], move: [], remove: [] } };
}

function play(v0: NavaView, m: NavaMoveInput, two: boolean): NavaView {
  const who = v0.turnId!;
  const s = IDS.indexOf(who);
  const other = IDS[1 - s];
  const cells = v0.cells.slice();
  const v: NavaView = { ...v0, cells, inHand: { ...v0.inHand }, onBoard: { ...v0.onBoard }, taken: { ...v0.taken }, moves: v0.moves + 1 };
  const seq = (v0.last?.seq ?? 0) + 1;
  if (m.type === 'resign') return finish(v, other, 'resign');
  if (m.type === 'remove') {
    cells[m.at] = -1;
    v.onBoard[other]--;
    v.taken[who]++;
    v.quiet = 0;
    v.last = { seq, playerId: who, type: 'remove', from: null, to: m.at, mills: 0, auto: false };
    if (v.onBoard[other] + v.inHand[other] < 3) return finish(v, who, 'two');
    v.removeLeft--;
    if (v.removeLeft > 0 && navaRemovable(cells, 1 - s).length) return withLegal(v);
  } else {
    const to = m.to;
    const from = m.type === 'move' ? m.from : null;
    if (from !== null) cells[from] = -1;
    else {
      v.inHand[who]--;
      v.onBoard[who]++;
    }
    cells[to] = s;
    if (v.phase === 'move') v.quiet++;
    const mills = navaMillsAt(cells, to).length;
    v.last = { seq, playerId: who, type: m.type === 'place' ? 'place' : 'move', from, to, mills, auto: false };
    if (mills && navaRemovable(cells, 1 - s).length) return withLegal({ ...v, step: 'remove', removeLeft: two ? Math.min(2, mills) : 1 });
  }
  v.step = 'play';
  v.removeLeft = 0;
  v.turnId = other;
  if (v.phase === 'place' && v.inHand[IDS[0]] === 0 && v.inHand[IDS[1]] === 0) v.phase = 'move';
  if (v.quiet >= NAVA_QUIET_LIMIT) return finish(v, null, 'quiet');
  const next = withLegal(v);
  if (next.phase === 'move' && !next.legal.move.length) return finish(next, who, 'blocked');
  return next;
}

/** a bot step: any legal choice */
function botStep(v: NavaView): NavaMoveInput {
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  if (v.legal.remove.length) return { type: 'remove', at: pick(v.legal.remove) };
  if (v.legal.place.length) return { type: 'place', to: pick(v.legal.place) };
  const [from, to] = pick(v.legal.move);
  return { type: 'move', from, to };
}

function start(mode: string, flying: boolean): NavaView {
  const cells = Array<number>(NAVA_POINTS).fill(-1);
  let v: NavaView = withLegal({
    cells, seats: IDS, starter: 'me', turnId: 'me', phase: 'place', step: 'play', removeLeft: 0,
    inHand: { me: NAVA_GOTIS, b1: NAVA_GOTIS }, onBoard: { me: 0, b1: 0 }, flying,
    legal: { place: [], move: [], remove: [] }, quiet: 0, quietLimit: NAVA_QUIET_LIMIT, moves: 0, last: null,
    taken: { me: 0, b1: 0 }, winner: null, draw: false, end: null, places: {},
  });
  if (mode === 'mid' || mode === 'fly' || mode === 'over') {
    for (let i = 0; i < 400 && v.turnId && (v.phase === 'place' || v.step === 'remove' || v.turnId !== 'me'); i++) v = play(v, botStep(v), false);
  }
  if (mode === 'fly' && v.turnId) {
    // thin my gotis to 3 so I can fly
    const mine = v.cells.flatMap((c, i) => (c === 0 ? [i] : [])).slice(3);
    const c2 = v.cells.slice();
    for (const p of mine) c2[p] = -1;
    v = withLegal({ ...v, cells: c2, onBoard: { ...v.onBoard, me: 3 } });
  }
  if (mode === 'take') {
    const c2 = cells.slice();
    [0, 1, 9, 17, 20].forEach((p) => (c2[p] = 0));
    [4, 5, 6, 12, 22].forEach((p) => (c2[p] = 1));
    v = withLegal({ ...v, cells: c2, inHand: { me: 4, b1: 4 }, onBoard: { me: 5, b1: 5 }, step: 'remove', removeLeft: 1, last: { seq: 9, playerId: 'me', type: 'place', from: null, to: 2, mills: 1, auto: false } });
    v.cells[2] = 0;
    v.onBoard.me = 6;
    v.inHand.me = 3;
    v = withLegal(v);
  }
  if (mode === 'btake') {
    // the bot just made a line and is taking one of mine
    const c2 = cells.slice();
    [16, 17, 18, 9, 5].forEach((p) => (c2[p] = 0));
    [2, 3, 4, 12, 22].forEach((p) => (c2[p] = 1));
    v = { ...v, cells: c2, inHand: { me: 4, b1: 4 }, onBoard: { me: 5, b1: 5 }, turnId: 'b1', step: 'remove', removeLeft: 1, last: { seq: 9, playerId: 'b1', type: 'place', from: null, to: 3, mills: 1, auto: false } };
    v = withLegal(v);
  }
  if (mode === 'over' && v.turnId) v = finish({ ...v, taken: { me: 7, b1: 3 } }, 'me', 'two');
  return v;
}

const player = (id: string, name: string, bot: boolean) => ({ id, name, avatar: null, connected: true, bot, level: 5, registered: !bot, ready: true }) as unknown as PublicPlayer;

/** the seats' designs from &looks=light,dark (default Seep and Gem) */
const previewLooks = (): string[] => {
  const q = (new URLSearchParams(location.search).get('looks') ?? '').split(',');
  return [q[0] || 'shell', q[1] || 'gem'];
};

/** every design: Light and Dark at board size, then at tray size */
function NavaLooksSheet() {
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'auto', padding: 16, display: 'flex', flexWrap: 'wrap', gap: 18, alignContent: 'flex-start', background: '#3b1a10', color: '#fff', font: '14px system-ui' }}>
      <NavaDefs />
      {(GAME_LOOKS.nava?.[0].looks ?? []).map((l) => (
        <div key={l.id} style={{ display: 'grid', gap: 8, justifyItems: 'center', padding: 10, borderRadius: 12, background: '#7a4a24' }}>
          <b>{`${l.emoji} ${l.name} · level ${l.level}`}</b>
          <div style={{ display: 'flex', gap: 8 }}>
            {[0, 1].map((seat) => (
              <span key={seat} style={{ width: 40, height: 40 }}>
                <NavaCoin seat={seat} look={l.id} />
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[0, 1].map((seat) => (
              <span key={seat} style={{ width: 16, height: 16 }}>
                <NavaCoin seat={seat} look={l.id} />
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function NavaPreview() {
  return new URLSearchParams(location.search).get('navaPreview') === 'looks' ? <NavaLooksSheet /> : <NavaGame />;
}

function NavaGame() {
  const q = new URLSearchParams(location.search);
  const mode = q.get('navaPreview') ?? '1';
  const flying = q.get('flying') !== '0';
  const two = q.get('two') === '1';
  const [v, setV] = useState<NavaView>(() => start(mode, flying));
  const ref = useRef(v);
  ref.current = v;

  useEffect(() => {
    if (!v.turnId || v.turnId === 'me' || q.has('pause')) return;
    const t = window.setTimeout(() => setV((s) => (s.turnId && s.turnId !== 'me' ? play(s, botStep(s), two) : s)), 900);
    return () => window.clearTimeout(t);
  }, [v.last?.seq, v.turnId, v.step]);

  const actions = useMemo(
    () =>
      new Proxy({} as Actions, {
        get: (_, key) =>
          key === 'gameMove'
            ? async (m: PluggedMove) => {
                const s = ref.current;
                if (m.kind !== 'nava') return false;
                if (m.move.type === 'resign') return setV(finish(s, 'b1', 'resign')), true;
                if (s.turnId !== 'me') return false;
                setV(play(s, m.move, two));
                return true;
              }
            : async () => null,
      }),
    [],
  );
  const over = !!v.end;
  const view = {
    code: 'NAVA', meId: 'me', hostId: 'me', phase: over ? 'over' : 'playing',
    players: [player('me', 'Ravi', false), player('b1', 'Pinky', true)].map((p, i) => ({ ...p, look: { gotis: previewLooks()[i] } })), watchers: [], leftPlayers: [], turnId: v.turnId, turnMsLeft: null,
    config: { game: 'nava', stake: 0, opts: { flying, doubleMill: two ? 2 : 1 }, turnTimer: false, voice: false, teams: false },
    watchRequests: [], winnerIds: over && v.winner ? [v.winner] : [], loserIds: over && v.winner ? IDS.filter((id) => id !== v.winner) : [],
    teams: null, slots: null, swapAsks: [], coinResults: null, stopped: false, awards: [], plugged: { kind: 'nava', nava: v },
  } as unknown as RoomView;
  return <NavaTable view={view} actions={actions} bubbles={[]} auth={{ user: null, token: null, checking: false } as unknown as Auth} />;
}

/** dev harness: the preview straight into an element, no app shell */
export function mountNavaPreview(el: HTMLElement) {
  createRoot(el).render(<NavaPreview />);
}

/** dev harness: the How to play sheet on its own */
export function mountNavaRules(el: HTMLElement) {
  createRoot(el).render(<TutorialPage game="nava" onDone={() => {}} onClose={() => {}} />);
}
