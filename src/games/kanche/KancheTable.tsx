import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { kancheFreeEdges, KANCHE_EMPTY, KANCHE_GREY, type KancheDir, type KancheView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { Banner, Flyers, GiftChips, RoundPill, TiltDock, type Flyer, type KancheBanner } from './Parts';
import { KanchePodium } from './Podium';
import { KancheTray, Marble, ROLL_MS, type TrayRoll } from './Tray';
import { DIR_ARROW, droppedAt, giftsOf, kancheColourName, kancheHex, lockedOf, marbleLooks, previewTilt } from './lib';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/kanche.css';
import '../../styles/kanche-table.css';

// Kanche Jhatka table: chips on top, the tray full width, a cross pad under it; drop on an edge, then tilt

const KEY_DIR: Record<string, KancheDir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

export function KancheTable(props: PluggedTableProps) {
  const kv = props.view.plugged?.kind === 'kanche' ? props.view.plugged.kanche : null;
  if (!kv) return <main className="screen center-screen">Filling the tray…</main>;
  return <KancheInner {...props} kv={kv} />;
}

function KancheInner({ view, actions, bubbles, auth, kv }: PluggedTableProps & { kv: KancheView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = kv.seats;
  const colourOf = (id: string | null | undefined) => order.indexOf(id ?? '');
  const colorOf = (id: string) => kancheHex(kv.gone.includes(id) ? KANCHE_GREY : Math.max(0, colourOf(id)));
  const mine = colourOf(view.meId);
  // each colour's marble look, as its player picked it (everyone sees it)
  const looks = marbleLooks(view.players, kv.seats);
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !kv.winner;
  const myTurn = playing && !t.watching && kv.turnId === view.meId;
  const [pick, setPick] = useState<KancheDir | null>(null);
  const [lean, setLean] = useState<KancheDir | null>(null);
  const [repick, setRepick] = useState(false);
  const [sent, setSent] = useState(false);
  const [roll, setRoll] = useState<TrayRoll | null>(null);
  const [banner, setBanner] = useState<KancheBanner | null>(null);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!banner) return;
    const id = window.setTimeout(() => setBanner(null), 1900);
    return () => window.clearTimeout(id);
  }, [banner]);

  const n = kv.size * kv.size;
  const locked = useMemo(() => lockedOf(n, kv.locked), [n, kv.locked]);
  // this turn's marble sits in its cell (drawn even if the server keeps it apart)
  const cells = useMemo(() => {
    if (kv.placed === null || kv.cells[kv.placed] !== KANCHE_EMPTY || !kv.turnId) return kv.cells;
    const out = [...kv.cells];
    out[kv.placed] = colourOf(kv.turnId);
    return out;
  }, [kv.cells, kv.placed, kv.turnId]);
  const free = useMemo(() => kancheFreeEdges(cells, kv.size), [cells, kv.size]);
  const needPlace = myTurn && kv.placed === null && kv.step === 'place' && free.length > 0;
  const canTilt = myTurn && !t.busy && !sent && !repick && (kv.placed !== null || kv.step === 'tilt' || free.length === 0);
  const edges = useMemo(() => new Set(myTurn && !t.busy && !sent && (needPlace || repick) ? free : []), [myTurn, t.busy, sent, needPlace, repick, free]);
  const khatra = useMemo(() => new Set(kv.glow ? kv.khatra : []), [kv.glow, kv.khatra]);
  const shown = canTilt ? (lean ?? pick) : null;
  const ghost = useMemo(() => (kv.preview && shown ? previewTilt(cells, locked, kv.size, shown, kv.lockSize, kv.grow) : null), [kv.preview, shown, cells, locked, kv.size, kv.lockSize, kv.grow]);
  const gifts = giftsOf(ghost, mine);
  const ownLock = ghost ? (ghost.byColour[mine] ?? 0) : 0;
  const lastDrop = useMemo(() => (kv.last ? droppedAt(kv.last.placed, kv.last.moves) : null), [kv.last?.seq]);
  const lastRound = kv.round >= kv.supply;

  // a new turn: forget the picked arrow and the re-pick
  useOnChange(`${kv.turnId}|${kv.last?.seq ?? 0}`, () => {
    setPick(null);
    setLean(null);
    setRepick(false);
    setSent(false);
  });
  useOnChange(myTurn, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });
  // a dropped (or moved) marble: a soft knock
  useOnChange(kv.placed, (p) => {
    setSent(false);
    if (p !== null) sfx.gomokuStone();
  });

  // each tilt: replay the rolls, then the locks (gold pulse, banner, points flying to the chips)
  useOnChange(kv.last?.seq ?? null, () => {
    const last = kv.last;
    if (!last) return;
    setRoll({ seq: last.seq, moves: last.moves, locked: last.locked, dir: last.dir });
    if (last.moves.length) sfx.carromClack(Math.min(1, 0.3 + last.moves.length * 0.08));
    if (!last.locked.length) return;
    const tilter = colourOf(last.playerId);
    const byColour: Record<number, number[]> = {};
    for (const i of last.locked) (byColour[kv.cells[i]] ??= []).push(i);
    const own = byColour[tilter]?.length ?? 0;
    const given = Object.entries(last.gifts).filter(([, k]) => k > 0);
    const giftLine = given.map(([to]) => `GIFT! (${t.name(last.playerId)} se ${t.name(to)} ko)`).join(' · ');
    later(() => {
      if (own) sfx.utttBoard();
      if (given.length) sfx.chessOffer();
      navigator.vibrate?.(own ? [30, 40, 60] : [60]);
      if (own) setBanner({ key: last.seq, text: `JAM GAYA! +${own}`, sub: giftLine || (last.playerId === view.meId ? undefined : t.plainName(last.playerId)), tone: 'gold' });
      else if (giftLine) setBanner({ key: last.seq, text: giftLine, tone: 'gift' });
    }, ROLL_MS);
    if (reducedMotion()) return;
    const box = trayRef.current?.querySelector('.kc-floor')?.getBoundingClientRect();
    if (!box) return;
    const cell = box.width / kv.size;
    const fly: Flyer[] = Object.entries(byColour).flatMap(([c, at]) => {
      const owner = order[Number(c)];
      const chip = owner ? t.seatEls.current.get(owner)?.getBoundingClientRect() : undefined;
      if (!chip) return [];
      const x = box.left + (at.reduce((a, i) => a + (i % kv.size), 0) / at.length + 0.5) * cell;
      const y = box.top + (at.reduce((a, i) => a + Math.floor(i / kv.size), 0) / at.length + 0.5) * cell;
      return [{ key: `${last.seq}-${c}`, n: at.length, colour: Number(c), x, y, dx: chip.left + chip.width / 2 - x, dy: chip.top + chip.height / 2 - y }];
    });
    later(() => setFlyers(fly), ROLL_MS + 200);
    later(() => setFlyers([]), ROLL_MS + 1500);
  });

  // the last round starts: once
  const lastSeen = useRef(lastRound);
  useEffect(() => {
    if (!playing || !lastRound || lastSeen.current) return;
    lastSeen.current = true;
    sfx.spikeWarn();
    say('⏳ Aakhri Chakkar! Last round', 'gold');
  }, [lastRound, playing]);

  const send = (move: Parameters<typeof actions.gameMove>[0]) => {
    unlockAudio();
    setSent(true);
    void t.act(async () => {
      const ok = await actions.gameMove(move);
      if (!ok) setSent(false);
    });
  };
  // a refused or lost move frees the tray again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const place = (cell: number) => {
    if (!myTurn || t.busy || sent) return;
    if (!free.includes(cell)) {
      if (cell === kv.placed) setRepick(false);
      else if (needPlace || repick) {
        sfx.ludoOops();
        say('Drop it on an empty edge cell', 'bad');
      }
      return;
    }
    navigator.vibrate?.(12);
    setRepick(false);
    setPick(null);
    send({ kind: 'kanche', move: { type: 'place', cell } });
  };
  const tilt = (dir: KancheDir) => {
    if (!canTilt) {
      if (needPlace) say('Place a marble first', 'bad');
      return;
    }
    setPick(null);
    setLean(null);
    navigator.vibrate?.(20);
    send({ kind: 'kanche', move: { type: 'tilt', dir } });
  };
  // an arrow shows the tilt first; the same arrow again (or ✓) tilts
  const tapArrow = (dir: KancheDir) => {
    if (!canTilt) return tilt(dir);
    if (pick === dir) return tilt(dir);
    sfx.gomokuGhost();
    setPick(dir);
  };

  // laptops: arrow keys pick, Enter or Space tilts
  useEffect(() => {
    if (!myTurn) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      const d = KEY_DIR[e.key];
      if (d) {
        e.preventDefault();
        tapArrow(d);
      } else if ((e.key === 'Enter' || e.key === ' ') && pick) {
        e.preventDefault();
        tilt(pick);
      } else if (e.key === 'Escape' && pick) setPick(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const status = !playing || !kv.turnId
    ? ''
    : !myTurn
      ? `${t.name(kv.turnId)}'s turn`
      : sent
        ? 'Rolling…'
        : repick
          ? 'Tap another edge cell'
          : needPlace
            ? 'Drop a kancha on an edge'
            : shown && gifts.length
              ? `🎁 Gift: ${kancheColourName(gifts[0][0])} +${gifts[0][1]}`
              : shown && ownLock
                ? `🔒 You lock +${ownLock}`
                : lean
                  ? `Let go to tilt ${DIR_ARROW[lean]}`
                  : pick
                    ? `Tap ✓ Tilt ${DIR_ARROW[pick]} to roll`
                    : 'Swipe the tray or tap an arrow';
  const marble = (id: string) => <Marble colour={kv.gone.includes(id) ? KANCHE_GREY : Math.max(0, colourOf(id))} look={looks[colourOf(id)]} className="tiny" />;
  const over = view.phase === 'over' || !!kv.winner;

  return (
    <main className={cx('table ld-table pg-table kc-table', myTurn && 'kc-my-turn', lastRound && playing && 'kc-last', myTurn && shown && gifts.length > 0 && 'kc-warn-gift', myTurn && shown && !gifts.length && ownLock > 0 && 'kc-warn-lock')} style={{ '--turn-col': kv.turnId ? colorOf(kv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🔮<span>{` Kanche Jhatka ${kv.size} × ${kv.size}`}</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? kv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={marble}
        tag={(id) => {
          const dir = kv.lastDir[id];
          const lost = kv.lost[id] ?? 0;
          return (
            <>
              {marble(id)}
              <b key={kv.score[id] ?? 0} className="pg-num bump">
                {kv.score[id] ?? 0}
              </b>
              <small className="kc-chip-sub">{`🔮${kv.left[id] ?? 0}${lost ? ` 💨${lost}` : ''}${dir ? ` ${DIR_ARROW[dir]}` : ''}`}</small>
            </>
          );
        }}
      />

      <RoundPill round={kv.round} supply={kv.supply} />
      <PartyStrip toast={toast} status={status} mine={myTurn} live={myTurn && !sent} />

      <div ref={trayRef} className="kc-stage" style={{ '--turn-col': kv.turnId ? colorOf(kv.turnId) : '#fff' } as CSSProperties}>
        <KancheTray
          size={kv.size}
          cells={cells}
          locked={locked}
          khatra={khatra}
          placed={kv.placed}
          edges={edges}
          roll={roll}
          ghost={ghost}
          lean={shown}
          over={over}
          canSwipe={canTilt}
          onTapCell={place}
          onLean={setLean}
          onSwipe={tilt}
          mine={mine}
          lastDrop={lastDrop}
          looks={looks}
        />
        <Banner b={banner} />
      </div>
      <Flyers items={flyers} />

      <div className="pg-foot kc-foot">
        {!t.watching && playing && (
          <TiltDock
            pick={canTilt ? (lean ?? pick) : null}
            live={canTilt}
            gift={gifts.length > 0}
            wait={needPlace || repick ? 'Drop first' : myTurn ? 'Pick a side' : 'Not your turn'}
            onTap={tapArrow}
            onGo={() => pick && tilt(pick)}
            undo={
              myTurn &&
              kv.placed !== null &&
              !sent && (
                <button className={cx('btn small kc-undo', repick && 'on')} onClick={() => setRepick(!repick)}>
                  {repick ? 'Keep it here' : '↩ Undo place'}
                </button>
              )
            }
            outcome={<GiftChips gifts={gifts} own={ownLock} looks={looks} />}
          />
        )}
      </div>
      <p className="ld-sixes pg-rules-line">
        {t.watching ? `👀 Watching · ${kv.lockSize} touching lock` : `🔒 ${kv.lockSize} touching lock · ${kv.grow === 'pair' ? 'Pair' : 'Touch'} grow`}
      </p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={kv.last ? ROLL_MS + (kv.last.locked.length ? 1900 : 0) : 0} podium={<KanchePodium view={view} kv={kv} colorOf={colorOf} looks={looks} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
