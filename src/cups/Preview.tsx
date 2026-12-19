// Dev only: the cups screens on fake data, no server.
// ?cupsPreview=home|create|lobby|teams|ko|ko4|league|groups|ipl|done|tiebreak|rests|match|over|busy|strip|ping|bracket|art|trophies
// trophies: the named cups in every tier (&size=, &shelf=1: the shelves, &pins=1: my pins; &sheet=1 / &profile=1: the trophy case)
// (tiebreak: a tie at a knockout cut being played again; rests: a finished 1v1 league ranked by points per game)
// match: &all=1 (everyone here), &teams=1 (2v2), &four=1 (a game of 4 I watch), &hold=1 (the match is paused); match and over: &pairs=1 (the room plays Pair up)
// over: &next=series|champion|play|wait|out|four|boards|decider (&decided=1 is champion)
// busy: a game in progress with my ready match's pill over it (&confirm=1 taps it); strip: Home with the cups strip (&guest=1: a guest's cup link)
// ping: my lobby cup's page with "Ping me" (&install=1: an iPhone without the app); any: &alert=ready|many|invite, &offline=1
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CupInviteEvent, CupReadyEvent, CupView, RoomView } from '../types';
import { CupAlerts } from './CupAlerts';
import { CupMatchLobby } from './CupMatchLobby';
import { FIXTURES, KO, KO_HELD, LEAGUE, ME, fakeSource, matchRoom, overCase, type OverCase } from './fixtures';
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
const INVITE: CupInviteEvent = { cupId: FIXTURES.lobby.id, code: FIXTURES.lobby.code, name: FIXTURES.lobby.settings.name, fromId: 'u-priya', fromName: 'Priya' };

/** the fake source (with this preview's own cup), plus ready or invite popups a moment after opening (&alert=; busy: ready) */
function previewSource(extra: CupView[]): CupsSource {
  const source = fakeSource(cupToast, extra);
  const alert = MODE === 'busy' ? 'ready' : q.get('alert');
  const later = <T,>(events: T[], cb: (e: T) => void) => {
    const t = window.setTimeout(() => events.forEach(cb), 700);
    return () => window.clearTimeout(t);
  };
  return {
    ...source,
    onReady: alert === 'ready' || alert === 'many' ? (cb) => later(alert === 'many' ? [READY, READY2] : [READY], cb) : undefined,
    onInvited: alert === 'invite' ? (cb) => later([INVITE], cb) : undefined,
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
  const extra = over ? [over.cup] : MODE === 'match' && q.has('hold') ? [KO_HELD] : [];
  const source = useMemo(() => previewSource(extra), []);
  // the screens route from the nav store: point it at the fixture
  useState(() => {
    if (MODE === 'create') openCreate();
    else if (MODE === 'ping') openCup(FIXTURES.lobby.code);
    else if (MODE === 'strip' && q.has('guest')) openCup(KO.code, { login: true, by: 'Ravi' });
    else if (FIXTURES[MODE]) openCup(FIXTURES[MODE].code);
    else openCups();
  });
  let screen: ReactNode;
  let busy = false;
  if (MODE === 'match') {
    const view = withPairs(matchRoom(q.has('teams') ? 'teams' : q.has('four') ? 'four' : q.has('all') ? 'all' : 'solo'));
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
  else if (MODE === 'art') screen = <PreviewArt />;
  else if (MODE === 'bracket') screen = <BracketPreview />;
  else if (MODE === 'trophies') screen = <TrophyPreview />;
  else screen = <CupsScreen source={source} />;
  return (
    <CupPreviewShell me={MODE === 'strip' && q.has('guest') ? null : ME} source={source} online={!q.has('offline')} push={MODE === 'ping' ? (q.has('install') ? 'install' : 'off') : null}>
      <Suspense fallback={null}>{screen}</Suspense>
      <CupAlerts source={source} busy={busy} />
    </CupPreviewShell>
  );
}
