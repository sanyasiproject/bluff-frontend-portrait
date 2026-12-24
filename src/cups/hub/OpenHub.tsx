// An open cup's page: ▶ Play now seats me with whoever is free, my evening so far (points, place, games until the coins),
// the meeting time, the prizes and who is playing; the table is beside it
import { useState, type CSSProperties, type ReactNode } from 'react';
import { GameArt } from '../../art/GameArt';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import { CUP_FINISH_PRIZE, CUPS, gameInfo, type CupEntrant, type CupMatchView, type CupView } from '../../types';
import { Countdown, EntryChip } from '../bits';
import { CalendarButton } from '../Calendar';
import { openReady, openRows, openSizes, ordinal } from '../engine';
import { dueOf, potOf, prizesWith } from '../entry/amounts';
import { JoinPay } from '../entry/JoinPay';
import { ENTRY_UI } from '../entry/text';
import { inviteOf } from '../invite';
import { cupToast, shareCup, useServerNow } from '../kit';
import { primeCup, queueCup } from '../live';
import { Coins } from '../prize/bits';
import { cupPrizes } from '../prize/money';
import { PrizeBar } from '../prize/PrizePot';
import { Trophy } from '../Trophy';
import { cupArt } from '../trophyArt';
import { longText, whenText } from '../when';
import { devOpen } from './dev';
import { FirstRun } from './FirstRun';
import { InviteCard, InviteSheet, WhatsAppGlyph } from './InviteFriends';
import { LiveNow, Ticker } from './Live';
import { MatchSheet } from './MatchSheet';
import { FormatChip } from './Rules';
import { HubTabs, type HubTab } from './Tabs';
import { Ticket } from './Ticket';
import { gameOf, othersIn, sidesText, type HubViewProps, type MeInCup } from './util';
import '../../styles/cups-open.css';

const MIN = 60_000;

export type OpenState = { kind: 'visitor' | 'full' | 'left' | 'free' | 'waiting' | 'most' | 'closing' } | { kind: 'ready' | 'live'; m: CupMatchView };

/** where I am in an open cup: not in it, free, waiting for a game, in one, or it's closing */
export function openState(cup: CupView, mine: MeInCup, now: number): OpenState {
  const m = mine.member ? cup.matches.find((x) => (x.status === 'ready' || x.status === 'live') && x.slots.some((s) => s.side === mine.side)) : null;
  if (m) return { kind: m.status === 'live' ? 'live' : 'ready', m };
  if (cup.closed || (cup.settings.closeAt && now >= cup.settings.closeAt)) return { kind: 'closing' };
  if (!mine.member) {
    const people = cup.entrants.filter((e) => !e.left).length;
    return { kind: mine.entrant ? 'left' : people >= cup.settings.maxSides ? 'full' : 'visitor' };
  }
  if (cup.waiting?.some((w) => w.id === mine.id)) return { kind: 'waiting' };
  return { kind: (openRows(cup).find((r) => r.side === mine.side)?.played ?? 0) >= CUPS.openMax ? 'most' : 'free' };
}

/** a few faces and "+N" */
function Faces({ people, max = 6, className }: { people: CupEntrant[]; max?: number; className?: string }) {
  return (
    <span className={cx('cop-faces', className)} aria-hidden>
      {people.slice(0, max).map((e, i) => (
        <span key={e.id} style={{ '--i': i } as CSSProperties}>
          <Avatar name={e.name} avatar={e.avatar} size="sm">
            {e.online && <i className="cup-online-dot" />}
          </Avatar>
        </span>
      ))}
      {people.length > max && <em>{`+${people.length - max}`}</em>}
    </span>
  );
}

/** "Open till 11:00 PM · 1 h 20 min left"; the last ten minutes count down */
function Closes({ cup }: { cup: CupView }) {
  const now = useServerNow(5000);
  const at = cup.settings.closeAt;
  if (!at) return null;
  const left = at - now;
  if (left <= 0) return <span className="cop-closes is-late">Time is up</span>;
  if (left <= 10 * MIN)
    return (
      <span className="cop-closes is-late">
        <span>Closes in</span> <Countdown to={at} />
      </span>
    );
  return (
    <span className="cop-closes">
      <span>{`Open till ${whenText(at, now)}`}</span>
      <i aria-hidden> · </i>
      <span>{`${longText(left)} left`}</span>
    </span>
  );
}

/** the card that says what to do now, with its one big button */
function StateCard({ cup, cls, title, line, art, children }: { cup: CupView; cls: string; title: ReactNode; line?: ReactNode; art?: ReactNode; children?: ReactNode }) {
  return (
    <section className={cx('cop-card', cls)}>
      <span className="cop-moon" aria-hidden />
      <div className="cop-kicker">
        <FormatChip settings={cup.settings} />
        <EntryChip entry={cup.settings.entry} />
        <Closes cup={cup} />
      </div>
      <div className="cop-main">
        <div className="cop-text">
          <h3 aria-live="polite">{title}</h3>
          {line && <p>{line}</p>}
        </div>
        {art && <div className="cop-art">{art}</div>}
      </div>
      {children}
    </section>
  );
}

/** the fewest people any game of this cup needs */
const leastOf = (cup: CupView): number => Math.min(5, ...cup.settings.games.list.flatMap((p) => openSizes(cup.settings, p)));

/** what I can do now: join, play, wait for a table, go to my game, or watch it close */
function NowCard({ state, onInvite, ...props }: HubViewProps & { state: OpenState; onInvite: () => void }) {
  const { cup, me, mine, source, offline } = props;
  const now = useServerNow(1000);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(() => devOpen('pay'));
  const people = cup.entrants.filter((e) => !e.left);
  const others = people.filter((e) => e.id !== mine.id);
  const line = (cup.waiting ?? []).map((w) => cup.entrants.find((e) => e.id === w.id)).filter((e): e is CupEntrant => !!e && e.id !== mine.id);
  const onlineNow = others.filter((e) => e.online);
  const act = async (what: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await what();
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
    setBusy(false);
  };
  const playNow = () => void act(() => queueCup(source, cup.id, true));

  if (state.kind === 'ready') return <Ticket cup={cup} m={state.m} mine={mine} source={source} offline={offline} />;

  if (state.kind === 'live') {
    const game = gameOf(state.m);
    return (
      <StateCard cup={cup} cls="is-live" title="You're playing" line={`with ${sidesText(cup, othersIn(cup, state.m, mine.side))}`} art={game && <GameArt kind={gameInfo(game).kind} />}>
        <button type="button" className="btn primary block shine cup-go-btn" disabled={busy || offline} onClick={() => void act(() => source.play(cup.id, state.m.id))}>
          {busy ? 'Opening…' : '↩ Back to game'}
        </button>
      </StateCard>
    );
  }

  if (state.kind === 'waiting') {
    const need = Math.max(1, leastOf(cup) - line.length - 1);
    const seat = cup.seatAt ?? null;
    return (
      <StateCard
        cup={cup}
        cls="is-waiting"
        title={
          <>
            Finding your game
            <span className="cup-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </>
        }
        line={seat ? 'It starts even if the table is not full' : need === 1 ? 'Waiting for 1 more person' : `Waiting for ${need} more people`}
        art={seat && seat > now ? <Countdown to={seat} from={cup.waiting?.[0]?.at} ring size={58} /> : undefined}
      >
        <div className="cop-line">
          <Faces people={[...(mine.entrant ? [mine.entrant] : []), ...line]} />
          {!seat && (
            <span className="cop-seat" aria-hidden>
              ?
            </span>
          )}
          <small>{seat ? 'You sit together' : 'We told the others in the cup'}</small>
        </div>
        <div className="cop-acts">
          {!seat && (
            <button type="button" className="cup-act is-wa" onClick={() => void shareCup(inviteOf(cup, now))}>
              <WhatsAppGlyph />
              Call a friend
            </button>
          )}
          <button type="button" className="btn ghost" disabled={busy} onClick={() => void act(() => queueCup(source, cup.id, false))}>
            Stop waiting
          </button>
        </div>
      </StateCard>
    );
  }

  if (state.kind === 'closing') {
    const on = cup.matches.filter((m) => m.status === 'live' || m.status === 'ready').length;
    return <StateCard cup={cup} cls="is-closing" title="Time is up!" line={on ? 'Games on now still count. Then we have a winner' : 'Counting the last games…'} art={<Trophy {...cupArt(cup)} size={76} glow shine />} />;
  }

  if (state.kind === 'most')
    return <StateCard cup={cup} cls="is-most" title={`You played all ${CUPS.openMax} games!`} line={`Your best ${CUPS.openBest} count. Cheer the others on`} art={<Trophy {...cupArt(cup)} size={76} glow />} />;

  if (state.kind === 'free')
    return (
      <StateCard
        cup={cup}
        cls="is-free"
        title={line.length === 1 ? `${line[0].name} wants a game!` : line.length > 1 ? `${line.length} people want a game!` : 'Ready for a game?'}
        line={line.length ? 'Tap Play now and sit together' : onlineNow.length === 0 ? 'Tap Play now and we call the others' : onlineNow.length === 1 ? `${onlineNow[0].name} is here now` : `${onlineNow.length} people are here now`}
        art={line.length || onlineNow.length ? <Faces people={line.length ? line : onlineNow} max={4} /> : <Trophy {...cupArt(cup)} size={76} glow />}
      >
        <button type="button" className="btn primary block shine cup-go-btn" disabled={busy || offline} onClick={playNow}>
          {busy ? 'Finding a game…' : '▶ Play now'}
        </button>
        {people.length < 2 && (
          <button type="button" className="btn ghost block" onClick={onInvite}>
            👥 Invite friends
          </button>
        )}
      </StateCard>
    );

  // not in it yet (or left): join, and play at once unless everyone meets later
  const later = !!cup.settings.startAt && now < cup.settings.startAt - 5 * MIN && line.length === 0;
  const due = dueOf(cup, me?.id);
  const join = async () => {
    if (!me) return cupToast('Log in to play cups');
    const joined = await source.join(cup.code, due);
    primeCup(source, joined);
    if (later) cupToast(`You're in ${cup.settings.name}!`);
    else await queueCup(source, cup.id, true);
  };
  const back = state.kind === 'left';
  return (
    <>
      <StateCard
        cup={cup}
        cls="is-visitor"
        title={state.kind === 'full' ? 'This cup is full' : back ? 'Come back and play!' : 'Come and play!'}
        line={back ? 'Your points are still here' : people.length === 1 ? `${people[0].name} is waiting for friends` : `${people.length} people are in`}
        art={<Faces people={others} max={4} />}
      >
        {state.kind === 'full' ? (
          <p className="cup-lobby-note">👀 You can watch the games here</p>
        ) : (
          <button type="button" className="btn primary block shine cup-go-btn" disabled={busy || offline} onClick={() => (me && due ? setAsking(true) : void act(join))}>
            {busy ? 'Joining…' : due ? ENTRY_UI.joinFor(due) : later ? '🏆 Join this cup' : '🏆 Join and play'}
          </button>
        )}
      </StateCard>
      {/* outside the card: its own layer would let the cards below cover the popup */}
      {asking && due > 0 && state.kind !== 'full' && <JoinPay name={cup.settings.name} price={due} open onPay={() => act(join)} onClose={() => setAsking(false)} />}
    </>
  );
}

/** my evening: place, points and games; three dots until I'm in the running, then what I'd win if it closed now (`over`: time is up, the last games are on) */
function MyEvening({ cup, mine, over }: { cup: CupView; mine: MeInCup; over: boolean }) {
  const row = openRows(cup).find((r) => r.side === mine.side);
  const real = row?.real ?? 0;
  const ready = openReady(cup);
  const at = mine.side ? ready.indexOf(mine.side) : -1;
  // the entries count too; it takes two people in the running to have a winner, and enough of them for a finish prize
  const prizes = ready.length > 1 ? prizesWith(ready.length, false, potOf(cup)) : [];
  const win = at < 0 ? 0 : (prizes[at] ?? (cupPrizes(ready.length, false).length ? CUP_FINISH_PRIZE : 0));
  const need = CUPS.openMin - real;
  return (
    <section className="cop-me" aria-label="Your evening">
      <ul className="cop-me-nums">
        <li>
          <b>{row && row.played > 0 ? ordinal(row.rank) : '–'}</b>
          <small>Your place</small>
        </li>
        <li>
          <b>{row ? (Number.isInteger(row.points) ? row.points : row.points.toFixed(1)) : 0}</b>
          <small>Points</small>
        </li>
        <li>
          <b>{row?.played ?? 0}</b>
          <small>Games</small>
        </li>
      </ul>
      {need > 0 && !over ? (
        <p className="cop-me-line">
          <span className="cop-steps" aria-hidden>
            {Array.from({ length: CUPS.openMin }, (_, i) => (
              <i key={i} className={cx(i < real && 'on')} />
            ))}
          </span>
          <span>{need === 1 ? '1 more game to win coins' : `${need} more games to win coins`}</span>
        </p>
      ) : win > 0 ? (
        <p className="cop-me-line is-in">
          <span>{over ? 'If it ends like this you win' : 'If it closed now you win'}</span>
          <Coins n={win} size={16} />
        </p>
      ) : (
        <p className="cop-me-line">
          <span>{`Your best ${CUPS.openBest} games count`}</span>
        </p>
      )}
    </section>
  );
}

/** the one time everyone comes, while it's ahead */
function MeetCard({ cup }: { cup: CupView }) {
  const now = useServerNow(10_000);
  const at = cup.settings.startAt;
  if (!at || now >= at) return null;
  return (
    <section className="cop-meet" aria-label="Meeting time">
      <span className="cop-meet-icon" aria-hidden>
        ⏰
      </span>
      <span className="cop-meet-text">
        <b>{`Everyone meets at ${whenText(at, now)}`}</b>
        <small>{`in ${longText(at - now)}`}</small>
      </span>
      <CalendarButton cup={cup} at={at} />
    </section>
  );
}

export function OpenHub(props: HubViewProps) {
  const { cup, mine, source } = props;
  // the clocks tick by themselves; this only notices that time is up
  const now = useServerNow(5_000);
  const state = openState(cup, mine, now);
  const [tab, setTab] = useState<HubTab | undefined>(undefined);
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(() => devOpen('friends'));
  const match = open ? (cup.matches.find((m) => m.id === open) ?? null) : null;
  const closing = state.kind === 'closing';
  return (
    <>
      <div className="cups-pane cup-hub-left">
        <NowCard {...props} state={state} onInvite={() => setSheet(true)} />
        {mine.member && <MyEvening cup={cup} mine={mine} over={closing} />}
        <PrizeBar cup={cup} closing={closing} />
        {!closing && <MeetCard cup={cup} />}
        <LiveNow cup={cup} mine={mine} source={source} onOpen={setOpen} onAll={() => setTab('matches')} />
        {mine.member && !closing && <InviteCard cup={cup} onFriends={() => setSheet(true)} />}
        <Ticker cup={cup} />
      </div>
      <div className="cups-pane cup-hub-right">
        {mine.member && <FirstRun open />}
        <HubTabs cup={cup} mine={mine} source={source} onOpen={setOpen} tab={tab} onTab={setTab} />
      </div>
      {match && <MatchSheet cup={cup} m={match} mine={mine} source={source} onClose={() => setOpen(null)} />}
      {sheet && <InviteSheet cup={cup} source={source} onClose={() => setSheet(false)} />}
    </>
  );
}
