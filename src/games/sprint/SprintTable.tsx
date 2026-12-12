import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { serverNow } from '../../lib/serverClock';
import { sfx, unlockAudio } from '../../lib/sounds';
import { unlockSpeech } from '../../lib/speech';
import { useOnChange } from '../../components/tableParts';
import { gameLookOf } from '../../lib/gameLooks';
import { SPRINT_FUEL_CAN, type SprintHeld, type SprintInput, type SprintView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, partyColor, partyOrder, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { POWER } from './cans';
import { Driver, type DriveEvent } from './drive';
import { useRace } from './race';
import { useSprintControls } from './controls';
import { ordinal, secs, SprintBanner, SprintLights, SprintPedals, SprintSpeed } from './Parts';
import { SprintPodium } from './Podium';
import { SprintStandings } from './Standings';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/sprint.css';

// Sadak Sprint table: the race path above the straight road (mine solid, the rest as ghosts), a small standings list in its corner, Gas (and Power, Nitro) at the thumbs

/** the road shakes after a hit */
const SHAKE: Keyframe[] = [{ transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 2px)' }, { transform: 'translate(5px, -2px)' }, { transform: 'translate(-3px, 1px)' }, { transform: 'translate(0, 0)' }];
/** the tap hints show for the first seconds of the race */
const HINT_MS = 5000;
/** a kept power: the pop over my car when taken and when used */
const KEPT: Record<SprintHeld, { ready: string; used: string }> = {
  shield: { ready: '🛡️ Shield ready', used: '🛡️ Shield on!' },
  jump: { ready: '🦘 Jump ready', used: '🦘 Jump!' },
  turbo: { ready: '🚀 Turbo ready', used: '🚀 Turbo!' },
};
/** the status line while a power waits on the Power button */
const READY: Record<SprintHeld, string> = {
  shield: '🛡️ Shield ready: tap Power to use it',
  jump: '🦘 Jump ready: tap Power to use it',
  turbo: '🚀 Turbo ready: tap Power to use it',
};
const POP_MS = 900;

interface Pop {
  key: number;
  text: string;
  color: string;
  x: number;
  y: number;
}

export function SprintTable(props: PluggedTableProps) {
  const sv = props.view.plugged?.kind === 'sprint' ? props.view.plugged.sprint : null;
  if (!sv) return <main className="screen center-screen">Clearing the road…</main>;
  return <SprintInner {...props} sv={sv} />;
}

function SprintInner({ view, actions, bubbles, auth, sv }: PluggedTableProps & { sv: SprintView }) {
  const t = usePartyTable(view);
  // the race's own seat order keeps colours steady when someone leaves
  const order = partyOrder(view, Object.keys(sv.cars));
  const colorOf = (id: string | null | undefined) => partyColor(order, id);
  // each car's look (My looks): shape and stickers on top of the seat colour
  const looks = Object.fromEntries(order.map((id) => [id, gameLookOf(view.players, 'sprint', id)]));
  const lookOf = (id: string) => looks[id] ?? {};
  const [drive] = useState(() => {
    const d = new Driver(view.meId);
    d.onView(sv, serverNow());
    return d;
  });
  useEffect(() => drive.onView(sv, serverNow()), [sv]);
  const powers = sv.mode === 'powers';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meAt = useRef<{ x: number; y: number } | null>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const [nitro, setNitro] = useState(false);
  const [gasOn, setGasOn] = useState(false);
  const [flash, setFlash] = useState(0);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(id);
  }, [toast]);
  const [pop, setPop] = useState<Pop | null>(null);
  const popUp = (text: string, color: string) => {
    const at = meAt.current;
    if (at) setPop({ key: ++seq.current, text, color, x: at.x, y: at.y });
  };
  useEffect(() => {
    if (!pop) return;
    const id = window.setTimeout(() => setPop(null), POP_MS);
    return () => window.clearTimeout(id);
  }, [pop]);
  // a Nitro can is explained in the strip once a race
  const told = useRef(0);

  const seated = !t.watching && !!sv.cars[view.meId];
  const racing = t.playing && sv.phase !== 'over';
  const live = seated && racing && drive.car.finish === null;
  const send = (i: SprintInput) => actions.gameMoveQuiet({ kind: 'sprint', move: { type: 'input', tick: i.tick, lane: i.lane, boost: i.boost, gas: i.gas, use: i.use } });

  const hit = () => {
    setFlash((n) => n + 1);
    navigator.vibrate?.(60);
    if (!reducedMotion()) roadRef.current?.animate?.(SHAKE, { duration: 320, easing: 'ease-out' });
  };
  const onEvent = (e: DriveEvent) => {
    if (e.kind === 'cone') {
      sfx.spikeHit();
      hit();
      say('🚧 Cone! Slowed down', 'bad');
    } else if (e.kind === 'pit') {
      sfx.spikeThud();
      hit();
      say('🕳️ Pothole! Slowed down', 'bad');
    } else if (e.kind === 'oil') {
      sfx.sprintSkid();
      hit();
      say("🛢️ Oil! Can't steer", 'bad');
    } else if (e.kind === 'block') {
      sfx.sprintBlock();
      navigator.vibrate?.(20);
      popUp('🛡️ Blocked!', POWER.shield.color);
    } else if (e.kind === 'use') {
      if (!e.power) return;
      sfx.sprintPower(e.power);
      navigator.vibrate?.(30);
      popUp(KEPT[e.power].used, POWER[e.power].color);
    } else if (e.kind === 'nitro') {
      sfx.ludoBonus();
      popUp('⛽ Nitro!', POWER.nitro.color);
      if (told.current !== sv.startsAt) say(`⛽ Nitro tank +${SPRINT_FUEL_CAN}`, 'good');
      told.current = sv.startsAt;
    } else if (e.kind === 'shield' || e.kind === 'jump' || e.kind === 'turbo') {
      // kept for the Power button, which fills with it
      sfx.ludoBonus();
      navigator.vibrate?.(20);
      popUp(KEPT[e.kind].ready, POWER[e.kind].color);
    } else {
      sfx.ludoHome();
      navigator.vibrate?.([60, 40, 120]);
      confettiAt(t.seatEls.current.get(view.meId), { count: 40, spread: 1 });
    }
  };
  const pathRef = useRef<HTMLCanvasElement>(null);
  const hud = useRace({ drive, canvas: canvasRef, path: pathRef, meAt, seated, live, colorOf, lookOf, order, send, onEvent });
  // live places: one set of numbers for the cars and the standings
  const posOf = (id: string) => hud.pos[id] ?? order.indexOf(id) + 1;
  const ranked = hud.rank.length ? hud.rank : order.filter((id) => sv.cars[id]);

  const started = hud.now >= sv.startsAt;
  const boost = (on: boolean) => {
    // Normal races have no Nitro
    const next = on && live && powers;
    setNitro(next);
    if (drive.boost === next) return;
    drive.boost = next;
    drive.flushNow(serverNow(), send);
  };
  const gas = (on: boolean) => {
    const next = on && live;
    setGasOn(next);
    if (drive.gas === next) return;
    drive.gas = next;
    drive.flushNow(serverNow(), send);
  };
  // the Power button: the kept power goes with an input on the step now
  const use = () => {
    if (!live || !powers || serverNow() < sv.startsAt || !drive.usePower()) return;
    drive.flushNow(serverNow(), send);
  };
  const steered = (ok: boolean) => {
    if (!ok) return;
    sfx.sprintLane();
    drive.flushNow(serverNow(), send);
  };
  const zone = useSprintControls({
    nudge: (dir) => live && serverNow() >= sv.startsAt && steered(drive.nudge(dir)),
    laneFrom: (base, dir) => live && serverNow() >= sv.startsAt && steered(drive.setLane(base + dir)),
    lane: () => drive.lane,
    boost,
    gas,
    use,
  });
  useEffect(() => {
    if (live) return;
    boost(false);
    gas(false);
  }, [live]);
  useOnChange(hud.boosting, (b) => b && sfx.sprintNitro());

  // the 3-2-1, GO for a moment, and the last seconds of the grace time
  const toStart = sv.startsAt - hud.now;
  const count = !racing ? null : toStart > 0 ? Math.ceil(toStart / 1000) : toStart > -900 ? 0 : null;
  useOnChange(count, (n) => n !== null && n <= 3 && sfx.arcadeBeep(n === 0));
  const graceLeft = racing && sv.endsAt !== null ? Math.max(0, Math.ceil((sv.endsAt - hud.now) / 1000)) : null;
  const driving = seated && hud.finish === null;
  useOnChange(driving && graceLeft !== null && graceLeft <= 5 ? graceLeft : null, (s) => s !== null && s > 0 && sfx.arcadeTick(s <= 3));

  // my own finish shows at once; once the race is over only the server's counts (the line may come after the end)
  const myFinish = sv.phase === 'over' ? (sv.cars[view.meId]?.finish ?? null) : (sv.cars[view.meId]?.finish ?? hud.finish);
  const place = sv.places[view.meId];
  const finishOf = (id: string) => (id === view.meId && seated ? myFinish : (sv.cars[id]?.finish ?? null));
  const banner =
    seated && myFinish !== null
      ? { text: place ? `🏁 Finished ${ordinal(place)} · ${secs(myFinish)} s` : `🏁 Finished · ${secs(myFinish)} s`, sub: racing ? (graceLeft !== null ? `Race ends in ${graceLeft}` : undefined) : undefined, tone: 'gold' as const }
      : graceLeft !== null
        ? { text: `Race ends in ${graceLeft}`, sub: driving ? 'Get over the line!' : undefined, tone: 'warn' as const }
        : seated && sv.phase === 'over'
          ? { text: "⏱ Time's up", tone: 'plain' as const }
          : null;
  const status = !t.playing || sv.phase === 'over'
    ? ''
    : t.watching || !seated
      ? '👀 Watching the race'
      : count !== null && count > 0
        ? 'Get ready: tap left or right to switch lanes'
        : myFinish !== null
          ? 'Waiting for the others'
          : hud.spin > 0
            ? '🌀 Spinning: no steering'
            : hud.shield
              ? '🛡️ Shield on: your next hit is blocked'
              : hud.held
                ? READY[hud.held]
                : 'Tap left or right to switch lanes · hold ⏩ Gas';
  const hints = live && started && toStart > -HINT_MS;
  const km = (sv.length / 100_000).toFixed(1);
  const pedals = seated;
  const inRoom = (id: string) => view.players.some((p) => p.id === id);

  return (
    <main
      className="table ld-table pg-table sr-table"
      onPointerDownCapture={() => {
        unlockAudio();
        unlockSpeech();
      }}
    >
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🏎️{powers && '⚡'}<span>{` Sadak Sprint · ${km} km${sv.traffic === 'heavy' ? ' · Busy' : ''}${powers ? ' · ⚡ Powers' : ''}`}</span></>} />

      <PartyStrip toast={toast} status={status} mine={live} live={live && graceLeft !== null} />

      <div className="sr-path" role="img" aria-label="Race path">
        <canvas ref={pathRef} aria-hidden />
      </div>

      <div className={cx('sr-stage', live && 'live', !pedals && 'bare')} {...zone}>
        <div className="sr-road" ref={roadRef}>
          <canvas ref={canvasRef} className="sr-canvas" role="img" aria-label="The road" />
        </div>
        {flash > 0 && <span key={flash} className="sr-flash" aria-hidden />}
        {pop && (
          <span key={pop.key} className="sr-pop" style={{ left: pop.x, top: pop.y, color: pop.color }} aria-hidden>
            {pop.text}
          </span>
        )}
        {hints && (
          <div className="sr-taps" aria-hidden>
            <span>‹</span>
            <span>›</span>
          </div>
        )}
        <SprintStandings
          ids={ranked}
          meId={view.meId}
          posOf={posOf}
          colorOf={colorOf}
          nameOf={t.name}
          finishOf={finishOf}
          bubbleOf={(id) => [...t.fresh(bubbles)].reverse().find((b) => b.from === id) ?? null}
          seated={inRoom}
          connected={(id) => view.players.find((p) => p.id === id)?.connected !== false}
          tappable={!(live && started)}
          onTap={t.setTarget}
          rowRef={(id, el) => {
            if (el) t.seatEls.current.set(id, el);
            else t.seatEls.current.delete(id);
          }}
        />
        {seated && <SprintSpeed speed={hud.speed} />}
        {count !== null && <SprintLights count={count} />}
        {banner && count === null && <SprintBanner {...banner} />}
      </div>

      {pedals && (
        <SprintPedals
          powers={powers}
          live={live}
          gas={gasOn}
          nitro={nitro}
          fuel={hud.fuel}
          boosting={hud.boosting}
          held={hud.held}
          active={hud.active}
          onGas={gas}
          onBoost={boost}
          onUse={use}
        />
      )}

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<SprintPodium view={view} sv={sv} order={order} colorOf={colorOf} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
