import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { gameLookOf } from '../../lib/gameLooks';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { DARTS_PER_TURN, type DartThrow, type DartsView } from '../../types';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { ExtraOffer } from '../../fun/ExtraOffer';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, partyColor, partyOrder, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { useAim, Reticle } from './Aim';
import { DartBoard } from './Board';
import { Dart } from './Dart';
import { DartsPodium } from './Podium';
import { BullMarks, BullPanel, mm, placeWord, useBullOff } from './BullOff';
import { checkoutHint, dartLabel, dartTone, dartWord } from './words';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/darts.css';

/** the server holds a finished turn 1.6 s (longer when its last dart can be thrown again); once the turn moves on, the darts come out after this */
const PULL_MS = 500;

type Toast = PartyToast;
interface Pop {
  key: number;
  x: number;
  y: number;
  text: string;
  tone: string;
}

export function DartsTable(props: PluggedTableProps) {
  const dv = props.view.plugged?.kind === 'darts' ? props.view.plugged.darts : null;
  if (!dv) return <main className="screen center-screen">Setting up the board…</main>;
  return <DartsInner {...props} dv={dv} />;
}

function DartsInner({ view, actions, bubbles, auth, dv }: PluggedTableProps & { dv: DartsView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = partyOrder(view, Object.keys(dv.left));
  const colorOf = (id: string | null | undefined) => partyColor(order, id);
  const turnEndsAt = useTurnEndsAt(view);
  const myTurn = t.playing && dv.turnId === view.meId;
  // darts a turn and the fair-turns fields (an older server or engine sends none: three darts, no rounds)
  const perTurn = dv.perTurn ?? DARTS_PER_TURN;
  const waiting = dv.waiting ?? [];
  const bull = useBullOff(dv);
  const bullLive = !!bull?.live;
  // darts on the board: this turn's, and the last turn's for a moment after it ends
  const [stuck, setStuck] = useState<DartThrow[]>(() => dv.thrown);
  const [freshSeq, setFreshSeq] = useState<number | null>(null);
  const [pulling, setPulling] = useState(false);
  // the dart its thrower paid to throw again: it comes out by itself
  const [taken, setTaken] = useState<number | null>(null);
  const takenRef = useRef<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [pop, setPop] = useState<Pop | null>(null);
  const [sent, setSent] = useState(false);
  // a red BUST stamp over the board for a moment (the turn is over, so it blocks nothing)
  const [stamp, setStamp] = useState<number | null>(null);
  useEffect(() => {
    if (stamp === null) return;
    const id = window.setTimeout(() => setStamp(null), 1500);
    return () => window.clearTimeout(id);
  }, [stamp]);
  const seq = useRef(0);
  const pullTimer = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const shake = useRef<HTMLDivElement>(null);

  const say = (text: string, tone: Toast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1700);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!pop) return;
    const id = window.setTimeout(() => setPop(null), 1300);
    return () => window.clearTimeout(id);
  }, [pop]);

  // each dart: fly in, thud, the score pops up; then busts, 180s and checkouts
  useOnChange(dv.last?.seq ?? null, () => {
    const last = dv.last;
    if (!last) return;
    setSent(false);
    setPulling(false);
    setTaken(null);
    takenRef.current = null;
    // the thrower's turn goes on: keep their darts up
    if (last.playerId === dv.turnId) window.clearTimeout(pullTimer.current);
    const turn = last.dart === 1 ? [last] : dv.thrown.some((d) => d.seq === last.seq) ? dv.thrown : [...stuck.filter((d) => d.playerId === last.playerId && d.seq !== last.seq), last];
    setStuck(turn);
    setFreshSeq(last.seq);
    later(
      () => {
        // taken back before it even landed here
        if (takenRef.current === last.seq) return;
        if (last.ring === 'miss') sfx.dartMiss();
        else sfx.dartThud();
        if (last.dist !== undefined) {
          // a bull-off dart: how far from the centre pops up; no scores change
          if (last.ring === 'bull') sfx.dartBull();
          setPop({ key: last.seq, x: last.x, y: last.y, text: mm(last.dist), tone: last.ring === 'bull' || last.ring === 'outerBull' ? 'bull' : '' });
          return;
        }
        setPop({
          key: last.seq,
          x: last.x,
          y: last.y,
          text: dartLabel(last),
          tone: dartTone(last.ring),
        });
        if (last.playerId === view.meId && (last.ring === 'bull' || last.ring === 'treble')) navigator.vibrate?.(30);
        if (last.bust) {
          sfx.dartBust();
          say('BUST! Score goes back', 'bad');
          setStamp(last.seq);
          if (!reducedMotion()) shake.current?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300 });
          if (last.playerId === view.meId) navigator.vibrate?.(80);
        } else if (dv.left[last.playerId] === 0) {
          sfx.dartCheckout();
          // hitting zero mid-round waits while the rest finish it
          if ((dv.waiting ?? []).includes(last.playerId)) say(`🎯 Checkout! ${t.name(last.playerId)} hit zero · the rest finish the round`, 'gold');
          else if (dv.bullOff?.ids.includes(last.playerId)) say(`🎯 Checkout! ${t.name(last.playerId)} hit zero`, 'gold');
          else say(`🎯 Checkout! ${t.name(last.playerId)} ${last.playerId === view.meId ? 'finish' : 'finishes'}`, 'gold');
          confettiAt(t.seatEls.current.get(last.playerId), {
            count: 60,
            spread: 1.3,
          });
          confettiAt(wrap.current, { count: 50, spread: 1.2 });
        } else if (perTurn === 3 && last.dart === 3 && turn.length === 3 && turn.reduce((s, d) => s + d.score, 0) === 180) {
          sfx.dart180();
          say('ONE HUNDRED AND EIGHTY! 🔥', 'gold');
          navigator.vibrate?.([60, 40, 60, 40, 120]);
          confettiAt(wrap.current, { count: 80, spread: 1.5 });
        } else if (last.ring === 'bull') {
          sfx.dartBull();
          say('BULLSEYE! 50', 'gold');
        } else if (last.ring === 'treble' && last.number === 20) say('Treble 20! 🔥', 'good');
      },
      reducedMotion() ? 0 : 330,
    );
  });
  // a dart taken back: the same turn of the same round holds fewer darts now, so that one and its marks go
  const turnDarts = useRef({ key: '', seqs: [] as number[] });
  useEffect(() => {
    const was = turnDarts.current;
    const key = `${dv.round}:${dv.turnId}`;
    const seqs = dv.thrown.map((d) => d.seq);
    turnDarts.current = { key, seqs };
    const gone = was.seqs.find((s) => !seqs.includes(s));
    if (gone === undefined || was.key !== key || !t.playing || dv.bullOff || seqs.length >= was.seqs.length) return;
    takenRef.current = gone;
    setTaken(gone);
    setFreshSeq(null);
    setPop(null);
    setStamp(null);
    setToast(null);
  }, [dv]);
  useEffect(() => {
    if (taken === null) return;
    const id = window.setTimeout(() => (setStuck((s) => s.filter((d) => d.seq !== taken)), setTaken(null)), 350);
    return () => window.clearTimeout(id);
  }, [taken]);
  // a bull-off starts, or an exact tie throws again (after the checkout cheer)
  useOnChange(dv.bullOff ? `${dv.bullOff.place}:${dv.bullOff.round}` : null, (key) => {
    if (!key) return;
    const again = (dv.bullOff?.round ?? 1) > 1;
    later(() => {
      sfx.turn();
      say(again ? 'Exact tie: throw again' : '🎯 Bull-off: closest to the centre wins', 'gold');
    }, again ? 300 : 1900);
  });
  // a turn over: the darts come out after a moment
  useOnChange(dv.turnId, () => {
    window.clearTimeout(pullTimer.current);
    // once the game is over the last darts stay in the board
    if (!t.over) pullTimer.current = window.setTimeout(() => setPulling(true), PULL_MS);
  });
  useEffect(() => () => window.clearTimeout(pullTimer.current), []);
  useEffect(() => {
    if (!pulling) return;
    const id = window.setTimeout(() => (setStuck((s) => s.filter((d) => d.playerId === dv.turnId && dv.thrown.some((x) => x.seq === d.seq))), setPulling(false)), 350);
    return () => window.clearTimeout(id);
  }, [pulling]);
  // my turn
  useOnChange(myTurn ? dv.turnId : null, (id) => {
    if (!id) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(100);
  });

  // a turn is over (all its darts, a bust or a checkout) while the server still holds it with the thrower; in a bull-off, once their one dart is in
  const turnOver = bull?.live
    ? bull.allIn || bull.darts.some((d) => d.playerId === dv.turnId)
    : dv.thrown.length >= perTurn || (!!dv.last?.bust && dv.last.playerId === dv.turnId) || (!!dv.turnId && dv.left[dv.turnId] === 0);
  const canThrow = myTurn && !t.busy && !sent && !turnOver;
  const { step, handlers } = useAim(wrap, reticle, canThrow, (x, y) => {
    unlockAudio();
    sfx.dartWhoosh();
    setSent(true);
    void t.act(() => actions.gameMove({ kind: 'darts', move: { type: 'throw', x, y } }));
  });
  // a lost or refused throw frees the board again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  // the chalkboard: the thrower's darts this turn (or the turn that just ended)
  const showId = stuck[0]?.playerId ?? dv.turnId;
  const shown = stuck.filter((d) => d.playerId === showId && d.seq !== taken);
  const bust = shown.some((d) => d.bust);
  const total = shown.reduce((s, d) => s + d.score, 0);
  const need = showId ? (dv.left[showId] ?? dv.start) : 0;
  const hint = showId && !bust && showId === dv.turnId ? checkoutHint(need, perTurn - dv.thrown.length) : null;
  // a player's points left on the chips and the chalkboard: a place, the bull-off, waiting for the round, or the number
  const placeOf = (id: string) => ((dv.left[id] ?? dv.start) === 0 ? dv.places[id] : undefined);
  const inBull = (id: string) => !!bull?.bo.ids.includes(id) && !dv.places[id];
  const isWaiting = (id: string) => waiting.includes(id) && !dv.places[id];
  const chalk = (
    <div className={cx('dt-chalk', bust && 'bust')} style={{ '--pc': colorOf(showId) } as CSSProperties}>
      <ul className="dt-chalk-scores">
        {order.map((id) => {
          const left = dv.left[id] ?? dv.start;
          // the last one in gets a place too, but only 0 left is a checkout
          const place = placeOf(id);
          return (
            <li key={id} className={cx(id === dv.turnId && t.playing && 'now')} style={{ '--pc': colorOf(id) } as CSSProperties}>
              <span data-no-translate>{t.name(id)}</span>
              <b key={left}>{place ? `✓ ${placeWord(place)}` : inBull(id) || isWaiting(id) ? '🎯 0' : left}</b>
            </li>
          );
        })}
      </ul>
      {bull ? (
        <BullPanel st={bull} turnId={dv.turnId} colorOf={colorOf} nameOf={t.name} meId={view.meId} />
      ) : (
        <div className="dt-chalk-turn">
          {dv.round > 0 && <p className="dt-chalk-round">{`Round ${dv.round}`}</p>}
          <p className="dt-chalk-name" data-no-translate>
            {showId ? t.plainName(showId) : '🏁'}
          </p>
          <p className="dt-chalk-darts">
            {Array.from({ length: perTurn }, (_, i) => (
              <span key={i} className={cx(shown[i] && 'hit')}>
                {shown[i] ? dartWord(shown[i]) : '·'}
              </span>
            ))}
          </p>
          {/* one dart a turn: its word says it all */}
          {(bust || perTurn > 1) && <p className="dt-chalk-total">{bust ? 'BUST' : `= ${total}`}</p>}
          {hint && <p className="dt-chalk-need">{hint}</p>}
        </div>
      )}
      {/* throw that dart again: beside this turn's darts, over the points list (the chips show those too) */}
      <div className="dt-offer">{t.playing && <ExtraOffer />}</div>
    </div>
  );

  const status = !t.playing
    ? ''
    : bullLive && bull?.again.length
      ? 'Exact tie: throw again'
      : myTurn
        ? turnOver
          ? bullLive
            ? '🎯 Bull-off: closest to the centre wins'
            : 'Turn over'
          : sent || step === 'lock'
            ? 'Throwing…'
            : step === 'x'
              ? '↔ Now tap to set left–right'
              : bullLive
                ? '🎯 Bull-off! Aim at the bull · ↕ tap to set height'
                : perTurn > 1
                  ? `Your turn! ↕ Tap to set height · dart ${dv.thrown.length + 1} of ${perTurn}`
                  : 'Your turn! ↕ Tap to set height'
        : bullLive
          ? `🎯 Bull-off: ${t.name(dv.turnId)} ${dv.turnId === view.meId ? 'are' : 'is'} throwing…`
          : `${t.name(dv.turnId)} ${dv.turnId === view.meId ? 'are' : 'is'} throwing…`;
  // the line under the chalkboard: who waits for the round, the bull-off's place, else the game's numbers
  const waitingNames = order.filter(isWaiting).map((id) => t.name(id));
  const footLine = bullLive && bull
    ? `🎯 Bull-off for ${placeWord(bull.bo.place)} place · exact ties throw again`
    : waitingNames.length
      ? `🎯 ${waitingNames.join(', ')}: hit zero, waiting for the round`
      : `Start ${dv.start} · ${perTurn} dart${perTurn === 1 ? '' : 's'} a turn · exactly 0 to finish · below 0 is a bust`;

  return (
    <main className="table ld-table pg-table dt-table">
      <PartyTopbar
        t={t}
        view={view}
        actions={actions}
        chip={
          <>
            🎯<span>{` Darts ${dv.start}`}</span>
          </>
        }
      />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={dv.turnId}
        turnEndsAt={turnEndsAt}
        extra={() => 'dt-seat'}
        tag={(id) => {
          const left = dv.left[id] ?? dv.start;
          const place = placeOf(id);
          return (
            <>
              <span className="pg-swatch" />
              {place ? (
                <b className="pg-num dt-done">✓ {placeWord(place)}</b>
              ) : inBull(id) ? (
                // short enough for four chips on a 360 px phone; the full words for screen readers
                <b className="pg-num dt-wait" aria-label="In the bull-off: closest to the centre wins">
                  🎯 Bull
                </b>
              ) : isWaiting(id) ? (
                <b className="pg-num dt-wait" aria-label="Hit zero, waiting for the round">
                  🎯 0 ⏳
                </b>
              ) : (
                <b key={left} className="pg-num dt-left bump">
                  {left}
                </b>
              )}
            </>
          );
        }}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={canThrow && step === 'y'} />

      <div className="pg-stage dt-stage">
        <div className="dt-cabinet" aria-hidden />
        <div ref={shake} className="dt-shake">
          <div ref={wrap} className={cx('ld-board-wrap dt-wall', canThrow && 'live', (step === 'x' || step === 'lock') && 'holding')} {...handlers}>
            <DartBoard />
            {/* in a bull-off every dart of the round stays up, each with its distance */}
            {bull && <BullMarks st={bull} colorOf={colorOf} />}
            {(bull ? bull.darts : stuck).map((d) => (
              <Dart key={d.seq} x={d.x} y={d.y} color={colorOf(d.playerId)} look={gameLookOf(view.players, 'darts', d.playerId).flights} fresh={d.seq === freshSeq} out={!bull && (pulling || d.seq === taken)} />
            ))}
            {pop && (
              <span
                key={pop.key}
                className={cx('dt-pop', pop.tone)}
                style={{
                  left: `${50 + (Math.max(-0.75, Math.min(0.75, pop.x)) / 1.32) * 50}%`,
                  top: `${50 - (Math.max(-0.7, Math.min(0.9, pop.y)) / 1.32) * 50}%`,
                }}
                aria-hidden
              >
                {pop.tone === 'bull' && <i className="dt-burst" />}
                {pop.text}
              </span>
            )}
            {stamp !== null && (
              <span key={`bust${stamp}`} className="dt-stamp" aria-hidden>
                BUST
              </span>
            )}
            <Reticle elRef={reticle} step={step} />
          </div>
        </div>
      </div>

      <div className="pg-foot">{chalk}</div>
      <p className={cx('ld-sixes pg-rules-line', (bullLive || waitingNames.length > 0) && 'dt-note')}>{footLine}</p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<DartsPodium view={view} dv={dv} order={order} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
