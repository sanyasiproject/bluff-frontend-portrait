import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS, rastaWallsOf, type RastaView, type RastaWall } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { RastaBoard, type PathHint } from './RastaBoard';
import { rastaLooks } from './pawnArt';
import { pathOf, wallCost, wallWhy } from './lib';
import { RastaPodium } from './Podium';
import { useRastaLog } from './useRastaLog';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/rasta-court.css';
import '../../styles/rasta.css';

// Rasta Rok table: chips on top, a haveli courtyard full width, step or wall tools under it

export function RastaTable(props: PluggedTableProps) {
  const rv = props.view.plugged?.kind === 'rasta' ? props.view.plugged.rasta : null;
  if (!rv) return <main className="screen center-screen">Laying the paving stones…</main>;
  return <RastaInner {...props} rv={rv} />;
}

type Move = { type: 'step'; to: number } | (RastaWall & { type: 'wall' });

function RastaInner({ view, actions, bubbles, auth, rv }: PluggedTableProps & { rv: RastaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = rv.seats;
  const seat = (id: string | null | undefined) => order.indexOf(id ?? '');
  const colors = order.map((_, i) => PARTY_COLORS[i % PARTY_COLORS.length]);
  // each seat's pawn look, as its player picked it (everyone sees it)
  const looks = rastaLooks(view.players, rv.seats);
  const colorOf = (id: string | null | undefined) => colors[Math.max(0, seat(id))] ?? PARTY_COLORS[0];
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !rv.winner && !rv.end;
  const mySeat = t.watching ? -1 : seat(view.meId);
  const myTurn = playing && mySeat >= 0 && rv.turnId === view.meId;
  const myLeft = rv.wallsLeft[view.meId] ?? 0;
  const rot = mySeat >= 0 ? rv.sides[mySeat] : 0;
  const log = useRastaLog(rv);
  const [sent, setSent] = useState(false);
  const [wallMode, setWallMode] = useState(false);
  const [ghost, setGhost] = useState<RastaWall | null>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  useOnChange(myTurn, (m) => {
    setSent(false);
    setGhost(null);
    if (!m) setWallMode(false);
    if (m) {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }
  });
  // each turn: a step (a hop for a jump) or a wall thud, then the far side or a warning
  useOnChange(rv.last?.seq ?? null, () => {
    const last = rv.last;
    if (!last) return;
    setSent(false);
    const mine = last.playerId === view.meId;
    if (last.type === 'wall') {
      sfx.knock();
      if (!mine) say(`🧱 ${t.name(last.playerId)} placed a wall`, '');
    } else {
      (last.jump ? sfx.ludoHop : sfx.gomokuStone)();
      if (last.jump) say(mine ? '🦘 You jumped!' : `🦘 ${t.name(last.playerId)} jumped!`, mine ? 'good' : '');
    }
    if (rv.winner) {
      const iWon = rv.winner === view.meId;
      if (rv.end === 'goal') {
        later(() => sfx.gomokuFive(), 250);
        if (iWon) {
          later(() => confettiAt(boardRef.current?.querySelector<HTMLElement>('.rr-pawn.won') ?? boardRef.current, { count: 70, spread: 1.2 }), 350);
          navigator.vibrate?.([30, 40, 30]);
        }
        later(() => say(iWon ? '🏆 You reach the far side!' : `🏆 ${t.name(rv.winner)} reaches the far side!`, 'gold'), 250);
      } else if (rv.end === 'limit') {
        later(() => say(iWon ? '⏱️ Turn limit: you are closest and win!' : `⏱️ Turn limit: ${t.name(rv.winner)} is closest`, 'gold'), 250);
      }
      return;
    }
    if (view.phase !== 'playing' || last.type !== 'step' || mine) return;
    if ((rv.dist[last.playerId] ?? -1) === 1) {
      later(() => sfx.spikeWarn(), 300);
      later(() => say(`🏁 ${t.name(last.playerId)} is one step away!`, 'bad'), 300);
    }
  });
  // a refused or lost move frees the board again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const can = myTurn && !t.busy && !sent;
  const problem = ghost ? wallWhy(rv, ghost, myLeft) : null;
  const cost = ghost && !problem ? wallCost(rv, ghost) : [];
  const costs = order.map((id) => cost.find((x) => x.id === id)?.plus ?? 0);
  const walling = can && wallMode;
  const ghostKey = ghost && !problem ? `${ghost.r}-${ghost.c}-${ghost.o}` : '';
  const wonSeat = rv.end === 'goal' && rv.winner ? seat(rv.winner) : -1;
  // dots for my shortest way; while walling, every rival's way (round my ghost wall when it fits)
  const paths = useMemo<PathHint[]>(() => {
    if (rv.end || mySeat < 0 || !playing) return [];
    const walls = ghost && !problem ? [...rv.walls, ghost] : rv.walls;
    if (walling) return order.flatMap((_, i) => (i === mySeat || rv.pawns[i] < 0 ? [] : [{ seat: i, cells: pathOf(walls, rv.pawns[i], rv.sides[i]), strong: !!ghostKey }]));
    return [{ seat: mySeat, cells: pathOf(rv.walls, rv.pawns[mySeat], rv.sides[mySeat]), strong: myTurn }];
  }, [rv.walls.length, rv.pawns.join(), rv.end, mySeat, playing, walling, ghostKey, myTurn]);
  const send = (move: Move) => {
    if (!can) return;
    unlockAudio();
    setSent(true);
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'rasta', move });
      if (!ok) setSent(false);
      else if (move.type === 'wall') {
        setWallMode(false);
        setGhost(null);
      }
    });
  };
  const onGhost = (w: RastaWall) => {
    setGhost(w);
    if (wallWhy(rv, w, myLeft)) sfx.ludoOops();
    else sfx.gomokuGhost();
  };
  const place = () => {
    if (!ghost) return say('Tap a groove to show a wall', 'bad');
    if (problem) {
      sfx.ludoOops();
      return say(problem, 'bad');
    }
    send({ type: 'wall', r: ghost.r, c: ghost.c, o: ghost.o });
  };
  const toggleWall = () => {
    if (!wallMode && myLeft <= 0) {
      sfx.ludoOops();
      return say('No walls left', 'bad');
    }
    setWallMode(!wallMode);
    setGhost(null);
  };
  const rotate = () => ghost && onGhost({ ...ghost, o: ghost.o === 'h' ? 'v' : 'h' });

  const hit = cost.find((x) => x.id !== view.meId);
  const status = !playing || !rv.turnId
    ? ''
    : myTurn
      ? sent
        ? 'Moving…'
        : wallMode
          ? ghost
            ? (problem ?? (hit ? `Slows ${t.name(hit.id)} by ${hit.plus} · ✓ Place` : 'Fits here · tap ✓ Place'))
            : 'Tap a groove between the slabs'
          : 'Your turn: step or build a wall'
      : `${t.name(rv.turnId)}'s turn`;
  const goti = (id: string) => <i className="rr-chip-goti" style={{ '--c': colorOf(id) } as CSSProperties} />;
  const distText = (d: number) => (d < 0 ? '–' : String(d));
  const left = (id: string) => rv.wallsLeft[id] ?? 0;
  const dist = (id: string) => rv.dist[id] ?? -1;
  // the walls I started with (3 players: one fewer for the open run)
  const total = rastaWallsOf(order.length, mySeat >= 0 ? rv.sides[mySeat] : 0);
  // kept after the last move too, so the courtyard doesn't jump at the win
  const tools = mySeat >= 0 && (playing || !!rv.end);

  return (
    <main className={cx('table ld-table pg-table rr-table', myTurn && 'rr-my-turn', tools && 'rr-has-tools')}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🧱<span> Rasta Rok</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? rv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={goti}
        tag={(id) => (
          <>
            <span className="rr-stat" title="Walls left">
              🧱<b key={left(id)} className={cx('pg-num bump', left(id) === 0 && 'rr-none')}>{left(id)}</b>
            </span>
            <span className="rr-stat" title="Steps to go">
              👣<b key={dist(id)} className={cx('pg-num bump', dist(id) >= 0 && dist(id) <= 2 && 'lead')}>{distText(dist(id))}</b>
            </span>
            {costs[seat(id)] > 0 && (
              <b className="rr-plus" style={{ '--pc': colorOf(id) } as CSSProperties} data-no-translate>{`+${costs[seat(id)]}`}</b>
            )}
          </>
        )}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={can} />

      <div ref={boardRef} className="rr-stage" style={{ '--turn-col': rv.turnId ? colorOf(rv.turnId) : '#fff' } as CSSProperties}>
        <RastaBoard
          v={rv}
          colors={colors}
          looks={looks}
          rot={rot}
          mine={mySeat}
          live={can}
          mode={wallMode ? 'wall' : 'step'}
          ghost={wallMode ? ghost : null}
          ghostOk={!problem}
          costs={costs}
          paths={paths}
          route={wonSeat >= 0 ? log.routes[wonSeat] : null}
          onStep={(to) => send({ type: 'step', to })}
          onGhost={onGhost}
        />
      </div>

      {tools && (
        <div className={cx('rr-tools', wallMode && 'on')}>
          {!wallMode ? (
            <button className="btn rr-tool rr-wall-btn" disabled={!can || myLeft <= 0} onClick={toggleWall} aria-label={`Place a wall, ${myLeft} left`}>
              <span className="rr-tool-ic">🧱</span>
              <span>Wall</span>
              <span className="rr-bricks" aria-hidden>
                {Array.from({ length: total }, (_, i) => (
                  <i key={i} className={cx(i >= myLeft && 'used')} />
                ))}
              </span>
              <b className="rr-left">{myLeft}</b>
            </button>
          ) : (
            <>
              <button className="btn rr-tool" disabled={!can} onClick={toggleWall} aria-label="Back to stepping">
                👣 Step
              </button>
              <button className="btn rr-tool" disabled={!can || !ghost} onClick={rotate} aria-label="Rotate the wall">
                ⟳ Turn
              </button>
              <button className={cx('btn', 'rr-tool', 'rr-place', ghost && (problem ? 'nope' : 'ready'))} disabled={!can || !ghost} onClick={place}>
                {ghost && problem ? '✕ Place' : '✓ Place'}
              </button>
            </>
          )}
        </div>
      )}

      {mySeat < 0 && <p className="ld-sixes pg-rules-line">👀 Watching · first to the far side wins</p>}

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<RastaPodium view={view} rv={rv} log={log} colorOf={colorOf} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
