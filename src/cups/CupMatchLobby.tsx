// A cup match room before its game: the match, the game, who's here and who we wait for, the join timer, 👋 Nudge and live voice; it starts by itself
import { useState, type CSSProperties } from 'react';
import { GameArt } from '../art/GameArt';
import { Avatar } from '../components/Avatar';
import { ConfirmBox } from '../components/ConfirmBox';
import { LearnButton } from '../learn/LearnButton';
import { cx } from '../lib/cards';
import { gameInfo, type CupView, type RoomView } from '../types';
import { Countdown, teamOf } from './bits';
import { pointsText, seriesText } from './CupRoomChip';
import { cupToast, useCupMe, useServerNow, type CupRoomActions } from './kit';
import { useCupView } from './live';
import { openCup } from './nav';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';
import { CupVoiceButtons } from './voice/CupVoiceButtons';
import '../styles/cups.css';

/** one expected player */
interface Expected {
  id: string;
  name: string;
  avatar: string | null;
  here: boolean;
  me: boolean;
  /** solo: the account; teams: the team id */
  side: string;
}

/** the side an account plays for: its team in team cups (members, else teams), else itself */
function sideOf(cup: CupView | null, id: string): string {
  if (!cup?.settings.teams) return id;
  const fromMembers = cup.members && Object.entries(cup.members).find(([, ids]) => ids.includes(id))?.[0];
  return fromMembers ?? cup.teams.find((t) => t.members.includes(id))?.id ?? id;
}

/** the expected players: the server's list (seated and connected = here); older servers: seats matched by name (my own by my id) */
function expectedOf(view: RoomView, cup: CupView | null, meId: string | null): Expected[] {
  const link = view.cupMatch!;
  if (link.expected?.length)
    return link.expected.map((x) => ({ id: x.id, name: x.name, avatar: x.avatar, here: x.here, me: x.id === meId, side: sideOf(cup, x.id) }));
  const seats = view.players.filter((p) => !p.bot);
  const mySeat = seats.find((p) => p.id === view.meId) ?? null;
  const used = new Set<string>();
  const list = link.players.map((id): Expected => {
    const e = cup?.entrants.find((x) => x.id === id) ?? null;
    const isMe = id === meId;
    const seat = isMe ? mySeat : (seats.find((p) => !used.has(p.id) && p.id !== view.meId && e !== null && p.name === e.name) ?? null);
    if (seat) used.add(seat.id);
    return { id, name: e?.name ?? seat?.name ?? '', avatar: e?.avatar ?? seat?.avatar ?? null, here: !!seat?.connected, me: isMe, side: sideOf(cup, id) };
  });
  // no cup yet: seats fill the unnamed spots in order
  const spare = seats.filter((p) => !used.has(p.id) && p.id !== view.meId);
  for (const x of list) {
    if (x.name || x.me) continue;
    const seat = spare.shift();
    if (!seat) continue;
    x.name = seat.name;
    x.avatar = seat.avatar;
    x.here = seat.connected;
  }
  return list;
}

/** one player's card: face, name, ✓ here or ⏳ on the way */
function PlayerCard({ p, i }: { p: Expected; i: number }) {
  return (
    <li className={cx('cup-ml-player', p.here ? 'here' : 'away', p.me && 'me')} style={{ '--i': i } as CSSProperties}>
      <span className="cup-ml-face">
        <Avatar name={p.name || '?'} avatar={p.avatar} size="lg" />
        <i className="cup-ml-mark" aria-hidden>
          {p.here ? '✓' : '⏳'}
        </i>
      </span>
      <b data-no-translate>{p.name || 'Player'}</b>
      <small>{p.me ? 'You' : p.here ? 'Here ✓' : 'Waiting…'}</small>
    </li>
  );
}

/** one side of a face-off: its team name (team cups) and its players */
function SideColumn({ cup, side, players, start, score }: { cup: CupView | null; side: string; players: Expected[]; start: number; score: number | null }) {
  const team = cup ? teamOf(cup, side) : null;
  return (
    <div className={cx('cup-ml-side', team && 'team')} style={team ? ({ '--team': team.color } as CSSProperties) : undefined}>
      {team && (
        <span className="cup-ml-team" data-no-translate>
          {team.emoji} {team.name}
        </span>
      )}
      <ul>
        {players.map((p, i) => (
          <PlayerCard key={p.id} p={p} i={start + i} />
        ))}
      </ul>
      {score !== null && <span className="cup-ml-side-score">{pointsText(score)}</span>}
    </div>
  );
}

const NUDGE_MS = 60_000;
/** when each match was last nudged from this phone (the server allows once a minute) */
const nudgedAt = new Map<string, number>();

/** 👋 Nudge: the missing players get their ready popup and a push again */
function NudgeButton({ source, cupId, matchId, who }: { source: CupsSource; cupId: string; matchId: string; who: string }) {
  useServerNow(1000);
  const [busy, setBusy] = useState(false);
  const key = `${cupId}:${matchId}`;
  const waiting = Date.now() - (nudgedAt.get(key) ?? 0) < NUDGE_MS;
  const nudge = async () => {
    setBusy(true);
    try {
      await source.nudge(cupId, matchId);
      nudgedAt.set(key, Date.now());
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not nudge');
    }
    setBusy(false);
  };
  return (
    <button type="button" className={cx('btn small cup-ml-nudge', waiting ? 'ghost' : 'primary')} disabled={busy || waiting} onClick={() => void nudge()}>
      {waiting ? '👋 Nudged ✓' : `👋 Nudge ${who}`}
    </button>
  );
}

/** the room's lobby while it's a cup match: no settings, no bots, no invites; the server starts it once everyone is here */
export function CupMatchLobby({ view, actions, source }: { view: RoomView; actions: CupRoomActions; source: CupsSource }) {
  const link = view.cupMatch;
  const me = useCupMe();
  const { cup } = useCupView(source, link?.code ?? null);
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  if (!link) return null;
  const expected = expectedOf(view, cup, me?.id ?? null);
  const match = cup?.matches.find((m) => m.id === link.matchId) ?? null;
  const missing = expected.filter((p) => !p.here);
  const allHere = expected.length > 0 && missing.length === 0;
  const mine = expected.find((p) => p.me) ?? null;
  const info = gameInfo(view.config.game);
  const series = seriesText(link);
  const sides = [...new Set(expected.map((p) => p.side))];
  // the series by side name (a team's name, or the player's)
  const scoreOf = (side: string) => {
    if (!series) return null;
    const name = (cup && teamOf(cup, side)?.name) ?? expected.find((p) => p.side === side)?.name;
    return link.score.find((s) => s.name === name)?.wins ?? null;
  };
  // a team match with Pair up: one game for 2, each team sharing a seat (the teams show as usual, two names a side)
  const detail = [link.label, link.board > 0 ? (link.board === 3 ? 'Decider' : `Board ${link.board} of 2`) : null, view.config.pairs ? 'Pair up' : null, link.bestOf > 1 ? `Best of ${link.bestOf}` : null]
    .filter(Boolean)
    .join(' · ');
  const hold = match?.hold ?? null;
  const back = async () => {
    setAsk(false);
    setBusy(true);
    openCup(link.code);
    await actions.leave();
    setBusy(false);
  };
  const status = hold
    ? `⏸ ${hold}`
    : allHere
      ? null
      : missing.length === 1 && missing[0].name
        ? `Waiting for ${missing[0].name}…`
        : `Waiting for ${missing.length} players…`;
  return (
    <main className="cup-ml nt-night nt-scope">
      <header className="cup-ml-top">
        {/* a player leaving before the start is only away: back before the timer ends and the seat is still theirs */}
        <button type="button" className="btn ghost small cup-ml-back" disabled={busy} onClick={() => (mine ? setAsk(true) : void back())}>
          ‹ 🏆 Back to cup
        </button>
        <div className="cup-ml-title">
          <Trophy {...linkArt(link)} size={46} glow shine />
          <span>
            <b data-no-translate>{link.name}</b>
            <small>{detail}</small>
          </span>
        </div>
        <div className="cup-ml-timer">
          {link.deadline ? (
            <Countdown to={link.deadline} from={match?.readyAt ?? null} ring size={56} label="to join" />
          ) : (
            <span className="cup-ml-nolimit">No time limit</span>
          )}
        </div>
      </header>
      <div className="cup-ml-stage">
        <figure className="cup-ml-game" style={{ '--c1': info.colors[0], '--c2': info.colors[1] } as CSSProperties}>
          <span className="cup-ml-game-art">
            <GameArt kind={info.kind} />
          </span>
          <LearnButton kind={info.kind} config={view.config} />
          <figcaption>
            <b>{info.name}</b>
            {series && <span className="cup-ml-series">{link.board > 0 && link.bestOf <= 1 ? `Boards ${series}` : `Series ${series}`}</span>}
          </figcaption>
        </figure>
        <section className="cup-ml-people" aria-label="Players">
          {sides.length === 2 ? (
            <div className="cup-ml-vs">
              <SideColumn cup={cup} side={sides[0]} players={expected.filter((p) => p.side === sides[0])} start={0} score={scoreOf(sides[0])} />
              <span className="cup-ml-vs-mark" aria-hidden>
                VS
              </span>
              <SideColumn cup={cup} side={sides[1]} players={expected.filter((p) => p.side === sides[1])} start={2} score={scoreOf(sides[1])} />
            </div>
          ) : (
            <ul className="cup-ml-grid">
              {expected.map((p, i) => (
                <PlayerCard key={p.id} p={p} i={i} />
              ))}
            </ul>
          )}
          <div className="cup-ml-foot">
            <p className={cx('cup-ml-status', !status && 'go', hold && 'held')} aria-live="polite">
              {status ?? (
                <>
                  <span className="cup-dots" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  All here! Starting…
                </>
              )}
            </p>
            {!allHere && !hold && mine?.here && <NudgeButton source={source} cupId={link.cupId} matchId={link.matchId} who={missing.length === 1 && missing[0].name ? missing[0].name : 'them'} />}
          </div>
          <div className="cup-ml-voice">
            <CupVoiceButtons cupId={link.cupId} wide />
          </div>
          {!mine && <p className="cup-ml-watch">👀 You're watching this match</p>}
        </section>
      </div>
      {ask && (
        <ConfirmBox
          title="Back to the cup?"
          body={!link.deadline ? 'Come back any time with ▶ Play' : cup?.settings.format === 'open' ? 'Come back before the timer ends, or this game is dropped' : 'Come back before the timer ends, or you lose this match'}
          action="Go back"
          cancel="Stay"
          danger={false}
          onCancel={() => setAsk(false)}
          onConfirm={() => void back()}
        />
      )}
    </main>
  );
}
