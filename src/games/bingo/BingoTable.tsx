import { useEffect, useMemo, useRef, useState } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { gameLookOf } from '../../lib/gameLooks';
import { confettiAt } from '../../lib/motion';
import { useNow } from '../../lib/useNow';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { BINGO_GOAL, bingoDoneLines, type BingoMoveInput, type BingoView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { useOverHold } from '../../lib/overHold';
import { BingoGrid, CALL_BOARD } from './Grid';
import { BingoBurst, CallFlash } from './Fx';
import { BingoChips, CallBar, CallRing, GridsStrip } from './Parts';
import { BingoPodium } from './Podium';
import { BingoSetup } from './Setup';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/bingo.css';
import '../../styles/bingo-fx.css';

// Bingo table: chips on top, my secret grid full width; setup arranges it, play calls numbers from it

export function BingoTable(props: PluggedTableProps) {
  const bv = props.view.plugged?.kind === 'bingo' ? props.view.plugged.bingo : null;
  if (!bv) return <main className="screen center-screen">Shuffling the numbers…</main>;
  return <BingoInner {...props} bv={bv} />;
}

function BingoInner({ view, actions, bubbles, auth, bv }: PluggedTableProps & { bv: BingoView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const skew = useMemo(() => Date.now() - bv.now, [bv.now]);
  const now = useNow(250);
  const setup = bv.phase === 'setup';
  const play = bv.phase === 'play' && t.playing;
  const mine = bv.mine;
  const called = useMemo(() => new Set(bv.called), [bv.called]);
  const myLines = useMemo(() => (mine ? bingoDoneLines(mine, bv.called) : []), [mine, bv.called]);
  const myTurn = play && !t.watching && bv.turnId === view.meId;
  const callEndsAt = play && bv.callEndsAt ? bv.callEndsAt + skew : null;
  const setupLeft = Math.max(0, Math.ceil((bv.setupEndsAt + skew - now) / 1000));
  const iReady = !!bv.ready[view.meId];
  // my marker on my own card (only I see it)
  const marker = gameLookOf(view.players, 'bingo', view.meId).marker;
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const linesBefore = useRef<Record<string, number>>({ ...bv.lines });
  const myBefore = useRef(myLines.length);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  // the big ball over the ticket for each new call, the BINGO stamp, then the podium a moment later
  const [flash, setFlash] = useState<{ seq: number; num: number; who: string; mine: boolean } | null>(null);
  const [burst, setBurst] = useState<{ win: boolean; who: string } | null>(null);
  const [podiumAt, setPodiumAt] = useState(false);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), 1500);
    return () => window.clearTimeout(id);
  }, [flash?.seq]);
  useEffect(() => {
    if (bv.phase !== 'over') {
      setBurst(null);
      return setPodiumAt(false);
    }
    const id = window.setTimeout(() => setPodiumAt(true), bv.winner ? 2700 : 300);
    return () => window.clearTimeout(id);
  }, [bv.phase]);
  // the last call and the BINGO stamp stay a moment before everyone's cards and the podium
  const endAnim = bv.winner ? 1400 : 0;
  const results = useOverHold(view, endAnim);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  useOnChange(myTurn, (m) => {
    setSent(false);
    if (m) {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }
  });
  // setup over: who calls first
  useOnChange(bv.phase, (phase) => {
    if (phase !== 'play') return;
    sfx.utttBoard();
    say(bv.starter === view.meId ? '🔢 Grids ready. You call first' : `🔢 Grids ready. ${t.plainName(bv.starter)} calls first`, 'gold');
  });
  // each call: a stamp on every grid, then my new line, a close rival or the BINGO
  useOnChange(bv.last?.seq ?? null, () => {
    const last = bv.last;
    if (!last) return;
    setSent(false);
    sfx.gomokuStone();
    setFlash({ seq: last.seq, num: last.num, who: t.plainName(last.playerId), mine: last.playerId === view.meId });
    const before = linesBefore.current;
    linesBefore.current = { ...bv.lines };
    const gained = myLines.length > myBefore.current;
    myBefore.current = myLines.length;
    if (bv.winner) {
      const iWon = bv.winner === view.meId;
      const who = t.plainName(bv.winner);
      later(() => sfx.gomokuFive(), 950);
      later(() => setBurst({ win: iWon, who }), 900);
      if (iWon) later(() => confettiAt(gridRef.current, { count: 70, spread: 1.2 }), 1100);
      return void say(iWon ? '🏆 BINGO! You win' : `🏆 BINGO! ${who} wins`, 'gold');
    }
    if (gained && !t.watching) {
      later(() => sfx.gomokuFive(), 800);
      navigator.vibrate?.([30, 40, 30]);
      return void say(`➖ New line! ${Math.min(myLines.length, BINGO_GOAL)} of ${BINGO_GOAL}`, 'good');
    }
    const close = bv.seats.find((id) => id !== view.meId && (bv.lines[id] ?? 0) === BINGO_GOAL - 1 && (before[id] ?? 0) < BINGO_GOAL - 1);
    if (close) {
      later(() => sfx.spikeWarn(), 200);
      return void say(`${t.plainName(close)} needs one more line! 👀`, 'bad');
    }
    if (last.auto && last.playerId === view.meId) return void say(`⏰ Time up: ${last.num} was called for you`, 'bad');
  });
  // a refused or lost call frees the grid again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const move = (m: BingoMoveInput) => actions.gameMove({ kind: 'bingo', move: m });
  const can = myTurn && !t.busy && !sent;
  const callAt = (i: number) => {
    const num = mine?.[i] ?? 0;
    if (!can || num <= 0 || called.has(num)) return;
    unlockAudio();
    setSent(true);
    navigator.vibrate?.(12);
    void t.act(async () => {
      if (!(await move({ type: 'call', num }))) setSent(false);
    });
  };
  const ready = async () => {
    let ok = false;
    await t.act(async () => {
      ok = await move({ type: 'ready' });
    });
    return ok;
  };
  const fresh = bv.last ? { num: bv.last.num, seq: bv.last.seq } : null;

  const status = !t.playing
    ? ''
    : setup
      ? t.watching
        ? '👀 Players are arranging their grids'
        : iReady
          ? 'Waiting for the others…'
          : `🔢 Arrange your grid · ${setupLeft}s`
      : bv.phase !== 'play' || !bv.turnId
        ? ''
        : myTurn
          ? sent
            ? 'Calling…'
            : 'Your turn: call a number'
          : `Waiting for ${t.plainName(bv.turnId)}`;

  const recent = bv.called.slice(0, -1).slice(-5).reverse();
  const lastInfo = bv.last ? { num: bv.last.num, seq: bv.last.seq, who: t.plainName(bv.last.playerId), auto: bv.last.auto, mine: bv.last.playerId === view.meId } : null;
  const showStrip = bv.phase === 'over' && podiumAt && results && Object.keys(bv.grids).length > 0;

  return (
    <main className={cx('table ld-table pg-table bg-table', myTurn && 'bg-my-turn', setup && 'bg-setup-phase')}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🔢<span> Bingo</span></>} />

      <BingoChips t={t} view={view} bv={bv} bubbles={bubbles} />

      <PartyStrip toast={toast} status={status} mine={myTurn || (setup && !iReady && !t.watching)} live={can} />

      <div ref={gridRef} className="bg-stage">
        {setup && !t.watching ? (
          <BingoSetup
            mine={mine}
            ready={iReady}
            secsLeft={setupLeft}
            busy={t.busy}
            onGrid={(grid) => move({ type: 'grid', grid })}
            onAuto={() => move({ type: 'auto' })}
            onReady={ready}
          />
        ) : showStrip ? (
          <GridsStrip bv={bv} order={bv.seats} name={(id) => t.name(id)} meId={view.meId} marker={marker} />
        ) : (
          <>
            <CallBar
              last={lastInfo}
              recent={recent}
              count={bv.called.length}
              mine={myTurn}
              ring={callEndsAt && bv.turnId ? <CallRing endsAt={callEndsAt} sec={bv.callSec} mine={myTurn} /> : null}
            />
            <div className="bg-ticket-wrap">
              {mine ? (
                <BingoGrid
                  cells={mine}
                  called={called}
                  lines={myLines}
                  fresh={fresh}
                  live={can}
                  canTap={(i) => !called.has(mine[i])}
                  onCell={myTurn ? callAt : undefined}
                  gold={bv.winner === view.meId}
                  label="Your grid"
                  lit={Math.min(myLines.length, BINGO_GOAL)}
                  marker={marker}
                  className={cx(myTurn && 'my-turn')}
                />
              ) : (
                <BingoGrid cells={CALL_BOARD} called={called} fresh={fresh} label="Called numbers" lit={0} className="watch" />
              )}
              {flash && <CallFlash key={flash.seq} num={flash.num} who={flash.who} mine={flash.mine} />}
              {burst && <BingoBurst win={burst.win} who={burst.who} />}
            </div>
          </>
        )}
      </div>

      <p className="ld-sixes pg-rules-line">
        {t.watching ? '👀 Watching · 5 lines is BINGO' : setup ? '🔒 Nobody else can see your grid' : `🎯 5 lines is BINGO · ⏰ ${bv.callSec}s a call`}
      </p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={endAnim} podium={podiumAt && <BingoPodium view={view} bv={bv} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
