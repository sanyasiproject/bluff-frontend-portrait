// The coin-pile mind table (Upright): top bar, the two player chips, the status strip, a walnut table with green felt and the move dock, a short line, the end
// With 3–4 players (teams, knockout) the chips row holds up to four; formats.tsx and sides.ts hold what changes
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/mind.css';
import '../../styles/mind-coins.css';
import '../../styles/mind-games.css';
import '../../styles/mind-sides.css';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { useOnChange } from '../../components/tableParts';
import { cx } from '../../lib/cards';
import { sfx } from '../../lib/sounds';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import type { PluggedTableProps } from '../registry';
import { chipClass, chipTag, useSideToasts, winToast } from './formats';
import { sideLine, sideStatus, TEAM_COLOR_NAMES } from './sides';
import type { Mind, MindCore } from './useMind';

interface Props extends PluggedTableProps {
  m: Mind;
  g: MindCore;
  /** css name of the game (mk-<kind>) */
  kind: string;
  /** the top bar's game chip, e.g. "🪙 Nim" */
  chip: string;
  /** the one-line rule reminder on the felt */
  rule: string;
  board: ReactNode;
  /** my move controls; the last move line shows when there are none */
  dock: ReactNode;
  /** what the last move did, in words ("Priya took 3 from pile 2") */
  lastLine: string | null;
  /** what I should do now (the status strip) */
  prompt: string;
  /** the line under the felt (coins left, moves) */
  foot: string;
  /** the podium line for the winner and the other player */
  winLine: string;
  loseLine: string;
}

export function MindShell({ view, actions, bubbles, auth, m, g, kind, chip, rule, board, dock, lastLine, prompt, foot, winLine, loseLine }: Props) {
  const { t, sides: s } = m;
  const [icon, ...words] = chip.split(' ');
  const title = words.join(' ');
  const turnEndsAt = useTurnEndsAt(view);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  useOnChange(m.myTurn, (mine) => {
    if (!mine) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    say('🧠 Your turn', 'good');
  });
  useOnChange(g.last?.seq ?? 0, () => {
    if (g.last?.auto && g.last.playerId === view.meId) say("⏰ Time's up: a move was made for you", 'bad');
  });
  // after the turn toast, so a fresh deal's toast wins
  useSideToasts(view, g, m, say);
  useOnChange(s.done, (done) => {
    if (!done) return;
    window.setTimeout(() => say(winToast(view, g, m), 'gold'), 500);
  });

  const left = (id: string) => view.leftPlayers.some((p) => p.id === id) || s.hasLeft(id);
  const placeOf = s.placeOf;
  const status = sideStatus(s, { playing: t.playing, turnId: g.turnId, myTurn: m.myTurn, prompt, line: (id) => `${t.plainName(id)} is thinking` });
  const ranking = [...m.order].sort((a, b) => placeOf(a) - placeOf(b));
  const sub = (id: string) => (s.duel ? (s.won(id) ? `🏆 ${winLine}` : left(id) ? '🚪 Left the game' : loseLine) : `${s.won(id) || s.finished(id) ? '🏆 ' : ''}${sideLine(s, id, left(id))}`);
  // the format on the felt: the knockout round, or the two teams
  const badge = s.ko ? `Round ${g.round}` : s.teams ? '🔵 vs 🟠' : null;
  const quiet = t.over ? '' : s.ko && g.round > 1 ? `Round ${g.round} · fresh piles` : 'No moves yet';

  return (
    <main
      className={cx('table ld-table pg-table mk-table', `mk-${kind}`, `mk-fmt-${s.format}`, m.myTurn && 'mk-my-turn')}
      style={{ '--turn-col': g.turnId ? m.colorOf(g.turnId) : '#fff', '--me': m.colorOf(view.meId) } as CSSProperties}
    >
      <PartyTopbar t={t} view={view} actions={actions} chip={<>{icon}<span>{` ${title}`}</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={m.order}
        colorOf={m.colorOf}
        turnId={t.playing && !s.done ? g.turnId : null}
        turnEndsAt={turnEndsAt}
        tag={(id) => chipTag(m, id, t.over && !view.stopped ? placeOf(id) : 0)}
        extra={(id) => chipClass(m, id, t.over)}
        nameOf={(id) => {
          const team = s.teamOf(id);
          return team === null ? undefined : TEAM_COLOR_NAMES[team];
        }}
      />
      <PartyStrip toast={toast} status={status} mine={m.myTurn} live={m.live} />
      <div className={cx('mk-felt', m.live && 'live')}>
        <p className="mk-rule">
          {badge && <b className="mk-round">{badge}</b>}
          {rule}
        </p>
        {/* a new knockout deal remounts the board: fresh coin sizes, the piles drop in */}
        <div key={g.round} className={cx('mk-deal', s.dealt && 'dealt')}>
          {board}
        </div>
        <div className="mk-dock">
          {dock ??
            (lastLine ? (
              <p key={g.last?.seq} className="mk-last" style={{ '--mc': m.colorOf(g.last?.playerId) } as CSSProperties}>
                {lastLine}
              </p>
            ) : (
              <p className="mk-last quiet">{quiet}</p>
            ))}
        </div>
      </div>
      <p className="ld-sixes pg-rules-line">{t.watching ? `👀 Watching · ${foot}` : foot}</p>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={m.fresh}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={m.colorOf}
            sub={sub}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <div className="mk-recap">
                <p>
                  <span>{g.moves === 1 ? '🔁 1 move played' : `🔁 ${g.moves} moves played`}</span>
                  {s.ko && g.round > 1 && <span>{`🔄 ${g.round} rounds`}</span>}
                  {lastLine && (
                    <span>
                      {'🏁 '}
                      {lastLine}
                    </span>
                  )}
                </p>
              </div>
            }
          />
        }
      />
    </main>
  );
}
