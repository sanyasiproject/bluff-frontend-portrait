// Dev only: the cups screens on fake data, no server.
// ?cupsPreview=home|create|lobby|timed|teams|open|opendone|visit|ko|ko4|league|groups|ipl|done|tiebreak|rests|match|over|busy|strip|link|ping|bracket|art|trophies
// link: a cup link opened without an account, &link=timed|open|teams|ko (started)|done (over)|full|missing|asleep, &typed=1 (a typed code: nobody invites), &u=ravi_07 (the reward line)
// trophies: the named cups in every tier (&size=, &shelf=1: the shelves, &pins=1: my pins; &sheet=1 / &profile=1: the trophy case)
// (tiebreak: a tie at a knockout cut being played again; rests: a finished 1v1 league ranked by points per game)
// (timed: a lobby with a start time; open / opendone: an open evening; visit: a friend's open cup I'm not in)
// match: &all=1 (everyone here), &teams=1 (2v2), &four=1 (a game of 4 I watch), &openCup=1 (an open cup's game), &hold=1 (the match is paused); match and over: &pairs=1 (the room plays Pair up)
// entry / entryjoin / entrydone: a cup that costs coins to join, one of a friend I'm not in, and a finished one. Any cup, link too: &entry=500 (everyone in it paid that), &coins=1200 (my coins)
// create: &entryMax=10000 (what the admin allows, so the entry box shows), with &entry= and &coins= too
// over: &next=series|champion|play|wait|out|four|boards|decider|open (&decided=1 is champion)
// busy: a game in progress with my ready match's pill over it (&confirm=1 taps it); strip: Home with the cups strip (&guest=1: a guest's cup link)
// ping: my lobby cup's page with "Ping me" (&install=1: an iPhone without the app); any: &alert=ready|many|invite|soon|meet|call, &offline=1
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError } from '../lib/api';
import { setMyCoins } from '../coins/wallet';
import type { CupCallEvent, CupInviteEvent, CupReadyEvent, CupSoonEvent, CupView, RoomView } from '../types';
import type { Auth } from '../useAuth';
import { CupAlerts } from './CupAlerts';
import { CupLanding } from './CupLanding';
import { CupMatchLobby } from './CupMatchLobby';
import { FIXTURES, KO, KO_HELD, LEAGUE, ME, OPEN, TIMED, fakeSource, matchRoom, overCase, withPaid, type OverCase } from './fixtures';
import { AppGameOver, CupPreviewHome, CupPreviewRoom, CupPreviewShell, CupPreviewTable, cupToast, useRoomBits } from './kit';
import { openCreate, openCup, openCups } from './nav';
import type { CupsSource } from './source';

// the screens other agents build load on their own, so a half-built one never blanks these previews
const CupsScreen = lazy(() => import('./CupsScreen').then((m) => ({ default: m.CupsScreen })));
const PreviewArt = lazy(() => import('./PreviewArt').then((m) => ({ default: m.PreviewArt })));
const BracketPreview = lazy(() => import('./hub/BracketPreview').then((m) => ({ default: m.BracketPreview })));
const TrophyPreview = lazy(() => import('./TrophyPreview').then((m) => ({ default: m.TrophyPreview })));

const q = new URLSearchParams(location.search);
const MODE = q.get('cupsPreview') || 'home';
const OVER: OverCase = q.has('decided') ? 'champion' : ((q.get('next') as OverCase | null) ?? 'series');

const READY: CupReadyEvent = { cupId: KO.id, code: KO.code, name: KO.settings.name, match: { id: 'm5', label: 'Semi-final 1', game: 'carrom' }, deadline: Date.now() + 4 * 60_000 + 12_000 };
const READY2: CupReadyEvent = { cupId: LEAGUE.id, code: LEAGUE.code, name: LEAGUE.settings.name, match: { id: 'm4', label: 'Matchday 4', game: 'ludo' }, deadline: Date.now() + 3 * 60_000 + 20_000 };
/** &entry=: what the cup shown costs to join, as everyone in it paid */
const ENTRY = Number(q.get('entry')) || 0;
const ASKED = ENTRY ? FIXTURES.entryjoin : FIXTURES.lobby;
const INVITE: CupInviteEvent = { cupId: ASKED.id, code: ASKED.code, name: ASKED.settings.name, fromId: 'u-priya', fromName: 'Priya', entry: ASKED.settings.entry };

const SOON: CupSoonEvent = { cupId: TIMED.id, code: TIMED.code, name: TIMED.settings.name, at: Date.now() + 14 * 60_000 + 30_000, open: false };
const MEET: CupSoonEvent = { cupId: OPEN.id, code: OPEN.code, name: OPEN.settings.name, at: Date.now(), open: true };
const CALL: CupCallEvent = { cupId: OPEN.id, code: OPEN.code, name: OPEN.settings.name, fromId: 'u-ravi', fromName: 'Ravi' };

/** my coins (&coins=): what I pay in goes off them; without it nothing is checked, as for a guest */
let coins = q.has('coins') ? Number(q.get('coins')) || 0 : null;
const pay = (n: number) => {
  if (coins !== null) setMyCoins((coins -= n));
};

/** the fake source (with this preview's own cup), plus ready or invite popups a moment after opening (&alert=; busy: ready) */
function previewSource(extra: CupView[]): CupsSource {
  const source = fakeSource(cupToast, extra, pay);
  const alert = MODE === 'busy' ? 'ready' : q.get('alert');
  const later = <T,>(events: T[], cb: (e: T) => void) => {
    const t = window.setTimeout(() => events.forEach(cb), 700);
    return () => window.clearTimeout(t);
  };
  return {
    ...source,
    onReady: alert === 'ready' || alert === 'many' ? (cb) => later(alert === 'many' ? [READY, READY2] : [READY], cb) : undefined,
    onInvited: alert === 'invite' ? (cb) => later([INVITE], cb) : undefined,
    onSoon: alert === 'soon' || alert === 'meet' ? (cb) => later([alert === 'soon' ? SOON : MEET], cb) : undefined,
    onCall: alert === 'call' ? (cb) => later([CALL], cb) : undefined,
  };
}

const LINK = q.get('link') ?? 'lobby';
/** link: nobody logged in, guest play off (as on the live site) */
const GUEST = { user: null, token: null, checking: false, accountsOn: true, guestsAllowed: false } as unknown as Auth;

/** link: the fake cards, plus the states a card can't show (no such cup, a full one, a server still waking up) */
function linkSource(source: CupsSource): CupsSource {
  return {
    ...source,
    card: async (code) => {
      if (LINK === 'missing') throw new ApiError(404, 'No cup with that code');
      if (LINK === 'asleep') throw new ApiError(0, 'No answer');
      const card = await source.card(code);
      return LINK === 'full' ? { ...card, sides: card.maxSides, prizeSides: card.maxSides } : card;
    },
  };
}

/** &pairs=1: the match room plays Pair up (each team on one seat) */
const withPairs = (view: RoomView): RoomView => (q.has('pairs') ? { ...view, config: { ...view.config, pairs: true } } : view);

/** the match room's lobby with the fake room's actions */
function MatchLobby({ view, source }: { view: RoomView; source: CupsSource }) {
  const room = useRoomBits();
  return room ? <CupMatchLobby view={view} actions={room.actions} source={source} /> : null;
}

/** busy: taps the pill once it's up (&confirm=1), to see the "Leave this game?" box */
function TapPill() {
  useEffect(() => {
    if (!q.has('confirm')) return;
    const t = window.setTimeout(() => document.querySelector<HTMLButtonElement>('.cup-busy')?.click(), 1500);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}

export function CupsPreview() {
  const over = useMemo(() => (MODE === 'over' ? overCase(OVER) : null), []);
  const shown = FIXTURES[MODE === 'link' ? LINK : MODE];
  const extra = over ? [over.cup] : MODE === 'match' && q.has('hold') ? [KO_HELD] : ENTRY && shown ? [withPaid(shown, ENTRY)] : [];
  const source = useMemo(() => previewSource(extra), []);
  const linked = useMemo(() => linkSource(source), [source]);
  // the screens route from the nav store: point it at the fixture
  useState(() => {
    pay(0);
    if (MODE === 'create') openCreate();
    else if (MODE === 'ping') openCup(FIXTURES.lobby.code);
    else if (MODE === 'strip' && q.has('guest')) openCup(KO.code, { login: true, by: 'Ravi' });
    else if (MODE === 'link') openCup((FIXTURES[LINK] ?? FIXTURES.lobby).code, { login: true, by: q.has('typed') ? null : 'Ravi' });
    else if (FIXTURES[MODE]) openCup(FIXTURES[MODE].code);
    else openCups();
  });
  let screen: ReactNode;
  let busy = false;
  if (MODE === 'match') {
    const view = withPairs(matchRoom(q.has('teams') ? 'teams' : q.has('four') ? 'four' : q.has('openCup') ? 'open' : q.has('all') ? 'all' : 'solo'));
    screen = (
      <CupPreviewRoom view={view}>
        <MatchLobby view={view} source={source} />
      </CupPreviewRoom>
    );
  } else if (over) {
    screen = (
      <CupPreviewRoom view={withPairs(over.view)}>
        <main className="cup-ml nt-night" aria-hidden />
        <AppGameOver view={withPairs(over.view)} />
      </CupPreviewRoom>
    );
  } else if (MODE === 'busy') {
    busy = true;
    screen = (
      <>
        <CupPreviewTable />
        <TapPill />
      </>
    );
  } else if (MODE === 'strip') screen = <CupPreviewHome />;
  else if (MODE === 'link') screen = <CupLanding source={linked} auth={GUEST} />;
  else if (MODE === 'art') screen = <PreviewArt />;
  else if (MODE === 'bracket') screen = <BracketPreview />;
  else if (MODE === 'trophies') screen = <TrophyPreview />;
  else screen = <CupsScreen source={source} />;
  return (
    <CupPreviewShell me={MODE === 'link' || (MODE === 'strip' && q.has('guest')) ? null : ME} source={source} online={!q.has('offline')} push={MODE === 'ping' ? (q.has('install') ? 'install' : 'off') : null}>
      <Suspense fallback={null}>{screen}</Suspense>
      <CupAlerts source={source} busy={busy} />
    </CupPreviewShell>
  );
}
