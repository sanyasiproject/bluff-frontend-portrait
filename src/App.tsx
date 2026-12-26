import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Flyers } from './components/Flyers';
import { FriendOnline } from './components/FriendOnline';
import { FunLayer } from './fun/FunLayer';
import { Home } from './components/Home';
import { BonusPopup, InvitePopup } from './components/Popups';
import { GiftPopup } from './components/GiftPopup';
import { Reactions } from './components/Reactions';
import { ShopFx } from './components/ShopFx';
import { LiveVoiceSync } from './components/LiveVoice';
import { useFriendSpinNews } from './bring/BringStrip';
import { CupVoiceSync } from './cups/voice/follow';
import { JoinAsks } from './components/JoinAsks';
import { Splash } from './components/Splash';
import { CrashProbe, ErrorBoundary, LostGameCard } from './components/ErrorBoundary';
import { ConnOverlay, SeatHeld } from './components/Reconnecting';
import { Toasts } from './components/Toasts';
import { AdminWatchBar } from './components/AdminWatchBar';
import { clearInvite } from './lib/invite';
import { useLook } from './lib/look';
import { autoPush } from './lib/push';
import { loadName, loadTabSession } from './lib/storage';
import { noteLastPlayed } from './lib/gamePick';
import { GAME_UI } from './games/registry';
import { prefetchGame, useIdlePrefetch } from './games/prefetch';
import { isPlugged } from './types';
import { pairTagOf, rememberNames, seatedIn, selfLevelOf, tableViewOf } from './lib/seats';
import { startCost } from './coins/prices';
import { RescueCard } from './coins/Rescue';
import { useAuth } from './useAuth';
import { useBluff } from './useBluff';
import { useSendLudoLook } from './games/ludo/looks';
import { useSendGameLooks } from './lib/gameLooks';
import { LookUnlocks } from './components/LookUnlocks';
import { busyAuth, HOME_BUSY } from './components/homeBusy';
import { LazyAdminPanel, LazyCrazy7Table, LazyCupLanding, LazyCupsScreen, LazyLobby, LazyRangTable, LazyTable, prefetchScreens } from './lazyScreens';
import { syncStatusBar } from './lib/statusBar';
import { RoomVoteContext, VoteBanner } from './components/RemoveVote';
import { lazyRetry } from './lib/lazyRetry';
import { wasOpen } from './offline/save';
import { CupAlerts } from './cups/CupAlerts';
import { CupMatchLobby } from './cups/CupMatchLobby';
import { useLiveCups } from './cups/kit';
import { closeCups, openCups, useCupNav } from './cups/nav';

// 📴 offline pass-and-play on one phone, no server needed
const OfflineApp = lazyRetry(() => import('./offline/OfflineApp').then((m) => ({ default: m.OfflineApp })));

// dev only: ?ludoPreview=1 shows a local Ludo game with bots, no server needed
const LudoPreview = import.meta.env.DEV ? lazy(() => import('./games/ludo/Preview').then((m) => ({ default: m.LudoPreview }))) : null;
const ludoPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('ludoPreview');
// dev only: ?snakesPreview=1 / ?rmcsPreview=1 (or =over) show those tables locally with bots
const SnakesPreview = import.meta.env.DEV ? lazy(() => import('./games/snakes/Preview').then((m) => ({ default: m.SnakesPreview }))) : null;
const RmcsPreview = import.meta.env.DEV ? lazy(() => import('./games/rmcs/Preview').then((m) => ({ default: m.RmcsPreview }))) : null;
const snakesPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('snakesPreview');
const rmcsPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('rmcsPreview');
// dev only: ?fruitPreview=1 / ?spikesPreview=1 (or =over) play the arcade games locally with bots
const FruitPreview = import.meta.env.DEV ? lazy(() => import('./games/fruit/Preview').then((m) => ({ default: m.FruitPreview }))) : null;
const SpikesPreview = import.meta.env.DEV ? lazy(() => import('./games/spikes/Preview').then((m) => ({ default: m.SpikesPreview }))) : null;
const fruitPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('fruitPreview');
const spikesPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('spikesPreview');
// dev only: ?dartsPreview=1 / ?dotsPreview=1 / ?colorwarPreview=1 (or =over) play those tables locally with bots
const DartsPreview = import.meta.env.DEV ? lazy(() => import('./games/darts/Preview').then((m) => ({ default: m.DartsPreview }))) : null;
const DotsPreview = import.meta.env.DEV ? lazy(() => import('./games/dots/Preview').then((m) => ({ default: m.DotsPreview }))) : null;
const ColorWarPreview = import.meta.env.DEV ? lazy(() => import('./games/colorwar/Preview').then((m) => ({ default: m.ColorWarPreview }))) : null;
const partyPreview = import.meta.env.DEV ? (['darts', 'dots', 'colorwar'] as const).find((k) => new URLSearchParams(location.search).has(`${k}Preview`)) : undefined;
// dev only: ?lobbyPreview=player|watch shows the lobby as a non-host, no server (components/LobbyPreview.tsx)
const LobbyPreview = import.meta.env.DEV ? lazy(() => import('./components/LobbyPreview').then((m) => ({ default: m.LobbyPreview }))) : null;
const lobbyPreview = import.meta.env.DEV ? new URLSearchParams(location.search).get('lobbyPreview') : null;
// dev only: ?supportPreview=card|limit|asked|forgot|player|admin shows the password ask and support chats on made-up data
const SupportPreview = import.meta.env.DEV ? lazy(() => import('./components/SupportPreview').then((m) => ({ default: m.SupportPreview }))) : null;
const supportPreview = import.meta.env.DEV ? new URLSearchParams(location.search).get('supportPreview') : null;
// dev only: ?art=1 shows the night-theme art gallery
const ArtGallery = import.meta.env.DEV ? lazy(() => import('./art/ArtGallery').then((m) => ({ default: m.ArtGallery }))) : null;
const artGallery = import.meta.env.DEV && new URLSearchParams(location.search).has('art');
// dev only: ?chessPreview=1 (or =over, =watch, =lobby, =analysis, =profile) shows chess locally against a bot
const ChessPreview = import.meta.env.DEV ? lazy(() => import('./games/chess/Preview').then((m) => ({ default: m.ChessPreview }))) : null;
const chessPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('chessPreview');
// the preview's settings, read now: the app may tidy the address bar before the preview chunk loads
const chessPreviewQuery = import.meta.env.DEV ? location.search : '';
// dev only: ?carromPreview=1 / ?bombPreview=1 / ?seabattlePreview=1 / ?sprintPreview=1 (or =over) play those tables locally with bots
const N3_PREVIEWS = import.meta.env.DEV
  ? {
      carrom: lazy(() => import('./games/carrom/Preview').then((m) => ({ default: m.CarromPreview }))),
      bomb: lazy(() => import('./games/bomb/Preview').then((m) => ({ default: m.BombPreview }))),
      seabattle: lazy(() => import('./games/seabattle/Preview').then((m) => ({ default: m.SeaPreview }))),
      sprint: lazy(() => import('./games/sprint/Preview').then((m) => ({ default: m.SprintPreview }))),
    }
  : null;
const n3Preview = import.meta.env.DEV ? (['carrom', 'bomb', 'seabattle', 'sprint'] as const).find((k) => new URLSearchParams(location.search).has(`${k}Preview`)) : undefined;
// read now: the app may tidy the address bar before the preview chunk loads
const n3Query = import.meta.env.DEV ? location.search : '';
// dev only: ?gomokuPreview=1 / ?ultimatePreview=1 / ?wordhuntPreview=1 (or =over) play those tables locally with bots
const G7_PREVIEWS = import.meta.env.DEV
  ? {
      gomoku: lazy(() => import('./games/gomoku/Preview').then((m) => ({ default: m.GomokuPreview }))),
      ultimate: lazy(() => import('./games/uttt/Preview').then((m) => ({ default: m.UtttPreview }))),
      wordhunt: lazy(() => import('./games/wordhunt/Preview').then((m) => ({ default: m.WordHuntPreview }))),
    }
  : null;
const g7Preview = import.meta.env.DEV ? (['gomoku', 'ultimate', 'wordhunt'] as const).find((k) => new URLSearchParams(location.search).has(`${k}Preview`)) : undefined;
// dev only: ?gotiPreview=1|cap|king|mid|over / ?navaPreview=1|mid|fly|take|over play those tables locally with a bot (=looks: every piece design)
const B2_PREVIEWS = import.meta.env.DEV ? { goti: lazy(() => import('./games/goti/Preview').then((m) => ({ default: m.GotiPreview }))), nava: lazy(() => import('./games/nava/Preview').then((m) => ({ default: m.NavaPreview }))) } : null;
const b2Preview = import.meta.env.DEV ? (['goti', 'nava'] as const).find((k) => new URLSearchParams(location.search).has(`${k}Preview`)) : undefined;
// dev only: ?learnPreview=barsaat (&c=2&s=1&still: that case and step, standing still) shows a game's "See how to play"
const LearnPreview = import.meta.env.DEV ? lazy(() => import('./learn/preview').then((m) => ({ default: m.LearnPreview }))) : null;
const learnPreview = import.meta.env.DEV && new URLSearchParams(location.search).has('learnPreview');
// dev only: ?homePreview=1 skips the intro, to see Home without a server
const homePreview = import.meta.env.DEV && new URLSearchParams(location.search).has('homePreview');
// dev only: ?cupsPreview=home|create|lobby|ko|match|over|busy|… shows the cups screens on fake data (every mode: cups/Preview.tsx)
const CupsPreview = import.meta.env.DEV ? lazy(() => import('./cups/Preview').then((m) => ({ default: m.CupsPreview }))) : null;
const cupsPreview = import.meta.env.DEV ? new URLSearchParams(location.search).get('cupsPreview') : null;

/** the longest the intro waits for the seat in a room to come back; then Home shows, with Rejoin */
const SEAT_WAIT_MS = 15_000;

export default function App() {
  const { status, connectionId, view, notes, reactions, bubbles, flyers, invites, replaced, pendingWatch, nudged, rejoining, lost, pinAsk, actions } = useBluff();
  // shared seats: tables play for my side's seat (meId = view.seatId) and keep me as selfId; the lobby and room chrome get the room's view
  const tableView = useMemo(() => {
    if (!view) return null;
    // own names from the lobby, so a game can say "You & Asha"
    rememberNames(view);
    return tableViewOf(view);
  }, [view]);
  const auth = useAuth();
  // the table theme and card back this player picked
  useLook(auth);
  // my Ludo gotis, dice and board go to the room so everyone sees them
  useSendLudoLook(view, connectionId, actions.ludoLook);
  // my looks for every other game go to the room the same way, while I'm seated
  const seatedHere = !!view && seatedIn(view);
  const myRoomLevel = (view && selfLevelOf(view)) ?? 1;
  useSendGameLooks(view && seatedHere ? `${view.code}:${connectionId ?? ''}` : null, myRoomLevel, actions.gameLooks);
  const [adminOpen, setAdminOpen] = useState(false);
  // the offline screen; it opens again if the app was closed on it
  const [offline, setOffline] = useState<{ resume: boolean } | null>(() => (wasOpen() ? { resume: true } : null));
  const [offlinePlaying, setOfflinePlaying] = useState(false);
  // the intro stays until the server first answers and a saved login is checked, and at least a moment
  const [booted, setBooted] = useState(false);
  const [introShown, setIntroShown] = useState(false);
  const inRoom = view !== null;
  const { refresh } = auth;
  const settled = view?.coinResults != null;
  // cups live outside rooms: their screens show whenever no room is open (logged-in players only)
  const cups = useLiveCups(auth, actions);
  const cupNav = useCupNav();
  useFriendSpinNews(auth);
  const cupsOpen = cupNav.open && auth.user !== null;
  // a cup link opened without an account: the cup itself first, the account after Join
  const cupLink = cupNav.open && cupNav.fromLink && !cupNav.hold && auth.user === null && !auth.checking;

  useEffect(() => {
    const t = setTimeout(() => setIntroShown(true), 900);
    return () => clearTimeout(t);
  }, []);

  // Home shows right after the intro; a sleeping server only holds it while it is already answering a saved login
  // with a seat to come back to (after a reload, or just over from the other app) it also stays until the server has answered about it
  const [seatRoom] = useState(() => loadTabSession()?.code ?? null);
  const [seatLate, setSeatLate] = useState(false);
  const seatDue = seatRoom !== null && !inRoom && !seatLate && (status === 'online' ? rejoining : navigator.onLine);
  useEffect(() => {
    const t = setTimeout(() => setSeatLate(true), SEAT_WAIT_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (introShown && !seatDue && (status !== 'online' || !auth.checking)) setBooted(true);
  }, [status, auth.checking, introShown, seatDue]);

  // once inside a room the invite link has done its job
  useEffect(() => {
    if (inRoom) clearInvite();
  }, [inRoom]);

  // invite notifications are on by default: a phone that already allows them is signed up without asking
  const userId = auth.user?.id ?? null;
  useEffect(() => {
    if (userId && auth.pushInvites === true) void autoPush(auth.token, userId);
  }, [userId, auth.pushInvites, auth.token]);

  // coins and stats change when a game is settled; show the new numbers
  useEffect(() => {
    if (settled) void refresh();
  }, [settled, refresh]);
  // a game's price and stake leave the account as it starts; a stopped one can give them back, once the server saved it
  const paidGame = view?.phase === 'playing' && startCost(view) > 0;
  useEffect(() => {
    if (!paidGame) return;
    void refresh();
    return () => void window.setTimeout(() => void refresh(), 2500);
  }, [paidGame, refresh]);

  // the home grid remembers the games played on this phone
  const playingGame = view?.phase === 'playing' ? view.config.game : null;
  useEffect(() => {
    if (playingGame) noteLastPlayed(playingGame);
  }, [playingGame]);

  // shared seats: once per game, who plays my side with me
  const pairTag = view?.phase === 'playing' ? pairTagOf(view) : null;
  const pairShown = useRef<string | null>(null);
  const pairKey = pairTag && view ? `${view.code}:${view.config.game}` : null;
  useEffect(() => {
    if (!pairKey || !pairTag || pairShown.current === pairKey) return;
    pairShown.current = pairKey;
    actions.toast(`${pairTag} · either of you can move`);
  }, [pairKey, pairTag]);

  // the room's game (and each host change) starts downloading its table at once; home fetches likely ones when idle
  const roomGame = view?.config.game ?? null;
  useEffect(() => prefetchGame(roomGame), [roomGame]);
  const serverUp = status === 'online';
  useIdlePrefetch(booted && !view && serverUp, auth.user?.stats);
  // the lobby, tables and profile download in the background once Home is up
  // (only with the server up: offline those files can't come, and a failed one would reload the app)
  useEffect(() => {
    if (!booted || !serverUp) return;
    const t = window.setTimeout(prefetchScreens, 2500);
    return () => window.clearTimeout(t);
  }, [booted, serverUp]);

  // night lobby look on the hub screens; the lobby keeps the player's felt with night chrome; tables keep theirs
  const offlineUi = offline && !view ? (offlinePlaying ? 'table' : 'night') : null;
  const ui = lobbyPreview ? 'lobby' : supportPreview ? 'night' : offlineUi === 'table' ? null : offlineUi ? 'night' : (ludoPreview || snakesPreview || rmcsPreview || fruitPreview || spikesPreview || partyPreview || chessPreview || n3Preview || g7Preview || b2Preview || cupsPreview === 'busy') && !artGallery ? null : !view || replaced ? 'night' : view.phase === 'lobby' ? 'lobby' : null;
  useEffect(() => {
    const root = document.documentElement;
    if (ui) root.dataset.ui = ui;
    else delete root.dataset.ui;
    syncStatusBar();
  }, [ui]);

  let screen;
  if (supportPreview && SupportPreview) {
    screen = (
      <Suspense fallback={null}>
        <SupportPreview auth={auth} mode={supportPreview} />
      </Suspense>
    );
  } else if (lobbyPreview && LobbyPreview) {
    screen = (
      <Suspense fallback={null}>
        <LobbyPreview auth={auth} mode={lobbyPreview} />
      </Suspense>
    );
  } else if (artGallery && ArtGallery) {
    screen = (
      <Suspense fallback={null}>
        <ArtGallery />
      </Suspense>
    );
  } else if (b2Preview && B2_PREVIEWS) {
    const Preview = B2_PREVIEWS[b2Preview];
    screen = (
      <Suspense fallback={null}>
        <Preview />
      </Suspense>
    );
  } else if (g7Preview && G7_PREVIEWS) {
    const Preview = G7_PREVIEWS[g7Preview];
    screen = (
      <Suspense fallback={null}>
        <Preview auth={auth} query={n3Query} />
      </Suspense>
    );
  } else if (n3Preview && N3_PREVIEWS) {
    const Preview = N3_PREVIEWS[n3Preview];
    screen = (
      <Suspense fallback={null}>
        <Preview auth={auth} query={n3Query} />
      </Suspense>
    );
  } else if (chessPreview && ChessPreview) {
    screen = (
      <Suspense fallback={null}>
        <ChessPreview auth={auth} query={chessPreviewQuery} />
      </Suspense>
    );
  } else if (snakesPreview && SnakesPreview) {
    screen = (
      <Suspense fallback={null}>
        <SnakesPreview auth={auth} />
      </Suspense>
    );
  } else if (rmcsPreview && RmcsPreview) {
    screen = (
      <Suspense fallback={null}>
        <RmcsPreview auth={auth} />
      </Suspense>
    );
  } else if (fruitPreview && FruitPreview) {
    screen = (
      <Suspense fallback={null}>
        <FruitPreview auth={auth} />
      </Suspense>
    );
  } else if (spikesPreview && SpikesPreview) {
    screen = (
      <Suspense fallback={null}>
        <SpikesPreview auth={auth} />
      </Suspense>
    );
  } else if (partyPreview && DartsPreview && DotsPreview && ColorWarPreview) {
    const Preview = partyPreview === 'darts' ? DartsPreview : partyPreview === 'dots' ? DotsPreview : ColorWarPreview;
    screen = (
      <Suspense fallback={null}>
        <Preview auth={auth} />
      </Suspense>
    );
  } else if (ludoPreview && LudoPreview) {
    screen = (
      <Suspense fallback={null}>
        <LudoPreview auth={auth} />
      </Suspense>
    );
  } else if (learnPreview && LearnPreview) {
    screen = (
      <Suspense fallback={null}>
        <LearnPreview />
      </Suspense>
    );
  } else if (cupsPreview !== null && CupsPreview) {
    screen = (
      <Suspense fallback={null}>
        <CupsPreview />
      </Suspense>
    );
  } else if (!booted && !replaced && !homePreview) {
    screen = <Splash status={status} line={seatRoom ? `Taking your seat in room ${seatRoom}…` : undefined} />;
  } else if (replaced) {
    screen = (
      <main className="screen center-screen">
        <h2>Opened somewhere else</h2>
        <p className="muted">This game is now open in another tab or phone.</p>
        <button className="btn primary" onClick={actions.reclaim}>
          Play here instead
        </button>
      </main>
    );
  } else if (lost && !view) {
    screen = <LostGameCard priced={lost.priced} onHome={actions.clearLost} />;
  } else if (offline && !view) {
    screen = (
      <OfflineApp
        auth={auth}
        resume={offline.resume}
        onPlaying={setOfflinePlaying}
        onExit={() => {
          setOffline(null);
          setOfflinePlaying(false);
        }}
      />
    );
  } else if (!view && adminOpen && auth.user?.role === 'admin') {
    screen = <LazyAdminPanel auth={auth} onBack={() => setAdminOpen(false)} onWatch={(code) => actions.adminWatch(code, auth.user?.displayName ?? 'Admin')} />;
  } else if (!view && cupsOpen) {
    screen = <LazyCupsScreen source={cups} />;
  } else if (!view && cupLink) {
    screen = <LazyCupLanding source={cups} auth={auth} />;
  } else if (!view) {
    screen = (
      <Home
        status={status}
        connectionId={connectionId}
        actions={actions}
        auth={HOME_BUSY ? busyAuth(auth) : auth}
        onOpenAdmin={() => setAdminOpen(true)}
        pendingWatch={pendingWatch}
        onOffline={(resume) => setOffline({ resume })}
        pinAsk={pinAsk}
        onCups={openCups}
      />
    );
  } else if (view.phase === 'lobby' && view.cupMatch) {
    // a cup match room: who's expected and the countdown, no room settings
    screen = <CupMatchLobby view={view} actions={actions} source={cups} />;
  } else if (view.phase === 'lobby') {
    screen = <LazyLobby view={view} actions={actions} auth={auth} nudged={nudged} />;
  } else if (isPlugged(view.config.game)) {
    // registry games (Ludo and every game after it) draw their own table
    const { Table: GameTable } = GAME_UI[view.config.game];
    screen = (
      <Suspense fallback={<main className="screen center-screen">Setting up the board…</main>}>
        <GameTable view={tableView ?? view} actions={actions} bubbles={bubbles} auth={auth} />
      </Suspense>
    );
  } else if (view.config.game === 'rang') {
    screen = <LazyRangTable view={tableView ?? view} actions={actions} bubbles={bubbles} auth={auth} />;
  } else if (view.config.game === 'crazy7') {
    screen = <LazyCrazy7Table view={tableView ?? view} actions={actions} bubbles={bubbles} auth={auth} />;
  } else {
    screen = <LazyTable view={tableView ?? view} actions={actions} bubbles={bubbles} auth={auth} />;
  }

  // a new screen or room clears a shown error
  const screenKey = !view ? (offline ? 'offline' : adminOpen ? 'admin' : cupsOpen ? 'cups' : cupLink ? 'cuplink' : 'home') : `${view.code}:${view.phase === 'lobby' ? 'lobby' : view.config.game}`;
  // every screen change (Home ↔ lobby ↔ game) starts at the top: the old screen's scroll must not carry over
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screenKey]);
  const invite = invites[invites.length - 1];
  const seatedInGame = view?.phase === 'playing' && seatedIn(view);

  return (
    <RoomVoteContext.Provider value={view && !replaced ? { view, actions } : null}>
      {/* an admin who opened this room from the Admin section: hidden or shown, on top of every room screen */}
      {view?.adminWatch && !replaced && <AdminWatchBar view={view} actions={actions} />}
      {/* lazy screens show the night background with a short line while their chunk arrives */}
      <ErrorBoundary where={screenKey} resetKey={screenKey} onHome={view ? actions.goHome : () => (setAdminOpen(false), closeCups())}>
        <Suspense fallback={<main className="screen center-screen screen-loading">Loading…</main>}>{screen}</Suspense>
        {import.meta.env.DEV && <CrashProbe tick={view} />}
      </ErrorBoundary>
      {/* shop win bursts and entry flashes, for both games and the lobby */}
      <ShopFx view={replaced ? null : tableView} />
      {tableView && !replaced && (status !== 'online' || rejoining) && <ConnOverlay view={tableView} />}
      {tableView && !replaced && status === 'online' && <SeatHeld view={tableView} />}
      {/* a remove vote running in my room */}
      {view && !replaced && <VoteBanner view={view} actions={actions} />}
      <Toasts notes={notes} />
      <Reactions items={reactions} />
      <LiveVoiceSync view={replaced ? null : view} />
      <CupVoiceSync roomCup={replaced ? null : (view?.cupMatch?.cupId ?? null)} />
      {/* people asking me to let them in, top right on any screen */}
      <JoinAsks view={replaced ? null : view} onAnswer={actions.admit} />
      <Flyers items={flyers} onDone={actions.dropFlyer} />
      <FunLayer />
      <FriendOnline auth={auth} inLobby={view?.phase === 'lobby'} onInvite={actions.invite} />
      {invite && (
        <InvitePopup
          invite={invite}
          inGame={seatedInGame}
          onJoin={() => void actions.acceptInvite(invite, auth.user?.displayName ?? loadName())}
          onIgnore={() => actions.dismissInvite(invite.key)}
        />
      )}
      {/* cups: my match is ready (a pill over the table while I'm playing), a friend's cup invite; held back while another popup is up */}
      {auth.user && !replaced && <CupAlerts source={cups} busy={seatedInGame} hidden={!!invite || auth.bonus > 0} />}
      {auth.bonus > 0 && !invite && <BonusPopup amount={auth.bonus} streak={auth.user?.loginStreak} onClose={auth.clearBonus} />}
      {/* admin gifts after the daily bonus popup */}
      {auth.gifts.length > 0 && auth.bonus === 0 && !invite && <GiftPopup gifts={auth.gifts} onClose={auth.clearGifts} />}
      {auth.rescue && auth.bonus === 0 && auth.gifts.length === 0 && !invite && <RescueCard paid={auth.rescue} onDone={auth.clearRescue} />}
      {/* new looks after a level-up: on Home or in the lobby only, after the other popups */}
      <LookUnlocks auth={auth} ready={booted && !replaced && !invite && auth.bonus === 0 && auth.gifts.length === 0 && (view ? view.phase === 'lobby' : !offline && !adminOpen && !cupsOpen)} />
    </RoomVoteContext.Provider>
  );
}
