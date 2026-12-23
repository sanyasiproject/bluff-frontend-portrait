import { useEffect, useRef, useState } from 'react';
import { RoomVoteContext } from '../../components/RemoveVote';
import { setMyCoins } from '../../coins/wallet';
import { BOMB_ARROWS, BOMB_INKS, type BombTask, type BombView } from '../../types';
import type { Auth } from '../../useAuth';
import { PREVIEW_IDS, previewActions, previewView } from '../previewKit';
import { BOMB_LOOKS } from './BombArt';
import { BombTable } from './BombTable';

// Dev only (?bombPreview=1): a local Bomb Pass against 3 bots (=2 for two players, =over for the podium, &n=2..8 seats).
// The fuse here is short so a BOOM comes quickly. Every seat has a different bomb design, worn by the bomb while they hold it
// (&look=1..3 turns which one is mine). &extra=1: I start on one heart and can pay to come back; &extra=other: Priya does, after 3 s
// (the offer needs its price, from a server or a kept copy of the settings)

/** the preview's setting, from the address the page opened with */
let query = '';
const arg = () => new URLSearchParams(query).get('bombPreview') ?? '1';
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]): T[] => a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

let taskId = 0;
/** a task and its answer index */
function makeTask(): [BombTask, number] {
  const kind = pick(['sum', 'bigger', 'colour', 'odd', 'count', 'arrow'] as const);
  const id = ++taskId;
  if (kind === 'sum') {
    const a = 3 + Math.floor(Math.random() * 10);
    const b = 2 + Math.floor(Math.random() * 9);
    const ans = a + b;
    const ch = shuffle([ans, ans + 1, ans - 2, ans + 3]).map(String);
    return [{ id, kind, prompt: `${a} + ${b}`, choices: ch }, ch.indexOf(String(ans))];
  }
  if (kind === 'bigger') {
    const a = 10 + Math.floor(Math.random() * 80);
    const b = a + 1 + Math.floor(Math.random() * 9);
    const ch = shuffle([a, b]).map(String);
    return [{ id, kind, prompt: 'bigger', choices: ch }, ch.indexOf(String(b))];
  }
  if (kind === 'colour') {
    const ink = pick(BOMB_INKS);
    const word = pick(BOMB_INKS.filter((i) => i !== ink)).toUpperCase();
    const ch = shuffle([...BOMB_INKS]);
    return [{ id, kind, prompt: 'ink', word, ink, choices: ch }, ch.indexOf(ink)];
  }
  if (kind === 'odd') {
    const ch = shuffle(['🍎', '🍎', '🍎', '🍌']);
    return [{ id, kind, prompt: 'odd', choices: ch }, ch.indexOf('🍌')];
  }
  if (kind === 'count') {
    const n = 3 + Math.floor(Math.random() * 7);
    const dots = Array.from({ length: n }, (_, i) => [0.12 + (i % 5) * 0.19, 0.25 + Math.floor(i / 5) * 0.5] as [number, number]);
    const ch = shuffle([n, n + 1, n - 1, n + 2]).map(String);
    return [{ id, kind, prompt: 'count', dots, choices: ch }, ch.indexOf(String(n))];
  }
  const arrow = pick(BOMB_ARROWS);
  return [{ id, kind, prompt: 'arrow', arrow, choices: [...BOMB_ARROWS] }, BOMB_ARROWS.indexOf(arrow)];
}

interface Sim {
  bv: BombView;
  answer: number;
  fuseAt: number;
  /** come back was used */
  back?: boolean;
}
/** &extra=1 / other: who can come back */
const backer = () => ({ '1': 'me', other: 'b1' })[new URLSearchParams(query).get('extra') ?? ''];

function startSim(): Sim {
  const n = Math.min(8, Math.max(2, Number(new URLSearchParams(query).get('n')) || (arg() === '2' ? 2 : 4)));
  const ids = PREVIEW_IDS.slice(0, n);
  const [task, answer] = makeTask();
  const now = Date.now();
  return {
    bv: { phase: 'play', startsAt: now, round: 1, speed: 'normal', maxHearts: 3, hearts: Object.fromEntries(ids.map((id) => [id, id === backer() ? 1 : 3])), holder: backer() ?? 'me', heat: 0, task, shakeUntil: 0, lastPass: null, lastBoom: null, nextAt: null, places: {}, now },
    answer,
    fuseAt: now + 9000,
  };
}

const nextAlive = (bv: BombView, from: string) => {
  const ids = Object.keys(bv.hearts);
  for (let k = 1; k <= ids.length; k++) {
    const id = ids[(ids.indexOf(from) + k) % ids.length];
    if (bv.hearts[id] > 0) return id;
  }
  return from;
};

function answer(s: Sim, by: string, choice: number): Sim {
  const now = Date.now();
  if (s.bv.holder !== by || s.bv.phase !== 'play' || now < s.bv.shakeUntil) return s;
  const [task, ans] = makeTask();
  if (choice !== s.answer) return { ...s, answer: ans, bv: { ...s.bv, task, shakeUntil: now + 800, now } };
  const to = nextAlive(s.bv, by);
  return { ...s, answer: ans, bv: { ...s.bv, task, holder: to, lastPass: { from: by, to, at: now, ms: 1200 }, now } };
}

/** paid: one heart back, and the next round soon */
function comeBack(s: Sim): Sim {
  const id = s.bv.comeback?.playerId;
  if (!id) return s;
  const now = Date.now();
  const places = { ...s.bv.places };
  delete places[id];
  return { ...s, back: true, bv: { ...s.bv, comeback: undefined, places, hearts: { ...s.bv.hearts, [id]: 1 }, nextAt: now + 2000, now } };
}

function tick(s: Sim): Sim {
  const now = Date.now();
  const bv = s.bv;
  if (bv.phase === 'play') {
    const left = s.fuseAt - now;
    const heat = (left < 1000 ? 3 : left < 2000 ? 2 : left < 3000 ? 1 : 0) as BombView['heat'];
    if (left > 0) return heat === bv.heat ? s : { ...s, bv: { ...bv, heat, now } };
    const id = bv.holder!;
    const hearts = { ...bv.hearts, [id]: bv.hearts[id] - 1 };
    const out = hearts[id] === 0;
    const alive = Object.keys(hearts).filter((p) => hearts[p] > 0);
    const places = { ...bv.places };
    if (out) places[id] = alive.length + 1;
    if (alive.length <= 1) places[alive[0]] = 1;
    const offer = out && !s.back && id === backer() && alive.length > 1;
    const nextAt = now + (offer ? 6000 : 3000);
    return { ...s, bv: { ...bv, ...(offer && { comeback: { playerId: id, until: nextAt - 700 } }), hearts, places, phase: alive.length <= 1 ? 'over' : 'boom', holder: null, task: null, heat: 0, lastBoom: { playerId: id, at: now, out }, nextAt, now } };
  }
  if (backer() === 'b1' && bv.comeback && now >= bv.comeback.until - 2300) return comeBack(s);
  if (bv.phase === 'boom' && bv.nextAt && now >= bv.nextAt) {
    const [task, answer] = makeTask();
    const holder = nextAlive(bv, bv.lastBoom!.playerId);
    return { answer, back: s.back, fuseAt: now + 6000 + Math.random() * 6000, bv: { ...bv, comeback: undefined, phase: 'play', round: bv.round + 1, holder, task, nextAt: null, now } };
  }
  return s;
}

export function BombPreview({ auth, query: q }: { auth: Auth; query: string }) {
  query = q;
  const [sim, setSim] = useState(startSim);
  const ref = useRef(sim);
  ref.current = sim;
  const over = arg() === 'over';
  useEffect(() => {
    const id = window.setInterval(() => setSim((s) => tick(s)), 100);
    return () => window.clearInterval(id);
  }, []);
  // bots answer after a moment, sometimes wrong
  useEffect(() => {
    const h = sim.bv.holder;
    if (over || !h || h === 'me' || sim.bv.phase !== 'play') return;
    // &extra=other: she keeps the first bomb until it goes off
    if (h === backer() && sim.bv.round === 1) return;
    const id = window.setTimeout(() => setSim((s) => answer(s, h, Math.random() < 0.15 ? (s.answer + 1) % (s.bv.task?.choices.length ?? 2) : s.answer)), 1100 + Math.random() * 1200);
    return () => window.clearTimeout(id);
  }, [sim.bv.holder, sim.bv.task?.id, sim.bv.phase]);

  const base = previewActions((m) => setSim((s) => answer(s, 'me', (m.move as { choice: number }).choice)));
  const actions = new Proxy(base, { get: (a, k) => (k === 'buyExtra' ? async () => (setSim(comeBack), true) : a[k as keyof typeof a]) });
  useEffect(() => void (backer() && setMyCoins(5000)), []);
  const bv: BombView = over ? { ...sim.bv, phase: 'over', holder: null, hearts: { me: 2, b1: 0, b2: 0, b3: 0 }, places: { me: 1, b2: 2, b1: 3, b3: 4 }, round: 7 } : sim.bv;
  const ended = bv.phase === 'over';
  const room = previewView('bomb', bv, Object.keys(bv.hearts), { hearts: 3, speed: 'normal' }, ended ? { places: bv.places } : null, bv.holder);
  const shift = Math.abs(Number(new URLSearchParams(q).get('look')) || 0);
  const mine = bv.comeback?.playerId === 'me';
  const view = { ...room, ...(mine && { extra: { kind: 'comeback' as const, ms: Math.max(0, bv.comeback!.until - Date.now()) } }), players: room.players.map((p, i) => ({ ...p, look: { bomb: BOMB_LOOKS[(i + shift) % BOMB_LOOKS.length] } })) };
  return (
    <RoomVoteContext.Provider value={{ view, actions }}>
      <BombTable view={view} actions={actions} bubbles={[]} auth={auth} />
    </RoomVoteContext.Provider>
  );
}
