// Cup alerts on any screen: ready matches (one popup for all of them; a pill over a game I'm playing), a friend's invite, a cup about to
// start, someone looking for a game in my open cup; after ▶ Play now my table opens by itself.
// Also the Home strip (cups that need me, else a friend's cup to join) and the "Ping me" card
import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { ConfirmBox } from '../components/ConfirmBox';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import type { CupCallEvent, CupCard, CupInviteEvent, CupReadyEvent, CupSoonEvent, CupTrophyLook, GameKind } from '../types';
import { Countdown, EntryChip, GameBadge } from './bits';
import { friendCupText, openText, startText } from './cardText';
import { canJoin, dueOf } from './entry/amounts';
import { JoinPay } from './entry/JoinPay';
import { ENTRY_UI } from './entry/text';
import { CupModal, cupsSource, cupToast, serverNow, useCupMe, useCupPing, useRoomBits, useServerNow } from './kit';
import { freshAlert, isInLine, joinCup, peekMyCups, primeCup, queueCup, readyAlerts, takeLine, useCupAlerts, useCupPlay, useCupView, useMyCups, type CupAlert, type CupReadyAlert } from './live';
import { openCup, openCups, showCup, useCupNav } from './nav';
import { PrizeBanner, PrizeChip } from './prize/bits';
import { cardPrize } from './prize/money';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';
import { timeText } from './when';
import '../styles/cups.css';
import '../styles/cups-open.css';

/** one ready match in the popup's list (several at once) */
function ReadyRow({ ready, source }: { ready: CupReadyEvent; source: CupsSource }) {
  const { play, isOpening, opening } = useCupPlay(source);
  return (
    <li className="cup-ready-row">
      <GameBadge game={ready.match.game} size="xs" label={false} />
      <span className="cup-ready-row-text">
        <b>{ready.match.label}</b>
        <small data-no-translate>{ready.name}</small>
      </span>
      {ready.deadline && <Countdown to={ready.deadline} className="cup-ready-row-time" />}
      <button type="button" className="btn primary small" disabled={!!opening} onClick={() => void play(ready.cupId, ready.match.id, ready.match.game)}>
        {isOpening(ready.cupId, ready.match.id) ? 'Opening…' : '▶ Play'}
      </button>
    </li>
  );
}

/** "Your Semi-final is ready" with Play now / Later; several ready at once: one popup with a row for each */
function ReadyPopup({ alerts, source, onLater }: { alerts: CupReadyAlert[]; source: CupsSource; onLater: () => void }) {
  const { play, isOpening, opening } = useCupPlay(source);
  const first = alerts[0].ready;
  const many = alerts.length > 1;
  return (
    <CupModal onClose={onLater}>
      <div className={cx('cup-alert is-ready', many && 'many')}>
        <span className="cup-alert-rays" aria-hidden />
        <Trophy look="gold" size={many ? 60 : 84} glow shine />
        {many ? (
          <>
            <h3 className="cup-alert-title">{`${alerts.length} matches ready`}</h3>
            <ul className="cup-ready-list">
              {alerts.map((a) => (
                <ReadyRow key={a.key} ready={a.ready} source={source} />
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3 className="cup-alert-title">{`Your ${first.match.label} is ready`}</h3>
            <p className="cup-alert-cup" data-no-translate>
              {first.name}
            </p>
            <div className="cup-alert-row">
              <GameBadge game={first.match.game} size="sm" />
              {first.deadline && <Countdown to={first.deadline} label="to join" />}
            </div>
            <button className="btn primary block shine cup-alert-go" disabled={!!opening} onClick={() => void play(first.cupId, first.match.id, first.match.game)}>
              {isOpening(first.cupId, first.match.id) ? 'Opening table…' : '▶ Play now'}
            </button>
          </>
        )}
        <button className="btn ghost block" disabled={!!opening} onClick={onLater}>
          Later
        </button>
      </div>
    </CupModal>
  );
}

/** a friend asks me into their cup: Join opens its page (a full or started cup's page offers Watch); with an entry it asks here first, as in a room that page can't show */
function InvitePopup({ invite, source, onClose }: { invite: CupInviteEvent; source: CupsSource; onClose: () => void }) {
  const me = useCupMe();
  const [busy, setBusy] = useState(false);
  /** the price in the question (0: not asked yet); it stays while paying, when the cup already says I'm in */
  const [asked, setAsked] = useState(0);
  const { cup } = useCupView(source, invite.entry ? invite.code : null);
  const due = cup ? dueOf(cup, me?.id) : (invite.entry ?? 0);
  const toPage = () => {
    openCup(invite.code);
    onClose();
  };
  const join = async () => {
    setBusy(true);
    try {
      primeCup(source, await source.join(invite.code, due));
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not join the cup');
    }
    setBusy(false);
    toPage();
  };
  const tap = () => {
    if (!due) void join();
    else if (cup && !canJoin(cup, me?.id, serverNow())) toPage();
    else setAsked(due);
  };
  if (asked) return <JoinPay name={invite.name} price={asked} open={cup?.settings.format === 'open'} onPay={join} onClose={onClose} />;
  return (
    <CupModal onClose={onClose}>
      <div className="cup-alert is-invite">
        <span className="cup-alert-rays" aria-hidden />
        <Trophy look="gold" size={72} glow />
        <h3 className="cup-alert-title">{`${invite.fromName} invited you`}</h3>
        <p className="cup-alert-cup">
          🏆 <b data-no-translate>{invite.name}</b>
        </p>
        <EntryChip entry={invite.entry} />
        <button className="btn primary block shine cup-alert-go" disabled={busy} onClick={tap}>
          {due ? ENTRY_UI.joinFor(due) : '🏆 Join the cup'}
        </button>
        <button className="btn ghost block" onClick={onClose}>
          No thanks
        </button>
      </div>
    </CupModal>
  );
}

/** a cup of mine starts soon, or its people are about to meet: the time, a countdown and its page; at an open cup's meeting time ▶ Play now */
function SoonPopup({ soon, source, onClose }: { soon: CupSoonEvent; source: CupsSource; onClose: () => void }) {
  const now = useServerNow(1000);
  const [busy, setBusy] = useState(false);
  const here = now >= soon.at;
  const play = soon.open && here;
  const go = async () => {
    setBusy(true);
    if (play) await queueCup(source, soon.cupId, true);
    setBusy(false);
    openCup(soon.code);
    onClose();
  };
  return (
    <CupModal onClose={onClose}>
      <div className="cup-alert is-soon">
        <span className="cup-alert-rays" aria-hidden />
        <span className="cop-alert-icon" aria-hidden>
          ⏰
        </span>
        <h3 className="cup-alert-title">{here ? (soon.open ? "It's time to meet!" : "It's time!") : soon.open ? `Everyone meets at ${timeText(soon.at)}` : `Starts at ${timeText(soon.at)}`}</h3>
        <p className="cup-alert-cup" data-no-translate>
          {soon.name}
        </p>
        {!here && (
          <div className="cup-alert-row">
            <Countdown to={soon.at} label="to go" />
          </div>
        )}
        <button className="btn primary block shine cup-alert-go" disabled={busy} onClick={() => void go()}>
          {play ? '▶ Play now' : '🏆 Open the cup'}
        </button>
        <button className="btn ghost block" onClick={onClose}>
          {play ? 'Later' : 'OK'}
        </button>
      </div>
    </CupModal>
  );
}

/** someone in my open cup is waiting for a game: ▶ Play now sits us together */
function CallPopup({ call, source, onClose }: { call: CupCallEvent; source: CupsSource; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    await queueCup(source, call.cupId, true);
    openCup(call.code);
    onClose();
  };
  return (
    <CupModal onClose={onClose}>
      <div className="cup-alert is-call">
        <span className="cup-alert-rays" aria-hidden />
        <span className="cop-alert-icon" aria-hidden>
          👋
        </span>
        <h3 className="cup-alert-title">{`${call.fromName} wants a game!`}</h3>
        <p className="cup-alert-cup" data-no-translate>
          {call.name}
        </p>
        <button className="btn primary block shine cup-alert-go" disabled={busy} onClick={() => void go()}>
          ▶ Play now
        </button>
        <button className="btn ghost block" onClick={onClose}>
          Not now
        </button>
      </div>
    </CupModal>
  );
}

/** over a game I'm playing: "🏆 Final ready · 4:12"; tap → leave this game (a loss) and go to the match */
function BusyPill({ alerts, source }: { alerts: CupReadyAlert[]; source: CupsSource }) {
  // my list only for players with a running cup (as last read): no extra request per game for everyone else
  const { data } = useMyCups(peekMyCups(source)?.cups.some((c) => c.status === 'running' && c.mine !== null) ? source : null);
  const room = useRoomBits();
  const { play, opening } = useCupPlay(source);
  const [ask, setAsk] = useState(false);
  const here = room?.view?.cupMatch?.cupId ?? null;
  const first = alerts[0]?.ready ?? null;
  // no alert (it was ready before this game started): my list knows it
  const cards = first ? [] : (data?.cups ?? []).filter((c) => c.mine === 'ready' && c.id !== here);
  const card = cards[0] ?? null;
  // it says its line for a few seconds, then shrinks to the trophy and the clock so the table stays clear
  const what = first ? `${first.cupId}:${first.match.id}` : (card?.id ?? null);
  const [slim, setSlim] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setSlim(what), 8000);
    return () => window.clearTimeout(t);
  }, [what]);
  if (!first && !card) return null;
  const count = first ? alerts.length : cards.length;
  const label = first ? first.match.label : (card?.next?.label ?? 'Match');
  const deadline = first ? first.deadline : (card?.next?.deadline ?? null);
  const go = async () => {
    setAsk(false);
    if (first) return void (await play(first.cupId, first.match.id, first.match.game));
    if (!card) return;
    openCup(card.code);
    await room?.actions.leave();
  };
  return (
    <>
      <button
        type="button"
        className={cx('cup-busy', slim === what && !opening && 'slim')}
        aria-label={count > 1 ? `${count} matches ready` : `${label} ready`}
        disabled={!!opening}
        onClick={() => setAsk(true)}
      >
        <Trophy look="gold" size={26} />
        <span className="cup-busy-text">{opening ? 'Opening table…' : count > 1 ? `${count} matches ready` : `${label} ready`}</span>
        {deadline && <Countdown to={deadline} className="cup-busy-time" />}
      </button>
      {ask && (
        <ConfirmBox title="Leave this game?" body="It counts as a loss" action="Leave and play" cancel="Stay" onCancel={() => setAsk(false)} onConfirm={() => void go()} />
      )}
    </>
  );
}

/** the cup popups over any screen. busy (playing a game): a pill over the table instead; hidden: held back while another popup is up */
export function CupAlerts({ source, hidden, busy }: { source: CupsSource; hidden?: boolean; busy?: boolean }) {
  const { alerts, dismiss, later, drop } = useCupAlerts(source);
  const room = useRoomBits();
  const now = useServerNow(5000);
  const nav = useCupNav();
  const cupId = room?.view?.cupMatch?.cupId ?? null;
  const matchId = room?.view?.cupMatch?.matchId ?? null;
  // in that match's room now: its alert has done its job
  useEffect(() => {
    if (cupId && matchId) drop(cupId, matchId);
  }, [cupId, matchId, drop]);
  // that cup's own page already says it
  const onPage = (code: string) => !room?.view && nav.open && nav.page === 'cup' && nav.code === code;
  const ready = readyAlerts(alerts, now).filter((a) => a.ready.cupId !== cupId || a.ready.match.id !== matchId);
  // I tapped ▶ Play now in an open cup and this is my game: its table opens by itself (once I look at this phone again)
  const { play } = useCupPlay(source);
  const seat = !room?.view && !busy && !hidden ? (ready.find((a) => !a.later && isInLine(a.ready.cupId)) ?? null) : null;
  const [seating, setSeating] = useState<number | null>(null);
  useEffect(() => {
    if (!seat) return;
    const go = () => {
      if (document.hidden || !takeLine(seat.ready.cupId)) return;
      setSeating(seat.key);
      void play(seat.ready.cupId, seat.ready.match.id, seat.ready.match.game).then(() => setSeating(null));
    };
    go();
    document.addEventListener('visibilitychange', go);
    return () => document.removeEventListener('visibilitychange', go);
  }, [seat?.key]);
  if (hidden) return null;
  if (busy) return <BusyPill alerts={ready} source={source} />;
  const popup = ready.filter((a) => !a.later && !onPage(a.ready.code) && a !== seat && a.key !== seating);
  if (popup.length > 0) return <ReadyPopup alerts={popup} source={source} onLater={() => later(popup.map((a) => a.key))} />;
  const invite = alerts.filter((a): a is Extract<CupAlert, { kind: 'invite' }> => a.kind === 'invite' && !onPage(a.invite.code)).pop();
  if (invite) return <InvitePopup key={invite.key} invite={invite.invite} source={source} onClose={() => dismiss(invite.key)} />;
  const news = room?.view ? null : freshAlert(alerts, now);
  if (!news || onPage(news.kind === 'soon' ? news.soon.code : news.call.code)) return null;
  return news.kind === 'soon' ? (
    <SoonPopup key={news.key} soon={news.soon} source={source} onClose={() => dismiss(news.key)} />
  ) : (
    <CallPopup key={news.key} call={news.call} source={source} onClose={() => dismiss(news.key)} />
  );
}

// ---------- Home: the strip of cups that need me ----------

interface StripItem {
  key: string;
  cupId: string;
  code: string;
  name: string;
  trophy: CupTrophyLook;
  ready: boolean;
  line: string;
  /** the 1st prize right now */
  prize: number | null;
  deadline: number | null;
  /** known from a cup:ready: ▶ plays it at once; else the cup's page opens */
  matchId: string | null;
  game: GameKind | null;
}

/** ready matches (alerts first, then my list) by deadline, then open cups I'm in and lobbies filling up */
function stripItems(cards: CupCard[], alerts: CupReadyAlert[], now: number): StripItem[] {
  const items: StripItem[] = alerts.map(({ key, ready }) => ({
    key: `a${key}`,
    cupId: ready.cupId,
    code: ready.code,
    name: ready.name,
    trophy: cards.find((c) => c.id === ready.cupId)?.trophy ?? 'gold',
    ready: true,
    line: `${ready.match.label} ready`,
    prize: null,
    deadline: ready.deadline,
    matchId: ready.match.id,
    game: ready.match.game,
  }));
  for (const c of cards) {
    if (items.some((x) => x.cupId === c.id)) continue;
    const base = { key: c.id, cupId: c.id, code: c.code, name: c.name, trophy: c.trophy, matchId: null, game: null, prize: cardPrize(c) };
    if (c.mine === 'ready') items.push({ ...base, ready: true, line: `${c.next?.label ?? 'Your match'} ready`, deadline: c.next?.deadline ?? null });
    else if (c.format === 'open' && c.status === 'running' && c.mine && c.mine !== 'out') items.push({ ...base, ready: false, line: openText(c, now), deadline: null });
    else if (c.status === 'lobby' && c.mine === 'lobby') items.push({ ...base, ready: false, line: startText(c, now) ?? `Lobby ${c.sides}/${c.maxSides}`, deadline: null });
  }
  return items.sort((a, b) => Number(b.ready) - Number(a.ready) || (a.deadline ?? Infinity) - (b.deadline ?? Infinity));
}

/** a guest who went Home from a cup link: the cup, who invited them, and the way back to it (CupLanding) */
function GuestStrip({ source, className }: { source: CupsSource; className?: string }) {
  const nav = useCupNav();
  const code = nav.open && nav.fromLink ? nav.code : null;
  const [card, setCard] = useState<CupCard | null>(null);
  useEffect(() => {
    let on = true;
    setCard(null);
    if (code) source.card(code).then((c) => on && setCard(c), () => undefined);
    return () => {
      on = false;
    };
  }, [code, source]);
  if (!code) return null;
  return (
    <div className={cx('cup-strip', className)} role="region" aria-label="Cup invite">
      <button type="button" className="cup-strip-item is-invite" onClick={showCup}>
        <Trophy {...linkArt(card ?? {})} size={30} glow />
        <span className="cup-strip-text">
          <b data-no-translate>{card?.name ?? nav.hint?.name ?? code}</b>
          <small>{nav.by ? `${nav.by} invited you` : "You're invited"}</small>
        </span>
        <span className="cup-strip-login">Join</span>
      </button>
    </div>
  );
}

/** a friend's cup I can join, with its Join button; +N: their others, in Cups */
function FriendStrip({ cards, source, className }: { cards: CupCard[]; source: CupsSource; className?: string }) {
  const now = useServerNow(15_000);
  const [busy, setBusy] = useState(false);
  const card = cards[0];
  const who = card.friend?.name ?? card.hostName;
  const prize = cardPrize(card);
  const join = async () => {
    // with an entry its page asks first
    if (card.entry) return openCup(card.code, { join: true });
    setBusy(true);
    await joinCup(source, card.code);
    setBusy(false);
    openCup(card.code);
  };
  return (
    <div className={cx('cup-strip', className)} role="region" aria-label="A friend's cup">
      <div className="cup-strip-item is-friend">
        <button type="button" className="cop-strip-main" onClick={() => openCup(card.code)}>
          <Avatar name={who} avatar={card.friend?.avatar ?? null} size="sm" />
          <span className="cup-strip-text">
            <b data-no-translate>{card.name}</b>
            <small>
              {!!card.entry && (
                <>
                  <span>{ENTRY_UI.chip(card.entry)}</span> ·{' '}
                </>
              )}
              <span>{`${who} is in`}</span> · <span>{friendCupText(card, now)}</span>
            </small>
          </span>
          {!!prize && <PrizeChip>{formatCoins(prize)}</PrizeChip>}
        </button>
        <button type="button" className="cup-strip-login" disabled={busy} onClick={() => void join()}>
          {busy ? '…' : 'Join'}
        </button>
      </div>
      {cards.length > 1 && (
        <button type="button" className="cup-strip-more" aria-label={`${cards.length - 1} more cups`} onClick={openCups}>
          {`+${cards.length - 1}`}
        </button>
      )}
    </div>
  );
}

/** Home: "🏆 Diwali Cup · Final ready ⏱ 4:12 ▶" (or "Lobby 5/8 ›"), the most urgent first and +N for the rest; none of mine: a friend's cup */
export function CupHomeStrip({ onBanner, className }: {
  /** the prize banner while no cup needs me: opens Cups, or Log in for guests (missing: no banner) */
  onBanner?: () => void;
  className?: string;
}) {
  const source = cupsSource();
  const me = useCupMe();
  const { data } = useMyCups(me ? source : null);
  const { alerts } = useCupAlerts(source);
  const { play, isOpening, opening } = useCupPlay(source);
  const now = useServerNow(5000);
  const nav = useCupNav();
  if (!me) return nav.open && nav.fromLink && nav.code ? <GuestStrip source={source} className={className} /> : onBanner ? <PrizeBanner guest onOpen={onBanner} className={className} /> : null;
  const items = stripItems(data?.cups ?? [], readyAlerts(alerts, now), now);
  const friends = data?.friends ?? [];
  const more = items.length - 1 + friends.length;
  const top = items[0];
  if (!top && friends.length > 0) return <FriendStrip cards={friends} source={source} className={className} />;
  if (!top) return onBanner ? <PrizeBanner onOpen={onBanner} className={className} /> : null;
  const go = () => (top.matchId ? void play(top.cupId, top.matchId, top.game) : openCup(top.code));
  return (
    <div className={cx('cup-strip', className)} role="region" aria-label="Your cups">
      <button type="button" className={cx('cup-strip-item', top.ready ? 'is-ready' : 'is-lobby')} disabled={!!opening} onClick={go}>
        <Trophy {...linkArt(data?.cups.find((c) => c.id === top.cupId) ?? top)} size={30} glow={top.ready} />
        <span className="cup-strip-text">
          <b data-no-translate>{top.name}</b>
          <small>{top.matchId && isOpening(top.cupId, top.matchId) ? 'Opening table…' : top.line}</small>
        </span>
        {!top.deadline && !!top.prize && <PrizeChip>{formatCoins(top.prize)}</PrizeChip>}
        {top.deadline && <Countdown to={top.deadline} className="cup-strip-time" />}
        <span className="cup-strip-go" aria-hidden>
          {top.ready ? '▶' : '›'}
        </span>
      </button>
      {more > 0 && (
        <button type="button" className="cup-strip-more" aria-label={`${more} more cups`} onClick={openCups}>
          {`+${more}`}
        </button>
      )}
    </div>
  );
}

// ---------- "Ping me when my match is ready" ----------

/** while this phone gets no notifications: turn them on, so a ready match buzzes even with the app closed */
export function CupPingCard({ className }: { className?: string }) {
  const offer = useCupPing();
  if (!offer) return null;
  return (
    <section className={cx('cup-ping', `is-${offer.state}`, className)} aria-label="Match pings">
      <span className="cup-ping-bell" aria-hidden>
        🔔
      </span>
      <div className="cup-ping-text">
        <b>Ping me when my match is ready</b>
        <small>{offer.state === 'install' ? 'iPhone: Share → Add to Home Screen, then open it from there' : 'Your phone buzzes, even with the app closed'}</small>
        {offer.error && <small className="cup-ping-error">{offer.error}</small>}
      </div>
      <div className="cup-ping-actions">
        <button type="button" className="btn ghost small" disabled={offer.busy} onClick={offer.close}>
          Not now
        </button>
        {offer.state === 'off' && (
          <button type="button" className="btn primary small" disabled={offer.busy} onClick={() => void offer.turnOn()}>
            Turn on
          </button>
        )}
      </div>
    </section>
  );
}
