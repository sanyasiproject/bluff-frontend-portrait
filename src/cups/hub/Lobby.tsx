// A cup before it starts: who's in, getting friends in, teams and who plays whom, the plan, and Start (host) / Join (visitors)
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { ConfirmBox } from '../../components/ConfirmBox';
import { cx } from '../../lib/cards';
import type { CupEntrant, CupView } from '../../types';
import { Countdown, EntryChip, Section } from '../bits';
import { cupSettingsProblems, cupSideRange, planShape } from '../engine';
import { CalendarButton } from '../Calendar';
import { dueOf, entryOf } from '../entry/amounts';
import { JoinPay } from '../entry/JoinPay';
import { ENTRY_UI } from '../entry/text';
import { cupToast, useServerNow } from '../kit';
import { primeCup } from '../live';
import { PrizePot } from '../prize/PrizePot';
import { Trophy } from '../Trophy';
import { cupArt } from '../trophyArt';
import { longText, whenText } from '../when';
import { devOpen } from './dev';
import { InviteCard, InviteSheet } from './InviteFriends';
import { HowItWorks } from '../HowItWorks';
import { leaveText } from './Menu';
import { FormatChip, RulesSummary } from './Rules';
import { SeedMaker } from './SeedMaker';
import { TeamMaker } from './TeamMaker';
import { plain, type HubViewProps } from './util';

/** can the cup start now: sides so far, why not, and the free passes it would give */
export function startState(cup: CupView) {
  const s = cup.settings;
  const players = cup.entrants.filter((e) => !e.left).length;
  const n = s.teams ? Math.floor(players / 2) : players;
  const { min, max } = cupSideRange(s);
  const cap = s.maxSides * (s.teams ? 2 : 1);
  let reason: string | null = null;
  if (n < min) {
    const need = s.teams ? min * 2 - players : min - n;
    reason = `Need ${need} more ${need === 1 ? 'player' : 'players'}`;
  } else if (s.teams && players % 2) reason = '1 player needs a partner';
  else if (n > max) reason = `At most ${max} ${s.teams ? 'teams' : 'players'}`;
  else reason = cupSettingsProblems(s, n)[0] ?? null;
  let byes = 0;
  if (!reason) {
    try {
      byes = planShape(s, n).matches.filter((m) => m.slots.length < 2).length;
    } catch {
      byes = 0;
    }
  }
  return { players, n, min, cap, reason, byes, full: players >= cap };
}

/** "Start any time with 3+ · 5/8 here" (host) or "Starts any time with 3+ · 5/8 here"; with a start time: "Starts at 9:00 PM · 5/8 here" */
function lobbyLine(cup: CupView, host: boolean): string {
  const { players, min, cap } = startState(cup);
  if (cup.goAt) return `Starts at ${whenText(cup.goAt, cup.now)} · ${players}/${cap} here`;
  return `${host ? 'Start' : 'Starts'} any time with ${cup.settings.teams ? `${min}+ teams` : `${min}+`} · ${players}/${cap} here`;
}

/** a face in the players grid: host crown, online dot, You; the host can tap others to remove them */
function PlayerTile({ e, cup, meId, onRemove }: { e: CupEntrant; cup: CupView; meId: string | null; onRemove?: () => void }) {
  const body = (
    <>
      <Avatar name={e.name} avatar={e.avatar} size="md">
        <i className={cx('cup-online-dot', !e.online && 'off')} aria-hidden />
      </Avatar>
      {e.id === cup.hostId && (
        <span className="cup-crown" aria-label="Host">
          👑
        </span>
      )}
      <b data-no-translate>{e.name}</b>
      {e.id === meId && <em className="cup-you">You</em>}
    </>
  );
  return (
    <li className={cx('cup-lobby-tile', e.id === meId && 'me', !e.online && 'away')}>
      {onRemove ? (
        <button type="button" aria-label={`${e.name}: remove`} onClick={onRemove}>
          {body}
        </button>
      ) : (
        <span>{body}</span>
      )}
    </li>
  );
}

/** everyone who joined, at most 3 empty spots (each an Invite button) and "+N more" */
function PlayersGrid({ cup, meId, host, onInvite, onRemove }: { cup: CupView; meId: string | null; host: boolean; onInvite?: () => void; onRemove: (e: CupEntrant) => void }) {
  const people = cup.entrants.filter((e) => !e.left).sort((a, b) => a.joinedAt - b.joinedAt);
  const { cap } = startState(cup);
  const open = Math.max(0, cap - people.length);
  return (
    <Section className="cup-lobby-players" icon="👥" title={`Players · ${people.length}/${cap}`} hint={lobbyLine(cup, host)}>
      <ul className="cup-lobby-grid">
        {people.map((e) => (
          <PlayerTile key={e.id} e={e} cup={cup} meId={meId} onRemove={host && e.id !== meId ? () => onRemove(e) : undefined} />
        ))}
        {Array.from({ length: Math.min(3, open) }, (_, i) => (
          <li key={`spot${i}`} className="cup-lobby-tile spot">
            <button type="button" disabled={!onInvite} onClick={onInvite}>
              <i aria-hidden>+</i>
              <b>{onInvite ? 'Invite' : 'Open'}</b>
            </button>
          </li>
        ))}
        {open > 3 && <li className="cup-lobby-more">{`+${open - 3} more`}</li>}
      </ul>
    </Section>
  );
}

/** when it starts by itself: the time, how long until then, and a calendar entry; past it: who it still waits for */
function StartsAt({ cup, reason }: { cup: CupView; reason: string | null }) {
  const at = cup.settings.startAt;
  const now = useServerNow(1000);
  if (!at) return null;
  const left = at - now;
  if (left <= 0)
    return (
      <div className="cop-start is-now">
        <span className="cop-start-icon" aria-hidden>
          ⏰
        </span>
        <span className="cop-start-text">
          <b>It's time!</b>
          <small>{reason ? plain(reason) : 'Starting…'}</small>
        </span>
      </div>
    );
  return (
    <div className="cop-start">
      <span className="cop-start-icon" aria-hidden>
        ⏰
      </span>
      <span className="cop-start-text">
        <b>{`Starts ${whenText(at, now)}`}</b>
        <small>{left < 60 * 60_000 ? <Countdown to={at} /> : `in ${longText(left)}`}</small>
      </span>
      <CalendarButton cup={cup} at={at} />
    </div>
  );
}

/** the left card: trophy, format, the line that says where things stand, and the one button for me */
function LobbyCard({ cup, mine, me, source, offline, onLeave }: HubViewProps & { onLeave: () => void }) {
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(() => devOpen('start'));
  const [asking, setAsking] = useState(() => devOpen('pay'));
  const st = startState(cup);
  const host = cup.entrants.find((e) => e.id === cup.hostId);
  const visitor = !mine.member;
  const due = dueOf(cup, me?.id);
  const start = async () => {
    setConfirm(false);
    setBusy(true);
    try {
      await source.start(cup.id);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not start the cup');
    } finally {
      setBusy(false);
    }
  };
  const join = async () => {
    if (!me) return cupToast('Log in to play cups');
    setBusy(true);
    try {
      primeCup(source, await source.join(cup.code, due));
      cupToast(`You're in ${cup.settings.name}!`);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not join the cup');
    } finally {
      setBusy(false);
    }
  };
  const title = visitor ? (st.full ? 'This cup is full' : 'Come and play!') : !mine.host ? "You're in!" : st.reason ? 'Waiting for players' : 'Ready when you are';
  const line = visitor ? `${st.players}/${st.cap} joined · Host: ${host?.name ?? 'someone'}` : mine.host ? lobbyLine(cup, true) : 'Invite friends while you wait';
  const unpaired = cup.settings.teams && cup.entrants.some((e) => !e.left && !e.team);
  return (
    <section className={cx('cup-lobby-card', visitor && 'is-visitor')}>
      <span className="cup-lobby-rays" aria-hidden />
      <div className="cup-lobby-top">
        <Trophy {...cupArt(cup)} size={64} glow shine={!st.reason} />
        <div className="cup-lobby-text">
          <span className="cjp-tags">
            <FormatChip settings={cup.settings} />
            <EntryChip entry={cup.settings.entry} />
          </span>
          <h3>{title}</h3>
          <p>{line}</p>
        </div>
      </div>
      <StartsAt cup={cup} reason={st.reason} />
      {visitor ? (
        st.full ? (
          <p className="cup-lobby-note">👀 You can watch it here once it starts</p>
        ) : (
          <button type="button" className="btn primary block shine cup-go-btn" disabled={busy || offline} onClick={() => (me && due ? setAsking(true) : void join())}>
            {due ? ENTRY_UI.joinFor(due) : '🏆 Join this cup'}
          </button>
        )
      ) : mine.host ? (
        <>
          <button type="button" className="btn primary block shine cup-go-btn" disabled={!!st.reason || busy || offline} onClick={() => (st.full ? void start() : setConfirm(true))}>
            {busy ? 'Starting…' : cup.goAt ? '▶ Start now' : '▶ Start cup'}
          </button>
          {st.reason && <p className="cup-lobby-why">{plain(st.reason)}</p>}
        </>
      ) : (
        <div className="cup-lobby-wait">
          <span className="cup-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span>{cup.goAt ? 'It starts by itself. Be here in time' : plain(st.reason ?? `Waiting for ${host?.name ?? 'the host'} to start`)}</span>
          <button type="button" className="cup-link-btn" onClick={onLeave}>
            Leave
          </button>
        </div>
      )}
      {confirm && (
        <ConfirmBox
          title={`Start with ${st.n}${cup.settings.teams ? ' teams' : ''}?`}
          body={`${cup.goAt ? `Friends may still come for ${whenText(cup.goAt, cup.now)}. ` : ''}${st.byes ? `${st.byes} ${st.byes === 1 ? 'gets' : 'get'} a free pass in round 1. ` : ''}${unpaired ? 'Players without a partner are paired at random. ' : ''}Nobody can join after the start.`}
          action="Start now"
          cancel="Wait"
          danger={false}
          onCancel={() => setConfirm(false)}
          onConfirm={() => void start()}
        />
      )}
      {asking && visitor && !st.full && due > 0 && <JoinPay name={cup.settings.name} price={due} onPay={join} onClose={() => setAsking(false)} />}
    </section>
  );
}

export function Lobby(props: HubViewProps & { onEdit: (cup: CupView) => void }) {
  const { cup, me, mine, source, onEdit } = props;
  const [sheet, setSheet] = useState(() => devOpen('friends'));
  const [how, setHow] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<CupEntrant | null>(null);
  const meId = me?.id ?? null;
  const solo = !cup.settings.teams;
  const run = async (what: () => Promise<void>, done: string) => {
    try {
      await what();
      cupToast(done);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  return (
    <>
      <div className="cups-pane cup-hub-left">
        <LobbyCard {...props} onLeave={() => setLeaving(true)} />
        <PrizePot cup={cup} onInvite={mine.member ? () => setSheet(true) : undefined} onGrow={mine.host ? () => onEdit(cup) : undefined} />
        {mine.member && <InviteCard cup={cup} onFriends={() => setSheet(true)} />}
        <Section className="cup-lobby-plan" icon="🗺️" title="The plan">
          <RulesSummary settings={cup.settings} sides={Math.max(startState(cup).n, 2)} />
          <span className="cup-plan-actions">
            {mine.host && (
              <button type="button" className="btn small ghost" onClick={() => onEdit(cup)}>
                ✏️ Edit rules
              </button>
            )}
            <button type="button" className="btn small ghost" onClick={() => setHow(true)}>
              📖 How it works
            </button>
          </span>
        </Section>
      </div>
      <div className="cups-pane cup-hub-right">
        {solo ? (
          <PlayersGrid cup={cup} meId={meId} host={mine.host} onInvite={mine.member ? () => setSheet(true) : undefined} onRemove={setRemoving} />
        ) : (
          <TeamMaker cup={cup} meId={meId} host={mine.host} source={source} />
        )}
        {solo && cup.settings.draw === 'host' && (mine.member || mine.host) && <SeedMaker cup={cup} meSide={mine.side} host={mine.host} source={source} />}
      </div>
      {sheet && <InviteSheet cup={cup} source={source} onClose={() => setSheet(false)} />}
      {how && <HowItWorks settings={cup.settings} onClose={() => setHow(false)} />}
      {leaving && (
        <ConfirmBox title="Leave the cup?" body={leaveText(cup, mine)} action="Leave" cancel="Stay" onCancel={() => setLeaving(false)} onConfirm={() => (setLeaving(false), void run(() => source.leave(cup.id), 'You left the cup'))} />
      )}
      {removing && (
        <ConfirmBox
          title={`Take ${removing.name} out of the cup?`}
          body={`They can join again with the code.${removing.paid ? ` ${ENTRY_UI.removeBack(entryOf(cup.settings))}` : ''}`}
          action="Remove"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const who = removing;
            setRemoving(null);
            void run(() => source.remove(cup.id, who.id), `${who.name} removed from the cup`);
          }}
        />
      )}
    </>
  );
}
