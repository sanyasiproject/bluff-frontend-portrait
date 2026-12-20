import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { YouAreBanner, colorName } from '../../components/PlayerColor';
import type { MelaMoveInput, MelaView, RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { TEAM_COLOR_NAMES, TEAM_MARKS } from '../mindkit/sides';
import { melaBoard, melaColorName, melaGrid, melaPaint, melaPlan, RULE_LABEL, whyNot } from './geom';
import { MelaMap, type MelaFresh } from './MelaMap';
import { MelaPanel, StallChip } from './MelaPanel';
import { MelaPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/mela.css';
import '../../styles/mela-ui.css';

// Mela Maidan table: chips on top, the fairground turned upright full width, the stall panel under it; pick a plot, see what it closes, open a stall

export function MelaTable(props: PluggedTableProps) {
  const mv = props.view.plugged?.kind === 'mela' ? props.view.plugged.mela : null;
  if (!mv) return <main className="screen center-screen">Setting up the stalls…</main>;
  return <MelaInner {...props} mv={mv} />;
}

/** one move in words, as the announcer says it */
function moveLine(mv: MelaView, name: (id: string) => string, meId: string): string {
  const last = mv.last;
  if (!last) return '';
  const mine = last.playerId === meId;
  const who = name(last.playerId);
  if (last.type === 'swap') return mine ? 'You swap and take the first stall' : `${who} swaps and takes the first stall`;
  if (last.type === 'pass' || last.plot === null) return mine ? 'You have no free plot and pass' : `${who} has no free plot and passes`;
  const k = mv.plots[last.plot]?.coin ?? 0;
  return mine ? `You open a stall on a ${k}-coin plot` : `${who} opens a stall on a ${k}-coin plot`;
}

function MelaInner({ view, actions, bubbles, auth, mv }: PluggedTableProps & { mv: MelaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = mv.seats;
  const seatOf = (id: string | null | undefined) => order.indexOf(id ?? '');
  const duo = !!mv.teams;
  const colorOf = (id: string | null | undefined) => melaPaint(duo, seatOf(id));
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !mv.over;
  const isOut = (id: string) => mv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const mySeat = seatOf(view.meId);
  const myTurn = playing && !t.watching && mv.turnId === view.meId && mySeat >= 0 && !isOut(view.meId);
  const live = myTurn && !t.busy;
  const [pick, setPick] = useState<number | null>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const [log, setLog] = useState<string[]>(() => (mv.last ? [moveLine(mv, t.plainName, view.meId)] : []));
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone'], ms = 0) => (ms ? later(() => setToast({ key: ++seq.current, text, tone }), ms) : setToast({ key: ++seq.current, text, tone }));
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  const inPlay = order.flatMap((id, s) => (isOut(id) ? [] : [s]));
  const { cols, rows } = melaGrid(mv);
  const board = useMemo(() => melaBoard(mv, inPlay), [mv.plots, mv.edges, mv.rule, inPlay.join(), duo]);
  const legal = useMemo(() => (myTurn ? new Set(mv.legal) : null), [myTurn, mv.legal]);
  const plan = useMemo(
    () => (myTurn && pick !== null && legal?.has(pick) ? melaPlan(mv.plots, board.nb, mv.rule, mySeat, inPlay, pick, duo) : null),
    [myTurn, pick, legal, mv.plots, board, mv.rule, mySeat, inPlay.join(), duo],
  );
  const free = mv.plots.filter((p) => p.owner < 0).length;
  const last = mv.last;
  const fresh: MelaFresh | null = last && last.type !== 'pass' && last.plot !== null ? { plot: last.plot, seq: last.seq, swap: last.type === 'swap' } : null;

  // a new turn: nothing picked
  useEffect(() => setPick(null), [mv.turnId, mv.moves]);

  // each move: a stone knock (and a chime for a rich plot), a swap flourish, a skipped turn; the log gets a line
  const seen = useRef(mv.last?.seq ?? 0);
  useEffect(() => {
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    const mine = last.playerId === view.meId;
    setLog((l) => [moveLine(mv, t.plainName, view.meId), ...l].slice(0, 3));
    if (last.type === 'place' && last.plot !== null) {
      sfx.gomokuStone();
      if ((mv.plots[last.plot]?.coin ?? 0) >= 3) later(() => sfx.wordGood(), 160);
    } else if (last.type === 'swap') {
      sfx.dotsLine();
      later(() => sfx.utttMark(), 150);
      if (!mine && t.me) say(`🔁 ${t.plainName(last.playerId)} swapped: your first stall is theirs`, 'bad', 100);
    } else {
      sfx.gomokuGhost();
      if (mine) say('⏭️ No open plot for you: turn skipped', '', 100);
    }
    if (last.auto && mine && last.type !== 'pass') say("⏰ Time's up: a stall was placed for you", 'bad');
  }, [last?.seq]);

  useOnChange(myTurn, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
      say(mv.canSwap ? '🎪 Your turn: place a stall or swap' : '🎪 Your turn: tap a glowing plot', 'good');
    }, 350);
  });
  // someone left: their stalls stay but they place no more
  const outSeen = useRef(mv.out.length);
  useEffect(() => {
    const gone = mv.out.slice(outSeen.current);
    outSeen.current = mv.out.length;
    if (!gone.length || mv.over) return;
    sfx.cwOut();
    say(`🚪 ${t.plainName(gone[gone.length - 1])} left the fair`, '');
  }, [mv.out.length]);

  const send = (move: MelaMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'mela', move });
      if (!ok) sfx.ludoOops();
    });
  };
  const onTap = (i: number) => {
    if (!live) return;
    unlockAudio();
    if (!legal?.has(i)) {
      sfx.ludoOops();
      return say(whyNot(mv.plots, mv.rule, mySeat, i), 'bad');
    }
    if (pick === i) return send({ type: 'place', plot: i });
    sfx.gomokuGhost();
    setPick(i);
  };
  const onPlace = () => {
    if (live && plan) send({ type: 'place', plot: plan.plot });
  };
  const onSwap = () => {
    if (live && mv.canSwap) send({ type: 'swap' });
  };

  const whose = (seat: number) => (order[seat] === view.meId ? 'your' : `${t.plainName(order[seat])}'s`);
  const turnName = mv.turnId ? t.plainName(mv.turnId) : '';
  const status = !playing || !mv.turnId ? '' : myTurn ? (t.busy ? 'Placing…' : pick !== null ? 'Tap it again or press Open stall' : mv.canSwap ? 'Your turn: place a stall or swap' : 'Your turn: tap a glowing plot') : `${turnName} is choosing a plot`;
  const waiting = playing && mv.turnId && !myTurn ? `${turnName} is choosing a plot` : t.over ? 'Game over' : '';

  return (
    <main className={cx('table ld-table pg-table ml-table', myTurn && 'ml-my-turn', duo && 'ml-duo')} style={{ '--turn-col': mv.turnId ? colorOf(mv.turnId) : '#fff' } as CSSProperties}>
      <i className="ml-sky" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={mv.teamScores ? <span>{`${TEAM_MARKS[0]} ${mv.teamScores[0]} · ${TEAM_MARKS[1]} ${mv.teamScores[1]}`}</span> : <>🎪<span>{` ${RULE_LABEL[mv.rule]}`}</span></>} />

      <MelaChips
        t={t}
        view={view}
        bubbles={bubbles}
        mv={mv}
        colorOf={colorOf}
        turnId={playing ? mv.turnId : null}
        turnEndsAt={turnEndsAt}
        out={isOut}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />

      <div className="ml-stage">
        <MelaMap
          upright
          plots={mv.plots}
          edges={mv.edges}
          cols={cols}
          rows={rows}
          open={board.open}
          legal={legal}
          live={live}
          pick={pick}
          closes={plan?.closes}
          fresh={fresh}
          onTap={onTap}
          whose={whose}
          label="The fairground: plots joined by paths"
          duo={duo}
          me={mySeat}
        />
      </div>

      <MelaPanel
        className="ml-panel-up"
        av={mv}
        mine={myTurn}
        busy={t.busy}
        plan={plan}
        free={free}
        waiting={t.watching && waiting ? `👀 Watching · ${waiting}` : waiting}
        log={log}
        onPlace={onPlace}
        onSwap={onSwap}
      />

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<MelaPodium view={view} mv={mv} colorOf={colorOf} cols={cols} rows={rows} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}

/** every player's chip above the fair in seat order (all five fit); a player who left stays as a dim chip with their coins */
function MelaChips({ t, view, bubbles, mv, colorOf, turnId, turnEndsAt, out }: {
  t: PartyTable;
  view: RoomView;
  bubbles: ChatBubble[];
  mv: MelaView;
  colorOf: (id: string) => string;
  turnId: string | null;
  turnEndsAt: number | null;
  out: (id: string) => boolean;
}) {
  const order = mv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const here = view.players.some((p) => p.id === view.meId) && order.includes(view.meId);
  const mine = here ? colorOf(view.meId) : null;
  // 2v2: the team mark and each player's own coins (the team scores are on the top chip)
  const duo = !!mv.teams;
  const nameOf = (id: string) => (duo ? TEAM_COLOR_NAMES[order.indexOf(id) % 2] : (melaColorName(order.indexOf(id)) ?? colorName(colorOf(id))));
  const tag = (id: string) => {
    const score = duo ? (mv.ownScores?.[id] ?? mv.scores[id] ?? 0) : (mv.scores[id] ?? 0);
    const bonus = mv.bonus[id] ?? 0;
    return (
      <>
        {duo ? <i className="ml-tmark">{TEAM_MARKS[order.indexOf(id) % 2]}</i> : <StallChip color={colorOf(id)} dim={out(id)} />}
        {duo && <small className="ml-ownlbl">own</small>}
        <b key={score} className="pg-num bump">
          {score}
        </b>
        {bonus > 0 && <i className="ml-got">{`🎟️+${bonus}`}</i>}
      </>
    );
  };
  return (
    <div className={cx('pg-chips ml-chips', duo && 'duo')} data-n={order.length}>
      {mine && <YouAreBanner color={mine} name={nameOf(view.meId)} icon={<StallChip color={mine} />} playing={t.playing} />}
      {order.map((id) =>
        view.players.some((p) => p.id === id) ? (
          <PartySeat
            key={id}
            t={t}
            view={view}
            bubbles={bubbles}
            id={id}
            color={colorOf(id)}
            turn={id === turnId && t.playing}
            turnEndsAt={turnEndsAt}
            extra={cx('pg-chip', id === view.meId && 'pg-me', out(id) && 'ml-out')}
            tag={tag(id)}
            icon={<StallChip color={colorOf(id)} />}
            name={nameOf(id)}
          />
        ) : (
          <div key={id} className="seat pg-seat pg-chip ml-gone" style={{ '--pc': colorOf(id) } as CSSProperties}>
            <span className="avatar ml-gone-av" aria-hidden>
              👋
            </span>
            <span className="seat-name" data-no-translate>
              {all.find((p) => p.id === id)?.name ?? '?'}
            </span>
            <span className="ld-chip-stats pg-chip-stats">{tag(id)}</span>
          </div>
        ),
      )}
    </div>
  );
}
