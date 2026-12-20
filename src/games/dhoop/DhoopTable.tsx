import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { YouAreBanner } from '../../components/PlayerColor';
import type { DhoopMoveInput, DhoopView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { DhoopBoard } from './Board';
import { useLockDeadline } from './clock';
import { DhoopDock } from './Dock';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import { dayOf, dhoopTeam, dhoopTeamResult, phaseName, pieceColor, pts, seatColorName } from './logic';
import { dhoopSfx } from './sounds';
import { useDhoop, type DhoopFx } from './useDhoop';
import { sfx } from '../../lib/sounds';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/dhoop.css';
import '../../styles/dhoop-ui.css';

// Dhoop Chhaon table: chips on top, the solar park full width, the dock under it; plan up to two actions, see the sunshine, lock in

export function DhoopTable(props: PluggedTableProps) {
  const dv = props.view.plugged?.kind === 'dhoop' ? props.view.plugged.dhoop : null;
  if (!dv) return <main className="screen center-screen">The sun is rising…</main>;
  return <DhoopInner {...props} dv={dv} />;
}

function DhoopInner({ view, actions, bubbles, auth, dv }: PluggedTableProps & { dv: DhoopView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = dv.seats;
  // 2v2: seats and pieces in their team's colour
  const colorOf = (id: string | null | undefined) => pieceColor(dv, order.indexOf(id ?? ''));
  const teamOf = (seat: number): 0 | 1 | null => (dv.teams && seat >= 0 ? (seat % 2 === 0 ? 0 : 1) : null);
  const colourName = (seat: number) => (teamOf(seat) !== null ? TEAM_COLOR_NAMES[teamOf(seat)!] : seatColorName(seat));
  const isOut = (id: string) => dv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const name = (id: string) => (id === view.meId ? 'You' : t.plainName(id));
  const nameOfSeat = (s: number) => name(order[s] ?? '');
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  const fx: DhoopFx = {
    pick: dhoopSfx.pick,
    undo: dhoopSfx.undo,
    lock: dhoopSfx.lock,
    nope: dhoopSfx.nope,
    reveal(sold, mine) {
      dhoopSfx.sunMove();
      if (sold) later(() => dhoopSfx.sale(mine > 0), 300);
    },
    say(text, tone, sub, delay = 0) {
      const show = () => setToast({ key: ++seq.current, text: sub ? `${text} · ${sub}` : text, tone: tone === 'info' ? '' : tone });
      if (delay) later(show, delay);
      else show();
    },
    later: (fn, ms) => void later(fn, ms),
  };
  const send = (move: DhoopMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    return actions.gameMove({ kind: 'dhoop', move });
  };
  const st = useDhoop(view, dv, send, fx, name);
  const turnEndsAt = useTurnEndsAt(view);
  const endsAt = useLockDeadline(dv.lock, turnEndsAt);
  const mySeat = order.indexOf(view.meId);

  // a new phase to plan: a nudge
  useOnChange(st.canLock, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }, 600);
  });
  // someone left: their pieces stay but score no more
  const outSeen = useRef(dv.out.length);
  useEffect(() => {
    const fresh = dv.out.slice(outSeen.current);
    outSeen.current = dv.out.length;
    if (!fresh.length || dv.over) return;
    fx.say(`🚪 ${t.plainName(fresh[fresh.length - 1])} left the park`, 'info', 'Their pieces stay and still cast shade');
  }, [dv.out.length]);

  const last = dv.last;
  const chip = dv.over ? '🌇 Sunset' : `☀️ Day ${dayOf(dv.phase)} · ${phaseName(dv.phase)}`;
  const ids = order.filter((id) => view.players.some((p) => p.id === id));
  const turnCol = mySeat >= 0 ? colorOf(view.meId) : '#fff';
  const status = t.watching && st.status ? `👀 Watching · ${st.status}` : st.status;
  const score = (id: string) => dv.scores[id] ?? 0;
  const place = (id: string) => dv.places[id] ?? (isOut(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (isOut(id) ? `👋 Left · ${pts(score(id))}` : `💰 ${pts(score(id))}`);

  return (
    <main className={cx('table ld-table pg-table dh-table', st.canLock && 'dh-my-turn')} style={{ '--turn-col': turnCol } as CSSProperties}>
      <i className="dh-hall" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={<span>{chip}</span>} />

      <div className="pg-chips dh-chips" data-n={ids.length}>
        {mySeat >= 0 && !t.watching && <YouAreBanner color={colorOf(view.meId)} name={colourName(mySeat)} icon={<i className="dh-dot" style={{ '--pc': colorOf(view.meId) } as CSSProperties} />} playing={t.playing} />}
        {ids.map((id) => {
          const seat = order.indexOf(id);
          const sold = last?.sold[id] ?? 0;
          const lockedNow = dv.lock.locked.includes(id);
          const choosing = st.playing && !isOut(id);
          return (
            <PartySeat
              key={id}
              t={t}
              view={view}
              bubbles={bubbles}
              id={id}
              color={colorOf(id)}
              turn={false}
              turnEndsAt={endsAt}
              extra={cx('pg-chip', id === view.meId && 'pg-me', isOut(id) && 'dh-out')}
              name={colourName(seat)}
              icon={<i className="dh-dot" style={{ '--pc': colorOf(id) } as CSSProperties} />}
              tag={
                <>
                  <b key={score(id)} className="pg-num bump">{score(id)}</b>
                  <i className="dh-sunc">{`☀️${dv.sun[id] ?? 0}`}</i>
                  {choosing && <i className={cx('dh-tick', lockedNow && 'on')} aria-label={lockedNow ? 'Locked' : 'Choosing'}>{lockedNow ? '✓' : '…'}</i>}
                  {sold > 0 && <i key={`g${last?.phase}`} className="dh-got">{`+${sold}`}</i>}
                  {teamOf(seat) !== null && dv.ownScores && <small className="dh-own">{`${TEAM_MARKS[teamOf(seat)!]} own ${dv.ownScores[id] ?? 0}`}</small>}
                </>
              }
            />
          );
        })}
      </div>

      {dv.teams && dv.teamScores && (
        <p className="dh-teambar">
          {([0, 1] as const).map((k) => (
            <span key={k} className={cx('dh-tb', dv.teamScores![k] > dv.teamScores![1 - k] && 'lead')} style={{ '--tc': TEAM_COLORS[k] } as CSSProperties}>
              <i aria-hidden>{TEAM_MARKS[k]}</i>
              <b>{dv.teamScores![k]}</b>
            </span>
          ))}
        </p>
      )}

      <PartyStrip toast={toast} status={status} mine={st.canLock} live={st.canLock && !st.busy} />

      <div className="dh-up-stage">
        <DhoopBoard
          size={dv.size}
          shown={st.shown}
          real={st.real}
          phase={dv.phase}
          names={nameOfSeat}
          mySeat={mySeat}
          badges={st.badges}
          bumped={st.bumped}
          bumpKey={last?.phase}
          pops={st.pops}
          can={st.can}
          onTap={st.tap}
          label="The solar park: tap a cell to plan"
          team={dhoopTeam(dv)}
          colorOf={(s) => pieceColor(dv, s)}
        />
      </div>

      <DhoopDock dv={dv} st={st} endsAt={endsAt} className="dh-up-dock" />

      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={st.pops.length > 0} podium={<PartyPodium view={view} ranking={ranking} colorOf={(id) => colorOf(id)} sub={sub} onDone={() => t.setPodiumDone(true)} recap={dhoopTeamResult(dv) ? <p className="dh-over-team">{dhoopTeamResult(dv)}</p> : null} />} />
    </main>
  );
}
