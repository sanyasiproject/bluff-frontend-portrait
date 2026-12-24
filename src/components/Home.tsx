import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { clearInvite, inviteCode, invitePin } from '../lib/invite';
import { PinSheet } from './PinSheet';
import { loadName, loadSavedSession, loadTabSession } from '../lib/storage';
import { OpenOther } from '../handoff/OpenOther';
import type { Auth } from '../useAuth';
import type { Actions, ConnStatus, PendingWatch, PinAsk } from '../useBluff';
import { AccountCorner } from './AccountCorner';
import { AccountSheet } from './AccountSheet';
import { InstallCard } from './InstallCard';
import { LeagueButton } from './LeaguePage';
import { MissionsButton } from './MissionsPage';
import { ShopButton } from './ShopPage';
import { SeasonPassHomeButton } from './SeasonPassPage';
import { NotifyCard } from './NotifyCard';
import { HomeNameCard } from './NameCard';
import { OnlineFriends } from './OnlineFriends';
import { LangToggle } from './LangToggle';
import { SpinButton } from './DailyCard';
import { LessonChooser } from './tutorial/LessonOffer';
import { LazyTutorialPage } from '../lazyScreens';
import { markTutorialSeen } from '../lib/tutorial';
import { cx } from '../lib/cards';
import { gameInfo, type GameKind } from '../types';
import { FeaturedGame, GameHub, featuredKind } from './GameHub';
import { BaithakLogo, BaithakWordmark } from '../art/BaithakLogo';
import { APP_FULL_NAME } from '../art/appVariant';
import { Icon } from '../art/icons';
import { setPendingGame } from '../lib/gamePick';
import { reducedMotion } from '../lib/motion';
import { loadGame } from '../offline/save';
import { activeBanner, gameOpen, useAppSettings } from '../lib/appSettings';
import { PriceBox } from '../coins/PriceTag';
import { AppBannerBar, MaintenanceCard } from './HomeNotices';
import { BannerSpotlight } from './BannerSpotlight';
import { SeasonStrip } from './SeasonStrip';
import { BringStrip, useBringLine } from '../bring/BringStrip';
import { CupHomeStrip } from '../cups/CupAlerts';
import { cupsSource } from '../cups/kit';
import { useCupBadge } from '../cups/live';
import { openCup } from '../cups/nav';
import { TOP_PRIZE } from '../cups/prize/money';
import { formatCoins } from '../lib/coins';
import { Trophy } from '../cups/Trophy';

interface HomeProps {
  status: ConnStatus;
  connectionId: string | null;
  actions: Actions;
  auth: Auth;
  onOpenAdmin: () => void;
  /** asked to watch a game in progress; waiting for the host */
  pendingWatch: PendingWatch | null;
  /** opens 📴 Play offline; resume: straight back into the saved game */
  onOffline: (resume: boolean) => void;
  /** a locked room asked for its PIN */
  pinAsk?: PinAsk | null;
  /** opens the 🏆 Cups screens (logged-in players) */
  onCups?: () => void;
}

/** 🏆 Cups dock tile: wide and gold, so it stands out; the pill counts my matches ready to play */
function CupsButton({ onOpen }: { onOpen: () => void }) {
  const ready = useCupBadge(cupsSource());
  return (
    <button className={cx('panel missions-entry cups-entry cups-hero-tile', ready > 0 && 'is-ready')} aria-label={ready > 0 ? `Cups, ${ready} ready to play` : 'Cups'} onClick={onOpen}>
      <span className="cups-tile-art" aria-hidden>
        <Trophy look="gold" size={44} glow shine />
      </span>
      <span className="cups-tile-text">
        <b className="cups-tile-name">Cups</b>
        <small className="cups-tile-line">{ready > 0 ? `▶ ${ready} ready to play` : `Win up to ${formatCoins(TOP_PRIZE)} coins`}</small>
      </span>
      <span className="cups-tile-badge">{ready > 0 ? ready : 'NEW'}</span>
    </button>
  );
}

/** guests: the same tile, locked; it opens Log in */
function CupsGuestButton({ onLogin }: { onLogin: () => void }) {
  return (
    <button className="panel missions-entry cups-entry cups-hero-tile" onClick={onLogin}>
      <span className="cups-tile-art" aria-hidden>
        <Trophy look="gold" size={44} glow shine />
      </span>
      <span className="cups-tile-text">
        <b className="cups-tile-name">Cups</b>
        <small className="cups-tile-line">{`🔒 Win up to ${formatCoins(TOP_PRIZE)} coins`}</small>
      </span>
      <span className="cups-tile-badge">NEW</span>
    </button>
  );
}

/** the phone's own network state (no Wi-Fi or data at all) */
function useNetOnline(): boolean {
  const [on, setOn] = useState(() => navigator.onLine !== false);
  useEffect(() => {
    const up = () => setOn(true);
    const down = () => setOn(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return on;
}

export function Home({ status, connectionId, actions, auth, onOpenAdmin, pendingWatch, onOffline, pinAsk = null, onCups }: HomeProps) {
  const [name, setName] = useState(loadName);
  const [code, setCode] = useState('');
  const [invite, setInvite] = useState(inviteCode);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [accountSheet, setAccountSheet] = useState<'login' | 'register' | null>(null);
  // a guest who tapped Cups lands on Cups once logged in
  const [cupsAfterLogin, setCupsAfterLogin] = useState(false);
  /** How to play: choosing a lesson, then the lesson itself */
  const [chooser, setChooser] = useState(false);
  const [lesson, setLesson] = useState<GameKind | null>(null);
  /** the game tile picked: the next room I create starts in it */
  const [picked, setPicked] = useState<GameKind | null>(null);
  const createRef = useRef<HTMLElement>(null);
  // a friend's link: the gift waiting for a sign-up or a first full game takes the prize banner's place
  const bring = useBringLine(auth);
  const autoJoin = useRef<{ connectionId: string | null; tries: number }>({ connectionId: null, tries: 0 });
  const saved = loadSavedSession();
  // remote switches: hidden games, NEW badges, the banner and maintenance
  const settings = useAppSettings();
  const maint = settings?.maintenance.on === true;
  // the banner's first game: a favourite, else a new game
  const featured = useMemo(() => featuredKind(settings, auth.user), [settings, auth.user]);
  const online = status === 'online';
  const netOnline = useNetOnline();
  const [offlineSaved] = useState(() => loadGame());
  // logged-in players always play under their account name
  const playName = auth.user?.displayName ?? name.trim();

  useEffect(() => {
    if (!cupsAfterLogin) return;
    if (auth.user) {
      setCupsAfterLogin(false);
      onCups?.();
    } else if (!accountSheet) setCupsAfterLogin(false);
  }, [cupsAfterLogin, auth.user, accountSheet, onCups]);

  // a sleeping free server needs up to a minute to wake up
  useEffect(() => {
    if (online) return;
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, [online]);

  const pickGame = (kind: GameKind) => {
    setPicked(kind);
    setPendingGame(kind);
    createRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
  };

  // guest play is off: a guest's tap on a game asks for an account; the game stays picked for their first room
  const pickLocked = (kind: GameKind) => {
    setPicked(kind);
    setPendingGame(kind);
    setAccountSheet('register');
  };

  // once in and past the daily bonus, the game a guest tapped is on screen with its Create button
  const settled = !!auth.user && auth.bonus === 0;
  useEffect(() => {
    if (!settled || !picked) return;
    // after a closing popup has put the page back where it was (lib/back.ts)
    const t = setTimeout(() => createRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' }), 250);
    return () => clearTimeout(t);
  }, [settled]);

  const go = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  // invite link: take back this phone's seat if it has one, otherwise join with the saved name.
  // One try per fresh connection (max 2), so a drop right after connecting gets a second go.
  useEffect(() => {
    const auto = autoJoin.current;
    if (!invite || !online || !connectionId || auth.checking || auto.connectionId === connectionId || auto.tries >= 2) return;
    auto.connectionId = connectionId;
    auto.tries++;
    if (loadTabSession()?.code === invite) return; // useBluff already rejoins this tab's seat
    void go(async () => {
      if (saved?.code === invite && (await actions.rejoinSaved()) !== null) return;
      // guests can't join while guest play is off; the home screen asks them to log in
      if (playName && !locked && !maint) await actions.join(invite, playName, invitePin() ?? undefined);
    });
  }, [invite, online, connectionId, auth.checking]);

  const nameField = auth.user ? (
    <p className="playing-as">
      Playing as <b data-no-translate>{auth.user.displayName}</b>
    </p>
  ) : (
    <>
      <label className="label" htmlFor="name">
        Your name
      </label>
      <input
        id="name"
        className="input"
        maxLength={16}
        value={name}
        placeholder="e.g. Ravi"
        autoComplete="nickname"
        enterKeyHint="done"
        onChange={(e) => setName(e.target.value)}
      />
    </>
  );

  // an admin turned guest play off: guests must log in before they can create or join a room
  const locked = !auth.user && auth.accountsOn === true && !auth.guestsAllowed && !auth.checking;

  const guestHint =
    !auth.user && auth.accountsOn && !auth.checking && !locked ? (
      <p className="guest-hint">
        Playing as a <b>guest</b> · log in to earn coins and save wins
      </p>
    ) : null;

  return (
    <main className="screen home nt-home">
      {/* top bar: our mark on the left; coins, level and avatar (or Log in) on the right */}
      <header className="home-top nt-topbar">
        <div className="nt-brand" aria-label={APP_FULL_NAME}>
          <BaithakLogo size={38} className="nt-brand-mark" />
          {/* the name, and which of the two apps this is under it */}
          <span className="nt-brand-text">
            <BaithakWordmark size={22} className="nt-brand-word" title={APP_FULL_NAME} />
            <span className="nt-edition-row">
              <span className="nt-edition" aria-hidden data-no-translate>
                Upright
              </span>
              <OpenOther place="pill" />
            </span>
          </span>
        </div>
        <div className="nt-top-right">
          <AccountCorner auth={auth} onOpenAdmin={onOpenAdmin} onToast={actions.toast} onJoin={(userId, watch) => actions.joinFriend(userId, watch, auth.user?.displayName ?? name)} />
        </div>
      </header>

      <AppBannerBar settings={settings} />
      <BannerSpotlight banner={activeBanner(settings)} />
      <SeasonStrip season={settings?.season} />

      {/* the dock, at the top so no one has to scroll for it: a row of tiles that swipes sideways */}
      <nav className="home-dock home-dock-top" aria-label="More to do">
        {auth.user && onCups && <CupsButton onOpen={onCups} />}
        {!auth.user && auth.accountsOn === true && !auth.checking && <CupsGuestButton onLogin={() => (setCupsAfterLogin(true), setAccountSheet('login'))} />}
        <SpinButton auth={auth} />
        <MissionsButton auth={auth} online={online} />
        <SeasonPassHomeButton auth={auth} online={online} />
        <LeagueButton auth={auth} online={online} />
        <ShopButton auth={auth} online={online} />
        <button className="panel missions-entry off-dock-btn" onClick={() => onOffline(false)}>
          <span className="missions-entry-emoji" aria-hidden>
            📴
          </span>
          <span className="grow">Play offline</span>
          <span className="missions-pill">{offlineSaved ? 'Resume' : 'One phone'}</span>
          <span className="missions-chevron" aria-hidden>
            ›
          </span>
        </button>
        <button className="panel missions-entry how-to-btn" onClick={() => setChooser(true)}>
          <span className="missions-entry-emoji" aria-hidden>
            <Icon name="howto" size={26} />
          </span>
          <span className="grow">How to play</span>
          <span className="missions-pill">Rules · practice</span>
          <span className="missions-chevron" aria-hidden>
            ›
          </span>
        </button>
      </nav>

      {!online && (
        <p className="server-status">
          <span className="dot" />
          {slow ? 'Waking up the server… this can take up to a minute after a break.' : 'Connecting…'}
        </p>
      )}

      {/* no connection: playing offline on this phone comes first */}
      {!online && (slow || !netOnline) && (
        <button className="panel off-entry off-entry-big" onClick={() => onOffline(!!offlineSaved)}>
          <span className="off-entry-emoji" aria-hidden>
            📴
          </span>
          <span className="grow">
            <b>{offlineSaved ? 'Resume your offline game' : 'No internet? Play offline'}</b>
            <span className="muted small">One phone · Ludo, Chess, Carrom and more · pass and play</span>
          </span>
          <span aria-hidden>›</span>
        </button>
      )}

      {guestHint}
      {/* cups that need me: a ready match (▶ with its countdown), a lobby filling up, or a guest's cup link */}
      {bring && <BringStrip line={bring} onSignUp={() => setAccountSheet('register')} />}
      <CupHomeStrip onBanner={bring ? undefined : auth.user ? onCups : auth.accountsOn === true && !auth.checking ? () => (setCupsAfterLogin(true), setAccountSheet('login')) : undefined} />

      {pendingWatch ? (
        <section className="panel stack invite-card">
          <p className="label">{pendingWatch.askedOf ? 'Asked to join' : 'Game in progress'}</p>
          <p className="invite-room">
            Room <b>{pendingWatch.code}</b>
          </p>
          <p className="waiting-host">
            <span className="dot" />
            {pendingWatch.askedOf ? `Waiting for ${pendingWatch.askedOf} to let you in…` : 'Waiting for the host to let you watch…'}
          </p>
          <p className="muted small">You'll go straight in when they say yes.</p>
          <button className="btn ghost block" onClick={actions.cancelWatch}>
            Cancel
          </button>
        </section>
      ) : locked ? (
        <>
          {saved && (
            <button className="panel rejoin" disabled={!online || busy} onClick={() => go(actions.rejoinSaved)}>
              <span>
                Rejoin room <b>{saved.code}</b> as {saved.name}
              </span>
              <span aria-hidden>→</span>
            </button>
          )}
          <section className="panel stack guest-locked">
            <p className="lock-title">🔒 Log in to play</p>
            <p className="muted small">
              Guest play is off right now. Log in or make a free account to {invite ? `join room ${invite}` : 'create or join a room'}.
            </p>
            <button className="btn primary block shine" onClick={() => setAccountSheet('login')}>
              Log in
            </button>
            <button className="btn ghost block" onClick={() => setAccountSheet('register')}>
              Sign up
            </button>
          </section>
          {/* the games show before the account; a link to a room keeps to that room */}
          {/* the same keys as in the other layout below: the list and an open ⓘ stay when the server wakes up */}
          {!invite && <FeaturedGame key="featured" kind={featured} settings={settings} onPlay={pickLocked} />}
          {!invite && <GameHub key="hub" picked={null} settings={settings} onPick={pickLocked} />}
        </>
      ) : invite ? (
        <section className="panel stack invite-card">
          <p className="label">You're invited</p>
          <p className="invite-room">
            Room <b>{invite}</b>
          </p>
          {settings && maint && <MaintenanceCard settings={settings} />}
          {nameField}
          <button
            className="btn primary block shine"
            disabled={!playName || !online || busy || maint}
            onClick={() => {
              setPendingGame(null);
              void go(() => actions.join(invite, playName, invitePin() ?? undefined));
            }}
          >
            {busy ? `Joining room ${invite}…` : `Join room ${invite}`}
          </button>
          <button
            className="link-btn"
            onClick={() => {
              clearInvite();
              setInvite(null);
            }}
          >
            Create my own room instead
          </button>
        </section>
      ) : (
        <>
          {saved && (
            <button className="panel rejoin" disabled={!online || busy} onClick={() => go(actions.rejoinSaved)}>
              <span>
                Rejoin room <b>{saved.code}</b> as {saved.name}
              </span>
              <span aria-hidden>→</span>
            </button>
          )}

          {/* maintenance: no new rooms; Rejoin above still works */}
          {settings && maint && <MaintenanceCard settings={settings} />}

          {/* the featured game's big Play picks it and opens the create card */}
          <FeaturedGame key="featured" kind={featured} settings={settings} user={auth.user} onPlay={pickGame} />

          <GameHub key="hub" picked={picked} settings={settings} auth={auth} onPick={pickGame} />

          <section ref={createRef} key={picked ?? 'none'} className={cx('panel stack play-card', picked && 'create-picked')}>
            <h2 className="section-title play-card-title">Play with friends</h2>
            {picked && (
              <p className="picked-game">
                <span aria-hidden>{gameInfo(picked).emoji}</span>
                <span className="grow">{`Picked: ${gameInfo(picked).name}`}</span>
                <button
                  className="link-btn"
                  onClick={() => {
                    setPicked(null);
                    setPendingGame(null);
                  }}
                >
                  Clear
                </button>
              </p>
            )}
            {picked && <PriceBox s={settings} kind={picked} coins={auth.user ? auth.user.coins : null} />}
            {nameField}
            <button
              className="btn primary block shine"
              disabled={!playName || !online || busy || maint || (!!picked && !gameOpen(picked, settings))}
              onClick={() => go(() => actions.create(playName))}
            >
              {picked ? `Create a ${gameInfo(picked).name} room` : 'Create a room'}
            </button>

            <div className="divider">
              <span>or join friends</span>
            </div>

            <div className="join-row">
              <input
                className="input code-input"
                value={code}
                placeholder="CODE"
                aria-label="Room or cup code"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5))}
              />
              {/* 5 letters is a cup: its page opens (guests see the cup first; it waits through log in or sign up) */}
              {code.length === 5 ? (
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => openCup(code, { login: !auth.user })}
                >
                  🏆 Open the cup
                </button>
              ) : (
              <button
                className="btn"
                disabled={!playName || code.length !== 4 || !online || busy || maint}
                onClick={() => {
                  setPendingGame(null);
                  void go(() => actions.join(code, playName));
                }}
              >
                Join
              </button>
              )}
            </div>
          </section>
        </>
      )}

      <OnlineFriends auth={auth} onJoin={(userId, watch) => actions.joinFriend(userId, watch, auth.user?.displayName ?? name)} />
      <HomeNameCard auth={auth} />
      <NotifyCard auth={auth} />
      <InstallCard />
      <footer className="home-foot">
        <LangToggle />
      </footer>
      {pinAsk && <PinSheet code={pinAsk.code} wrong={pinAsk.wrong} onJoin={(pin) => actions.join(pinAsk.code, pinAsk.name, pin)} onClose={actions.clearPinAsk} />}
      {accountSheet && <AccountSheet initial={accountSheet} auth={auth} onClose={() => setAccountSheet(null)} onToast={actions.toast} />}
      {chooser && (
        <LessonChooser
          onPick={(game) => {
            setChooser(false);
            setLesson(game);
          }}
          onClose={() => setChooser(false)}
        />
      )}
      {lesson && (
        // a lesson done from Home counts too, so the lobby won't offer it again
        <Suspense fallback={null}>
        <LazyTutorialPage
          game={lesson}
          onDone={() => {
            markTutorialSeen(auth, lesson);
            setLesson(null);
          }}
          onClose={() => {
            markTutorialSeen(auth, lesson);
            setLesson(null);
          }}
        />
        </Suspense>
      )}

    </main>
  );
}
