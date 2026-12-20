import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { unlockAudio } from '../../lib/sounds';
import { Seat } from '../../components/tableParts';
import { YouAreBanner } from '../../components/PlayerColor';
import { HAWA_LOCK_MS, type HawaView, type RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { HawaBoard } from './HawaBoard';
import { TEAM_COLOR_NAMES, TEAM_MARKS } from '../mindkit/sides';
import { ghostOf, HAWA_COLOR_NAMES, HAWA_CHOICES, hawaSeatColor, hawaTeamOf, hawaTeamResult, initialOf, LAYER_NAME, myBalloons, perSeat, useHawaDraft, useHawaLog, useLockLeft } from './logic';
import { HawaDock, HawaMini, HawaTeamBar, HawaTimeline, LayerPick } from './parts';
import { hawaSfx } from './sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/hawa-board.css';
import '../../styles/hawa.css';
import '../../styles/hawa-ui.css';

// Hawa Ka Rukh table: chips with points and a locked tick on top, a window of the strip that follows my balloon with the whole strip small under it, then my balloons, Up / Hold / Down, Lock in and the log

/** columns the big map shows at once */
const WINDOW = 12;

export function HawaTable(props: PluggedTableProps) {
  const hv = props.view.plugged?.kind === 'hawa' ? props.view.plugged.hawa : null;
  if (!hv) return <main className="screen center-screen">Filling the balloons…</main>;
  return <HawaInner {...props} hv={hv} />;
}

function HawaInner({ view, actions, bubbles, auth, hv }: PluggedTableProps & { hv: HawaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = hv.seats;
  const meId = view.meId;
  // 2v2: seats in their team's colour
  const hawaColor = (seat: number) => hawaSeatColor(hv, seat);
  const colorOf = (id: string | null | undefined) => hawaColor(order.indexOf(id ?? ''));
  const nameOf = (s: number) => t.name(order[s]);
  const mySeat = order.indexOf(meId);
  const seated = !t.watching && mySeat >= 0;
  const inPlay = seated && !hv.out.includes(meId) && !hv.over;
  const myLocked = hv.myLock !== null || hv.lock.locked.includes(meId);
  const open = t.playing && !hv.over && hv.lock.endsAt !== null;
  const live = open && inPlay && !myLocked && !t.busy;
  const per = perSeat(hv);
  const [draft, setDraft] = useHawaDraft(hv, per);
  const mine = myBalloons(hv, mySeat);
  const [sel, setSel] = useState(0);
  const cur = mine.find((b) => b.k === sel) ?? mine[0];
  const [pinLayer, setPinLayer] = useState<number | null>(null);
  const autoLayer = cur ? (cur.out ? 1 : Math.max(0, Math.min(2, cur.layer + (draft[cur.k] ?? 0)))) : 2;
  const layer = pinLayer ?? autoLayer;
  const left = useLockLeft(hv.lock);
  const log = useHawaLog(hv, nameOf);
  const boardRef = useRef<HTMLDivElement>(null);
  const ghosts = useMemo(() => (inPlay ? mine.flatMap((b) => (b.out ? [ghostOf(hv, b, 0)] : HAWA_CHOICES.map((d) => ghostOf(hv, b, d)))) : []), [inPlay, hv.balloons, hv.round, mySeat]);
  const width = Math.min(WINDOW, hv.cols);
  const centre = (col: number) => (((col - Math.floor(width / 2)) % hv.cols) + hv.cols) % hv.cols;
  const [start, setStart] = useState(() => centre(cur ? (cur.out ? cur.homeCol : cur.col) : mySeat >= 0 ? mySeat * hv.sector : 0));
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // a new round starts on my first balloon still flying
  useEffect(() => {
    const first = mine.find((b) => !b.out) ?? mine[0];
    if (first) setSel(first.k);
  }, [hv.round]);

  // the window follows my picked balloon when it nears an edge of the window
  const curCol = cur ? (cur.out ? cur.homeCol : cur.col) : null;
  useEffect(() => {
    if (curCol === null) return;
    const x = (((curCol - start) % hv.cols) + hv.cols) % hv.cols;
    if (x < 2 || x > width - 3) setStart(centre(curCol));
  }, [curCol, sel]);

  // the last three seconds tick while I still have to choose
  useEffect(() => {
    if (live && left !== null && left > 0 && left <= 3) hawaSfx.tick(left === 1);
  }, [left]);

  // a reveal: the gust, then my points, a jam or a lost balloon
  const seen = useRef(hv.last?.round ?? 0);
  useEffect(() => {
    const l = hv.last;
    if (!l || l.round === seen.current) return;
    seen.current = l.round;
    hawaSfx.drift();
    const gain = l.gained[meId] ?? 0;
    const lostMine = l.lost.filter((x) => x.seat === mySeat);
    const jams = hv.holders.filter((h) => h === -2).length;
    later(() => {
      if (lostMine.length) hawaSfx.lost();
      else if (gain > 0) hawaSfx.score();
      else if (jams > 0) hawaSfx.jam();
    }, 750);
    if (lostMine.length) later(() => say(`💨 Balloon ${lostMine[0].k + 1} blew off the edge`, 'bad'), 800);
    else if (seated && gain > 0) later(() => say(`+${gain} from the villages`, 'good'), 800);
    if (!hv.over && hv.round === hv.shiftRound) {
      later(() => hawaSfx.shift(), 2400);
      later(() => say('🌬️ Monsoon shift! The high wind now blows west', 'gold'), 2400);
    }
  }, [hv.last?.round]);

  // the end: confetti over the strip for the winners
  const wasOver = useRef(hv.over);
  useEffect(() => {
    if (!hv.over || wasOver.current) return;
    wasOver.current = true;
    if (!view.stopped && hv.winnerIds.includes(meId) && !reducedMotion()) later(() => confettiAt(boardRef.current, { count: 60, spread: 1.1 }), 900);
  }, [hv.over]);

  const choose = (d: number) => {
    unlockAudio();
    if (!live || !cur || cur.out) return hawaSfx.nope();
    setDraft(cur.k, d);
    hawaSfx.set(d);
    navigator.vibrate?.(8);
    void actions.gameMove({ kind: 'hawa', move: { type: 'set', balloon: cur.k, d: d as -1 | 0 | 1 } });
  };
  const pick = (k: number) => {
    unlockAudio();
    setSel(k);
    setPinLayer(null);
    hawaSfx.pick();
    const b = mine.find((x) => x.k === k);
    if (b) setStart(centre(b.out ? b.homeCol : b.col));
  };
  const lock = () => {
    if (!live) return;
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'hawa', move: { type: 'lock', d: draft.slice(0, per).map((x) => x as -1 | 0 | 1) } });
      if (ok) hawaSfx.lock();
    });
  };

  const marks = order.map((id) => initialOf(t.plainName(id)));
  const waiting = order.filter((id) => !hv.out.includes(id) && !hv.lock.locked.includes(id)).length;
  const scoreOf = (id: string) => hv.scores[id] ?? 0;
  const share = left === null ? 0 : Math.min(1, (left * 1000) / HAWA_LOCK_MS);
  let status = '';
  if (open) {
    if (!seated) status = `Round ${hv.round} of ${hv.rounds}: everyone steers in secret`;
    else if (!inPlay) status = `Round ${hv.round} of ${hv.rounds}`;
    else if (t.busy) status = 'Locking…';
    else if (myLocked) status = waiting > 0 ? `Locked · waiting for ${waiting} more` : 'Locked · the wind blows';
    else if (hv.round === hv.shiftRound) status = 'Monsoon shift: the high wind blows west now';
    else if (cur?.out) status = `Balloon ${cur.k + 1} relaunches from home. Set the others, then lock in`;
    else status = 'Pick Up, Hold or Down for each balloon, then lock in';
  }
  const place = (id: string) => hv.places[id] ?? 9;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const gone = (id: string) => view.leftPlayers.some((p) => p.id === id);

  return (
    <main className={cx('table ld-table pg-table hw-utable', live && 'hw-my-turn')} style={{ '--turn-col': seated ? colorOf(meId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🎈<span>{hv.over ? ' Hawa Ka Rukh' : ` Hawa · ${hv.round}/${hv.rounds}`}</span></>} />
      <HawaChips t={t} view={view} bubbles={bubbles} hv={hv} marks={marks} open={open} />
      <HawaTeamBar v={hv} className="hw-uteams" />
      <PartyStrip toast={toast} status={status} mine={live || myLocked} live={live} />
      <div ref={boardRef} className="hw-ustage">
        <div className="hw-frame">
          <HawaBoard v={hv} me={seated ? mySeat : -1} layer={layer} ghosts={ghosts} draft={draft} sel={inPlay ? (cur?.k ?? null) : null} win={{ start, width }} onTap={inPlay ? pick : undefined} />
        </div>
        <HawaMini v={hv} me={seated ? mySeat : -1} start={start} width={width} onPick={(col) => setStart(centre(col))} />
      </div>
      <section className="hw-panel">
        <div className="hw-under">
          <HawaTimeline v={hv} />
          <LayerPick layer={layer} auto={pinLayer === null} onPick={setPinLayer} />
        </div>
        {inPlay && cur && <HawaDock v={hv} seat={mySeat} draft={draft} sel={cur.k} onSel={pick} onChoose={choose} live={live} />}
        <div className="hw-urow">
          <div className="hw-clock">
            <span className="hw-turn">{hv.over ? 'Final strip' : `Round ${hv.round} / ${hv.rounds}`}</span>
            {hv.round >= hv.shiftRound && !hv.over && <span className="hw-west">⇐ West</span>}
            {left !== null && (
              <b className={cx('hw-secs', left <= 3 && 'low')} aria-label={`${left} seconds left`}>
                {`${left}s`}
              </b>
            )}
            {left !== null && <i className="hw-bar" style={{ transform: `scaleX(${share})` }} aria-hidden />}
          </div>
          {inPlay && open && (
            <button type="button" className={cx('btn primary hw-lock', myLocked && 'done')} disabled={!live} onClick={lock}>
              {myLocked ? '🔒 Locked in' : t.busy ? 'Locking…' : 'Lock in'}
            </button>
          )}
        </div>
        <ol className="hw-log" aria-label="Last rounds">
          {log.length === 0 && <li className="hw-log-empty">{`Arrows: the ${LAYER_NAME[layer].toLowerCase()} wind · rings: who holds a village · gold marks: where your choices land`}</li>}
          {log.map((r) => (
            <li key={r.round}>
              <b>{r.head}</b>
              {r.lines.map((x) => (
                <span key={x.text} style={{ '--pc': x.seat >= 0 ? hawaColor(x.seat) : '#fff' } as CSSProperties}>
                  {x.text}
                </span>
              ))}
            </li>
          ))}
        </ol>
      </section>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1600}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={colorOf}
            sub={(id) => (gone(id) ? '🚪 Left the game' : `${scoreOf(id)} points`)}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {hawaTeamResult(hv) && <p className="hw-over-team">{hawaTeamResult(hv)}</p>}
                <p className="label">{`🎈 ${hv.cols}-column strip · ${hv.rounds} rounds`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}

/** every player's chip in seat order (up to five): points, last round's gain, a locked tick */
function HawaChips({ t, view, bubbles, hv, marks, open }: { t: PartyTable; view: RoomView; bubbles: ChatBubble[]; hv: HawaView; marks: string[]; open: boolean }) {
  const ids = hv.seats;
  const mySeat = ids.indexOf(view.meId);
  // 2v2: seats in their team's colour, each chip with its team mark and own points
  const hawaColor = (s: number) => hawaSeatColor(hv, s);
  const mine = mySeat >= 0 && !t.watching ? hawaColor(mySeat) : null;
  const myTeam = hawaTeamOf(hv, mySeat);
  const ownLine = (id: string) => {
    const team = hawaTeamOf(hv, ids.indexOf(id));
    const own = hv.ownScores?.[id];
    return team === null || own === undefined ? null : <small className="hw-own">{`${TEAM_MARKS[team]} own ${own}`}</small>;
  };
  const token = (s: number) => (
    <i className="hw-token" style={{ '--pc': hawaColor(s) } as CSSProperties}>
      {marks[s]}
    </i>
  );
  return (
    <div className={cx('hw-uchips', ids.length > 4 && 'many')} data-n={ids.length}>
      {mine && <YouAreBanner color={mine} name={myTeam !== null ? TEAM_COLOR_NAMES[myTeam] : HAWA_COLOR_NAMES[mySeat % HAWA_COLOR_NAMES.length]} icon={token(mySeat)} playing={t.playing} />}
      {ids.map((id, s) => {
        const p = view.players.find((x) => x.id === id);
        const out = hv.out.includes(id);
        const done = hv.lock.locked.includes(id);
        const pts = hv.scores[id] ?? 0;
        if (!p) {
          return (
            <div key={id} className="seat hw-chip gone" style={{ '--pc': hawaColor(s) } as CSSProperties}>
              <span className="avatar">👋</span>
              <span className="seat-name" data-no-translate>
                {t.plainName(id)}
              </span>
              <span className="hw-chip-tag">
                <b className="hw-pts">{pts}</b>
              </span>
              {ownLine(id)}
            </div>
          );
        }
        const bubble = [...t.fresh(bubbles)].reverse().find((b) => b.from === id) ?? null;
        return (
          <Seat
            key={id}
            player={p}
            turn={false}
            passed={false}
            bubble={bubble}
            onClick={id === view.meId ? undefined : () => t.setTarget(id)}
            label={`Throw an emoji at ${p.name}`}
            extra={cx('hw-chip', id === view.meId && 'me', done && open && 'locked', out && !hv.over && 'out')}
            style={{ '--pc': hawaColor(s) } as CSSProperties}
            tag={
              <span className="hw-chip-tag">
                {token(s)}
                <b key={pts} className="hw-pts bump">
                  {pts}
                </b>
                {open && !out && (
                  <i key={done ? 'y' : 'n'} className={cx('hw-ltick', done && 'on')} aria-label={done ? 'Locked' : 'Choosing'}>
                    {done ? '✓' : '…'}
                  </i>
                )}
                {ownLine(id)}
              </span>
            }
            seatRef={(el) => {
              if (el) t.seatEls.current.set(id, el);
              else t.seatEls.current.delete(id);
            }}
          />
        );
      })}
    </div>
  );
}
