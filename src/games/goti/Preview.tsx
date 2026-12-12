// Dev only (not wired to a URL; mount with mountGotiPreview): Goti Kood on a fake room, a tiny classic rule engine and a random bot; ?gotiPreview=rules shows the rules;
// White (me) and Black (the bot) wear the designs in &looks=white,black (default Gem and Raja); ?gotiPreview=looks shows every design
import '../../styles/goti.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GAME_LOOKS, gotiStartCells, type GotiMoveInput, type GotiPiece, type GotiSide, type GotiView, type PluggedMove, type PublicPlayer, type RoomView } from '../../types';
import type { Auth } from '../../useAuth';
import type { Actions } from '../../useBluff';
import { GotiCoin, GotiDefs } from './Coin';
import { GotiTable } from './GotiTable';
import { GotiRules } from './Rules';
import { jumpedBetween, sideOf } from './lib';

const SIZE = 8;
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const at = (r: number, c: number) => (r < 0 || c < 0 || r >= SIZE || c >= SIZE ? -1 : r * SIZE + c);

/** classic rules: men step and capture forward, kings one square any way, chains, a man crowned mid-chain stops */
function legalOf(cells: (GotiPiece | null)[], side: GotiSide): number[][] {
  const caps: number[][] = [];
  const steps: number[][] = [];
  const dirs = (p: GotiPiece) => (p === 'W' || p === 'B' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : p === 'w' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
  const jumps = (b: (GotiPiece | null)[], from: number, p: GotiPiece, taken: number[]): number[][] => {
    const out: number[][] = [];
    const [r, c] = [Math.floor(from / SIZE), from % SIZE];
    for (const [dr, dc] of dirs(p)) {
      const mid = at(r + dr, c + dc);
      const land = at(r + 2 * dr, c + 2 * dc);
      if (mid < 0 || land < 0 || b[land] || taken.includes(mid) || !b[mid] || sideOf(b[mid]) === side) continue;
      const crowned = (p === 'w' && land < SIZE) || (p === 'b' && land >= SIZE * (SIZE - 1));
      const rest = crowned ? [] : jumps(b, land, p, [...taken, mid]);
      if (rest.length) rest.forEach((x) => out.push([land, ...x]));
      else out.push([land]);
    }
    return out;
  };
  cells.forEach((p, i) => {
    if (!p || sideOf(p) !== side) return;
    const b = cells.map((x, k) => (k === i ? null : x));
    jumps(b, i, p, []).forEach((x) => caps.push([i, ...x]));
    const [r, c] = [Math.floor(i / SIZE), i % SIZE];
    for (const [dr, dc] of dirs(p)) {
      const to = at(r + dr, c + dc);
      if (to >= 0 && !cells[to]) steps.push([i, to]);
    }
  });
  return caps.length ? caps : steps;
}

function apply(v: GotiView, path: number[]): GotiView {
  const who = v.turnId!;
  const cells = [...v.cells];
  const piece = cells[path[0]]!;
  const captured: number[] = [];
  for (let k = 1; k < path.length; k++) {
    const j = jumpedBetween(v.cells, SIZE, path[k - 1], path[k]);
    if (j !== null) captured.push(j);
  }
  captured.forEach((i) => (cells[i] = null));
  const end = path[path.length - 1];
  const crowned = (piece === 'w' && end < SIZE) || (piece === 'b' && end >= SIZE * (SIZE - 1));
  cells[path[0]] = null;
  cells[end] = crowned ? (piece === 'w' ? 'W' : 'B') : piece;
  const toMove: GotiSide = v.toMove === 'w' ? 'b' : 'w';
  const legal = legalOf(cells, toMove);
  const nextId = toMove === 'w' ? v.white : v.black;
  const taken = { ...v.taken, [v.toMove]: v.taken[v.toMove] + captured.length };
  const over = !legal.length;
  return {
    ...v, cells, toMove, legal: over ? [] : legal, turnId: over ? null : nextId, moves: v.moves + 1, taken,
    quiet: captured.length || piece === 'w' || piece === 'b' ? 0 : v.quiet + 1,
    last: { seq: (v.last?.seq ?? 0) + 1, playerId: who, path, captured, crowned, auto: false },
    winner: over ? who : null, end: over ? 'nomoves' : null,
  };
}

/** a few set boards to look at: a forced capture, a double jump, a king */
function setup(mode: string): GotiView {
  let cells = gotiStartCells(SIZE);
  if (mode === 'cap' || mode === 'king') {
    cells = Array<GotiPiece | null>(SIZE * SIZE).fill(null);
    const put = (r: number, c: number, p: GotiPiece) => (cells[at(r, c)] = p);
    [[7, 0], [7, 2], [6, 5], [5, 2], [5, 6], [6, 7]].forEach(([r, c]) => put(r, c, 'w'));
    [[4, 3], [2, 3], [0, 1], [1, 6], [3, 6], [2, 7]].forEach(([r, c]) => put(r, c, 'b'));
    if (mode === 'king') { put(1, 2, 'w'); put(0, 5, 'B'); put(3, 0, 'W'); }
  }
  const v: GotiView = {
    style: 'classic', size: SIZE, cells, white: 'me', black: 'b1', turnId: 'me', toMove: 'w', legal: legalOf(cells, 'w'), mustCapture: true,
    moves: 0, last: null, quiet: 0, quietLimit: 80, drawOffer: null, taken: { w: mode === 'cap' ? 3 : 0, b: mode === 'cap' ? 2 : 0 }, winner: null, draw: false, end: null,
  };
  return v;
}

const player = (id: string, name: string, bot: boolean): PublicPlayer =>
  ({ id, name, avatar: null, back: 'classic', table: 'classic', cardCount: 0, handValue: null, connected: true, place: null, registered: true, coins: 5000, username: null, level: 12, bot, ready: true, saza: null }) as PublicPlayer;

/** a fake room around the board */
function fakeRoom(v: GotiView): RoomView {
  const over = !!v.end;
  return {
    code: 'GOTI', meId: 'me', hostId: 'me', phase: over ? 'over' : 'playing', players: [player('me', 'Ravi', false), player('b1', 'Priya', true)].map((p, i) => ({ ...p, look: { pieces: previewLooks()[i] } })), watchers: [], leftPlayers: [],
    turnId: v.turnId, turnMsLeft: 30_000, config: { game: 'goti', stake: 0, opts: { style: 'classic', force: true }, turnTimer: true, turnSec: 30, voice: false, teams: false },
    watchRequests: [], winnerIds: over && v.winner ? [v.winner] : [], loserIds: over && v.winner ? ['me', 'b1'].filter((x) => x !== v.winner) : [], teams: null, slots: null, swapAsks: [],
    coinResults: null, stopped: false, awards: [], plugged: { kind: 'goti', goti: v }, crazy7: null, rang: null, hand: [], pileCount: 0, pileTopBy: [], passedIds: [], endedEarly: false,
  } as unknown as RoomView;
}

/** the seats' designs from &looks=white,black (default Gem and Raja) */
const previewLooks = (): string[] => {
  const q = (new URLSearchParams(location.search).get('looks') ?? '').split(',');
  return [q[0] || 'gem', q[1] || 'crown'];
};

/** every design: White and Black, a man and a king at board size, then at chip size */
function GotiLooksSheet() {
  const sides: GotiSide[] = ['w', 'b'];
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'auto', padding: 16, display: 'flex', flexWrap: 'wrap', gap: 18, alignContent: 'flex-start', background: '#5d3a1e', color: '#fff', font: '14px system-ui' }}>
      <GotiDefs />
      {(GAME_LOOKS.goti?.[0].looks ?? []).map((l) => (
        <div key={l.id} style={{ display: 'grid', gap: 8, justifyItems: 'center', padding: 10, borderRadius: 12, background: '#8a5a2b' }}>
          <b>{`${l.emoji} ${l.name} · level ${l.level}`}</b>
          <div style={{ display: 'flex', gap: 6 }}>
            {sides.flatMap((side) => [false, true].map((king) => (
              <span key={`${side}${king}`} style={{ width: 40, height: 40 }}>
                <GotiCoin side={side} king={king} look={l.id} />
              </span>
            )))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {sides.flatMap((side) => [false, true].map((king) => (
              <span key={`${side}${king}`} style={{ width: 18, height: 18 }}>
                <GotiCoin side={side} king={king} look={l.id} />
              </span>
            )))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function GotiPreview() {
  const mode = new URLSearchParams(location.search).get('gotiPreview') ?? '1';
  if (mode === 'looks') return <GotiLooksSheet />;
  if (mode === 'rules')
    return (
      <div className="page tut-page rules-sheet" style={{ overflow: 'auto' }}>
        <div className="rules-sheet-body">
          <GotiRules />
        </div>
      </div>
    );
  return <GotiGame mode={mode} />;
}

function GotiGame({ mode }: { mode: string }) {
  const [v, setV] = useState<GotiView>(() => {
    let s = setup(mode);
    const plies = mode === 'mid' ? 14 : mode === 'over' ? 999 : 0;
    for (let i = 0; i < plies && s.turnId; i++) s = apply(s, pick(s.legal));
    return s;
  });
  const ref = useRef(v);
  ref.current = v;
  useEffect(() => {
    if (v.turnId !== 'b1') return;
    const t = window.setTimeout(() => setV((s) => (s.turnId === 'b1' ? apply(s, pick(s.legal)) : s)), 1200);
    return () => window.clearTimeout(t);
  }, [v.last?.seq, v.turnId]);
  const view = useMemo(() => fakeRoom(v), [v]);
  const actions = useMemo(
    () =>
      new Proxy({} as Actions, {
        get: (_t, key) =>
          key === 'gameMove'
            ? async (m: PluggedMove) => {
                const mv = m.kind === 'goti' ? (m.move as GotiMoveInput) : null;
                if (!mv || ref.current.turnId !== 'me') return false;
                if (mv.type === 'move') setV((s) => apply(s, mv.path));
                if (mv.type === 'resign') setV((s) => ({ ...s, turnId: null, legal: [], winner: 'b1', end: 'resign' }));
                return true;
              }
            : async () => null,
      }),
    [],
  );
  return <GotiTable view={view} actions={actions} bubbles={[]} auth={{ user: null, token: null, checking: false } as unknown as Auth} />;
}

/** dev only: draw the preview over whatever page is open */
export function mountGotiPreview() {
  const el = document.createElement('div');
  el.id = 'gt-preview';
  el.style.cssText = 'position:fixed;inset:0;background:#000;display:flex;justify-content:center';
  document.body.appendChild(el);
  createRoot(el).render(<GotiPreview />);
}
