// Cup alerts on any screen: ready matches (one popup for all of them; a pill over a game I'm playing), a friend's invite,
// the Home strip of cups that need me, and the "Ping me" card
import { useEffect, useState } from 'react';
import { ConfirmBox } from '../components/ConfirmBox';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import type { CupCard, CupInviteEvent, CupReadyEvent, CupTrophyLook, GameKind } from '../types';
import { Countdown, GameBadge } from './bits';
import { CupModal, cupsSource, cupToast, useCupMe, useCupPing, useRoomBits, useServerNow } from './kit';
import { peekMyCups, primeCup, readyAlerts, useCupAlerts, useCupPlay, useMyCups, type CupAlert, type CupReadyAlert } from './live';
import { openCup, openCups, useCupNav } from './nav';
import { PrizeBanner, PrizeChip } from './prize/bits';
import { cardPrize } from './prize/money';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';
import '../styles/cups.css';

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

/** a friend asks me into their cup: Join opens its page (a full or started cup's page offers Watch) */
function InvitePopup({ invite, source, onClose }: { invite: CupInviteEvent; source: CupsSource; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const join = async () => {
    setBusy(true);
    try {
      primeCup(source, await source.join(invite.code));
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not join the cup');
    }
    setBusy(false);
    openCup(invite.code);
    onClose();
  };
  return (
    <CupModal onClose={onClose}>
      <div className="cup-alert is-invite">
        <span className="cup-alert-rays" aria-hidden />
        <Trophy look="gold" size={72} glow />
        <h3 className="cup-alert-title">{`${invite.fromName} invited you`}</h3>
        <p className="cup-alert-cup">
          🏆 <b data-no-translate>{invite.name}</b>
        </p>
        <button className="btn primary block shine cup-alert-go" disabled={busy} onClick={() => void join()}>
          🏆 Join the cup
        </button>
        <button className="btn ghost block" onClick={onClose}>
          No thanks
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
  if (hidden) return null;
  if (busy) return <BusyPill alerts={ready} source={source} />;
  const popup = ready.filter((a) => !a.later && !onPage(a.ready.code));
  if (popup.length > 0) return <ReadyPopup alerts={popup} source={source} onLater={() => later(popup.map((a) => a.key))} />;
  const invite = alerts.filter((a): a is Extract<CupAlert, { kind: 'invite' }> => a.kind === 'invite' && !onPage(a.invite.code)).pop();
  return invite ? <InvitePopup key={invite.key} invite={invite.invite} source={source} onClose={() => dismiss(invite.key)} /> : null;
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

/** ready matches (alerts first, then my list) by deadline, then lobbies filling up */
function stripItems(cards: CupCard[], alerts: CupReadyAlert[]): StripItem[] {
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
    else if (c.status === 'lobby' && c.mine === 'lobby') items.push({ ...base, ready: false, line: `Lobby ${c.sides}/${c.maxSides}`, deadline: null });
  }
  return items.sort((a, b) => Number(b.ready) - Number(a.ready) || (a.deadline ?? Infinity) - (b.deadline ?? Infinity));
}

/** a guest from a cup link: the cup, who invited them, Log in (the code waits through log in or sign up) */
function GuestStrip({ source, onLogin, className }: { source: CupsSource; onLogin?: () => void; className?: string }) {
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
      <button type="button" className="cup-strip-item is-invite" onClick={onLogin}>
        <Trophy {...linkArt(card ?? {})} size={30} glow />
        <span className="cup-strip-text">
          <b data-no-translate>{card?.name ?? code}</b>
          <small>{nav.by ? `${nav.by} invited you` : "You're invited"}</small>
        </span>
        <span className="cup-strip-login">Log in to join</span>
      </button>
    </div>
  );
}

/** Home: "🏆 Diwali Cup · Final ready ⏱ 4:12 ▶" (or "Lobby 5/8 ›"), the most urgent first and +N for the rest */
export function CupHomeStrip({ onLogin, onBanner, className }: {
  onLogin?: () => void;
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
  if (!me) return nav.open && nav.fromLink && nav.code ? <GuestStrip source={source} onLogin={onLogin} className={className} /> : onBanner ? <PrizeBanner guest onOpen={onBanner} className={className} /> : null;
  const items = stripItems(data?.cups ?? [], readyAlerts(alerts, now));
  const top = items[0];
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
      {items.length > 1 && (
        <button type="button" className="cup-strip-more" aria-label={`${items.length - 1} more cups`} onClick={openCups}>
          {`+${items.length - 1}`}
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
