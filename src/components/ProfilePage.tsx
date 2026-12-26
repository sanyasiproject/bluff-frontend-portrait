import { useEffect, useState, type CSSProperties } from 'react';
import { RescueRow } from '../coins/Rescue';
import { cx } from '../lib/cards';
import { formatCoins, signedCoins } from '../lib/coins';
import { monthYear } from '../lib/dates';
import { achievementsOf, levelInfo, percent, winStreak } from '../lib/progress';
import { cupShelfKey, divisionOf, LOGIN_BONUS, RANK_DIVISIONS, rankName, type GamePage, type GameSummary, type ProfileOverview } from '../types';
import type { Auth } from '../useAuth';
import type { InviteAck } from '../useBluff';
import { Avatar } from './Avatar';
import { AvatarPicker } from './AvatarPicker';
import { FriendsSheet } from './FriendsSheet';
import { FullPage } from './FullPage';
import { FriendAlertsRow } from './FriendAlertsRow';
import { LeagueButton } from './LeaguePage';
import { MissionsButton } from './MissionsPage';
import { SeasonPassButton } from './SeasonPassPage';
import { ShopButton } from './ShopPage';
import { RankCard } from './Ranked';
import { LoginStreakCard } from './DailyCard';
import { RivalsList } from './Rivals';
import { NameCard } from './NameCard';
import { NotifyRow } from './NotifyRow';
import { PasswordCard } from './PasswordCard';
import { CONTACT_CARD_ID, CONTACT_TITLE, ContactCard } from './ContactAdmin';
import { PasswordRequestCard } from './PasswordAsk';
import { LangRow } from './LangRow';
import { OpenOther } from '../handoff/OpenOther';
import { VoiceSettings } from './VoiceSettings';
import { LegalRow } from './LegalLinks';
import { OnlineFriends } from './OnlineFriends';
import { ReplayPage } from './ReplayPage';
import { XpGuide } from './XpGuide';
import { DailyLadder, FormStrip, Meter } from './ProfileParts';
import { GameHistory } from './GameHistory';
import { GameLooksList } from './GameLooksList';
import { GameStats } from './GameStats';
import { ChessProfileButton } from '../games/chess/ProfileEntry';
import { ProfileTabs, useProfileTab } from './ProfileTabs';
import { Rolling } from './Rolling';
import { plural } from '../lib/common';
import { TrophyShelf } from '../cups/TrophyShelf';
import { TrophyCase } from '../cups/TrophyCase';
import { HardMark } from '../fun/HardMission';

interface Props {
  auth: Auth;
  onClose: () => void;
  /** shown on the home screen only */
  onOpenAdmin?: () => void;
  /** when in a room, friends can be invited to it */
  roomCode?: string;
  onInvite?: (userId: string) => Promise<InviteAck | null>;
  onJoin?: (userId: string, watch: boolean) => Promise<boolean>;
}

/** the player's own page: level, coins, record, play style, achievements and recent games */
export function ProfilePage({ auth, onClose, onOpenAdmin, roomCode, onInvite, onJoin }: Props) {
  /** the newest page of every game: the history's first page, recent form and streak */
  const [firstPage, setFirstPage] = useState<GamePage | null>(null);
  const games = firstPage?.games ?? null;
  const [gamesFailed, setGamesFailed] = useState(false);
  const [overview, setOverview] = useState<ProfileOverview | null>(null);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  /** the game whose replay is open */
  const [replayOf, setReplayOf] = useState<GameSummary | null>(null);
  const [avatarOpen, setAvatarOpen] = useState(false);
  /** achievements fold away; the Show button opens them */
  const [badgesOpen, setBadgesOpen] = useState(false);
  /** Stats · Social · Looks · Settings; the last one used on this phone */
  const [tab, setTab] = useProfileTab();
  /** counts taps on the Contact admin link: each one opens Settings and scrolls to the card */
  const [toContact, setToContact] = useState(0);
  useEffect(() => {
    if (toContact) document.getElementById(CONTACT_CARD_ID)?.scrollIntoView({ block: 'center' });
  }, [toContact]);

  useEffect(() => {
    void auth.refresh();
    auth
      .myGamesPage(1)
      .then(setFirstPage)
      .catch(() => setGamesFailed(true));
    auth
      .overview()
      .then(setOverview)
      .catch(() => undefined);
  }, []);

  const user = auth.user;
  if (!user) return null;
  const s = user.stats;
  const lvl = levelInfo(s);
  const winRate = percent(s.wins, s.gamesPlayed);
  const badges = achievementsOf(s, user.coins);
  const unlocked = badges.filter((b) => b.value >= b.goal).length;
  const net = games?.reduce((sum, g) => sum + g.coinChange + g.bonus, 0) ?? 0;
  // this season's division; everyone starts at Bronze (older servers send null before a ranked game)
  const division = RANK_DIVISIONS.find((d) => d.id === user.rank?.division) ?? divisionOf(user.rank?.points ?? 0);

  return (
    <FullPage title="Profile" icon="profile" onBack={onClose}>
      <section className="profile-hero">
        <div className="level-ring" style={{ '--p': lvl.progress } as CSSProperties}>
          <button type="button" className="avatar-edit" aria-label="Change your avatar" onClick={() => setAvatarOpen(true)}>
            <Avatar name={user.displayName} avatar={user.avatar} size="xl">
              <span className="avatar-pen" aria-hidden>
                ✏️
              </span>
            </Avatar>
          </button>
          <span className="level-badge">Lv {lvl.level}</span>
        </div>
        <h2 className="profile-name" data-no-translate>{user.displayName}</h2>
        {/* my trophy case: the pinned cups, or my best one */}
        <TrophyCase featured={user.featuredCups} trophies={user.trophies} kinds={s.cupKinds} mini className="profile-case" />
        <p className="muted">
          @{user.username} · Joined {monthYear(user.createdAt)}
          {user.role === 'admin' && <span className="tag">Admin</span>}
        </p>
        {/* admins: the way in, on every tab; the admin page opens from Home only, not while in a room */}
        {user.role === 'admin' &&
          (onOpenAdmin ? (
            <button
              className="btn small admin-entry"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
            >
              🛠 Admin panel
            </button>
          ) : (
            <p className="muted small">🛠 Admin panel: leave this room, then open your profile from Home</p>
          ))}
        {/* this season's ranked division, not the level title */}
        <p className="level-title">
          {division.emoji} {rankName(user.rank?.points ?? 0, division.id)}
        </p>
        <HardMark n={s.hardMissions} />
        <div className="xp-bar" aria-label={`${lvl.toNext} XP to level ${lvl.level + 1}`}>
          <i style={{ width: `${Math.round(lvl.progress * 100)}%` }} />
        </div>
        <p className="muted small">
          {formatCoins(lvl.xp)} XP · {formatCoins(lvl.toNext)} to level {lvl.level + 1}
        </p>
        <button className="link-btn" onClick={() => setGuideOpen(true)}>
          How to earn XP ›
        </button>
        {/* players: the way to the admins, on every tab (the card is in Settings) */}
        {/* admins too, since 2026-12-26 */}
        {(
          <button
            type="button"
            className="link-btn contact-link"
            onClick={() => {
              setTab('settings');
              setToContact((n) => n + 1);
            }}
          >
            {CONTACT_TITLE}
          </button>
        )}
      </section>

      <ProfileTabs tab={tab} onPick={setTab} requests={auth.friendRequests} />

      {tab === 'stats' && (
        <div className="profile-pane" role="tabpanel">
          {/* older servers send no rank */}
          {user.rank !== undefined && <RankCard rank={user.rank} />}
          <section className="wallet-card">
            <div className="wallet-top">
              <div>
                <span className="label">Coins</span>
                <b className="wallet-amount">
                  🪙 <Rolling value={user.coins} format={formatCoins} />
                </b>
              </div>
              {overview && (
                <span className="rank-chip">
                  #{overview.coinRank}
                  <small>of {overview.players}</small>
                </span>
              )}
            </div>
            <span className={cx('reward', overview?.loginBonusToday && 'done')}>
              🎁 Daily login +{LOGIN_BONUS}
              <small>{overview?.loginBonusToday ? '✓ received today' : 'open the app every day'}</small>
            </span>
            <RescueRow left={user.rescuesLeft} />
            {overview && <DailyLadder gamesToday={overview.gamesToday} />}
            {games && games.length > 0 && (
              <p className="muted small">
                Last {games.length} games: <b className={net >= 0 ? 'up' : 'down'}>{signedCoins(net)} coins</b>
              </p>
            )}
          </section>
          <LoginStreakCard auth={auth} />
          <MissionsButton auth={auth} />
          <SeasonPassButton auth={auth} />
          <section className="panel stack-tight">
            <h3 className="section-title">Record</h3>
            <div className="record-row">
              <div className="win-ring" style={{ '--p': (winRate ?? 0) / 100 } as CSSProperties}>
                <b>{winRate === null ? '–' : `${winRate}%`}</b>
                <span>win rate</span>
              </div>
              <div className="record-numbers">
                <div>
                  <b>{s.gamesPlayed}</b>
                  <span>games</span>
                </div>
                <div>
                  <b>{s.wins}</b>
                  <span>wins</span>
                </div>
                <div>
                  <b>{s.losses}</b>
                  <span>losses</span>
                </div>
                <div>
                  <b>{games ? winStreak(games) : '–'}</b>
                  <span>win streak</span>
                </div>
              </div>
            </div>
            {games && games.length > 0 && (
              <>
                <p className="label">Recent form</p>
                <FormStrip games={games} />
              </>
            )}
          </section>
          {/* cups won as trophies, once this account has played a cup */}
          {((s.cupsPlayed ?? 0) > 0 || (user.trophies?.length ?? 0) > 0) && (
            <TrophyShelf
              trophies={user.trophies ?? []}
              won={s.cupsWon}
              played={s.cupsPlayed}
              kinds={s.cupKinds}
              className="panel"
              pins={(user.featuredCups ?? []).map((c) => cupShelfKey(c.kind, c.teams))}
              onPins={auth.setFeaturedCups}
            />
          )}
          <ChessProfileButton auth={auth} />
          <GameStats stats={s} />
          <section className="panel stack-tight">
            <h3 className="section-title">Play style</h3>
            <Meter
              emoji="🤥"
              label="Bluffs that got away"
              value={percent(s.bluffs - s.bluffsCaught, s.bluffs)}
              detail={`${plural(s.bluffs, 'bluff', undefined, String)} · caught ${plural(s.bluffsCaught, 'time', undefined, String)}`}
            />
            <Meter
              emoji="🕵️"
              label="Right bluff calls"
              value={percent(s.goodCalls, s.goodCalls + s.wrongCalls)}
              detail={`${s.goodCalls} right · ${s.wrongCalls} wrong`}
            />
            <p className="muted small">
              🧲 {plural(s.cardsPickedUp, 'card', undefined, String)} picked up
              {s.gamesPlayed > 0 && ` · ${Math.round(s.cardsPickedUp / s.gamesPlayed)} per game`}
            </p>
          </section>
          <section className="panel stack-tight">
            <button type="button" className="fold-head" aria-expanded={badgesOpen} onClick={() => setBadgesOpen((open) => !open)}>
              <h3 className="section-title">
                🏅 Achievements{' '}
                <span className="muted">
                  {unlocked}/{badges.length}
                </span>
              </h3>
              <span className={cx('fold-btn', badgesOpen && 'open')}>
                {badgesOpen ? 'Hide' : 'Show'} <i aria-hidden>▾</i>
              </span>
            </button>
            {/* folded: just the badges earned so far */}
            {!badgesOpen && unlocked > 0 && (
              <p className="badge-strip" aria-label="Achievements earned">
                {badges
                  .filter((b) => b.value >= b.goal)
                  .map((b) => (
                    <span key={b.title} title={b.title}>
                      {b.emoji}
                    </span>
                  ))}
              </p>
            )}
            {badgesOpen && (
            <div className="badge-grid">
              {badges.map((b, i) => {
                const done = b.value >= b.goal;
                return (
                  <div key={b.title} className={cx('badge-tile', done && 'done')} style={{ '--i': i } as CSSProperties}>
                    <span className="badge-emoji">{b.emoji}</span>
                    <b>{b.title}</b>
                    <span className="badge-desc">{b.desc}</span>
                    {!done && (
                      <div className="badge-progress" aria-label={`${b.value} of ${b.goal}`}>
                        <i style={{ width: `${Math.min(100, (b.value / b.goal) * 100)}%` }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </section>

          <section className="stack-tight">
            <h3 className="section-title">Recent games</h3>
            <GameHistory initial={firstPage} load={auth.myGamesPage} failed={gamesFailed} empty="No games yet. Finish a game while logged in." onReplay={setReplayOf} />
          </section>
        </div>
      )}

      {tab === 'social' && (
        <div className="profile-pane" role="tabpanel">
          {onJoin && <OnlineFriends auth={auth} onJoin={onJoin} />}
          <div className="quick-actions">
            <button className="btn" onClick={() => setFriendsOpen(true)}>
              👥 Friends{overview ? ` · ${overview.friends}` : ''}
              {auth.friendRequests > 0 && <span className="req-pill">{auth.friendRequests} new</span>}
            </button>
          </div>
          <RivalsList auth={auth} />
          <LeagueButton auth={auth} />
        </div>
      )}

      {tab === 'looks' && (
        <div className="profile-pane" role="tabpanel">
          <button className="btn block" onClick={() => setAvatarOpen(true)}>
            🙂 Change avatar
          </button>
          {/* every game's looks in one folding list: designs, Ludo looks, and the table and card back for the card games */}
          <GameLooksList auth={auth} level={lvl.level} />
          <ShopButton auth={auth} />
        </div>
      )}

      {tab === 'settings' && (
        <div className="profile-pane" role="tabpanel">
          <NameCard auth={auth} />
          <PasswordCard auth={auth} />
          {/* no reset code on: ask the admins for one */}
          {/* since Contact admin: my own password with the current one, then one message a day to the admins (not for admins) */}
          {/* since 2026-12-26: the password request has its own card again, then Contact admin for everything else */}
          <PasswordRequestCard auth={auth} />
          <ContactCard auth={auth} />
          <NotifyRow auth={auth} />
          <FriendAlertsRow auth={auth} />
          <LangRow />
          <OpenOther place="row" />
          <VoiceSettings />
          {user.role === 'admin' && onOpenAdmin && (
            <div className="quick-actions">
              <button
                className="btn"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
              >
                🛠 Admin
              </button>
            </div>
          )}
          <LegalRow />
          {/* logging out inside a room would leave this account on the seat */}
          {roomCode ? (
            <p className="guest-hint">Leave the room first to log out</p>
          ) : (
            <button
              className="btn ghost block"
              onClick={() => {
                onClose();
                void auth.logout();
              }}
            >
              Log out
            </button>
          )}
        </div>
      )}

      {guideOpen && <XpGuide level={lvl.level} xp={lvl.xp} onClose={() => setGuideOpen(false)} />}
      {replayOf && <ReplayPage game={replayOf} load={auth.replay} onClose={() => setReplayOf(null)} />}
      {avatarOpen && <AvatarPicker auth={auth} onClose={() => setAvatarOpen(false)} />}
      {friendsOpen && <FriendsSheet auth={auth} roomCode={roomCode} onInvite={onInvite} onJoin={onJoin} onClose={() => setFriendsOpen(false)} />}
    </FullPage>
  );
}
