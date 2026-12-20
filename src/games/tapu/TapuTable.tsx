import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS_8, tapuMoves, tapuSinkable, type TapuMoveInput, type TapuView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { TapuBoard, TapuGoti, type TapuGone, type TapuTrail } from './Board';
import { tapuLooks } from './pawnArt';
import { movesBySeat } from './island';
import { StepBar, TurnPop } from './Parts';
import { TapuPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/tapu.css';
import '../../styles/tapu-land.css';
import '../../styles/tapu-fx.css';
import '../../styles/tapu-ui.css';

// Tapu table: chips on top, the two-step bar, the island in a lagoon full width; tap footprints to step, then any empty tile to sink

export function TapuTable(props: PluggedTableProps) {
  const tv = props.view.plugged?.kind === 'tapu' ? props.view.plugged.tapu : null;
  if (!tv) return <main className="screen center-screen">Raising the island…</main>;
  return <TapuInner {...props} tv={tv} />;
}

function TapuInner({ view, actions, bubbles, auth, tv }: PluggedTableProps & { tv: TapuView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = tv.seats;
  const seatOf = (id: string | null | undefined) => order.indexOf(id ?? '');
  const colorOf = (id: string | null | undefined) => PARTY_COLORS_8[Math.max(0, seatOf(id)) % PARTY_COLORS_8.length];
  const colors = order.map((_, i) => PARTY_COLORS_8[i % PARTY_COLORS_8.length]);
  // each seat's pawn look, as its player picked it (everyone sees it)
  const looks = tapuLooks(view.players, order);
  const mySeat = seatOf(view.meId);
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !tv.winner;
  const myTurn = playing && !t.watching && tv.turnId === view.meId;
  const iAmOut = !t.watching && tv.out.includes(view.meId);
  const [pend, setPend] = useState<TapuMoveInput | null>(null);
  const [splash, setSplash] = useState<{ seq: number; delay: number } | null>(null);
  const [gone, setGone] = useState<TapuGone[]>([]);
  const [pop, setPop] = useState<{ key: number; text: string } | null>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  const popUp = (text: string) => setPop({ key: ++seq.current, text });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!pop) return;
    const id = window.setTimeout(() => setPop(null), 1300);
    return () => window.clearTimeout(id);
  }, [pop]);

  // what I just sent shows at once: my goti on its new tile, the sunk tile going under
  const pieces = useMemo(() => {
    if (pend?.type !== 'move' || mySeat < 0) return tv.pieces;
    const out = [...tv.pieces];
    out[mySeat] = pend.to;
    return out;
  }, [tv.pieces, pend, mySeat]);
  const tiles = useMemo(() => {
    if (pend?.type !== 'sink') return tv.tiles;
    const out = [...tv.tiles];
    out[pend.at] = false;
    return out;
  }, [tv.tiles, pend]);
  const step = pend?.type === 'move' ? 'sink' : tv.step;
  const can = myTurn && !t.busy && !pend;
  const steps = useMemo(() => new Set(can && tv.step === 'move' ? tv.steps : []), [can, tv.step, tv.steps]);
  const sinkable = useMemo(() => new Set(can && tv.step === 'sink' ? tapuSinkable(tv.tiles, tv.pieces) : []), [can, tv.step, tv.tiles, tv.pieces]);
  const moves = useMemo(() => movesBySeat(tiles, pieces, tv.size), [tiles, pieces, tv.size]);
  // while I sink: where each rival could step next, as pips
  const reach = useMemo(() => {
    const m = new Map<number, number[]>();
    if (!can || tv.step !== 'sink') return m;
    tv.pieces.forEach((at, seat) => {
      if (seat === mySeat || at < 0) return;
      for (const c of tapuMoves(tv.tiles, tv.pieces, tv.size, at)) m.set(c, [...(m.get(c) ?? []), seat]);
    });
    return m;
  }, [can, tv.step, tv.tiles, tv.pieces, tv.size, mySeat]);
  const mobility = (id: string) => {
    const s = seatOf(id);
    return s < 0 || pieces[s] < 0 ? 0 : (moves[s] ?? 0);
  };
  const tilesLeft = tiles.filter(Boolean).length;

  // the server moved on: drop what I sent
  useOnChange(`${tv.turnId}|${tv.step}|${tv.moves}|${tv.last?.seq ?? 0}|${tv.last?.sunk ?? ''}`, () => setPend(null));
  useEffect(() => {
    if (!pend) return;
    const id = window.setTimeout(() => setPend(null), 4000);
    return () => window.clearTimeout(id);
  }, [pend]);

  // the last turn, with my own sink shown before the server answers
  const last = tv.last;
  const sunkNow = pend?.type === 'sink' ? pend.at : (last?.sunk ?? null);
  const trail: TapuTrail | null = last && last.from >= 0 ? { seq: last.seq, from: last.from, to: last.to, sunk: sunkNow, color: colorOf(last.playerId) } : null;

  // a tile went under: it shakes, cracks and drops with a splash (after the step when both came at once)
  const sinkKey = trail && trail.sunk !== null ? `${trail.seq}|${trail.sunk}` : null;
  const stepKey = useRef(last ? `${last.seq}` : '');
  useOnChange(sinkKey, (k) => {
    if (!k || !trail) return;
    const stepped = stepKey.current !== `${trail.seq}`;
    const delay = stepped ? 380 : 0;
    setSplash({ seq: trail.seq, delay });
    later(() => sfx.seaSplash(), delay + 420);
  });
  useEffect(() => {
    if (last) stepKey.current = `${last.seq}`;
  }, [last?.seq]);

  // a goti leaves the island (its player is out): it spins and goes under where it stood
  const prevPieces = useRef(tv.pieces);
  useEffect(() => {
    const before = prevPieces.current;
    prevPieces.current = tv.pieces;
    if (before.length !== tv.pieces.length) return;
    const fresh = tv.pieces.flatMap((at, seat) => (at < 0 && before[seat] >= 0 ? [{ key: `${seat}.${tv.moves}`, seat, at: before[seat] }] : []));
    if (!fresh.length) return;
    setGone((g) => [...g, ...fresh]);
    later(() => setGone((g) => g.filter((x) => !fresh.some((f) => f.key === x.key))), 1700);
  }, [tv.pieces]);

  useOnChange(myTurn, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    popUp('👣 Your turn: step');
  });
  useOnChange(myTurn && tv.step === 'sink', (s) => {
    if (s) popUp('🌊 Now sink a tile');
  });
  // a goti stepped: a soft knock (mine already played on tap)
  useOnChange(last ? `${last.seq}|${last.from}|${last.to}` : null, () => {
    if (!last) return;
    if (last.playerId !== view.meId || last.auto) sfx.gomokuStone();
    if (last.auto && last.playerId === view.meId) say("⏰ Time's up: a move was made for you", 'bad');
  });
  // players out: a splash of news; the last one moving wins
  const outSeen = useRef(tv.out.length);
  useEffect(() => {
    const fresh = tv.out.slice(outSeen.current);
    outSeen.current = tv.out.length;
    for (const id of fresh) {
      sfx.cwOut();
      if (view.leftPlayers.some((p) => p.id === id)) say(`🚪 ${t.plainName(id)} left the island`, '');
      else if (id === view.meId) say('🌊 You are stuck and out', 'bad');
      else say(`🌊 ${t.plainName(id)} is stuck and out`, 'good');
    }
  }, [tv.out.length]);
  useOnChange(tv.winner, (w) => {
    if (!w) return;
    later(() => say(w === view.meId ? '🏆 You are the last one moving!' : `🏆 ${t.plainName(w)} is the last one moving`, 'gold'), 500);
    if (w === view.meId) later(() => confettiAt(boardRef.current?.querySelector('.tp-piece.champ') ?? boardRef.current, { count: 60, spread: 1.1 }), 700);
  });

  const send = (move: TapuMoveInput) => {
    unlockAudio();
    setPend(move);
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'tapu', move });
      if (!ok) setPend(null);
    });
  };
  const onTap = (i: number) => {
    if (!can) return;
    if (tv.step === 'move' && steps.has(i)) {
      sfx.gomokuStone();
      return send({ type: 'move', to: i });
    }
    if (tv.step === 'sink' && sinkable.has(i)) return send({ type: 'sink', at: i });
    sfx.ludoOops();
    if (tv.step === 'move') say(tv.tiles[i] ? "You can't step there" : "You can't cross the water", 'bad');
    else say(tv.tiles[i] ? 'Sink an empty tile' : 'That tile is already sunk', 'bad');
  };

  const turnName = tv.turnId ? t.plainName(tv.turnId) : '';
  const status = !playing || !tv.turnId
    ? ''
    : myTurn
      ? pend
        ? pend.type === 'move'
          ? 'Stepping…'
          : 'Sinking…'
        : tv.step === 'move'
          ? 'Step: tap a tile with footprints'
          : 'Sink: tap any empty tile'
      : tv.step === 'move'
        ? `${turnName} is stepping`
        : `${turnName} is sinking a tile`;
  const champ = t.over && !view.stopped && tv.winner ? seatOf(tv.winner) : -1;
  const goti = (id: string) => <TapuGoti seat={Math.max(0, seatOf(id))} color={colorOf(id)} look={looks[seatOf(id)]} className="tiny" />;

  return (
    <main className={cx('table ld-table pg-table tp-table', myTurn && 'tp-my-turn')} style={{ '--turn-col': tv.turnId ? colorOf(tv.turnId) : '#fff' } as CSSProperties}>
      <i className="tp-ocean" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🏝️<span>{` Tapu ${tv.size} × ${tv.size}`}</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? tv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={goti}
        extra={(id) => tv.out.includes(id) && 'tp-out'}
        tag={(id) => {
          const out = tv.out.includes(id);
          const m = mobility(id);
          return (
            <>
              {goti(id)}
              {out ? (
                <b className="pg-num tp-place">{`🌊 #${tv.places[id] ?? '–'}`}</b>
              ) : (
                <b key={m} className={cx('pg-num bump', m <= 2 && playing && 'tp-low')}>{`👣 ${m}`}</b>
              )}
            </>
          );
        }}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={can} />

      {playing && tv.turnId ? <StepBar step={step} color={colorOf(tv.turnId)} mine={myTurn} /> : <div className="tp-steps-gap" aria-hidden />}

      <div ref={boardRef} className="tp-stage">
        <TapuBoard
          size={tv.size}
          tiles={tiles}
          pieces={pieces}
          colors={colors}
          looks={looks}
          steps={steps}
          sinkable={sinkable}
          reach={reach}
          moves={playing ? moves : undefined}
          active={playing ? seatOf(tv.turnId) : -1}
          mine={mySeat}
          champ={champ}
          trail={trail}
          splash={!!trail && trail.seq === splash?.seq}
          splashDelay={splash?.delay}
          gone={gone}
          mode={can ? tv.step : null}
          onTap={can ? onTap : undefined}
        />
        {pop && t.playing && <TurnPop key={pop.key} text={pop.text} />}
      </div>

      <p className="ld-sixes pg-rules-line">
        {t.watching
          ? `👀 Watching · 🏝️ ${tilesLeft} tiles left`
          : iAmOut && playing
            ? "🌊 You're out. Watch who lasts"
            : `🏝️ ${tilesLeft} tiles left · 🔁 ${tv.moves} turns`}
      </p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<TapuPodium view={view} tv={tv} colorOf={colorOf} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
