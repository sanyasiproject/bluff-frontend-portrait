import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { serverNow } from '../../lib/serverClock';
import { sfx, unlockAudio } from '../../lib/sounds';
import { unlockSpeech } from '../../lib/speech';
import { useOnChange } from '../../components/tableParts';
import { SPRINT_FUEL_CAN, type SprintInput, type SprintView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, partyColor, partyOrder, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { Driver, type DriveEvent } from './drive';
import { useRace } from './race';
import { useSprintControls } from './controls';
import { ordinal, secs, SprintBanner, SprintLights, SprintPedals } from './Parts';
import { SprintPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/sprint.css';

// Sadak Sprint table: chips with each car's live place, the race map and standings, the bending road on a canvas (mine solid, the rest as ghosts), Nitro at the thumb

/** the road shakes after a hit */
const SHAKE: Keyframe[] = [{ transform: 'translate(0, 0)' }, { transform: 'translate(-6px, 2px)' }, { transform: 'translate(5px, -2px)' }, { transform: 'translate(-3px, 1px)' }, { transform: 'translate(0, 0)' }];
/** the tap hints show for the first seconds of the race */
const HINT_MS = 5000;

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
  const [drive] = useState(() => {
    const d = new Driver(view.meId);
    d.onView(sv, serverNow());
    return d;
  });
  useEffect(() => drive.onView(sv, serverNow()), [sv]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const [flash, setFlash] = useState(0);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const seated = !t.watching && !!sv.cars[view.meId];
  const racing = t.playing && sv.phase !== 'over';
  const live = seated && racing && drive.car.finish === null;
  const send = (i: SprintInput) => actions.gameMoveQuiet({ kind: 'sprint', move: { type: 'input', tick: i.tick, lane: i.lane, boost: i.boost } });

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
    } else if (e.kind === 'nitro') {
      sfx.ludoBonus();
      say(`💨 Nitro can! +${SPRINT_FUEL_CAN}`, 'good');
    } else {
      sfx.ludoHome();
      navigator.vibrate?.([60, 40, 120]);
      confettiAt(t.seatEls.current.get(view.meId), { count: 40, spread: 1 });
    }
  };
  const hud = useRace({ drive, canvas: canvasRef, map: mapRef, seated, live, colorOf, order, send, onEvent });
  // live places: one set of numbers for the cars, the race map, the standings and the chips
  const posOf = (id: string) => hud.pos[id] ?? order.indexOf(id) + 1;
  const ranked = hud.rank.length ? hud.rank : order.filter((id) => sv.cars[id]);

  const started = hud.now >= sv.startsAt;
  const boost = (on: boolean) => {
    const next = on && live;
    setHeld(on && live);
    if (drive.boost === next) return;
    drive.boost = next;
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
  });
  useEffect(() => {
    if (!live) boost(false);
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
            : 'Tap left or right to switch lanes · hold 💨 Nitro';
  const hints = live && started && toStart > -HINT_MS;
  const km = (sv.length / 100_000).toFixed(1);

  return (
    <main
      className="table ld-table pg-table sr-table"
      onPointerDownCapture={() => {
        unlockAudio();
        unlockSpeech();
      }}
    >
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🏎️<span>{` Sadak Sprint · ${km} km${sv.traffic === 'heavy' ? ' · Busy' : ''}`}</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={null}
        extra={(id) => sv.places[id] === 1 && 'sr-first'}
        tag={(id) => (
          <>
            <b className={cx('sr-pos', id === view.meId && 'me')} style={{ '--pc': colorOf(id) } as CSSProperties}>
              {posOf(id)}
            </b>
            {finishOf(id) !== null && <span className="sr-home">🏁</span>}
          </>
        )}
      />

      <PartyStrip toast={toast} status={status} mine={live} live={live && graceLeft !== null} />

      <div className="sr-race" role="group" aria-label="Race map">
        <canvas ref={mapRef} className="sr-map" aria-hidden />
        <ol className="sr-standings">
          {ranked.map((id) => {
            const f = finishOf(id);
            return (
              <li key={id} className={cx(id === view.meId && 'me')} style={{ '--pc': colorOf(id) } as CSSProperties}>
                <b className={cx('sr-pos', id === view.meId && 'me')}>{posOf(id)}</b>
                <span className="sr-name" data-no-translate={id === view.meId ? undefined : true}>
                  {t.name(id)}
                </span>
                {f !== null && <small data-no-translate>{`🏁${secs(f)}`}</small>}
              </li>
            );
          })}
        </ol>
      </div>

      <div className={cx('sr-stage', live && 'live', !seated && 'watch')} {...zone}>
        <div className="sr-road" ref={roadRef}>
          <canvas ref={canvasRef} className="sr-canvas" role="img" aria-label="The road" />
        </div>
        {flash > 0 && <span key={flash} className="sr-flash" aria-hidden />}
        {hints && (
          <div className="sr-taps" aria-hidden>
            <span>‹</span>
            <span>›</span>
          </div>
        )}
        {count !== null && <SprintLights count={count} />}
        {banner && count === null && <SprintBanner {...banner} />}
      </div>

      {seated && <SprintPedals speed={hud.speed} fuel={hud.fuel} boosting={hud.boosting} held={held} live={live} onBoost={boost} />}

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<SprintPodium view={view} sv={sv} order={order} colorOf={colorOf} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
