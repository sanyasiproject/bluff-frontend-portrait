import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { YouAreBanner } from '../../components/PlayerColor';
import type { BarsaatMoveInput, BarsaatView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { BarsaatBoard } from './Board';
import { useLockDeadline } from './clock';
import { BarsaatDock } from './Dock';
import { TEAM_COLOR_NAMES, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';
import { fmt, paintOf, plus, pts, seatColorName } from './logic';
import { useBarsaat, type BarsaatFx } from './useBarsaat';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/barsaat.css';
import '../../styles/barsaat-ui.css';

// Barsaat table: chips on top, the island (or Baandh's board) full width, the dock under it; pick, preview, lock in, then the rain

export function BarsaatTable(props: PluggedTableProps) {
  const bv = props.view.plugged?.kind === 'barsaat' ? props.view.plugged.barsaat : null;
  if (!bv) return <main className="screen center-screen">Clouds gathering…</main>;
  return <BarsaatInner {...props} bv={bv} />;
}

function BarsaatInner({ view, actions, bubbles, auth, bv }: PluggedTableProps & { bv: BarsaatView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = bv.seats;
  const colorOf = (id: string | null | undefined) => paintOf(bv, order.indexOf(id ?? ''));
  // 2v2: teams, each player's own points, the team result
  const teamOf = (id: string): 0 | 1 | null => (bv.teams ? (bv.teams[0].includes(id) ? 0 : 1) : null);
  const ownOf = (id: string) => bv.ownScores?.[id] ?? bv.scores[id] ?? 0;
  const teamLine = bv.teamScores ? `${TEAM_MARKS[0]} ${fmt(bv.teamScores[0])} · ${TEAM_MARKS[1]} ${fmt(bv.teamScores[1])}` : '';
  const tie = !!bv.teams && bv.teams.every((x) => x.some((id) => bv.winnerIds.includes(id)));
  const wonTeam = bv.winnerIds.length ? teamOf(bv.winnerIds[0]) : null;
  const teamResult = !bv.teams || !bv.winnerIds.length ? '' : tie ? 'Tie' : wonTeam !== null ? `${TEAM_NAMES[wonTeam]} wins` : '';
  const isOut = (id: string) => bv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const name = (id: string) => (id === view.meId ? 'You' : t.plainName(id));
  const nameOfSeat = (s: number) => name(order[s] ?? '');
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  const fx: BarsaatFx = {
    pick: () => sfx.gomokuGhost(),
    mud: () => sfx.cwTap(),
    lock: () => sfx.knock(),
    nope: () => sfx.ludoOops(),
    reveal(scored, mine) {
      if (!scored) return sfx.dotsLine();
      sfx.shuffle();
      if (mine > 0) later(() => (mine >= 6 ? sfx.ludoBonus() : sfx.wordGood()), 900);
    },
    say(text, tone, sub, delay = 0) {
      const show = () => setToast({ key: ++seq.current, text: sub ? `${text} · ${sub}` : text, tone: tone === 'info' ? '' : tone });
      if (delay) later(show, delay);
      else show();
    },
    later: (fn, ms) => void later(fn, ms),
  };
  const send = (move: BarsaatMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    return actions.gameMove({ kind: 'barsaat', move });
  };
  const st = useBarsaat(view, bv, send, fx, name);
  const turnEndsAt = useTurnEndsAt(view);
  const endsAt = useLockDeadline(bv.lock, turnEndsAt);
  const mySeat = order.indexOf(view.meId);
  const mine = st.canLock || st.draftTurn;

  // my move starts: a nudge
  useOnChange(mine, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }, 600);
  });
  // someone left: they score no more
  const outSeen = useRef(bv.out.length);
  useEffect(() => {
    const fresh = bv.out.slice(outSeen.current);
    outSeen.current = bv.out.length;
    if (!fresh.length || bv.over) return;
    fx.say(`🚪 ${t.plainName(fresh[fresh.length - 1])} left the game`, 'info', 'They score no more');
  }, [bv.out.length]);

  const last = bv.last;
  const chip = bv.phase === 'draft' ? '🚩 Field draft' : `🌧️ Round ${bv.round} of ${bv.rounds}`;
  const ids = order.filter((id) => view.players.some((p) => p.id === id));
  const turnCol = bv.phase === 'draft' && bv.turnId ? colorOf(bv.turnId) : mySeat >= 0 ? colorOf(view.meId) : '#fff';
  const label = bv.mode === 'nadi' ? 'The island: tap a land square' : 'The fields board: tap a square';
  const status = t.watching && st.status ? `👀 Watching · ${st.status}` : st.status;
  const score = (id: string) => bv.scores[id] ?? 0;
  const place = (id: string) => bv.places[id] ?? (isOut(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (isOut(id) ? `👋 Left · ${pts(ownOf(id))}` : `💧 ${pts(ownOf(id))}`);
  const duo = !!bv.teams;

  return (
    <main className={cx('table ld-table pg-table bs-table', mine && 'bs-my-turn')} style={{ '--turn-col': turnCol } as CSSProperties}>
      <i className="bs-hall" aria-hidden />
      <PartyTopbar t={t} view={view} actions={actions} chip={<span>{chip}</span>} />

      <div className={cx('pg-chips bs-chips', duo && 'duo')} data-n={ids.length}>
        {mySeat >= 0 && !t.watching && <YouAreBanner color={colorOf(view.meId)} name={duo ? TEAM_COLOR_NAMES[mySeat % 2] : seatColorName(mySeat)} icon={<i className="bs-dot" style={{ '--pc': colorOf(view.meId) } as CSSProperties} />} playing={t.playing} />}
        {ids.map((id) => {
          const seat = order.indexOf(id);
          const got = last?.gained[id] ?? 0;
          const lockedNow = bv.lock.locked.includes(id);
          const choosing = st.playing && bv.phase === 'build' && !isOut(id);
          return (
            <PartySeat
              key={id}
              t={t}
              view={view}
              bubbles={bubbles}
              id={id}
              color={colorOf(id)}
              turn={st.playing && bv.phase === 'draft' && id === bv.turnId}
              turnEndsAt={endsAt}
              extra={cx('pg-chip', id === view.meId && 'pg-me', isOut(id) && 'bs-out')}
              name={duo ? TEAM_COLOR_NAMES[seat % 2] : seatColorName(seat)}
              icon={<i className="bs-dot" style={{ '--pc': colorOf(id) } as CSSProperties} />}
              tag={
                <>
                  {duo && <i className="bs-tmark">{TEAM_MARKS[seat % 2]}</i>}
                  {duo && <small className="bs-ownlbl">own</small>}
                  <b key={fmt(ownOf(id))} className="pg-num bump">{fmt(ownOf(id))}</b>
                  {choosing && <i className={cx('bs-tick', lockedNow && 'on')} aria-label={lockedNow ? 'Locked' : 'Choosing'}>{lockedNow ? '✓' : '…'}</i>}
                  {!choosing && got > 0 && <i key={`g${last?.round}`} className="bs-got">{plus(got)}</i>}
                </>
              }
            />
          );
        })}
      </div>

      <PartyStrip toast={toast} status={status} mine={mine} live={mine && !st.busy} />

      <div className="bs-up-stage">
        <BarsaatBoard bv={bv} shown={st.shown} real={bv.height} names={nameOfSeat} sel={st.sel} flips={st.flips} badges={st.badges} rings={st.rings} pops={st.pops} can={st.can} onTap={st.tap} label={label} me={mySeat} />
      </div>

      <BarsaatDock bv={bv} st={st} endsAt={endsAt} className="bs-up-dock" />

      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={st.pops.length > 0}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={(id) => colorOf(id)}
            sub={sub}
            onDone={() => t.setPodiumDone(true)}
            recap={
              teamResult && !view.stopped ? (
                <p className="bs-teamwin">
                  <b>{teamResult}</b>
                  <span>{teamLine}</span>
                </p>
              ) : null
            }
          />
        }
      />
    </main>
  );
}
