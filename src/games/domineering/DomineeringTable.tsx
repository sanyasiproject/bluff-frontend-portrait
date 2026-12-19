import { useRef, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS, type DomineeringCorner, type DomineeringView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable } from '../dots/party';
import { MindPodium, useSay } from '../coinrow/parts';
import { DomBoard, type DomDir } from './DomBoard';
import { isTeams, layBoth, markOf, partnerOf, roleArrow, roleName, stuckOf, TEAM_COLORS, TEAM_MARKS, teamColor, teamDir, teamName, teamOf, teamOptions, wayClass, wayName, winnersOf } from './domTeams';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/coinrow-ui.css';
import '../../styles/domineering.css';
import '../../styles/domineering-ui.css';

// Domineering table: the chips with their direction (Any way with Both ways) and moves left (2, or 4 in 2 vs 2 with a teams row), the strip, the slate board; tap a square for a ghost, then Place

export function DomineeringTable(props: PluggedTableProps) {
  const dv = props.view.plugged?.kind === 'domineering' ? props.view.plugged.domineering : null;
  if (!dv) return <main className="screen center-screen">Setting up the board…</main>;
  return <DomInner {...props} dv={dv} />;
}

function DomInner({ view, actions, bubbles, auth, dv }: PluggedTableProps & { dv: DomineeringView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = dv.seats;
  // 2 vs 2 wears the team colours (blue, orange; darker for the second partner), the duel its seat colours
  const colorOf = (id: string | null | undefined) => (isTeams(dv) ? teamColor(dv, id) : null) ?? PARTY_COLORS[Math.max(0, order.indexOf(id ?? '')) % PARTY_COLORS.length];
  const turnEndsAt = useTurnEndsAt(view);
  const won = winnersOf(dv);
  const over = t.over || won.length > 0;
  const playing = t.playing && !over;
  const myTurn = playing && !t.watching && dv.turnId === view.meId;
  const live = myTurn && !t.busy;
  const [toast, say] = useSay(2200);
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id) || dv.out.includes(id);
  // 2 vs 2: 🔵 seats 1 & 3 against 🟠 seats 2 & 4, partners lay the same way
  const teams = isTeams(dv);
  const myTeam = t.watching ? -1 : teamOf(dv, view.meId);
  const myPartner = teams && !t.watching ? partnerOf(dv, view.meId) : null;
  const colors = order.map((id) => colorOf(id));
  const dirs = order.map((id) => dv.roles[id] ?? 'down');
  const mySeat = order.indexOf(view.meId);
  const myDir = mySeat >= 0 ? dirs[mySeat] : null;
  const stuck = stuckOf(dv, over, view.leftPlayers.map((p) => p.id));
  // the end: the side that ran out of room stays dim
  const lost = stuck ? order.flatMap((id, i) => (won.includes(id) ? [] : [i])) : undefined;
  // Both ways: everyone lays down or across, so no roles on the chips
  const both = layBoth(dv);
  const icon = (id: string) => <i className={cx('dmn-mini', wayClass(dv, id))} style={{ '--dc': colorOf(id) } as CSSProperties} aria-hidden />;
  // + L corners: an L of 3 squares, any way round, instead of a domino
  const corners = dv.pieces === 'corners';
  const orL = corners ? ' or an L corner' : '';

  const seen = useRef(dv.last?.seq ?? 0);
  useOnChange(dv.last?.seq ?? 0, () => {
    const last = dv.last;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    sfx.gomokuStone();
    if (last.auto && last.playerId === view.meId) say(last.corner != null ? "⏰ Time's up: an L corner was laid for you" : "⏰ Time's up: a domino was laid for you", 'bad');
  });
  useOnChange(myTurn, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    if ((dv.options[view.meId] ?? 0) === 1) say('😬 Your last spot', 'bad');
  });
  useOnChange(stuck, (s) => {
    if (!s) return;
    later(() => sfx.cwOut(), 300);
    say(s === view.meId ? (corners ? '🚫 No room for any piece' : '🚫 No room for your domino') : `🚫 ${t.plainName(s)} is out of room`, s === view.meId || s === myPartner ? 'bad' : 'gold');
  });

  const placeAt = (cell: number, dir: DomDir) => {
    if (!live) return;
    unlockAudio();
    // Both ways: the way picked by the board goes with the move
    void t.act(() => actions.gameMove({ kind: 'domineering', move: both ? { type: 'place', cell, dir } : { type: 'place', cell } }));
  };
  const cornerAt = (cell: number, corner: DomineeringCorner) => {
    if (!live) return;
    unlockAudio();
    void t.act(() => actions.gameMove({ kind: 'domineering', move: { type: 'corner', cell, corner } }));
  };
  const nope = (why: 'domino' | 'corner' | 'turn' = 'domino', dir: DomDir | null = myDir) => {
    sfx.ludoOops();
    say(why === 'corner' ? 'No room for an L corner there' : why === 'turn' ? 'No other turn fits there' : dir === 'across' ? 'No room for a domino across there' : 'No room for a domino down there', 'bad');
  };

  const status = !playing || !dv.turnId
    ? ''
    : myTurn
      ? both
        ? corners ? 'Your turn: lay a domino ↕ ↔ or an L corner' : 'Your turn: lay a domino down ↕ or across ↔'
        : `${myDir === 'across' ? 'Your turn: lay a domino across ↔' : 'Your turn: lay a domino down ↕'}${orL}`
      : dv.turnId === myPartner ? "Your partner's turn" : corners ? `${t.plainName(dv.turnId)} is laying a piece` : `${t.plainName(dv.turnId)} is laying a domino`;
  const firstId = mySeat >= 0 ? view.meId : order[0];
  const secondId = order.find((id) => id !== firstId) ?? '';
  // teams: my team first
  const [ta, tb] = myTeam === 1 ? [1, 0] : [0, 1];
  const teamIcon = (n: number) => <i className={cx('dmn-mini', both ? 'both' : teamDir(dv, n))} style={{ '--dc': TEAM_COLORS[n] } as CSSProperties} aria-hidden />;
  const movesLine = teams ? (
    <p className="dmn-left">
      {teamIcon(ta)}
      <span>{`Moves left: Team ${TEAM_MARKS[ta]} ${teamOptions(dv, ta)} · Team ${TEAM_MARKS[tb]} ${teamOptions(dv, tb)}`}</span>
      {teamIcon(tb)}
    </p>
  ) : (
    <p className="dmn-left">
      {icon(firstId)}
      <span>{`Moves left: ${t.name(firstId)} ${dv.options[firstId] ?? 0} · ${t.name(secondId)} ${dv.options[secondId] ?? 0}`}</span>
      {icon(secondId)}
    </p>
  );
  const placeOf = (id: string) => dv.places[id] ?? (won.includes(id) ? 1 : 2);
  const winTeam = teams && won.length ? teamOf(dv, won[0]) : -1;
  const lastWord = corners ? '🟦 Laid the last piece' : '🟦 Laid the last domino';

  return (
    <main className={cx('table ld-table pg-table rc-table dmn-table', myTurn && 'rc-my-turn')} style={{ '--turn-col': dv.turnId ? colorOf(dv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🟦<span>{` ${dv.size} × ${dv.size}`}</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? dv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={icon}
        nameOf={(id) => `${teams ? `${markOf(dv, id)} ` : ''}${wayName(dv, id)}`}
        extra={(id) => left(id) && 'rc-gone'}
        tag={(id) => {
          const n = dv.options[id] ?? 0;
          return (
            <>
              {teams && id === myPartner && <small className="dmn-ptag">🤝 Partner</small>}
              {teams && id !== view.meId && <span className="dmn-mark">{markOf(dv, id)}</span>}
              {icon(id)}
              <b key={n} className={cx('pg-num bump', playing && n <= 2 && 'rc-low')}>{`${both ? '↕↔' : roleArrow(dv.roles[id])} ${n}`}</b>
            </>
          );
        }}
      />
      {teams && dv.teams && (
        <div className="dmn-teams">
          {dv.teams.map((team, i) => (
            <span key={i} className={cx('team-chip dmn-team', `team-${i === 0 ? 'a' : 'b'}`, i === myTeam && 'mine')} style={{ '--tc': TEAM_COLORS[i] } as CSSProperties}>
              <b>{teamName(dv, i)}</b>
              <span data-no-translate>{team.map((id) => `${t.plainName(id)}${left(id) ? ' 👋' : ''}`).join(' & ')}</span>
            </span>
          ))}
        </div>
      )}
      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />
      <div className="rc-stage">
        <DomBoard
          size={dv.size}
          cells={dv.cells}
          colors={colors}
          dirs={dirs}
          last={dv.last}
          live={live}
          myDir={myDir}
          mySeat={mySeat}
          laid={dv.laid}
          corners={corners}
          both={both}
          onPlace={placeAt}
          onCorner={cornerAt}
          onNope={nope}
          onPick={() => sfx.gomokuGhost()}
          stuck={stuck ? order.indexOf(stuck) : -1}
          lost={lost}
          info={movesLine}
        />
      </div>
      <p className="ld-sixes pg-rules-line">
        {both
          ? `↕↔ Everyone lays dominoes down or across · ${teams ? 'no room on a turn loses for the team' : 'no room on your turn loses'}${corners ? ' · + L corners' : ''}`
          : `${teams
            ? myDir ? `${roleArrow(myDir)} Your team lays dominoes ${myDir === 'across' ? 'across' : 'down'} · no room on a turn loses for the team` : '🔵 vs 🟠 · no room on a turn loses for the team'
            : myDir ? `${roleArrow(myDir)} You lay dominoes ${myDir === 'across' ? 'across' : 'down'} · no room on your turn loses` : '↕ Down vs ↔ Across · no room on your turn loses'}${corners ? ' · + L corners' : ''}`}
      </p>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={stuck ? 1200 : undefined}
        podium={
          <MindPodium
            view={view}
            order={order}
            placeOf={placeOf}
            colorOf={colorOf}
            sub={(id) =>
              teams
                ? left(id) ? '🚪 Left the game' : id === stuck ? '🚫 Out of room' : won.includes(id) && dv.last?.playerId === id ? lastWord : both ? `Team ${markOf(dv, id)}` : `${markOf(dv, id)} Team ${roleName(dv.roles[id])}`
                : left(id) ? '🚪 Left the game' : id === dv.winner ? lastWord : id === stuck ? '🚫 Out of room' : both ? wayName(dv, id) : `${roleName(dv.roles[id])} player`
            }
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {winTeam >= 0 && <p className="rc-recap dmn-team-win">{`${teamName(dv, winTeam)} wins`}</p>}
                <p className="rc-recap">{corners ? `🟦 ${dv.moves} pieces on a ${dv.size} × ${dv.size} board` : `🟦 ${dv.moves} dominoes on a ${dv.size} × ${dv.size} board`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}
