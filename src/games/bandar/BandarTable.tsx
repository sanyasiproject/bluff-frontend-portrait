import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { unlockAudio } from '../../lib/sounds';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { Seat } from '../../components/tableParts';
import { YouAreBanner } from '../../components/PlayerColor';
import { BANDAR_LOCK_MS, bandarKidStep, type BandarView, type RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { BANDAR_COLOR_NAMES, bandarColor, bandarPlan, duoOf, initialOf, type Duo, MOVE_ARROWS, MOVE_NAMES, moveTargets, nextMonkeyAfter, planHint, useBandarLog, useLockLeft, usePrevKids } from './bits';
import { BandarYard, type BandarPop } from './BandarYard';
import { bandarSfx } from './sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/bandar-yard.css';
import '../../styles/bandar.css';
import '../../styles/bandar-ui.css';

// Bandar Aaya! table: chips with mangoes and a locked tick on top, the courtyard on felt in a walnut frame, the pad, banana, clock, Lock in and the log under it

export function BandarTable(props: PluggedTableProps) {
  const bv = props.view.plugged?.kind === 'bandar' ? props.view.plugged.bandar : null;
  if (!bv) return <main className="screen center-screen">Opening the courtyard…</main>;
  return <BandarInner {...props} bv={bv} />;
}

function BandarInner({ view, actions, bubbles, auth, bv }: PluggedTableProps & { bv: BandarView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = bv.seats;
  const meId = view.meId;
  // 2v2: kids, gates and chips take their team's colour
  const duo = duoOf(bv, meId);
  const colorOf = (id: string | null | undefined) => duo.paint(id, bandarColor(order.indexOf(id ?? '')));
  const seatColors = order.map((id) => colorOf(id));
  const nameOf = (s: number) => t.name(order[s]);
  const mySeat = order.indexOf(meId);
  const mateSeat = duo.partner ? order.indexOf(duo.partner) : -1;
  const seated = !t.watching && mySeat >= 0;
  const myKid = seated ? bv.kids[mySeat] : null;
  const inPlay = seated && !!myKid && myKid.cell >= 0 && !bv.out.includes(meId) && !bv.over;
  const myLocked = bv.myLock !== null || bv.lock.locked.includes(meId);
  const open = t.playing && !bv.over && bv.lock.endsAt !== null;
  const live = open && inPlay && !myLocked && !t.busy;
  const targets = useMemo(() => (live ? moveTargets(bv, mySeat) : new Map<number, number>()), [live, bv.round, myKid?.cell]);
  const [move, setMove] = useState<number | null>(null);
  const [banana, setBanana] = useState(false);
  const [again] = useTapAgainToPlace();
  const left = useLockLeft(bv.lock);
  const log = useBandarLog(bv, nameOf);
  const prevKids = usePrevKids(bv);
  const [pops, setPops] = useState<{ key: number; list: BandarPop[] } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // a new round starts clean
  useEffect(() => {
    setMove(null);
    setBanana(false);
  }, [bv.round]);

  // the last three seconds tick while I still have to choose
  useEffect(() => {
    if (live && left !== null && left > 0 && left <= 3) bandarSfx.tick(left === 1);
  }, [left]);

  // a reveal: everyone hops, then mangoes, snatches, squabbles; pops on the yard and a toast when it's about me
  const seen = useRef(bv.last?.round ?? 0);
  useEffect(() => {
    const l = bv.last;
    if (!l || l.round === seen.current) return;
    seen.current = l.round;
    bandarSfx.hop();
    const list: BandarPop[] = [];
    order.forEach((id, s) => {
      const from = prevKids[s] ?? -1;
      const mv = l.moves[id];
      const spot = from >= 0 && mv !== undefined ? bandarKidStep(bv.size, bv.trees, from, mv) : -1;
      if (l.bananas.includes(id) && from >= 0) list.push({ cell: from, text: '🍌', tone: 'gold' });
      if (id in l.caught && spot >= 0) list.push({ cell: spot, text: l.caught[id] > 0 ? `−${l.caught[id]}` : '🐒', tone: 'bad' });
      else if (l.picked[id] && bv.kids[s].cell >= 0) list.push({ cell: bv.kids[s].cell, text: '+1', tone: 'good' });
    });
    if (list.length) later(() => setPops({ key: l.round, list }), 380);
    if (l.bananas.length) bandarSfx.banana();
    later(() => {
      if (Object.keys(l.caught).length) bandarSfx.snatch();
      else if (Object.keys(l.picked).length) bandarSfx.mango();
      if (l.squabbles > 0) later(() => bandarSfx.squabble(), 200);
      if (l.newMonkey) later(() => bandarSfx.newMonkey(), 500);
    }, 420);
    if (seated && meId in l.caught) later(() => say(l.caught[meId] > 0 ? `🐒 Caught! A monkey snatched ${l.caught[meId]}` : '🐒 Caught! Back to your gate', 'bad'), 450);
    else if (seated && l.picked[meId]) later(() => say('You picked a mango 🥭', 'good'), 450);
    else if (seated && duo.partner && duo.partner in l.caught) later(() => say('Your partner got caught 🐒', ''), 450);
    else if (l.newMonkey) later(() => say('One more monkey joins 🐒', ''), 450);
  }, [bv.last?.round]);

  // the end: confetti over the yard for the winners
  const wasOver = useRef(bv.over);
  useEffect(() => {
    if (!bv.over || wasOver.current) return;
    wasOver.current = true;
    if (!view.stopped && bv.winnerIds.includes(meId) && !reducedMotion()) later(() => confettiAt(boardRef.current, { count: 60, spread: 1.1 }), 700);
  }, [bv.over]);

  const lock = (k: number) => {
    if (!live) return;
    unlockAudio();
    navigator.vibrate?.(12);
    const throwIt = banana && !!myKid?.banana;
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'bandar', move: { type: 'lock', move: k, ...(throwIt ? { banana: true } : {}) } });
      if (ok) bandarSfx.lock();
    });
  };
  const pick = (k: number) => {
    unlockAudio();
    if (!live) return;
    if (move === k) return again ? lock(k) : undefined;
    setMove(k);
    bandarSfx.pick();
  };
  const tap = (cell: number) => {
    const k = targets.get(cell);
    if (k === undefined) return bandarSfx.nope();
    pick(k);
  };

  const plan = live && move !== null ? bandarPlan(bv, mySeat, move, banana, mateSeat) : null;
  const lockedPlan = open && bv.myLock && mySeat >= 0 ? bandarPlan(bv, mySeat, bv.myLock.move, bv.myLock.banana, mateSeat) : null;
  const shown = plan ?? lockedPlan;
  const hint = plan ? planHint(plan) : null;
  const marks = order.map((id) => initialOf(t.plainName(id)));
  const waiting = order.filter((id, s) => bv.kids[s].cell >= 0 && !bv.out.includes(id) && !bv.lock.locked.includes(id)).length;
  const scoreOf = (id: string) => bv.scores[id] ?? 0;
  const mangoText = (n: number) => `${n} ${n === 1 ? 'mango' : 'mangoes'}`;
  const share = left === null ? 0 : Math.min(1, (left * 1000) / BANDAR_LOCK_MS);
  const grow = nextMonkeyAfter(bv);
  const canMove = new Set(targets.values());

  let status = '';
  if (open) {
    if (!seated) status = `Round ${bv.round} of ${bv.rounds}: everyone moves in secret`;
    else if (!inPlay) status = `Round ${bv.round} of ${bv.rounds}`;
    else if (t.busy) status = 'Locking…';
    else if (myLocked) status = waiting > 0 ? `Locked · waiting for ${waiting} more` : 'Locked · revealing';
    else status = hint ?? 'Pick a move: tap a glowing square';
  }
  const place = (id: string) => bv.places[id] ?? 9;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || scoreOf(b) - scoreOf(a) || order.indexOf(a) - order.indexOf(b));
  const gone = (id: string) => view.leftPlayers.some((p) => p.id === id);

  return (
    <main className={cx('table ld-table pg-table bn-utable', live && 'bn-my-turn')} style={{ '--turn-col': seated ? colorOf(meId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🐒<span>{bv.over ? ' Bandar Aaya!' : ` Bandar · ${bv.round}/${bv.rounds}`}</span></>} />
      <BandarChips t={t} view={view} bubbles={bubbles} bv={bv} marks={marks} open={open} duo={duo} colors={seatColors} />
      <PartyStrip toast={toast} status={status} mine={live || myLocked} live={live} />
      <div ref={boardRef} className="bn-ustage">
        <div className={cx('bn-frame', live && plan?.caught && 'warn')}>
          <BandarYard
            size={bv.size}
            trees={bv.trees}
            gates={bv.gates}
            homes={bv.homes}
            mangoes={bv.mangoes}
            kids={bv.kids}
            monkeys={bv.monkeys}
            colors={seatColors}
            marks={marks}
            me={seated ? mySeat : -1}
            targets={live ? targets : undefined}
            sel={shown?.dest ?? null}
            ghosts={shown?.next ?? null}
            danger={shown?.caught}
            pinFrom={(plan ? banana : !!bv.myLock?.banana) && myKid ? myKid.cell : null}
            pops={pops}
            onTap={tap}
          />
        </div>
      </div>
      <section className="bn-panel">
        <div className="bn-urow">
          {seated && inPlay && open && (
            <div className="bn-pad" role="group" aria-label="Your move">
              {MOVE_ARROWS.map((a, k) => (
                <button key={k} type="button" className={cx('bn-padkey', move === k && live && 'on')} disabled={!live || !canMove.has(k)} aria-label={`Move ${MOVE_NAMES[k]}`} aria-pressed={move === k} onClick={() => pick(k)}>
                  {a}
                </button>
              ))}
            </div>
          )}
          <div className="bn-ucol">
            <div className="bn-clock">
              <span className="bn-turn">{bv.over ? 'Final yard' : `Round ${bv.round} / ${bv.rounds}`}</span>
              {left !== null && (
                <b className={cx('bn-secs', left <= 3 && 'low')} aria-label={`${left} seconds left`}>
                  {`${left}s`}
                </b>
              )}
              {left !== null && <i className="bn-bar" style={{ transform: `scaleX(${share})` }} aria-hidden />}
            </div>
            {seated && inPlay && open && (
              <div className="bn-ubtns">
                <button type="button" className={cx('bn-banana', banana && 'on')} disabled={!live || !myKid?.banana} aria-pressed={banana} onClick={() => setBanana(!banana)}>
                  <span>🍌</span>
                  <small>{!myKid?.banana ? 'Used' : banana ? 'Throw!' : 'Banana'}</small>
                </button>
                <button type="button" className={cx('btn primary bn-lock', myLocked && 'done')} disabled={!live || move === null} onClick={() => move !== null && lock(move)}>
                  {myLocked ? '🔒 Locked in' : t.busy ? 'Locking…' : 'Lock in'}
                </button>
              </div>
            )}
            {duo.banner && <p className="bn-teams">{duo.banner}</p>}
            {!bv.over && <p className="bn-grow">{grow !== null ? `🐒 ${bv.monkeys.length} monkeys · one more after round ${grow}` : `🐒 ${bv.monkeys.length} monkeys`}</p>}
          </div>
        </div>
        {plan && <p className={cx('bn-gainline', plan.caught && 'bad')}>{hint}</p>}
        {!plan && lockedPlan && <p className="bn-gainline lockd">{`🔒 ${MOVE_NAMES[bv.myLock!.move]}${bv.myLock!.banana ? ' + 🍌' : ''}`}</p>}
        <p className="bn-rule">🐒 Monkeys chase the nearest kid. Ties: more mangoes, then lower seat</p>
        <ol className="bn-log" aria-label="Last rounds">
          {log.length === 0 && <li className="bn-log-empty">Everyone moves at once, then every monkey steps</li>}
          {log.map((r) => (
            <li key={r.round}>
              <b>{`Round ${r.round}`}</b>
              {r.items.map((x, i) => (
                <span key={i} style={{ '--pc': seatColors[x.seat] } as CSSProperties}>
                  {x.text}
                </span>
              ))}
              {r.notes.map((n) => (
                <span key={n} className="note">
                  {n}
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
            sub={(id) => (gone(id) ? '🚪 Left the game' : duo.on ? `${duo.mark(id)} own ${mangoText(duo.own(id) ?? 0)}` : mangoText(scoreOf(id)))}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {duo.endLine && <p className="label bn-endteam">{`${duo.endLine} · ${duo.banner}`}</p>}
                <p className="label">{`🐒 ${bv.monkeys.length} monkeys · ${bv.rounds} rounds`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}

/** every player's chip in seat order (up to five): mangoes (2v2: the team's, and my own under them), the banana, a locked tick */
function BandarChips({ t, view, bubbles, bv, marks, open, duo, colors }: { t: PartyTable; view: RoomView; bubbles: ChatBubble[]; bv: BandarView; marks: string[]; open: boolean; duo: Duo; colors: string[] }) {
  const ids = bv.seats;
  const mySeat = ids.indexOf(view.meId);
  const mine = mySeat >= 0 && !t.watching ? colors[mySeat] : null;
  const token = (s: number) => (
    <i className="bn-chip-token" style={{ '--pc': colors[s] } as CSSProperties}>
      {marks[s]}
    </i>
  );
  return (
    <div className={cx('bn-chips', ids.length > 4 && 'many', duo.on && 'duo')} data-n={ids.length}>
      {mine && <YouAreBanner color={mine} name={duo.chip(view.meId) ?? BANDAR_COLOR_NAMES[mySeat % BANDAR_COLOR_NAMES.length]} icon={token(mySeat)} playing={t.playing} />}
      {ids.map((id, s) => {
        const p = view.players.find((x) => x.id === id);
        const out = bv.kids[s].cell < 0 || bv.out.includes(id);
        const done = bv.lock.locked.includes(id);
        const pts = bv.scores[id] ?? 0;
        if (!p) {
          return (
            <div key={id} className="seat bn-chip gone" style={{ '--pc': colors[s] } as CSSProperties}>
              <span className="avatar">👋</span>
              <span className="seat-name" data-no-translate>
                {t.plainName(id)}
              </span>
              <span className="bn-chip-tag">
                <b className="bn-pts">{pts}</b>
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
            extra={cx('bn-chip', id === view.meId && 'me', done && open && 'locked', out && !bv.over && 'out')}
            style={{ '--pc': colors[s] } as CSSProperties}
            tag={
              <span className="bn-chip-tag" title={`${pts} ${pts === 1 ? 'mango' : 'mangoes'}`}>
                {token(s)}
                <b key={pts} className="bn-pts bump">
                  {`🥭${pts}`}
                </b>
                {!bv.over && !out && <i className={cx('bn-ban', !bv.kids[s].banana && 'used')} aria-label={bv.kids[s].banana ? 'Banana ready' : 'Banana used'}>🍌</i>}
                {open && !out && (
                  <i key={done ? 'y' : 'n'} className={cx('bn-ltick', done && 'on')} aria-label={done ? 'Locked' : 'Choosing'}>
                    {done ? '✓' : '…'}
                  </i>
                )}
                {duo.on && <small className="bn-own">{`${duo.mark(id)} own ${duo.own(id) ?? 0}`}</small>}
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
