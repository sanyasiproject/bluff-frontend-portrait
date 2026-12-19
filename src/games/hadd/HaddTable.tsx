import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { unlockAudio } from '../../lib/sounds';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { Seat } from '../../components/tableParts';
import { YouAreBanner } from '../../components/PlayerColor';
import { HADD_LOCK_MS, type HaddView, type RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { haddColor, HADD_COLOR_NAMES, haddHint, haddPreview, initialOf, useHaddLog, useLockLeft } from './bits';
import { HaddBoard, type HaddFx } from './HaddBoard';
import { haddSfx } from './sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/hadd-board.css';
import '../../styles/hadd.css';
import '../../styles/hadd-ui.css';

// Hadd table: chips with scores and a locked tick on top, the field on felt in a walnut frame, the clock, my pick, Lock in and the log under it

export function HaddTable(props: PluggedTableProps) {
  const hv = props.view.plugged?.kind === 'hadd' ? props.view.plugged.hadd : null;
  if (!hv) return <main className="screen center-screen">Marking the fields…</main>;
  return <HaddInner {...props} hv={hv} />;
}

function HaddInner({ view, actions, bubbles, auth, hv }: PluggedTableProps & { hv: HaddView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = hv.seats;
  const meId = view.meId;
  const colorOf = (id: string | null | undefined) => haddColor(order.indexOf(id ?? ''));
  const nameOf = (s: number) => t.name(order[s]);
  const mySeat = order.indexOf(meId);
  const seated = !t.watching && mySeat >= 0;
  const inPlay = seated && hv.pos[mySeat] >= 0 && !hv.out.includes(meId) && !hv.over;
  const myLocked = hv.myLock !== null || hv.lock.locked.includes(meId);
  const open = t.playing && !hv.over && hv.lock.endsAt !== null;
  const live = open && inPlay && !myLocked && !t.busy;
  const reach = useMemo(() => new Set(live ? hv.reach : []), [live, hv.reach]);
  const [sel, setSel] = useState<number | null>(null);
  const [again] = useTapAgainToPlace();
  const left = useLockLeft(hv.lock);
  const log = useHaddLog(hv, nameOf);
  const boardRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // a new turn starts clean
  useEffect(() => setSel(null), [hv.turn]);
  useEffect(() => {
    if (sel !== null && !reach.has(sel)) setSel(null);
  }, [reach]);

  // the last three seconds tick while I still have to choose
  useEffect(() => {
    if (live && left !== null && left > 0 && left <= 3) haddSfx.tick(left === 1);
  }, [left]);

  // a reveal: pieces hop, then the claim, chip, capture or thud; a toast when it's about me
  const seen = useRef(log[0]?.turn ?? 0);
  useEffect(() => {
    const turn = log[0];
    if (!turn || turn.turn === seen.current) return;
    seen.current = turn.turn;
    haddSfx.hop();
    const rs = turn.items.map((x) => x.result);
    later(() => {
      if (rs.includes('capture')) haddSfx.capture();
      else if (rs.includes('chip')) haddSfx.chip();
      else if (rs.includes('claim') || rs.includes('fortify')) haddSfx.claim();
      if (rs.includes('bounce') || rs.includes('blocked')) later(() => haddSfx.thud(), 140);
    }, 420);
    const mine = turn.items.find((x) => x.seat === mySeat);
    const hurt = turn.items.find((x) => x.seat !== mySeat && x.text.includes(' your '));
    if (mine?.result === 'capture') later(() => say(`⚑ ${mine.text}`, 'gold'), 450);
    else if (hurt) {
      later(() => say(hurt.text, 'bad'), 450);
      later(() => haddSfx.lost(), 700);
    } else if (mine?.result === 'bounce') later(() => say('💥 You bounced: someone picked the same cell', ''), 450);
    else if (mine?.result === 'blocked') later(() => say('🛡️ Blocked: a piece stands on that cell', ''), 450);
  }, [log[0]?.turn]);

  // the end: confetti over the field for the winners
  const wasOver = useRef(hv.over);
  useEffect(() => {
    if (!hv.over || wasOver.current) return;
    wasOver.current = true;
    if (!view.stopped && hv.winnerIds.includes(meId) && !reducedMotion()) later(() => confettiAt(boardRef.current, { count: 60, spread: 1.1 }), 700);
  }, [hv.over]);

  const lock = (cell: number) => {
    if (!live || !reach.has(cell)) return;
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'hadd', move: { type: 'lock', cell } });
      if (ok) haddSfx.lock();
    });
  };
  const tap = (cell: number) => {
    unlockAudio();
    if (!reach.has(cell)) return haddSfx.nope();
    if (sel === cell) return again ? lock(cell) : undefined;
    setSel(cell);
    haddSfx.pick();
  };

  const fx: HaddFx | null = hv.last ? { turn: hv.last.turn, picks: order.map((id) => hv.last?.picks[id] ?? -1), results: order.map((id) => hv.last?.results[id] ?? 'none') } : null;
  const marks = order.map((id) => initialOf(t.plainName(id)));
  const names = order.map((id) => t.name(id));
  const waiting = order.filter((id, s) => hv.pos[s] >= 0 && !hv.out.includes(id) && !hv.lock.locked.includes(id)).length;
  const hint = sel !== null && live ? haddHint(hv, mySeat, sel, nameOf) : null;
  const gain = sel !== null && live ? haddPreview(hv, mySeat, sel).gain : 0;
  const lockHint = open && hv.myLock !== null && mySeat >= 0 ? haddHint(hv, mySeat, hv.myLock, nameOf) : null;
  const cellsText = (n: number) => `${n} ${n === 1 ? 'cell' : 'cells'}`;
  const scoreOf = (id: string) => hv.scores[id] ?? 0;
  const share = left === null ? 0 : Math.min(1, (left * 1000) / HADD_LOCK_MS);

  let status = '';
  if (open) {
    if (!seated) status = `Turn ${hv.turn} of ${hv.turns}: everyone picks in secret`;
    else if (!inPlay) status = `Turn ${hv.turn} of ${hv.turns}`;
    else if (t.busy) status = 'Locking…';
    else if (myLocked) status = waiting > 0 ? `Locked · waiting for ${waiting} more` : 'Locked · revealing';
    else status = hint ?? 'Tap a glowing cell: claim, fortify or chip';
  }
  const place = (id: string) => hv.places[id] ?? 9;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const left2 = (id: string) => view.leftPlayers.some((p) => p.id === id);

  return (
    <main className={cx('table ld-table pg-table hd-utable', live && 'hd-my-turn')} style={{ '--turn-col': seated ? colorOf(meId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🚩<span>{hv.over ? ' Hadd' : ` Hadd · ${hv.turn}/${hv.turns}`}</span></>} />
      <HaddChips t={t} view={view} bubbles={bubbles} hv={hv} marks={marks} open={open} cellsText={cellsText} />
      <PartyStrip toast={toast} status={status} mine={live || myLocked} live={live} />
      <div ref={boardRef} className="hd-ustage">
        <div className="hd-frame">
          <HaddBoard size={hv.size} value={hv.value} owner={hv.owner} level={hv.level} pos={hv.pos} marks={marks} names={names} reach={live ? reach : undefined} sel={live ? sel : null} locked={hv.myLock} me={mySeat} fx={fx} onTap={tap} />
        </div>
      </div>
      <section className="hd-panel">
        <div className="hd-urow">
          <div className="hd-clock">
            <span className="hd-turn">{hv.over ? 'Final field' : `Turn ${hv.turn} / ${hv.turns}`}</span>
            {left !== null && (
              <b className={cx('hd-secs', left <= 3 && 'low')} aria-label={`${left} seconds left`}>
                {`${left}s`}
              </b>
            )}
            {left !== null && <i className="hd-bar" style={{ transform: `scaleX(${share})` }} aria-hidden />}
          </div>
          {seated && inPlay && open && (
            <button type="button" className={cx('btn primary hd-lock', myLocked && 'done')} disabled={!live || sel === null} onClick={() => sel !== null && lock(sel)}>
              {myLocked ? '🔒 Locked in' : t.busy ? 'Locking…' : 'Lock in'}
            </button>
          )}
        </div>
        {live && sel !== null && gain !== 0 && <p className={cx('hd-gainline', gain < 0 && 'neg')}>{`${gain > 0 ? '+' : ''}${gain} points if nobody clashes`}</p>}
        {lockHint && <p className="hd-gainline lockd">{`🔒 ${lockHint}`}</p>}
        <ol className="hd-log" aria-label="Last turns">
          {log.length === 0 && <li className="hd-log-empty">Number = sacks · rings = level (max 3) · disc = piece</li>}
          {log.map((x) => (
            <li key={x.turn}>
              <b>{`Turn ${x.turn}`}</b>
              {x.items.length === 0 ? <span>Nothing changed</span> : x.items.map((it) => <span key={it.seat} style={{ '--pc': haddColor(it.seat) } as CSSProperties}>{it.text}</span>)}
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
            sub={(id) => (left2(id) ? '🚪 Left the game' : `${scoreOf(id)} points · ${cellsText(hv.cells[id] ?? 0)}`)}
            onDone={() => t.setPodiumDone(true)}
            recap={<p className="label">{`🗺️ ${hv.size} × ${hv.size} field · ${hv.turns} turns`}</p>}
          />
        }
      />
    </main>
  );
}

/** every player's chip in seat order (up to five): score, cells, a locked tick */
function HaddChips({ t, view, bubbles, hv, marks, open, cellsText }: { t: PartyTable; view: RoomView; bubbles: ChatBubble[]; hv: HaddView; marks: string[]; open: boolean; cellsText: (n: number) => string }) {
  const ids = hv.seats;
  const mySeat = ids.indexOf(view.meId);
  const mine = mySeat >= 0 && !t.watching ? haddColor(mySeat) : null;
  const token = (s: number) => (
    <i className="hd-chip-token" style={{ '--pc': haddColor(s) } as CSSProperties}>
      {marks[s]}
    </i>
  );
  return (
    <div className={cx('hd-chips', ids.length > 4 && 'many')} data-n={ids.length}>
      {mine && <YouAreBanner color={mine} name={HADD_COLOR_NAMES[mySeat % HADD_COLOR_NAMES.length]} icon={token(mySeat)} playing={t.playing} />}
      {ids.map((id, s) => {
        const p = view.players.find((x) => x.id === id);
        const out = hv.pos[s] < 0 || hv.out.includes(id);
        const done = hv.lock.locked.includes(id);
        const pts = hv.scores[id] ?? 0;
        if (!p) {
          return (
            <div key={id} className="seat hd-chip gone" style={{ '--pc': haddColor(s) } as CSSProperties}>
              <span className="avatar">👋</span>
              <span className="seat-name" data-no-translate>
                {t.plainName(id)}
              </span>
              <span className="hd-chip-tag">
                <b className="hd-pts">{pts}</b>
              </span>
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
            extra={cx('hd-chip', id === view.meId && 'me', done && open && 'locked', out && !hv.over && 'out')}
            style={{ '--pc': haddColor(s) } as CSSProperties}
            tag={
              <span className="hd-chip-tag" title={cellsText(hv.cells[id] ?? 0)}>
                {token(s)}
                <b key={pts} className="hd-pts bump">
                  {pts}
                </b>
                {open && !out && (
                  <i key={done ? 'y' : 'n'} className={cx('hd-ltick', done && 'on')} aria-label={done ? 'Locked' : 'Choosing'}>
                    {done ? '✓' : '…'}
                  </i>
                )}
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
