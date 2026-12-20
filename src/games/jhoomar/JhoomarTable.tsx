import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { YouAreBanner } from '../../components/PlayerColor';
import type { JhoomarView, RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { BeadIcon } from './bits';
import { JhoomarBoard } from './JhoomarBoard';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import { beadColor, jhoomarTeamResult, seatColor, seatColorName } from './logic';
import { useJhoomar } from './useJhoomar';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/jhoomar-board.css';
import '../../styles/jhoomar.css';

// Jhoomar table: chips on top, the chandelier in its walnut frame, the pick, Snip and the log under it

export function JhoomarTable(props: PluggedTableProps) {
  const jv = props.view.plugged?.kind === 'jhoomar' ? props.view.plugged.jhoomar : null;
  if (!jv) return <main className="screen center-screen">Hanging the chandelier…</main>;
  return <JhoomarInner {...props} jv={jv} />;
}

function JhoomarInner({ view, actions, bubbles, auth, jv }: PluggedTableProps & { jv: JhoomarView }) {
  const t = usePartyTable(view);
  const order = jv.seats;
  // 2v2: seats and beads in their team's colour
  const teams = !!jv.teams;
  const colorOf = (id: string | null | undefined) => {
    const s = Math.max(0, order.indexOf(id ?? ''));
    return teams ? TEAM_COLORS[s % 2] : seatColor(s);
  };
  const paint = (owner: number) => beadColor(owner, teams);
  const turnEndsAt = useTurnEndsAt(view);
  const [again] = useTapAgainToPlace();
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);
  const j = useJhoomar({
    view,
    jv,
    name: t.name,
    again,
    send: async (move) => {
      unlockAudio();
      navigator.vibrate?.(12);
      let ok = false;
      await t.act(async () => {
        ok = await actions.gameMove({ kind: 'jhoomar', move });
      });
      return ok;
    },
    banner: (text, _sub, tone) => say(text, tone === 'red' ? 'bad' : tone === 'info' ? '' : tone),
    toast: actions.toast,
    sounds: { snip: () => sfx.pass(), fall: (k) => sfx.play(k), gold: () => sfx.truth() },
  });
  const { myTurn, sel, preview, lastcut } = j;
  const live = myTurn && !t.busy;

  // my turn starts: a chime
  const prevTurn = useRef(false);
  useEffect(() => {
    if (myTurn && !prevTurn.current) sfx.turn();
    prevTurn.current = myTurn;
  }, [myTurn]);

  const all = [...view.players, ...view.leftPlayers];
  const plain = (id: string) => all.find((p) => p.id === id)?.name ?? '?';
  const alive = useMemo(() => jv.beads.filter((b) => b.alive).length, [jv.beads]);

  let body;
  if (jv.over) body = <p className="jm-hint">{lastcut ? 'The last cut decided it' : 'Basket plus beads still hanging'}</p>;
  else if (myTurn) {
    body = (
      <>
        {preview ? (
          <div className="jm-pick">
            <span className="jm-pick-row">
              <BeadIcon seat={teams ? 1 - j.myColour : j.mySeat === 0 ? 1 : 0} size={15} color={teams ? paint(1 - j.myColour) : undefined} />
              <b>{preview.rival}</b>
              <BeadIcon seat={-1} size={15} />
              <b>{preview.gold}</b>
              <BeadIcon seat={j.myColour} size={15} mine color={teams ? paint(j.myColour) : undefined} />
              <b>{preview.own}</b>
            </span>
            <small>{again ? 'Tap it again or press Snip' : 'Press Snip to cut it'}</small>
          </div>
        ) : (
          <p className="jm-hint">Tap a glowing thread to see what falls</p>
        )}
        <button type="button" className="btn primary block jm-go" disabled={sel === null || t.busy} onClick={j.snipSel}>
          ✂️ Snip
        </button>
      </>
    );
  } else body = <p className="jm-hint">{j.seated ? 'Wait for your turn. Your beads have a white ring' : 'Watching the chandelier'}</p>;

  const place = (id: string) => jv.places[id] ?? order.length;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) =>
    jv.out.includes(id) ? '🚪 Left the game' : lastcut ? (jv.winnerIds.includes(id) ? '✂️ Made the last cut' : 'No thread left to cut') : teams ? `🧺 own ${jv.basket[id] ?? 0} · ${jv.scores[id] ?? 0} ${jv.scores[id] === 1 ? 'point' : 'points'}` : `🧺 ${jv.basket[id] ?? 0} + 📿 ${jv.hanging[id] ?? 0} = ${jv.scores[id] ?? 0}`;

  return (
    <main className={cx('table ld-table pg-table jm-utable', myTurn && 'jm-my-turn')} style={{ '--turn-col': jv.turnId ? colorOf(jv.turnId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>📿<span> Jhoomar</span></>} />
      <JhoomarChips t={t} view={view} bubbles={bubbles} jv={jv} colorOf={colorOf} turnEndsAt={turnEndsAt} />
      {jv.teams && jv.teamScores && (
        <p className="jm-teambar">
          {([0, 1] as const).map((k) => (
            <span key={k} className={cx('jm-tb', jv.teamScores![k] > jv.teamScores![1 - k] && 'lead')} style={{ '--tc': TEAM_COLORS[k] } as CSSProperties}>
              <i aria-hidden>{TEAM_MARKS[k]}</i>
              <b>{jv.teamScores![k]}</b>
            </span>
          ))}
        </p>
      )}
      <PartyStrip toast={toast} status={j.status} mine={myTurn} live={live} />
      <div className="jm-ustage">
        <JhoomarBoard
          cols={jv.cols}
          rows={jv.rows}
          beads={jv.beads}
          threads={jv.threads}
          mySeat={j.seated ? j.myColour : -1}
          legal={j.legalSet}
          sel={sel}
          ghost={j.ghost}
          last={jv.last ? { thread: jv.last.thread, fell: jv.last.fell, key: String(jv.last.seq) } : null}
          nameOfSeat={(s) => (teams ? (s === j.myColour ? 'your' : `${TEAM_MARKS[s % 2]}'s`) : s === j.mySeat ? 'your' : `${plain(order[s])}'s`)}
          colorOf={paint}
          onTap={myTurn ? j.tap : undefined}
          label="Chandelier"
        />
      </div>
      <section className="jm-panel">
        <div className="jm-act">{body}</div>
        {j.log.length > 0 && (
          <div className="jm-log" aria-live="polite">
            {j.log.slice(0, 2).map((l) => (
              <p key={l.key}>{l.text}</p>
            ))}
          </div>
        )}
        <p className="jm-legend">
          <BeadIcon seat={-1} size={13} />
          {`Gold = 2 · rival bead = 1 · 📿 ${alive}`}
        </p>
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
            sub={sub}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {jhoomarTeamResult(jv) && <p className="jm-over-team">{jhoomarTeamResult(jv)}</p>}
                <p className="label jm-recap">{`✂️ ${jv.moves} snips · 📿 ${alive} beads still hanging`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}

/** every player's chip above the chandelier in seat order (all five fit); a player who left stays as a dim chip */
function JhoomarChips({ t, view, bubbles, jv, colorOf, turnEndsAt }: { t: PartyTable; view: RoomView; bubbles: ChatBubble[]; jv: JhoomarView; colorOf: (id: string) => string; turnEndsAt: number | null }) {
  const order = jv.seats;
  const all = [...view.players, ...view.leftPlayers];
  const here = view.players.some((p) => p.id === view.meId) && order.includes(view.meId);
  // 2v2: team-coloured beads and names, each chip with its team mark and own basket
  const teams = !!jv.teams;
  const icon = (s: number) => <BeadIcon seat={teams ? s % 2 : s} size={18} color={teams ? beadColor(s % 2, true) : undefined} />;
  const colourName = (s: number) => (teams ? TEAM_COLOR_NAMES[s % 2] : seatColorName(s));
  const tag = (id: string) => (
    <>
      <b key={jv.scores[id]} className="pg-num bump">
        {jv.scores[id] ?? 0}
      </b>
      {jv.snipsLeft && !jv.over && <i className="jm-snips">{`✂️${jv.snipsLeft[id] ?? 0}`}</i>}
      {teams && <small className="jm-own">{`${TEAM_MARKS[order.indexOf(id) % 2]} own ${jv.basket[id] ?? 0}`}</small>}
    </>
  );
  return (
    <div className="pg-chips jm-chips" data-n={order.length}>
      {here && <YouAreBanner color={colorOf(view.meId)} name={colourName(order.indexOf(view.meId))} icon={icon(order.indexOf(view.meId))} playing={t.playing} />}
      {order.map((id) =>
        view.players.some((p) => p.id === id) ? (
          <PartySeat
            key={id}
            t={t}
            view={view}
            bubbles={bubbles}
            id={id}
            color={colorOf(id)}
            turn={id === jv.turnId && t.playing && !jv.over}
            turnEndsAt={turnEndsAt}
            extra={cx('pg-chip', id === view.meId && 'pg-me', jv.out.includes(id) && 'jm-out')}
            tag={tag(id)}
            icon={icon(order.indexOf(id))}
            name={colourName(order.indexOf(id))}
          />
        ) : (
          <div key={id} className="seat pg-seat pg-chip jm-gone" style={{ '--pc': colorOf(id) } as CSSProperties}>
            <span className="avatar jm-gone-av" aria-hidden>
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
