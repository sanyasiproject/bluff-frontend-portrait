// The Navakankari table: chips on top, the status strip, the rival's tray, the carved board with its phase medallion, my tray, then Resign and the options
import { useEffect, useMemo, useRef, useState } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { gameOpt, NAVA_MILLS, navaMillsAt, type NavaMoveInput, type NavaView } from '../../types';
import { useTurnEndsAt } from '../../components/TurnTimer';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { NavaBoard, type BoardMode } from './Board';
import { canFly, seatOf, SEAT_COLORS, SEAT_NAMES, targetsOf } from './lib';
import type { MedalKind } from './Medal';
import { NavaDefs } from './NavaArt';
import { navaLooks } from './designs';
import { NavaChip, NavaHand, NavaResign } from './Parts';
import { NavaPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/nava.css';
import '../../styles/nava-board.css';
import '../../styles/nava-fx.css';
import '../../styles/nava-rules.css';

const MEDAL_TEXT: Record<MedalKind, string> = { place: 'Place', slide: 'Slide', fly: 'Fly', take: 'Take', win: 'Won', draw: 'Draw' };

export function NavaTable(props: PluggedTableProps) {
  const nv = props.view.plugged?.kind === 'nava' ? props.view.plugged.nava : null;
  if (!nv) return <main className="screen center-screen">Setting out the gotis…</main>;
  return <NavaInner {...props} nv={nv} />;
}

function NavaInner({ view, actions, bubbles, auth, nv }: PluggedTableProps & { nv: NavaView }) {
  const t = usePartyTable(view);
  const seatIdx = (id: string | null | undefined) => Math.max(0, seatOf(nv, id));
  const colorOf = (id: string | null | undefined) => SEAT_COLORS[seatIdx(id)];
  // each seat's goti design, as its player picked it (everyone sees it)
  const looks = navaLooks(view.players, nv);
  const mySeat = t.watching ? -1 : seatOf(nv, view.meId);
  const playingMe = mySeat >= 0;
  const topId = playingMe ? nv.seats[1 - mySeat] : nv.seats[1];
  const bottomId = playingMe ? view.meId : nv.seats[0];
  const turnEndsAt = useTurnEndsAt(view);
  const over = nv.phase === 'over';
  const myTurn = t.playing && playingMe && !over && nv.turnId === view.meId;
  const [sel, setSel] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const [gold, setGold] = useState<number[][]>([]);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const can = myTurn && !t.busy && !sent;
  const mode: BoardMode = !can ? null : nv.step === 'remove' ? 'remove' : nv.phase === 'place' ? 'place' : 'move';
  const fly = !!nv.turnId && canFly(nv, nv.turnId);
  const iFly = playingMe && canFly(nv, view.meId);
  const doubleMill = gameOpt<number>(view.config, 'doubleMill');
  const last = nv.last;
  const taking = !over && nv.step === 'remove';
  // the goti just taken belonged to the other player
  const goneSeat = last?.type === 'remove' ? 1 - seatIdx(last.playerId) : -1;
  const standing = useMemo(() => NAVA_MILLS.filter((m) => nv.cells[m[0]] >= 0 && m.every((q) => nv.cells[q] === nv.cells[m[0]])).map((m) => [...m]), [nv.cells]);
  const won = over ? (nv.winner ? seatIdx(nv.winner) : -1) : null;

  useOnChange(myTurn, (m) => {
    setSent(false);
    if (m) {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }
  });
  // a fresh step clears my pick
  useEffect(() => {
    setSel(null);
    setSent(false);
  }, [last?.seq, nv.turnId, nv.step]);
  // each new step: its sound, a gold sweep for new lines, a toast
  useOnChange(last?.seq, () => {
    if (!last) return setGold([]);
    const mine = last.playerId === view.meId;
    if (last.type === 'remove') {
      sfx.chessCapture();
      if (!mine && playingMe) say(`${t.name(last.playerId)} took your goti`, 'bad');
      return;
    }
    (last.type === 'place' ? sfx.gomokuStone : sfx.chessMove)();
    if (last.mills < 1) return;
    sfx.gomokuFive();
    setGold(navaMillsAt(nv.cells, last.to));
    if (last.mills >= 2) say(mine ? 'Two lines at once! 🔥' : `${t.name(last.playerId)} makes two lines at once! 🔥`, mine ? 'gold' : 'bad');
    else say(mine ? 'Line of three! ⭕' : `${t.name(last.playerId)} makes a line of three! ⭕`, mine ? 'gold' : 'bad');
  });
  // the gold lines stay while the take waits, then fade
  useEffect(() => {
    if (!gold.length || nv.step === 'remove') return;
    const id = window.setTimeout(() => setGold([]), 1500);
    return () => window.clearTimeout(id);
  }, [gold, nv.step]);
  // a step the timer played for me
  useOnChange(last?.seq, () => {
    if (last?.auto && last.playerId === view.meId) say('Time up: a move was played for you', '');
  });
  useOnChange(iFly, (on) => on && !over && say('You can fly now ✈️', 'gold'));
  useOnChange(nv.end, (end) => {
    if (end && nv.draw) say('It’s a draw 🤝', 'gold');
    else if (end && nv.winner) say(nv.winner === view.meId ? 'You win! 🎉' : `${t.name(nv.winner)} wins! 🎉`, nv.winner === view.meId ? 'gold' : 'bad');
  });
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const send = (move: NavaMoveInput) => {
    unlockAudio();
    if (move.type !== 'resign') {
      setSent(true);
      navigator.vibrate?.(12);
    }
    void t.act(async () => {
      // refused: my turn stays open
      if (!(await actions.gameMove({ kind: 'nava', move }))) setSent(false);
    });
  };
  const onPoint = (p: number) => {
    if (mode === 'place') {
      if (nv.legal.place.includes(p)) send({ type: 'place', to: p });
    } else if (mode === 'remove') {
      if (nv.legal.remove.includes(p)) send({ type: 'remove', at: p });
    } else if (mode === 'move') {
      if (nv.legal.move.some((m) => m[0] === p)) setSel(p);
      else if (sel !== null && targetsOf(nv.legal.move, sel).includes(p)) {
        setSel(null);
        send({ type: 'move', from: sel, to: p });
      } else setSel(null);
    }
  };

  let status = '';
  if (t.playing && nv.turnId && !over) {
    if (!myTurn) status = taking ? `${t.name(nv.turnId)} is taking a goti…` : `${t.name(nv.turnId)} is thinking…`;
    else if (sent) status = 'Moving…';
    else if (taking) status = nv.removeLeft > 1 ? `Take ${nv.removeLeft} of their gotis: tap a red one` : 'Take one of their gotis: tap a red one';
    else if (nv.phase === 'place') status = 'Your turn: place a goti';
    else if (fly) status = sel !== null ? 'Fly it to any glowing point' : 'Your turn: fly a goti ✈️';
    else status = sel !== null ? 'Tap where it goes' : 'Your turn: move a goti';
  }
  const placing = nv.phase === 'place';
  const quietNear = nv.phase === 'move' && nv.quiet >= nv.quietLimit - 10;
  const optsLine = `Flying: ${nv.flying ? 'On' : 'Off'} · Two lines: take ${doubleMill === 2 ? 2 : 1}`;
  const medal: MedalKind = over ? (nv.winner ? 'win' : 'draw') : taking ? 'take' : placing ? 'place' : fly ? 'fly' : 'slide';
  const medalText = medal === 'win' && nv.winner ? SEAT_NAMES[seatIdx(nv.winner)] : MEDAL_TEXT[medal];
  const hand = (id: string | undefined, mine: boolean) =>
    id ? (
      <NavaHand
        seat={seatIdx(id)}
        looks={looks}
        left={nv.inHand[id] ?? 0}
        took={nv.taken[id] ?? 0}
        placing={placing}
        label={mine && playingMe ? 'You' : t.name(id)}
        mine={mine && playingMe}
        turn={!over && nv.turnId === id}
      />
    ) : null;

  return (
    <main className={cx('table ld-table pg-table nv-table', myTurn && 'nv-my-turn', taking && 'nv-taking')}>
      <NavaDefs />
      <PartyTopbar t={t} view={view} actions={actions} chip={<>⭕<span> Navakankari</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={nv.seats}
        colorOf={colorOf}
        turnId={over ? null : nv.turnId}
        turnEndsAt={turnEndsAt}
        iconOf={(id) => <NavaChip seat={seatIdx(id)} look={looks[seatIdx(id)]} />}
        nameOf={(id) => SEAT_NAMES[seatIdx(id)]}
        extra={(id) => cx('nv-chipcard', canFly(nv, id) && 'nv-flying')}
        tag={(id) => {
          const n = (nv.onBoard[id] ?? 0) + (nv.inHand[id] ?? 0);
          return (
            <>
              <NavaChip seat={seatIdx(id)} look={looks[seatIdx(id)]} />
              <b key={n} className="pg-num bump">
                {n}
              </b>
              {canFly(nv, id) && <span className="nv-fly">✈️ Flying</span>}
            </>
          );
        }}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={can} />

      {hand(topId, false)}
      <div className={cx('pg-stage nv-stage', mode === 'remove' && 'taking')}>
        <svg className="nv-frame-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {[0, 90, 180, 270].map((r) => (
            <path key={r} d="M1 1H13V3.2H3.2V13H1Z" transform={`rotate(${r} 50 50)`} />
          ))}
          {[0, 90, 180, 270].map((r) => (
            <circle key={`s${r}`} cx="50" cy="1.6" r="0.9" transform={`rotate(${r} 50 50)`} />
          ))}
        </svg>
        <div className="nv-face">
          <NavaBoard
            cells={nv.cells}
            mode={mode}
            place={nv.legal.place}
            moves={nv.legal.move}
            risk={taking ? nv.legal.remove : []}
            sel={sel}
            flying={myTurn && fly}
            gold={gold}
            standing={standing}
            last={last}
            goneSeat={goneSeat}
            won={won}
            looks={looks}
            medal={medal}
            medalText={medalText}
            medalCount={taking && nv.removeLeft > 1 ? nv.removeLeft : undefined}
            onPoint={onPoint}
            onDrop={(from, to) => {
              setSel(null);
              send({ type: 'move', from, to });
            }}
          />
        </div>
      </div>
      {hand(bottomId, true)}

      <div className="pg-foot nv-foot">
        {t.playing && playingMe && !over && <NavaResign onResign={() => send({ type: 'resign' })} />}
        {!playingMe && t.playing && <p className="nv-watch muted small">👀 Watching</p>}
        <p className={cx('nv-opts', quietNear && 'nv-quiet-near')}>{nv.phase === 'move' ? `${optsLine} · ⏳ ${nv.quiet} of ${nv.quietLimit}` : optsLine}</p>
      </div>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<NavaPodium view={view} nv={nv} looks={looks} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
