import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { unlockAudio } from '../../lib/sounds';
import { Seat } from '../../components/tableParts';
import { YouAreBanner } from '../../components/PlayerColor';
import { RAAT_LOCK_MS, type RaatBazaarMoveInput, type RaatBazaarView, type RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';
import { anyStallAt, initialOf, myRunners, planText, RAAT_COLOR_NAMES, raatPlanOf, raatSeatColors, raatSides, routeOf, useLockLeft, useRaatDist, useRaatLog } from './logic';
import { MarketBoard, type RaatFx, type RaatRoute } from './MarketBoard';
import { raatSfx } from './sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/raat-board.css';
import '../../styles/raat.css';

// Raat Bazaar table: chips with scores and a locked tick on top, the night market on felt in a walnut frame, the clock, my two runners, Stop, Done and the log under it

export function RaatBazaarTable(props: PluggedTableProps) {
  const rv = props.view.plugged?.kind === 'raatbazaar' ? props.view.plugged.raatbazaar : null;
  if (!rv) return <main className="screen center-screen">Lighting the lanterns…</main>;
  return <RaatInner {...props} rv={rv} />;
}

function RaatInner({ view, actions, bubbles, auth, rv }: PluggedTableProps & { rv: RaatBazaarView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = rv.seats;
  const meId = view.meId;
  // 2v2 (rv.teams set): everything a seat owns wears its team's colour
  const teams = !!rv.teams;
  const colors = raatSeatColors(rv);
  const seatColor = (seat: number) => colors[Math.max(0, seat)] ?? colors[0];
  const colorOf = (id: string | null | undefined) => seatColor(order.indexOf(id ?? ''));
  const mySeat = order.indexOf(meId);
  const seated = !t.watching && mySeat >= 0;
  const mine = useMemo(() => (seated ? myRunners(rv, mySeat) : []), [rv.runners, mySeat, seated]);
  const inPlay = seated && mine.length > 0 && !rv.out.includes(meId) && !rv.over;
  const open = t.playing && !rv.over && rv.lock.endsAt !== null;
  const myLocked = rv.lock.locked.includes(meId);
  const orders = rv.myOrders ?? [];
  const live = open && inPlay && !t.busy;
  const dist = useRaatDist(rv);
  const left = useLockLeft(rv.lock);
  const log = useRaatLog(rv, t.name);
  const boardRef = useRef<HTMLDivElement>(null);
  const [steer, setSteer] = useState(0);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  // a new market: steer the first runner again, a gong and a toast
  const seenMarket = useRef(rv.market);
  useEffect(() => {
    setSteer(0);
    if (seenMarket.current === rv.market) return;
    seenMarket.current = rv.market;
    raatSfx.market();
    say(`🏮 Market ${rv.market} of ${rv.markets}: a new map`, 'gold');
  }, [rv.market]);

  // the last three seconds tick while I still have to choose
  useEffect(() => {
    if (live && !myLocked && left !== null && left > 0 && left <= 3) raatSfx.tick(left === 1);
  }, [left]);

  // a minute's reveal: footsteps, then coins for the stalls that opened; a toast when it's about me
  const lastKey = rv.last ? `${rv.last.market}-${rv.last.minute}` : '';
  const seen = useRef(lastKey);
  useEffect(() => {
    if (!rv.last || lastKey === seen.current) return;
    seen.current = lastKey;
    raatSfx.step();
    const opened = rv.last.opened;
    if (!opened.length) return;
    const myOpen = opened.find((o) => o.seats.includes(meId));
    later(() => {
      if (myOpen && myOpen.seats.length > 1) raatSfx.split();
      else if (myOpen) raatSfx.open(myOpen.each >= 100);
      else raatSfx.rival();
    }, 380);
    if (myOpen) {
      const rate = rv.stalls[myOpen.stall]?.rate ?? 0;
      // 2v2: a split is between teams; with only my partner it is all ours
      const split = raatSides(rv, myOpen.seats) > 1;
      later(() => say(split ? `🤝 Split the ${rate} stall: ${myOpen.each} ${teams ? 'a team' : 'each'}` : `💰 +${myOpen.each} for the ${rate} stall`, split ? '' : 'gold'), 400);
    }
  }, [lastKey]);

  // the end: confetti over the market for the winners
  const wasOver = useRef(rv.over);
  useEffect(() => {
    if (!rv.over || wasOver.current) return;
    wasOver.current = true;
    if (!view.stopped && rv.winnerIds.includes(meId) && !reducedMotion()) later(() => confettiAt(boardRef.current, { count: 60, spread: 1.1 }), 700);
  }, [rv.over]);

  const steerRunner = mine.find((r) => r.k === steer) ?? mine[0];
  const order1 = (k: number) => orders[k] ?? null;
  const send = (move: RaatBazaarMoveInput, after: () => void) => {
    unlockAudio();
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'raatbazaar', move });
      if (ok) after();
    });
  };
  const setOrder = (k: number, node: number | null) =>
    send({ type: 'order', runner: k, node }, () => {
      raatSfx.order();
      navigator.vibrate?.(12);
      // the other runner next, if it still has no order
      const other = mine.find((r) => r.k !== k && order1(r.k) === null);
      if (node !== null && other) setSteer(other.k);
    });
  const tap = (node: number) => {
    unlockAudio();
    if (!live || !steerRunner) return raatSfx.nope();
    const si = anyStallAt(rv, node);
    if (si >= 0 && rv.stalls[si].openedBy.length > 0) return raatSfx.nope();
    setOrder(steerRunner.k, order1(steerRunner.k) === node ? null : node);
  };
  const done = () => {
    if (!live || myLocked) return;
    send({ type: 'lock' }, () => raatSfx.lock());
  };

  const marks = order.map((id) => initialOf(t.plainName(id)));
  const names = order.map((id) => t.name(id));
  const routes: RaatRoute[] = inPlay ? mine.filter((r) => order1(r.k) !== null).map((r) => ({ k: r.k, path: [r.node, ...routeOf(dist, rv.lanes, r.node, order1(r.k)!)] })) : [];
  const fx: RaatFx[] = rv.last && rv.last.market === rv.market && rv.last.minute === rv.minute ? rv.last.opened.map((o) => ({ key: `${rv.last!.market}-${rv.last!.minute}-${o.stall}`, stall: o.stall, each: o.each })) : [];
  const waiting = order.filter((id) => !rv.out.includes(id) && !rv.lock.locked.includes(id)).length;
  const scoreOf = (id: string) => rv.scores[id] ?? 0;
  // 2v2: the team banner and who won
  const teamOf = (id: string) => (teams ? order.indexOf(id) % 2 : -1);
  const banner = teams && rv.teamScores ? `${TEAM_MARKS[0]} ${rv.teamScores[0]} · ${TEAM_MARKS[1]} ${rv.teamScores[1]}` : null;
  const winTeam = teams && rv.over && rv.winnerIds.length ? (rv.teams![0].some((id) => rv.winnerIds.includes(id)) && rv.teams![1].some((id) => rv.winnerIds.includes(id)) ? 2 : teamOf(rv.winnerIds[0])) : -1;
  const hasOrder = mine.some((r) => order1(r.k) !== null);
  const share = left === null ? 0 : Math.min(1, (left * 1000) / RAAT_LOCK_MS);
  const counting = left !== null && inPlay && !myLocked;

  let status = '';
  if (t.playing && !rv.over && rv.lock.endsAt === null) status = `Market ${rv.market} closed · next market…`;
  else if (open) {
    if (!seated || !inPlay) status = `Market ${rv.market} of ${rv.markets} · minute ${rv.minute} of ${rv.minutes}`;
    else if (myLocked) status = waiting > 0 ? `Runners on the move · waiting for ${waiting}` : 'Runners on the move';
    else if (!hasOrder) status = 'Tap a stall to send a runner';
    else status = 'Send your other runner, or press Done';
  }
  const place = (id: string) => rv.places[id] ?? 9;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const gone = (id: string) => view.leftPlayers.some((p) => p.id === id);
  const token = (seat: number, k?: number): ReactNode => (
    <i className="rb-chip-token" style={{ '--pc': seatColor(seat) } as CSSProperties}>
      {marks[seat] ?? '?'}
      {k !== undefined && <sub>{k + 1}</sub>}
    </i>
  );

  return (
    <main className={cx('table ld-table pg-table rb-utable', teams && 'rb-duo', live && !myLocked && 'rb-my-turn')} style={{ '--turn-col': seated ? colorOf(meId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🏮<span>{rv.over ? ' Raat Bazaar' : ` ${rv.market}/${rv.markets} · ${rv.minute}/${rv.minutes}`}</span></>} />
      <RaatChips t={t} view={view} bubbles={bubbles} rv={rv} token={token} open={open} colors={colors} />
      {banner && (
        <p className="rb-uteams" aria-label="Team scores">
          {banner}
        </p>
      )}
      <PartyStrip toast={toast} status={status} mine={live && !myLocked} live={live && !myLocked} />
      <div ref={boardRef} className="rb-ustage">
        <div className="rb-frame">
          <MarketBoard nodes={rv.nodes} lanes={rv.lanes} stalls={rv.stalls} gates={rv.gates} runners={rv.runners} marks={marks} colors={colors} names={names} me={seated ? mySeat : -1} orders={inPlay ? orders : null} routes={routes} steer={inPlay ? steer : null} fx={fx} onTap={live ? tap : undefined} label={`Market ${rv.market}`} />
        </div>
      </div>
      <section className="rb-panel">
        <div className="rb-urow">
          <div className="rb-clock">
            <span className="rb-min">{rv.over ? 'Market closed' : `Minute ${rv.minute} / ${rv.minutes}`}</span>
            {counting && (
              <b className={cx('rb-secs', left! <= 2 && 'low')} aria-label={`${left} seconds left`}>
                {`${left}s`}
              </b>
            )}
            <i className="rb-bar" style={{ transform: `scaleX(${counting ? share : rv.minute / rv.minutes})` }} aria-hidden />
          </div>
          {inPlay && open && (
            <button type="button" className={cx('btn primary rb-done', myLocked && 'done')} disabled={!live || myLocked} onClick={done}>
              {myLocked ? '✓ Locked' : t.busy ? 'Sending…' : 'Done'}
            </button>
          )}
        </div>
        {inPlay && (
          <div className="rb-runners" role="group" aria-label="Your runners">
            {mine.map((r) => {
              const to = order1(r.k);
              const plan = to !== null ? raatPlanOf(rv, dist, r, to) : null;
              return (
                <button key={r.k} type="button" className={cx('rb-rchip', steer === r.k && 'on', to !== null && 'set')} aria-pressed={steer === r.k} onClick={() => setSteer(r.k)}>
                  {token(mySeat, r.k)}
                  <span>
                    <b>{`Runner ${r.k + 1}`}</b>
                    <small>{plan ? planText(plan, to === r.node) : 'No order: waits'}</small>
                  </span>
                </button>
              );
            })}
            {open && (
              <button type="button" className="btn rb-stop" disabled={!live || !steerRunner || order1(steerRunner.k) === null} onClick={() => steerRunner && setOrder(steerRunner.k, null)}>
                ✋ Stop
              </button>
            )}
          </div>
        )}
        <ol className="rb-log" aria-label="Last openings">
          {log.length === 0 && <li className="rb-log-empty">Stalls pay rate × minutes left</li>}
          {log.map((x) => (
            <li key={x.key} className={x.tone}>
              {x.seats.map((s, j) => (
                <i key={j} className="rb-dot" style={{ '--pc': seatColor(s) } as CSSProperties} aria-hidden />
              ))}
              <span>{x.text}</span>
            </li>
          ))}
        </ol>
      </section>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1400}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={colorOf}
            sub={(id) => (gone(id) ? '🚪 Left the game' : teams ? `💰 own ${rv.ownScores?.[id] ?? 0}` : `💰 ${scoreOf(id)}`)}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {!view.stopped && winTeam >= 0 && <p className="label rb-over-team">{winTeam === 2 ? '🤝 Tie' : `🏆 ${TEAM_NAMES[winTeam]} wins`}</p>}
                {!view.stopped && banner && <p className="label rb-over-team">{banner}</p>}
                <p className="label">{`🏮 ${rv.markets === 1 ? '1 market' : `${rv.markets} markets`} played`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}

/** every player's chip in seat order (up to five): money, a locked tick */
function RaatChips({ t, view, bubbles, rv, token, open, colors }: { t: PartyTable; view: RoomView; bubbles: ChatBubble[]; rv: RaatBazaarView; token: (seat: number) => ReactNode; open: boolean; colors: string[] }) {
  const ids = rv.seats;
  const mySeat = ids.indexOf(view.meId);
  const mine = mySeat >= 0 && !t.watching ? colors[mySeat] : null;
  // 2v2: each chip's team mark and what that player earned themselves
  const own = (id: string, s: number) =>
    rv.teams ? (
      <small className="rb-own">
        <span aria-hidden>{TEAM_MARKS[s % 2]}</span>
        <span>{` own ${rv.ownScores?.[id] ?? 0}`}</span>
      </small>
    ) : null;
  return (
    <div className={cx('rb-chips', ids.length > 4 && 'many')} data-n={ids.length}>
      {mine && <YouAreBanner color={mine} name={rv.teams ? TEAM_NAMES[mySeat % 2] : RAAT_COLOR_NAMES[mySeat % RAAT_COLOR_NAMES.length]} icon={token(mySeat)} playing={t.playing} />}
      {ids.map((id, s) => {
        const p = view.players.find((x) => x.id === id);
        const out = rv.out.includes(id);
        const done = rv.lock.locked.includes(id);
        const pts = rv.scores[id] ?? 0;
        if (!p) {
          return (
            <div key={id} className="seat rb-chip gone" style={{ '--pc': colors[s] } as CSSProperties}>
              <span className="avatar">👋</span>
              <span className="seat-name" data-no-translate>
                {t.plainName(id)}
              </span>
              <span className="rb-chip-tag">
                <b className="rb-pts">{pts}</b>
              </span>
              {own(id, s)}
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
            extra={cx('rb-chip', id === view.meId && 'me', done && open && 'locked', out && !rv.over && 'out')}
            style={{ '--pc': colors[s] } as CSSProperties}
            tag={
              <>
              <span className="rb-chip-tag">
                {token(s)}
                <b key={pts} className="rb-pts bump">
                  {pts}
                </b>
                {open && !out && (
                  <i key={done ? 'y' : 'n'} className={cx('rb-ltick', done && 'on')} aria-label={done ? 'Locked' : 'Choosing'}>
                    {done ? '✓' : '…'}
                  </i>
                )}
              </span>
              {own(id, s)}
              </>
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
