import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { ColorDot, YouAreBanner } from '../../components/PlayerColor';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import type { ImliView, RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { useImliHints } from './hints';
import { TEAM_COLOR_NAMES, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';
import { IMLI_COLOR_NAMES, imliSeatColor, imliTeamLine, imliTrace, pitBadge, planLine, seedsOf, sowLine } from './logic';
import { ImliRing, type ImliPop, type ImliReplay } from './Ring';
import { imliSfx } from './sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/imli.css';
import '../../styles/imli-ui.css';

// Imli Daana table: chips on top, the ring on walnut-framed felt full width, what my pick would do, the log and Sow under it

export function ImliTable(props: PluggedTableProps) {
  const iv = props.view.plugged?.kind === 'imli' ? props.view.plugged.imli : null;
  if (!iv) return <main className="screen center-screen">Filling the pits…</main>;
  return <ImliInner {...props} iv={iv} />;
}

const STEP_MS = 110;

function ImliInner({ view, actions, bubbles, auth, iv }: PluggedTableProps & { iv: ImliView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = iv.seats;
  // 2v2 (iv.teams set): partners sit opposite and wear their team's colour; banks pool by team
  const teams = !!iv.teams;
  const colorOf = (id: string | null | undefined) => imliSeatColor(iv, order.indexOf(id ?? ''));
  const teamOf = (id: string | null | undefined) => (teams ? Math.max(0, order.indexOf(id ?? '')) % 2 : -1);
  const partnerOf = (id: string) => (teams ? (iv.teams!.find((tm) => tm.includes(id))?.find((x) => x !== id) ?? null) : null);
  const teamLine = imliTeamLine(iv);
  // 2v2: the winning team, or 2 for a tie
  const winTeam = teams && view.winnerIds.length ? (iv.teams!.every((tm) => tm.some((id) => view.winnerIds.includes(id))) ? 2 : teamOf(view.winnerIds[0])) : -1;
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !iv.over;
  const isOut = (id: string) => iv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const myTurn = playing && !t.watching && iv.turnId === view.meId && !isOut(view.meId);
  const live = myTurn && !t.busy;
  const two = order.length === 2;
  const dealing = playing && iv.turnId === null;
  const [pick, setPick] = useState<number | null>(null);
  const [again] = useTapAgainToPlace();
  const [hints, setHints] = useImliHints();
  const [replay, setReplay] = useState<ImliReplay | null>(null);
  const [pops, setPops] = useState<ImliPop[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone'], ms = 0) => (ms ? later(() => setToast({ key: ++seq.current, text, tone }), ms) : setToast({ key: ++seq.current, text, tone }));
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  const name = (id: string | null | undefined) => (id === view.meId ? 'You' : t.plainName(id));
  const rivalOf = (id: string) => order.find((s) => s !== id) ?? id;
  const plan = useMemo(() => (myTurn && pick !== null && iv.pits[pick] > 0 ? imliTrace(iv.pits, pick, order.length, iv.kitty) : null), [myTurn, pick, iv.pits, iv.kitty]);
  const onRing = iv.pits.reduce((a, b) => a + b, 0);

  // a new turn: nothing picked
  useEffect(() => setPick(null), [iv.turnId, iv.moves, iv.game]);

  // each sow: seeds drop one by one along the ring, then the landing pit flashes
  const prevPits = useRef(iv.pits);
  const prevKitty = useRef(iv.kitty);
  const seen = useRef(iv.last?.seq ?? 0);
  const settleAt = useRef(0);
  const settle = (min: number) => Math.max(min, settleAt.current - Date.now());
  useEffect(() => {
    const last = iv.last;
    const before = prevPits.current;
    const kitty = prevKitty.current;
    prevPits.current = iv.pits;
    prevKitty.current = iv.kitty;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    const tr = before.length === iv.pits.length && before[last.from] > 0 ? imliTrace(before, last.from, order.length, kitty) : null;
    const steps = tr ? tr.steps : [{ pit: last.land, toll: false }];
    const still = reducedMotion();
    const gap = still ? 40 : STEP_MS;
    const end = still ? 200 : steps.length * STEP_MS + 450;
    settleAt.current = Date.now() + end + 300;
    const who = last.playerId;
    setLog((l) => [sowLine(last, name(who), two, name(rivalOf(who))), ...l].slice(0, 3));
    if (!still) {
      setReplay({ seq: last.seq, from: last.from, steps, color: colorOf(who), capture: last.capture > 0 });
      later(() => setReplay((r) => (r?.seq === last.seq ? null : r)), end + 200);
    }
    imliSfx.sow(steps.length, gap);
    steps.forEach((s, i) => s.toll && imliSfx.toll(gap * i));
    const landAt = still ? 100 : steps.length * STEP_MS;
    const key = `${last.seq}`;
    later(() => {
      if (last.capture) imliSfx.capture();
      else imliSfx.stray();
      setPops((p) => [...p, { key, pit: last.land, text: last.capture ? `+${last.capture + last.kittyWon}` : '✗', color: last.capture ? colorOf(who) : '#bdbdbd' }]);
    }, landAt);
    later(() => setPops((p) => p.filter((x) => x.key !== key)), landAt + 1300);
    if (who === view.meId && last.capture) say(`🫘 +${last.capture + last.kittyWon + last.toll} for you`, 'gold', landAt);
    else if (last.capture && who === partnerOf(view.meId)) say(`🫘 +${last.capture + last.kittyWon + last.toll} for your team`, 'good', landAt);
    else if (two && last.stray && who !== view.meId) say(`🫘 +1 for you: ${t.plainName(who)}'s last seed strayed`, 'good', landAt);
    if (last.auto && who === view.meId) say("⏰ Time's up: a pit was sown for you", 'bad');
  }, [iv.last?.seq]);

  useOnChange(myTurn, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
      say('🫘 Your turn: tap any pit with seeds', 'good');
    }, settle(100));
  });
  // a match: the ring empties, then the next game is dealt
  useOnChange(iv.game, (g) => say(`🫘 Game ${g} of ${iv.games}: ${name(iv.firstId)} ${iv.firstId === view.meId ? 'sow' : 'sows'} first`, '', 200));
  useOnChange(dealing, (d) => {
    if (d) say(`⭕ Game ${iv.game} done. Banks add up`, '', settle(300));
  });
  // someone left: their seeds stay banked
  const outSeen = useRef(iv.out.length);
  useEffect(() => {
    const fresh = iv.out.slice(outSeen.current);
    outSeen.current = iv.out.length;
    if (!fresh.length || iv.over) return;
    sfx.cwOut();
    say(`🚪 ${t.plainName(fresh[fresh.length - 1])} left`, '');
  }, [iv.out.length]);

  const sow = (pit: number) => {
    if (!live || iv.pits[pit] === 0) return;
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'imli', move: { type: 'sow', pit } });
      if (!ok) imliSfx.nope();
    });
  };
  const onPick = (pit: number) => {
    if (!live) return;
    unlockAudio();
    if (iv.pits[pit] === 0) {
      imliSfx.nope();
      return say('That pit is empty', 'bad');
    }
    if (pick === pit) return again ? sow(pit) : setPick(null);
    imliSfx.pick();
    setPick(pit);
  };

  const badges = myTurn && hints ? iv.pits.map((_, i) => pitBadge(iv, i)) : null;
  const turnName = iv.turnId ? t.plainName(iv.turnId) : '';
  const status = !playing ? '' : dealing ? 'Dealing the next game…' : myTurn ? (t.busy ? 'Sowing…' : pick !== null ? 'See where it lands, then Sow' : 'Tap any pit with seeds') : `${turnName} is sowing`;
  const hint = plan ? planLine(plan, two) : myTurn ? 'Tap a pit to see where its last seed lands' : t.over ? 'Seeds left on the ring do not score' : 'Dashed ring: where the last seed landed';
  const score = (id: string) => iv.scores[id] ?? 0;
  const place = (id: string) => iv.places[id] ?? (isOut(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (isOut(id) ? `👋 Left · ${seedsOf(score(id))}` : teams ? `🫘 own ${iv.ownScores?.[id] ?? 0}` : `🫘 ${seedsOf(score(id))}`);

  return (
    <main className={cx('table ld-table pg-table im-table', teams && 'im-duo', myTurn && 'im-my-turn')} style={{ '--turn-col': iv.turnId ? colorOf(iv.turnId) : '#f6c453' } as CSSProperties}>
      <i className="im-hall" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🫘<span>{iv.games > 1 ? ` Game ${iv.game} of ${iv.games}` : ' Imli Daana'}</span></>} />

      <ImliChips t={t} view={view} bubbles={bubbles} iv={iv} colorOf={colorOf} turnId={playing ? iv.turnId : null} turnEndsAt={turnEndsAt} out={isOut} />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />

      <div className="im-stage">
        <ImliRing
          pits={iv.pits}
          live={live}
          picked={pick}
          path={plan ? plan.steps : null}
          lastFrom={iv.last && !dealing ? iv.last.from : null}
          lastLand={iv.last && !dealing ? iv.last.land : null}
          lastColor={colorOf(iv.last?.playerId)}
          replay={replay}
          pops={pops}
          badges={badges}
          centerBig={two ? String(onRing) : `🏺 ${iv.kitty}`}
          centerSmall={teamLine ?? (two ? 'seeds on the ring' : `kitty · ${onRing} on the ring`)}
          onPick={onPick}
        />
      </div>

      <div className={cx('im-dock', myTurn && 'mine')}>
        <p className={cx('im-hint', plan && 'plan')} aria-live="polite">{hint}</p>
        <div className="im-dock-row">
          <ul className="im-log" aria-label="Last sows">
            {(log.length ? log : [two ? 'A stray last seed goes to your rival' : `Kitty ${iv.kitty}: the next capture takes it`]).map((l, i) => (
              <li key={`${l}${i}`}>{l}</li>
            ))}
          </ul>
          <button type="button" className={cx('im-hints-toggle', hints && 'on')} aria-pressed={hints} onClick={() => setHints(!hints)}>
            {hints ? '🎯 Hints on' : '🎯 Hints off'}
          </button>
        </div>
        <button type="button" className="btn primary im-sow" disabled={!live || pick === null} onClick={() => pick !== null && sow(pick)}>
          {myTurn ? (pick !== null ? `Sow ${seedsOf(iv.pits[pick])}` : 'Pick a pit') : t.watching ? '👀 Watching' : dealing ? 'Dealing…' : 'Waiting…'}
        </button>
      </div>

      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={!!replay}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={(id) => colorOf(id)}
            sub={sub}
            recap={
              !view.stopped && winTeam >= 0 && teamLine ? (
                <>
                  <p className="im-over-team">{winTeam === 2 ? '🤝 Tie' : `🏆 ${TEAM_NAMES[winTeam]} wins`}</p>
                  <p className="im-over-team">{teamLine}</p>
                </>
              ) : null
            }
            onDone={() => t.setPodiumDone(true)}
          />
        }
      />
    </main>
  );
}

/** every player's chip in one row (up to five): seeds banked, this game's bank in a match */
function ImliChips({ t, view, bubbles, iv, colorOf, turnId, turnEndsAt, out }: {
  t: PartyTable;
  view: RoomView;
  bubbles: ChatBubble[];
  iv: ImliView;
  colorOf: (id: string) => string;
  turnId: string | null;
  turnEndsAt: number | null;
  out: (id: string) => boolean;
}) {
  const order = iv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const here = view.players.some((p) => p.id === view.meId) && order.includes(view.meId);
  const mine = here ? colorOf(view.meId) : null;
  // 2v2: team colour names, and each chip's team mark and own seeds on a line of its own
  const nameOf = (id: string) => (iv.teams ? TEAM_COLOR_NAMES[Math.max(0, order.indexOf(id)) % 2] : IMLI_COLOR_NAMES[Math.max(0, order.indexOf(id)) % IMLI_COLOR_NAMES.length]);
  const tag = (id: string) => {
    const score = iv.scores[id] ?? 0;
    const bank = iv.banks[id] ?? 0;
    return (
      <>
        <b key={score} className="pg-num bump">{score}</b>
        {iv.games > 1 && iv.game > 1 && !out(id) && <i className="im-got">{`+${bank}`}</i>}
      </>
    );
  };
  const own = (id: string) =>
    iv.teams ? (
      <small className="im-own">
        <span aria-hidden>{TEAM_MARKS[Math.max(0, order.indexOf(id)) % 2]}</span>
        <span>{` own ${iv.ownScores?.[id] ?? 0}`}</span>
      </small>
    ) : null;
  return (
    <div className="pg-chips im-chips" data-n={order.length}>
      {mine && <YouAreBanner color={mine} name={iv.teams ? TEAM_NAMES[Math.max(0, order.indexOf(view.meId)) % 2] : nameOf(view.meId)} icon={<ColorDot color={mine} />} playing={t.playing} />}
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
            extra={cx('pg-chip', id === view.meId && 'pg-me', out(id) && 'im-out')}
            tag={
              <>
                {tag(id)}
                {own(id)}
              </>
            }
            name={nameOf(id)}
          />
        ) : (
          <div key={id} className="seat pg-seat pg-chip im-gone" style={{ '--pc': colorOf(id) } as CSSProperties}>
            <span className="avatar im-gone-av" aria-hidden>
              👋
            </span>
            <span className="seat-name" data-no-translate>
              {all.find((p) => p.id === id)?.name ?? '?'}
            </span>
            <span className="ld-chip-stats pg-chip-stats">{tag(id)}</span>
            {own(id)}
          </div>
        ),
      )}
    </div>
  );
}
