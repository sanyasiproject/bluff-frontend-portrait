import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS, sameAainaSlot, type AainaMoveInput, type AainaSlot, type AainaView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { AainaBoard, type AainaLamp, type AainaPop, type AainaRayDraw } from './Board';
import { AainaChips, LampChip, SpareTray, type GainLine } from './Parts';
import { AainaPodium } from './Podium';
import { useTileFly } from './fly';
import { arriveMs, flipTile, lineName, planPush } from './geom';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/aaina.css';
import '../../styles/aaina-ui.css';

// Aaina Mahal table: chips on top, the mirror palace floor full width, the spare tray under it; pick an arrow, see the push worked out, push

export function AainaTable(props: PluggedTableProps) {
  const av = props.view.plugged?.kind === 'aaina' ? props.view.plugged.aaina : null;
  if (!av) return <main className="screen center-screen">Lighting the lamps…</main>;
  return <AainaInner {...props} av={av} />;
}

function AainaInner({ view, actions, bubbles, auth, av }: PluggedTableProps & { av: AainaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = av.seats;
  const seatOf = (id: string | null | undefined) => order.indexOf(id ?? '');
  const colorOf = (id: string | null | undefined) => PARTY_COLORS[Math.max(0, seatOf(id)) % PARTY_COLORS.length];
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !av.over;
  const isOut = (id: string) => av.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const myTurn = playing && !t.watching && av.turnId === view.meId && !isOut(view.meId);
  const live = myTurn && !t.busy;
  const [pick, setPick] = useState<AainaSlot | null>(null);
  const [flip, setFlip] = useState(false);
  const [slide, setSlide] = useState<{ seq: number; at: AainaSlot } | null>(null);
  const [pops, setPops] = useState<AainaPop[]>([]);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const fly = useTileFly(boardRef, trayRef);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone'], ms = 0) => (ms ? later(() => setToast({ key: ++seq.current, text, tone }), ms) : setToast({ key: ++seq.current, text, tone }));
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  const scoring = order.filter((id) => !isOut(id));
  const tileIn = flip ? flipTile(av.spare) : av.spare;
  const plan = useMemo(
    () => (myTurn && pick ? planPush(av.tiles, av.lanterns, av.murals, pick, tileIn, scoring) : null),
    [myTurn, pick, av.tiles, av.lanterns, av.murals, tileIn, scoring.join()],
  );

  // a new turn: nothing picked, the spare as it came
  useEffect(() => {
    setPick(null);
    setFlip(false);
  }, [av.turnId, av.moves]);

  // each push: the line slides, the dropped tile flies to the tray, the light sweeps back and lit murals chime
  const seen = useRef(av.last?.seq ?? 0);
  // when the last push's light has landed (prompts wait for it)
  const settleAt = useRef(0);
  const settle = (min: number) => Math.max(min, settleAt.current - Date.now());
  useEffect(() => {
    const last = av.last;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    const still = reducedMotion();
    const gains = Object.entries(last.gained).filter(([, n]) => n > 0);
    const land = (id: string) => (still ? 200 : arriveMs(av.beams[id]?.points ?? []));
    const end = Math.max(900, ...gains.map(([id]) => land(id)));
    const mine = last.gained[view.meId] ?? 0;
    settleAt.current = Date.now() + end + (mine > 0 ? 1500 : 300);
    sfx.dotsLine();
    later(() => sfx.gomokuStone(), still ? 0 : 300);
    if (!still) {
      setSlide({ seq: last.seq, at: last.at });
      fly.launch(last.seq, last.at, av.spare, 60);
      later(() => setSlide((s) => (s?.seq === last.seq ? null : s)), end + 1500);
    }
    setPops(gains.map(([id, n]) => ({ key: `${last.seq}.${id}`, slot: av.beams[id].exit, text: `+${n}`, color: colorOf(id) })));
    later(() => setPops((p) => p.filter((x) => !x.key.startsWith(`${last.seq}.`))), end + 1600);
    gains.forEach(([id, n]) => later(() => (n >= 3 ? sfx.ludoBonus() : sfx.wordGood()), land(id)));
    if (mine > 0) say(`✨ +${mine} for you`, 'gold', end);
    if (last.auto && last.playerId === view.meId) say("⏰ Time's up: a push was made for you", 'bad');
  }, [av.last?.seq]);

  useOnChange(myTurn, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
      say(av.round === av.rounds ? '🪞 Your turn: last round!' : '🪞 Your turn: pick an arrow', 'good');
    }, settle(100));
  });
  // someone left: their lamp stays lit but scores no more
  const outSeen = useRef(av.out.length);
  useEffect(() => {
    const fresh = av.out.slice(outSeen.current);
    outSeen.current = av.out.length;
    if (!fresh.length || av.over) return;
    sfx.cwOut();
    say(`🚪 ${t.plainName(fresh[fresh.length - 1])} left the palace`, '');
  }, [av.out.length]);

  const send = (move: AainaMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'aaina', move });
      if (!ok) sfx.ludoOops();
    });
  };
  const onPick = (s: AainaSlot) => {
    if (!live) return;
    unlockAudio();
    if (sameAainaSlot(s, av.blocked)) {
      sfx.ludoOops();
      return say("You can't push back the line just pushed", 'bad');
    }
    sfx.gomokuGhost();
    setPick((p) => (sameAainaSlot(p, s) ? null : s));
  };
  const onFlip = () => {
    if (!live || av.spare === 0) return;
    sfx.utttMark();
    setFlip((f) => !f);
  };
  const onPush = () => {
    if (!live || !pick) return;
    send({ type: 'push', side: pick.side, index: pick.index, tile: tileIn });
  };

  const name = (id: string) => (id === view.meId ? 'You' : t.plainName(id));
  const forWho = (id: string) => (id === view.meId ? 'for you' : `for ${t.plainName(id)}`);
  const lamps: AainaLamp[] = order.flatMap((id) => (av.lanterns[id] ? [{ id, slot: av.lanterns[id], color: colorOf(id), dim: isOut(id) }] : []));
  const beams = plan ? plan.beams : av.beams;
  const rays: AainaRayDraw[] = order.flatMap((id) => (beams[id] ? [{ id, beam: beams[id], color: colorOf(id), dim: isOut(id) }] : []));
  const finalRays: AainaRayDraw[] = order.flatMap((id) => (av.beams[id] ? [{ id, beam: av.beams[id], color: colorOf(id), dim: isOut(id) }] : []));
  const gains: GainLine[] = [];
  if (plan) {
    const mine = plan.gained[view.meId] ?? 0;
    gains.push({ key: 'me', text: mine ? `+${mine} for you` : 'Nothing for you', color: colorOf(view.meId), none: !mine });
    for (const id of order) if (id !== view.meId && (plan.gained[id] ?? 0) > 0) gains.push({ key: id, text: `+${plan.gained[id]} ${forWho(id)}`, color: colorOf(id) });
  }
  const last = av.last;
  const lastGains = last ? order.filter((id) => (last.gained[id] ?? 0) > 0).map((id) => `+${last.gained[id]} ${forWho(id)}`) : [];
  const lastLine = last ? `${name(last.playerId)} pushed ${lineName(last.at)}${lastGains.length ? ` · ${lastGains.join(' · ')}` : ''}` : '';
  const turnName = av.turnId ? t.plainName(av.turnId) : '';
  const status = !playing || !av.turnId ? '' : myTurn ? (t.busy ? 'Pushing…' : pick ? 'See where the light goes, then Push' : 'Pick a gold arrow to push the spare in') : `${turnName} is choosing a push`;
  const waiting = playing && av.turnId && !myTurn ? `${turnName} is choosing a push` : t.over ? 'Game over' : '';

  return (
    <main className={cx('table ld-table pg-table aa-table', myTurn && 'aa-my-turn')} style={{ '--turn-col': av.turnId ? colorOf(av.turnId) : '#fff' } as CSSProperties}>
      <i className="aa-hall" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🪞<span>{` Round ${av.round} of ${av.rounds}`}</span></>} />

      <AainaChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? av.turnId : null}
        turnEndsAt={turnEndsAt}
        out={isOut}
        tag={(id) => {
          const score = av.scores[id] ?? 0;
          const got = last?.gained[id] ?? 0;
          return (
            <>
              <LampChip color={colorOf(id)} dim={isOut(id)} />
              <b key={score} className="pg-num bump">{score}</b>
              {got > 0 && !isOut(id) && <i key={`g${last?.seq}`} className="aa-got">{`+${got}`}</i>}
            </>
          );
        }}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />

      <div ref={boardRef} className="aa-stage">
        <AainaBoard
          tiles={plan ? plan.tiles : av.tiles}
          lamps={lamps}
          murals={av.murals}
          rays={rays}
          arrows={playing ? { blocked: av.blocked, picked: pick, live, onPick } : undefined}
          ghost={plan ? { at: plan.at, out: plan.out } : null}
          slide={plan ? null : slide}
          pops={pops}
          label="Mirror palace floor: push arrows round the edge"
        />
      </div>

      <SpareTray
        round={av.round}
        rounds={av.rounds}
        tile={myTurn ? tileIn : av.spare}
        mine={myTurn}
        busy={t.busy}
        waiting={t.watching && waiting ? `👀 Watching · ${waiting}` : waiting}
        plan={plan}
        gains={gains}
        onFlip={onFlip}
        onPush={onPush}
        tileRef={trayRef}
        landing={fly.landing}
        lastLine={lastLine}
      />
      {fly.node}

      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={!!slide} podium={<AainaPodium view={view} av={av} colorOf={colorOf} lamps={lamps} rays={finalRays} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
