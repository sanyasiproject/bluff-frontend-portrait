import { Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { lazyRetry } from '../lib/lazyRetry';
import { api, errorText } from '../lib/api';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { socket } from '../lib/socket';
import {
  getVoiceGender,
  onVoicesChanged,
  setVoiceGender,
  speak,
  unlockSpeech,
  type VoiceGender,
} from '../lib/speech';
import { formatCoins, compactCoins, stakeLabel } from '../lib/coins';
import { feeGuests, feeParts, readyCost, shortPlayers, stakeLimit, startCost } from '../coins/prices';
import { PriceTag, ReadyCoins } from '../coins/PriceTag';
import { COIN_UI } from '../coins/text';
import { paidTag, partsText, pickedNote } from '../fun/diceText';
import { serverNow } from '../fun/kit';
import { freeChoices, paidChoice, roomChoices } from '../fun/prices';
import { useNow } from '../lib/useNow';
import { markTutorialSeen, tutorialSeen } from '../lib/tutorial';
import {
  BOT_LEVEL_NAMES,
  BOT_LEVELS,
  BOT_STAKE_CAPS,
  botStakeCap,
  canSetGame,
  CRAZY7_MAX_PICKS,
  GAME_CATALOG,
  gameInfo,
  gameOpt,
  isPlugged,
  levelOf,
  pairsAllowed,
  RANG_MAX_PICKS,
  RANKED_TIMER_TEXT,
  seatLimitOf,
  seatRulesOf,
  SHIELD_MAX_CARDS,
  STAKES,
  stakeLevelOf,
  type BotLevel,
  type FriendsResponse,
  type FriendView,
  type GameConfig,
  type GameKind,
  type ChessVariant,
  type GameOptionSpec,
  type PublicPlayer,
  type PublicSettings,
  type RoomView,
  TURN_SECONDS,
  TURN_TIMER,
  type TurnSeconds,
} from '../types';
import { StreakMark } from './TurnTimer';
import { RankBanner, RankMini } from '../rank/RankBanner';
import { RANK_UI } from '../rank/text';

/** what a bot level lets the table stake, in a few words; priced: the game itself costs coins, so it isn't free */
const capText = (cap: number, priced: boolean) => (cap === 0 ? (priced ? COIN_UI.noStake : 'Free only') : `Up to 🪙 ${compactCoins(cap)}`);

/** host: how well the bots play, three even choices that each show what can be staked against them */
function BotLevelPicker({ value, priced, onPick }: { value: BotLevel; priced: boolean; onPick: (level: BotLevel) => void }) {
  return (
    <div className="setting-row stacked">
      <div className="grow">
        <b>🤖 Bot level</b>
        <span>Stronger bots count every card and remember how you play</span>
      </div>
      <div className="level-seg" role="group" aria-label="Bot level">
        {BOT_LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            className={cx('level-chip', level === value && 'on')}
            aria-pressed={level === value}
            onClick={() => level !== value && onPick(level)}
          >
            <b>{BOT_LEVEL_NAMES[level]}</b>
            <small>{capText(BOT_STAKE_CAPS[level], priced)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
import type { Auth } from '../useAuth';
import type { Actions, Nudged } from '../useBluff';
import { BuzzButton, NudgeBanner, useNudgeBanner } from './Nudge';
import { AccountCorner } from './AccountCorner';
import { AccountSheet } from './AccountSheet';
import { GameArt } from '../art/GameArt';
import { hasLearn } from '../learn';
import { LearnButton } from '../learn/LearnButton';
import { ConfirmBox } from './ConfirmBox';
import { SuitDrift } from './Ambient';
import { FriendsSheet } from './FriendsSheet';
import { InvitePanel } from './InvitePanel';
import { RoomPrivacy } from './RoomPrivacy';
import { VoteRemoveButton } from './RemoveVote';
import { WatchTalkToggle } from './WatchTalk';
import { adminHidden, watcherMuted } from '../lib/watchTalk';
import { voiceAllowed } from '../lib/liveVoice';
import { LevelBadge } from './LevelBadge';
import { SazaTag } from './Saza';
import { Backdrop } from './Overlays';
import { PlayerSheet } from './PlayerSheet';
import { QuickChat } from './QuickChat';
import { OpenOther } from '../handoff/OpenOther';
import { CardRules } from './CardRules';
import { LessonOffer } from './tutorial/LessonOffer';
import { TutorialPage } from './tutorial/TutorialPage';
import { Avatar } from './Avatar';
import { LiveMark, LiveVoiceButtons, LiveVoiceNotice } from './LiveVoice';
import { useOnlineFriends } from '../lib/onlineFriends';
import { MuteMark } from './MuteButton';
import { takePendingGame } from '../lib/gamePick';
import { chatOn, gameDefaults, gameListed, gameOpen, useAppSettings } from '../lib/appSettings';
import { SeasonStrip } from './SeasonStrip';
import { GAME_UI } from '../games/registry';
import { mindPlayers, mindSeatsBlock } from '../games/mindPlayers';
import { PairSwapPopup, PairsRow, pairsOn, SideCards } from './LobbyPairs';
import { LobbyLookButton } from './GameLookTiles';
import { GameBrowse, GAME_DESC } from './GameBrowse';
import { CoHostButton, CoHostNote, CoHostTag, coHostMe } from './CoHost';

/** per-phone voice choice; Cute is the default */
function VoicePicker({ sample }: { sample: string }) {
  const [gender, setGender] = useState<VoiceGender>(getVoiceGender);
  const [, refresh] = useState(0);
  useEffect(() => onVoicesChanged(() => refresh((n) => n + 1)), []);

  const test = () => {
    unlockSpeech();
    speak(sample, true);
  };
  const choose = (next: VoiceGender) => {
    setVoiceGender(next);
    setGender(next);
    test();
  };

  return (
    <section className="panel voice-row">
      <span className="label">Voice</span>
      <div className="mini-seg" role="group" aria-label="Voice">
        <button className={cx(gender === 'female' && 'on')} aria-pressed={gender === 'female'} onClick={() => choose('female')}>
          Girl
        </button>
        <button className={cx(gender === 'male' && 'on')} aria-pressed={gender === 'male'} onClick={() => choose('male')}>
          Boy
        </button>
        <button className={cx(gender === 'cute' && 'on')} aria-pressed={gender === 'cute'} onClick={() => choose('cute')}>
          Cute 🎀
        </button>
      </div>
      <button className="btn ghost small" onClick={test}>
        🔊 Test
      </button>
    </section>
  );
}

interface OptionProps {
  on: boolean;
  disabled: boolean;
  title: string;
  desc: string;
  /** what a paid choice costs and when it's open, in words */
  price?: string;
  onClick: () => void;
}

/** a newer setting: title, a few words on what it does, and its switch on the right */
function SettingRow({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <div className="setting-row">
      <div className="grow">
        <b>{title}</b>
        <span>{desc}</span>
      </div>
      {children}
    </div>
  );
}

/** two or more small choices side by side */
function Choice<T>({ value, options, onPick }: { value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div className="mini-seg" role="group">
      {options.map(([v, label]) => (
        <button key={label} className={cx(v === value && 'on')} aria-pressed={v === value} onClick={() => v !== value && onPick(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Option({ on, disabled, title, desc, price, onClick }: OptionProps) {
  return (
    <button type="button" className={cx('option', on && 'on')} disabled={disabled} aria-pressed={on} style={price && disabled ? { opacity: 0.75 } : undefined} onClick={onClick}>
      <b>{title}</b>
      <span>{desc}</span>
      {price && <small style={{ color: 'var(--gold)', fontWeight: 800 }}>{price}</small>}
    </button>
  );
}

const TEAM_SLOTS: { team: 'a' | 'b'; label: string; slots: [number, number] }[] = [
  { team: 'a', label: '🔵 Team blue', slots: [0, 2] },
  { team: 'b', label: '🟠 Team orange', slots: [1, 3] },
];

/** 2v2: two teams of two slots; take an empty slot, or ask someone to swap with you */
function TeamSlots({ view, actions, isHost }: { view: RoomView; actions: Actions; isHost: boolean }) {
  const slots = view.slots ?? [null, null, null, null];
  const iPlay = view.players.some((p) => p.id === view.meId);
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? '?';
  const asked = (id: string) => view.swapAsks.some((a) => a.fromId === view.meId && a.toId === id);

  const slot = (s: number) => {
    const id = slots[s];
    if (!id) {
      return (
        <li key={s} className="team-slot empty">
          {iPlay ? (
            <button className="link-btn" onClick={() => void actions.moveToSlot(s)}>
              + Take this slot
            </button>
          ) : (
            <span className="muted small">Empty</span>
          )}
        </li>
      );
    }
    const me = id === view.meId;
    return (
      <li key={s} className={cx('team-slot', me && 'mine')}>
        <span className="grow">
          {name(id)}
          {me && <span className="muted"> (you)</span>}
        </span>
        {!me && iPlay && (
          <button className="btn small ghost" disabled={asked(id)} onClick={() => void actions.askSwap(id)}>
            {asked(id) ? 'Asked…' : '🔄 Swap'}
          </button>
        )}
      </li>
    );
  };

  return (
    <section className="panel">
      <h2 className="section-title">
        Teams <span className="muted">2 vs 2</span>
      </h2>
      <div className="team-columns">
        {TEAM_SLOTS.map((t) => (
          <div key={t.team} className={cx('team-col', `team-${t.team}`)}>
            <p className="team-col-title">{t.label}</p>
            <ul className="team-slot-list">{t.slots.map(slot)}</ul>
          </div>
        ))}
      </div>
      <p className="muted small">Tap an empty slot to join that team, or 🔄 Swap to ask someone to trade places.</p>
      {isHost && slots.every(Boolean) && (
        <button className="btn small ghost" onClick={() => void actions.shuffleTeams()}>
          🔀 Shuffle teams
        </button>
      )}
    </section>
  );
}

/** someone asked to swap places with me: accept or say no */
function SwapPopup({ view, actions }: { view: RoomView; actions: Actions }) {
  const ask = view.swapAsks.find((a) => a.toId === view.meId);
  if (!ask || !view.slots) return null;
  const name = (id: string | null) => view.players.find((p) => p.id === id)?.name ?? '?';
  const theirSlot = view.slots.indexOf(ask.fromId);
  // after the swap I sit in their slot; my partner is whoever holds the slot opposite it
  const partner = view.slots[(theirSlot + 2) % 4];
  const team = theirSlot % 2 === 0 ? '🔵 blue' : '🟠 orange';
  return (
    <Backdrop center onClose={() => void actions.answerSwap(ask.fromId, false)}>
      <div className="confirm-box">
        <h3>🔄 {name(ask.fromId)} wants to swap places</h3>
        <p className="muted">
          You'd join team {team}
          {partner && partner !== view.meId ? ` with ${name(partner)}` : ''}.
        </p>
        <div className="confirm-actions">
          <button className="btn ghost" onClick={() => void actions.answerSwap(ask.fromId, false)}>
            No thanks
          </button>
          <button className="btn primary" onClick={() => void actions.answerSwap(ask.fromId, true)}>
            Swap
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

type OptValue = string | number | boolean;

/** a registry game's settings from its catalog entry: choices with hints as big options, the rest as a row of chips. view: the room, so choices that cost coins can show (never in a cup match) */
export function GameOptionRows({ config, view, settings, onPick }: { config: Pick<GameConfig, 'game' | 'opts'>; view?: RoomView; settings?: PublicSettings | null; onPick: (id: string, value: OptValue) => void }) {
  // a paid choice opens on its days only: they change at midnight in India
  useNow(60_000);
  const now = serverNow();
  const choicesOf = (o: GameOptionSpec) => (view && !view.cupMatch ? roomChoices(settings, o, gameOpt<OptValue>(config, o.id)) : freeChoices(o));
  const specs = gameInfo(config.game).options.filter((o) => choicesOf(o).length > 1);
  const shown = (o: GameOptionSpec) => !o.when || gameOpt(config, o.when.id) === o.when.value;
  return (
    <>
      {specs.filter(shown).map((o) => {
        const value = gameOpt<OptValue>(config, o.id);
        const choices = choicesOf(o);
        const picked = choices.find((c) => c.value === value);
        const hint = picked?.hint ?? o.hint;
        if (choices.some((c) => c.hint)) {
          const paid = view && settings && picked ? paidChoice(settings, picked, now) : null;
          const note = paid && view ? pickedNote(paid, feeParts(view, settings)) : null;
          return (
            <div key={o.id}>
              <p className="label">{o.label}</p>
              <div className="seg">
                {choices.map((c) => {
                  const p = paidChoice(settings, c, now);
                  return (
                    <Option
                      key={String(c.value)}
                      on={c.value === value}
                      disabled={!!p?.closed && c.value !== value}
                      title={c.label}
                      desc={c.hint ?? ''}
                      price={(p && paidTag(p)) ?? undefined}
                      onClick={() => c.value !== value && onPick(o.id, c.value)}
                    />
                  );
                })}
              </div>
              {note && (
                <p className="small" role={note.warn ? 'alert' : undefined} style={{ margin: '0 0 10px', color: note.warn ? '#ff9a9d' : 'var(--gold)', fontWeight: 700 }}>
                  {note.text}
                </p>
              )}
            </div>
          );
        }
        return (
          <div key={o.id} className="setting-row stacked">
            <div className="grow">
              <b>{o.label}</b>
              {hint && <span>{hint}</span>}
            </div>
            <div className="mini-seg" role="group" aria-label={o.label}>
              {choices.map((c) => (
                <button key={String(c.value)} className={cx(c.value === value && 'on')} aria-pressed={c.value === value} onClick={() => c.value !== value && onPick(o.id, c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

/** the paid choice picked, for the summary: everyone must see it, so it comes first */
const paidChips = (config: GameConfig): string[] =>
  gameInfo(config.game).options.flatMap((o) => {
    const c = o.choices.find((x) => x.value === gameOpt(config, o.id));
    return c?.extra ? [`🎲 ${c.label}`] : [];
  });

/** non-host summary: each registry option's picked label (a setting with a paid choice: paidChips) */
const optionChips = (config: GameConfig): string[] =>
  gameInfo(config.game)
    .options.filter((o) => freeChoices(o).length > 1 && (!o.when || gameOpt(config, o.when.id) === o.when.value))
    .map((o) => {
      const c = o.choices.find((x) => x.value === gameOpt(config, o.id));
      return c ? `${o.label}: ${c.label}` : '';
    })
    .filter(Boolean);

/** a registry game's rules sheet */
function PluggedRules({ kind }: { kind: GameKind }) {
  if (!isPlugged(kind)) return null;
  const Rules = GAME_UI[kind].Rules;
  return <Rules />;
}

// chess draws its own settings (variant diagrams, times by speed, rated rules), loaded with the chess chunk
const ChessOptions = lazyRetry(() => import('../games/chess/Options').then((m) => ({ default: m.ChessOptions })));
const ChessRules = lazyRetry(() => import('../games/chess/Rules').then((m) => ({ default: m.ChessRules })));

/** seated players plus watchers (up to 8 seats in a room), same limit as the server */
const ROOM_LIMIT = 12;

const names = (players: PublicPlayer[]) => players.map((p) => p.name).join(', ');

/** host picks how many coins each player puts in; everyone sees what it means. Bots cap it by their level and put in nothing. fee: what the game itself costs each player (0: free) */
function StakePicker({ stake, fee, give = 0, players, config, bots, isHost, limit, onPick }: { stake: number; fee: number; /** coins the game gives for playing it to the end */ give?: number; players: number; config: GameConfig; bots: boolean; isHost: boolean; limit?: ReturnType<typeof stakeLimit>; onPick: (n: number) => void }) {
  const pot = stake * Math.max(players, 2);
  const cap = botStakeCap(config);
  const coinCap = limit?.cap ?? Infinity;
  // Crazy 7 bots always play their best; others are named by the level that sets the cap (chess: its bot level)
  const who = config.game === 'crazy7' || config.game === 'rang' ? 'Bots' : `${BOT_LEVEL_NAMES[stakeLevelOf(config)]} bots`;
  return (
    <>
      <p className="label">🪙 Coins at stake (per player)</p>
      {isHost && (
        <div className="stake-grid">
          {STAKES.map((s) => (
            <button
              key={s}
              type="button"
              className={cx('stake-chip', s === stake && 'on', s === 0 && fee > 0 && 'none')}
              aria-pressed={s === stake}
              disabled={(bots && s > cap) || s > coinCap}
              onClick={() => onPick(s)}
            >
              {s === 0 && fee > 0 ? COIN_UI.noStake : stakeLabel(s)}
            </button>
          ))}
        </div>
      )}
      <div className={cx('stake-explain', stake > 0 && 'live')}>
        {stake === 0 && fee > 0 ? (
          <>
            <b>{COIN_UI.noStake}</b>
            <span>{COIN_UI.noStakeNote(fee)}</span>
          </>
        ) : stake === 0 ? (
          <>
            <b>{give > 0 ? COIN_UI.gives(give) : 'Free game'}</b>
            <span>{give > 0 ? COIN_UI.givesShort : 'Just for fun · guests can play'}</span>
          </>
        ) : (
          <>
            <b>
              Everyone puts in 🪙 {formatCoins(stake)} · Winner takes 🪙 {formatCoins(pot)}
            </b>
            <span>
              {bots ? 'Bots put in nothing · coins lost to a bot are gone' : 'Paid only when the game finishes · log in needed'}
            </span>
            {fee > 0 && <span>{COIN_UI.gamePriceEach(fee)}</span>}
            {give > 0 && <span>{COIN_UI.gives(give)}</span>}
          </>
        )}
        {/* what the bots allow, inside the box so it never crowds the chips */}
        {isHost && bots && cap <= coinCap && <span className="stake-bots">🤖 {cap === 0 ? (fee > 0 ? `${who} play only without a stake` : `${who} play only free games`) : `${who} play for up to 🪙 ${compactCoins(cap)}`}</span>}
        {/* ... or what the poorest person at the table allows */}
        {isHost && limit && coinCap < STAKES[STAKES.length - 1] && (!bots || coinCap < cap) && <span className="stake-bots">{COIN_UI.stakeLimit(coinCap, limit.me ? null : limit.name)}</span>}
      </div>
    </>
  );
}

export function Lobby({ view, actions, auth, nudged }: { view: RoomView; actions: Actions; auth: Auth; nudged?: Nudged | null }) {
  const [friendsOpen, setFriendsOpen] = useState(false);
  const season = useAppSettings()?.season;
  const friendsNow = useOnlineFriends(auth.user ? auth.token : null);
  const isHost = view.hostId === view.meId;
  // the host or the co-host: the game picker and the game's rules (the co-host never the stake, bets, bots' level or voice)
  const canSet = canSetGame(view);
  // anyone can sit out and watch, or take a free seat again
  const meWatching = view.watchers.find((w) => w.id === view.meId);
  // an admin who came in from the Admin section and hasn't shown themselves: no seat, chat or voice
  const hiddenAdmin = adminHidden(view);
  // people in live voice, players and watchers
  const liveCount = [...view.players, ...view.watchers].filter((p) => p.live).length;
  // seats (seatLimitOf): the game's own limit, up to 8, 5 in a cup or with Pair up, 2v2 4
  // 👥 Pair up: two people to a seat, and the game counts sides
  const pairsLive = pairsOn(view);
  const seatLimit = seatLimitOf(view.config.game, seatRulesOf(view.config, !!view.cupMatch));
  const maxSeats = seatLimit * (pairsLive ? 2 : 1);
  const seatsFull = view.players.length >= maxSeats;
  // back from the lobby leaves the room, like the Leave button
  useBack(() => void actions.leave());
  const me = [...view.players, ...view.watchers].find((p) => p.id === view.meId);
  // taps the server hasn't echoed yet, so quick taps in a row don't undo each other
  const pending = useRef<{ patch: Partial<GameConfig>; at: number }>({ patch: {}, at: 0 });
  const set = (patch: Partial<GameConfig>) => {
    const now = Date.now();
    const kept = now - pending.current.at < 3000 ? pending.current.patch : {};
    pending.current = { patch: { ...kept, ...patch }, at: now };
    void actions.setConfig({ ...view.config, ...pending.current.patch }).then((res) => {
      if (res !== null) return;
      // refused: never send that setting again with the next tap
      if (pending.current.at === now) pending.current = { patch: {}, at: 0 };
      else for (const k of Object.keys(patch) as (keyof GameConfig)[]) delete pending.current.patch[k];
    });
  };
  // a chess option; a weaker bot level lowers the stake to what it allows
  const chessPatch = (id: string, value: string | number | boolean): Partial<GameConfig> => {
    const opts = { ...view.config.opts, ...pending.current.patch.opts, [id]: value };
    const cap = botStakeCap({ ...view.config, opts });
    const current = pending.current.patch.stake ?? view.config.stake;
    // the co-host never sends a stake
    if (!isHost || bots.length === 0 || current <= cap) return { opts };
    return { opts, stake: Math.max(...STAKES.filter((s) => s <= cap)) };
  };
  const coinsOn = auth.accountsOn === true;
  const crazy7 = view.config.game === 'crazy7';
  const rang = view.config.game === 'rang';
  // registry games (Ludo and every game after it) draw their settings from GAME_CATALOG
  const plugged = isPlugged(view.config.game);
  const info = gameInfo(view.config.game);
  // Bluff's own settings (teams, twists…) only show for Bluff
  const isBluff = !crazy7 && !rang && !plugged;
  // 2v2 is for games that allow partners
  const teamGame = view.config.teams && info.teams;
  // remote switches: hidden and switched-off games leave the picker; a new pick starts from the admin's defaults
  const settings = useAppSettings();
  const switchTo = (kind: GameKind): Partial<GameConfig> => {
    const opts = gameDefaults(kind, settings);
    return { game: kind, ...(opts && { opts }), ...(view.config.pairs && !pairsAllowed(gameInfo(kind)) ? { pairs: false } : {}) };
  };
  // a game picked on a Home tile: the host's new room switches to it once
  const pickTried = useRef(false);
  useEffect(() => {
    if (pickTried.current || !isHost) return;
    pickTried.current = true;
    const kind = takePendingGame();
    if (kind && kind !== view.config.game && gameOpen(kind, settings)) set(switchTo(kind));
  }, [isHost]);
  // practice lessons: offered once the first time someone plays a game, open any time from How to play
  const [lesson, setLesson] = useState<GameKind | null>(null);
  /** the host's game list folds away to the game picked; the arrow opens every game */
  const [gamesOpen, setGamesOpen] = useState(false);
  const [, setSeenTick] = useState(0);
  /** the log in / sign up sheet, opened from a guest's button when the game costs coins */
  const [loginOpen, setLoginOpen] = useState(false);
  const offerLesson = !auth.checking && !lesson && !tutorialSeen(auth, view.config.game);
  const lessonSeen = (game: GameKind) => {
    markTutorialSeen(auth, game);
    setSeenTick((n) => n + 1);
  };

  const stake = view.config.stake;
  const pot = stake * view.players.length;
  // what the game itself costs each player now (the server says; 0: free), and that with the stake
  const fee = view.fee ?? 0;
  const cost = startCost(view);
  const myCost = readyCost(view);
  const parts = feeParts(view, settings);
  const bots = view.players.filter((p) => p.bot);
  // house twists preset: Classic (both off), Chaos (both on), or neither when mixed
  const twists = !view.config.kismat && !view.config.seedhi ? 'classic' : view.config.kismat && view.config.seedhi ? 'chaos' : null;
  // guests can't pay for a game that costs coins
  const payGuests = feeGuests(view, settings);
  const mustLogIn = stake > 0 || payGuests.length > 0;
  const guests = stake > 0 ? view.players.filter((p) => !p.registered && !p.bot) : [];
  const short = shortPlayers(view);
  // people who haven't tapped I'm ready (the host, bots and older apps always count as ready)
  const notReady = view.players.filter((p) => !p.bot && p.id !== view.hostId && !p.ready);
  // games with a fixed or higher player count (Raja Mantri: exactly 4) say so, and bots can fill the seats
  const needsText =
    info.minPlayers === info.maxPlayers ? `${info.name} needs exactly ${info.minPlayers} players: add 🤖 bots` : `${info.name} needs at least ${info.minPlayers} players: add 🤖 bots`;
  // Domineering: 2 players, or 4 in 2 vs 2
  const seatsNow = pairsLive && view.sides ? view.sides.filter((s) => s.length > 0).length : view.players.length;
  const seatsBlock = mindSeatsBlock(view.config.game, seatsNow, !!teamGame);
  const startBlock =
    view.players.length < 2
      ? 'Need at least 2 players'
      : seatsNow < info.minPlayers
        ? needsText
      : pairsLive && view.players.length > seatLimit * 2
        ? 'Too many players for 2 per side'
      : !pairsLive && !teamGame && view.players.length > seatLimit
        ? `${info.name} is for up to ${seatLimit} players`
      : bots.length === view.players.length
        ? 'Someone has to play with the bots'
      : teamGame && view.players.length !== 4
        ? 'Teams need exactly 4 players'
        : seatsBlock
        ? seatsBlock
        : payGuests.length > 0
        ? COIN_UI.mustLogIn(names(payGuests))
        : guests.length > 0
        ? `${names(guests)} must log in to play for coins`
        : short.length > 0
          ? `${names(short)} ${short.length > 1 ? "don't" : "doesn't"} have 🪙 ${formatCoins(cost)}`
          : notReady.length > 0
            ? `⏳ Waiting for ${names(notReady)} to tap I'm ready`
            : null;
  const seated = view.players.find((p) => p.id === view.meId);
  // a guest here can't pay the game's price: their button logs them in, and the seat becomes their account's
  const payLogin = auth.accountsOn === true && !auth.user && payGuests.some((p) => p.id === view.meId);
  // the host's buzz, while I'm seated and not ready
  const buzzed = useNudgeBanner(nudged, !isHost && !!seated && !seated.ready);

  // friend status of everyone here, so logged-in players can add each other from the lobby
  const [links, setLinks] = useState<FriendsResponse | null>(null);
  const loadLinks = useCallback(async () => {
    if (!auth.user) {
      setLinks(null);
      return;
    }
    try {
      setLinks(await api<FriendsResponse>('/friends', { token: auth.token }));
    } catch {
      // the buttons just stay hidden
    }
  }, [auth.token, auth.user?.id]);
  const people = view.players.length + view.watchers.length;
  // read again when someone comes or goes
  useEffect(() => {
    void loadLinks();
  }, [loadLinks, people]);
  // the server says when a request is sent, accepted or removed, so there's no need to keep asking; after a reconnect, read once more
  useEffect(() => {
    const reload = () => void loadLinks();
    socket.on('friends:changed', reload);
    socket.on('connect', reload);
    return () => {
      socket.off('friends:changed', reload);
      socket.off('connect', reload);
    };
  }, [loadLinks]);

  const befriend = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      actions.toast(done);
    } catch (err) {
      actions.toast(errorText(err));
    }
    await loadLinks();
  };

  const friendButton = (memberId: string, username: string | null) => {
    if (!links || !username || memberId === view.meId) return null;
    const find = (list: FriendView[]) => list.find((f) => f.username === username);
    if (find(links.friends)) return <span className="tag dim">👥 Friend</span>;
    if (find(links.outgoing)) return <span className="tag dim">Requested</span>;
    const asked = find(links.incoming);
    if (asked) {
      return (
        <button
          className="btn small primary friend-btn"
          onClick={() =>
            void befriend(
              () => api(`/friends/${asked.id}/accept`, { method: 'POST', token: auth.token }),
              `You and ${asked.displayName} are now friends 🎉`,
            )
          }
        >
          Accept
        </button>
      );
    }
    return (
      <button
        className="btn small ghost friend-btn"
        aria-label={`Add @${username} as a friend`}
        onClick={() =>
          void befriend(() => api('/friends/request', { body: { username }, token: auth.token }), `Friend request sent to @${username}`)
        }
      >
        + Add
      </button>
    );
  };

  // tapping someone opens their profile; the host also gets Make host and Remove there
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [confirmHost, setConfirmHost] = useState(false);
  const viewing = viewingId ? [...view.players, ...view.watchers].find((p) => p.id === viewingId) : undefined;
  const openPlayer = (id: string) => {
    setConfirmHost(false);
    setViewingId(id);
  };

  // joining a friend's room gives up this one
  const joinFriend = (userId: string, watch: boolean) => actions.joinFriend(userId, watch, me?.name ?? '');

  // removing someone asks first, in the app
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const remove = (id: string, name: string) => setRemoving({ id, name });

  const removeButton = (id: string, name: string) =>
    isHost && id !== view.meId ? (
      <button className="remove-btn" aria-label={`Remove ${name}`} onClick={() => remove(id, name)}>
        ✕
      </button>
    ) : null;

  // one person's row in the Players panel (flat, or inside a side card with 👥 Pair up, where tail is its 🔄 Swap)
  const playerRow = (p: PublicPlayer, tail?: ReactNode) =>
    p.bot ? (
      <li key={p.id} className="player-row bot-row">
        <span className="row-open">
          <Avatar name={p.name} bot size="sm" member={p.id} />
          <span className="grow">
            <span data-no-translate>{p.name}</span> <SazaTag badge={p.saza} />
          </span>
        </span>
        <span className="tag dim">Bot</span>
        {tail}
        {removeButton(p.id, p.name)}
      </li>
    ) : (
      <li key={p.id} className={cx('player-row', !p.connected && 'offline')}>
        <button type="button" className="row-open" aria-label={`${p.name}'s profile`} onClick={() => openPlayer(p.id)}>
          <Avatar name={p.name} avatar={p.avatar} size="sm" member={p.id}>
            <LiveMark player={p} />
          </Avatar>
          <span className="grow">
            <span data-no-translate>{p.name}</span>
            {p.id === view.meId && <span className="muted"> (you)</span>} <CoHostTag view={view} id={p.id} /> <LevelBadge level={p.level} /> <SazaTag badge={p.saza} /> <StreakMark player={p} /> <MuteMark player={p} />
            {p.rank && <RankMini rank={p.rank} />}
            {coinsOn && (
              <span className={cx('player-coins', ((!p.registered && mustLogIn) || short.includes(p)) && 'warn')}>
                {p.registered ? `🪙 ${compactCoins(p.coins ?? 0)}` : 'guest'}
                {mustLogIn && !p.registered && ' · must log in'}
                {short.includes(p) && ' · not enough'}
              </span>
            )}
            {/* everyone but the host says when they're ready to start */}
            {p.id !== view.hostId && (
              <span className={cx('player-ready', p.ready ? 'yes' : 'no')}>{p.ready ? '✅ Ready' : '⏳ Not ready'}</span>
            )}
          </span>
        </button>
        {p.id === view.hostId && <span className="tag">Host</span>}
        {!p.connected && <span className="tag dim">offline</span>}
        {friendButton(p.id, p.username)}
        {tail}
        {removeButton(p.id, p.name)}
      </li>
    );

  return (
    <main className="screen lobby">
      <SuitDrift />
      <header className="lobby-head">
        <div className="grow">
          <p className="label">Room code</p>
          <p className="room-code" aria-label={view.code}>
            {[...view.code].map((ch, i) => (
              <span key={i} aria-hidden style={{ '--i': i } as CSSProperties}>
                {ch}
              </span>
            ))}
          </p>
        </div>
        <QuickChat onSend={actions.chat} view={view} />
        <AccountCorner auth={auth} roomCode={view.code} onInvite={actions.invite} onJoin={joinFriend} showOnline={false} />
      </header>

      <SeasonStrip season={season} compact />

      {/* every game is ranked: what it is, where I stand and what each place does (older servers: nothing) */}
      <RankBanner view={view} />

      {/* live voice for seated players (and watchers while the host lets them talk); a row of its own, since the header is full */}
      {voiceAllowed(view, view.meId) && (
        <section className="live-voice-row">
          <span className="grow">
            🎧 Live voice
            <small>{liveCount > 0 ? ` · ${liveCount} in` : view.watchTalk ? '' : ' · players only'}</small>
          </span>
          <LiveVoiceButtons view={view} onToast={actions.toast} wide />
        </section>
      )}
      <LiveVoiceNotice />

      {view.players.length + view.watchers.length < ROOM_LIMIT && (
        <InvitePanel
          code={view.code}
          pin={view.pin}
          from={{ kind: view.config.game ?? 'bluff', by: view.players.find((p) => p.id === view.meId)?.name ?? auth.user?.displayName }}
          onToast={actions.toast}
          onFriends={auth.user ? () => setFriendsOpen(true) : undefined}
          requests={auth.friendRequests}
          online={friendsNow ? friendsNow.filter((f) => f.online && f.inRoom !== 'here').length : 0}
        />
      )}

      <section className="panel">
        <h2 className="section-title">
          Players{' '}
          <span key={view.players.length} className="muted bump">
            {view.players.length}/{maxSeats}
          </span>
        </h2>
        {pairsLive && view.sides ? (
          <SideCards view={view} actions={actions} isHost={isHost} row={playerRow} />
        ) : (
          <ul className="player-list">{view.players.map((p) => playerRow(p))}</ul>
        )}
        {isHost && !seatsFull && people < ROOM_LIMIT && (
          <button className="btn block add-bot" onClick={() => void actions.addBot()}>
            🤖 Add a bot
          </button>
        )}
        {seatsNow < info.minPlayers && (
          <p className="muted small add-bot-note need-players">
            {info.minPlayers === info.maxPlayers ? `👥 Needs exactly ${info.minPlayers} players (add bots)` : `👥 Needs at least ${info.minPlayers} players (add bots)`}
          </p>
        )}
        {isHost && view.players.length + view.watchers.length > 1 && (
          <p className="muted small tap-hint">Tap a player to see their profile or make them the host</p>
        )}
        {/* the co-host: how to pass the role on or give it up */}
        {coHostMe(view) && <p className="muted small tap-hint">Tap a player to pass co-host on, or yourself to stop</p>}
        {canSet && <PairsRow view={view} onPick={(on) => set({ pairs: on })} />}
      </section>

      {/* right under the players: am I playing or watching */}
      {/* an admin nobody can see can't sit down: the bar on top says so */}
      {!hiddenAdmin && (
        <section className="mode-row">
          <span className="grow">{meWatching ? "You're watching" : "You're playing"}</span>
          <div className="mini-seg" role="group" aria-label="Play or watch">
            <button
              className={cx(!meWatching && 'on')}
              aria-pressed={!meWatching}
              disabled={!!meWatching && seatsFull}
              onClick={() => meWatching && void actions.setWatching(false)}
            >
              🎮 Play
            </button>
            <button className={cx(meWatching && 'on')} aria-pressed={!!meWatching} onClick={() => !meWatching && void actions.setWatching(true)}>
              👀 Watch
            </button>
          </div>
        </section>
      )}

      {teamGame && <TeamSlots view={view} actions={actions} isHost={isHost} />}

      {view.watchers.length > 0 && (
        <section className="panel">
          <h2 className="section-title">
            Watching <span className="muted">{view.watchers.length}</span>
          </h2>
          {!hiddenAdmin && view.watchers.some((w) => w.id === view.meId) && (
            <p className="muted small watch-note">
              {!meWatching?.byChoice
                ? 'Seats are full · you get the next free one'
                : seatsFull
                  ? `All ${maxSeats} seats are taken right now`
                  : 'Switch to Play to take a seat'}
            </p>
          )}
          <ul className="player-list">
            {view.watchers.map((w) => (
              <li key={w.id} className={cx('player-row', !w.connected && 'offline')}>
                <button type="button" className="row-open" aria-label={`${w.name}'s profile`} onClick={() => openPlayer(w.id)}>
                  <Avatar name={w.name} avatar={w.avatar} size="sm" member={w.id}>
                    <LiveMark player={w} />
                  </Avatar>
                  <span className="grow">
                    {w.name}
                    {w.id === view.meId && <span className="muted"> (you)</span>} <CoHostTag view={view} id={w.id} /> <LevelBadge level={w.level} />
                  </span>
                </button>
                <span className="tag dim">👀</span>
                {friendButton(w.id, w.username)}
                {removeButton(w.id, w.name)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* everyone else sees the game list too (read only) and can suggest a game in the room chat */}
      {!canSet && <GameBrowse view={view} />}

      {!canSet && (
        <section className="panel settings-summary">
          <h2 className="section-title">Game settings</h2>
          <div className="summary-chips">
            <span className="game-chip">{`${info.emoji} ${info.name}`}</span>
            {typeof view.ranked === 'boolean' && <span className="ranked-chip">{RANK_UI.chip}</span>}
            {fee > 0 ? (
              <>
                <span>{COIN_UI.gamePrice(fee)}</span>
                {stake > 0 && <span>{COIN_UI.stakeEach(stake)}</span>}
              </>
            ) : (
              (stake > 0 || !view.give) && <span>{stake > 0 ? `🪙 ${formatCoins(stake)} each` : '🆓 Free game'}</span>
            )}
            {!!view.give && <span>{COIN_UI.gives(view.give)}</span>}
            {!rang && !plugged && <span>🎴 {view.config.decks === 2 ? '2 decks' : '1 deck'}</span>}
            {plugged ? (
              <>
                {[...(view.cupMatch ? [] : paidChips(view.config)), ...optionChips(view.config)].map((t) => (
                  <span key={t}>{t}</span>
                ))}
                {view.config.teams && <span>👥 2 vs 2</span>}
                {/* chess shows its own bot level in the option chips */}
                {bots.length > 0 && view.config.game !== 'chess' && <span>🤖 {BOT_LEVEL_NAMES[view.config.botLevel ?? 'expert']} bots</span>}
              </>
            ) : rang ? (
              <>
                <span>
                  🂠 Up to {view.config.rangPicks ?? 1} pick{(view.config.rangPicks ?? 1) > 1 ? 's' : ''}
                </span>
                <span>{view.config.rangStack !== false ? '➕ +2/+4 stack' : '➕ No stacking'}</span>
                {view.config.rangChallenge !== false && <span>⚔️ Challenge +4</span>}
                {view.config.rangSwap && <span>🔄 7-0 swap</span>}
                {view.config.rangDoubles && <span>👯 Doubles</span>}
                {view.config.rangForce && <span>⚡ Force play</span>}
                {(view.config.rangTime ?? 0) > 0 && <span>⏱ {view.config.rangTime} min game</span>}
                {(view.config.rangHand ?? 7) !== 7 && <span>🃏 {view.config.rangHand} cards each</span>}
                {(view.config.rangMissed ?? 2) !== 2 && <span>📢 Miss last card: pick {view.config.rangMissed}</span>}
                {view.config.teams && <span>👥 2 vs 2</span>}
              </>
            ) : crazy7 ? (
              <>
                <span>🃏 {view.config.handSize} cards each</span>
                <span>
                  🂠 Up to {view.config.maxPicks} pick{view.config.maxPicks > 1 ? 's' : ''}
                </span>
                <span>{view.config.stack7 ? '7️⃣ 7s stack' : '7️⃣ No stacking'}</span>
                {view.config.c7Power && <span>⚡ Power cards</span>}
              </>
            ) : (
              <>
                <span>{view.config.bluffRule === 'one' ? '👆 Pick one card' : '🃏 Show all cards'}</span>
                {view.config.peeks > 0 && <span>🔍 {view.config.peeks} peek{view.config.peeks > 1 ? 's' : ''}</span>}
                {view.config.shields > 0 && <span>🔒 {view.config.shields} shield{view.config.shields > 1 ? 's' : ''}</span>}
                {view.config.bets && <span>🎲 Bets on calls</span>}
                {view.config.teams && <span>👥 2 vs 2</span>}
                {view.config.saza && <span>🤡 Saza for the loser</span>}
                {view.config.kismat && <span>🍀 Kismat card</span>}
                {view.config.seedhi && <span>🪜 Seedhi</span>}
                {view.config.secretLies && <span>🤐 Lies stay secret</span>}
                {bots.length > 0 && <span>🤖 {BOT_LEVEL_NAMES[view.config.botLevel ?? 'expert']} bots</span>}
              </>
            )}
            {pairsLive && <span>👥 2 per side</span>}
            {(view.config.voice === false || !chatOn('voice', settings)) && <span>🔇 No voice</span>}
            {view.config.turnTimer && <span>⏰ {view.config.turnSec ?? TURN_TIMER.turnSec}s turns</span>}
          </div>
          {/* Ludo with two dice: what the game price is made of */}
          {parts && <p className="muted small">{partsText(parts)}</p>}
          {stake > 0 && <p className="muted small">Winner takes 🪙 {formatCoins(pot)}</p>}
          {/* the 2-sided mind games: what 2, 3 or 4 players play */}
          {plugged && mindPlayers(view.config.game) && <p className="muted small">{`👥 ${mindPlayers(view.config.game)}`}</p>}
          {bots.length > 0 && <p className="muted small">🤖 Bots put in nothing · coins lost to a bot are gone</p>}
          {typeof view.ranked === 'boolean' && <p className="muted small">{RANK_UI.summary}</p>}
        </section>
      )}

      {/* the co-host: what they may do, and the host-only settings as players see them */}
      <CoHostNote view={view} voiceOn={chatOn('voice', settings)} />

      {canSet && (
        <section className="panel">
          <button type="button" className="fold-head" aria-expanded={gamesOpen} onClick={() => setGamesOpen((open) => !open)}>
            <h2 className="section-title">Game</h2>
            <span className={cx('fold-btn', gamesOpen && 'open')}>
              {gamesOpen ? 'Hide' : 'All games'} <i aria-hidden>▾</i>
            </span>
          </button>
          {/* game picker: small art tiles; folded, only the game picked shows */}
          <div className="seg game-seg game-art-seg">
            {GAME_CATALOG.filter((g) => gameListed(g.kind, settings) || view.config.game === g.kind || (g.kind === 'bluff' && isBluff)).map((g) => {
              const on = view.config.game === g.kind || (g.kind === 'bluff' && isBluff);
              if (!gamesOpen && !on) return null;
              return (
                <div key={g.kind} className="gb-tile">
                <button
                  type="button"
                  className={cx('option game-art-opt', on && 'on')}
                  aria-pressed={on}
                  onClick={() => {
                    // folded: the picked tile opens the list; picking another game folds it again
                    if (!gamesOpen) return setGamesOpen(true);
                    if (!on) set(switchTo(g.kind));
                    setGamesOpen(false);
                  }}
                >
                  <span className="game-art-thumb">
                    <GameArt kind={g.kind} />
                    <PriceTag s={settings} kind={g.kind} className="cn-on-art" />
                  </span>
                  <b>{g.name}</b>
                  <span>{GAME_DESC[g.kind] ?? g.tagline}</span>
                </button>
                <LearnButton kind={g.kind} className="under" config={g.kind === view.config.game ? view.config : undefined} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {canSet && plugged && (
        <section className="panel">
          <h2 className="section-title">Game settings</h2>
          {/* the bots' level comes first: it sets how much can be staked */}
          {isHost && info.bots && bots.length > 0 && view.config.game !== 'chess' && <BotLevelPicker value={view.config.botLevel ?? 'expert'} priced={fee > 0} onPick={(level) => set({ botLevel: level })} />}
          {coinsOn && <StakePicker stake={stake} fee={fee} give={view.give} players={view.players.length} config={view.config} bots={bots.length > 0} isHost={isHost} limit={stakeLimit(view)} onPick={(n) => set({ stake: n })} />}
          {view.config.game === 'chess' ? (
            <Suspense fallback={null}>
              <ChessOptions config={view.config} players={view.players} onPick={(id, value) => set(chessPatch(id, value))} />
            </Suspense>
          ) : (
            <GameOptionRows config={view.config} view={view} settings={settings} onPick={(id, value) => set({ opts: { ...view.config.opts, ...pending.current.patch.opts, [id]: value } })} />
          )}
          {info.teams && (
            <SettingRow title="👥 Teams" desc={mindPlayers(view.config.game) ?? '2 vs 2: partners sit opposite. Needs exactly 4 players'}>
              <Choice value={view.config.teams} options={[[false, 'Off'], [true, '2 vs 2']]} onPick={(on) => set({ teams: on, ...(on && view.config.pairs ? { pairs: false } : {}) })} />
            </SettingRow>
          )}
        </section>
      )}

      {canSet && crazy7 && (
        <section className="panel">
          <h2 className="section-title">Game settings</h2>
          {coinsOn && <StakePicker stake={stake} fee={fee} give={view.give} players={view.players.length} config={view.config} bots={bots.length > 0} isHost={isHost} limit={stakeLimit(view)} onPick={(n) => set({ stake: n })} />}
          <SettingRow title="🃏 Cards each" desc="Dealt to every player at the start">
            <Choice<5 | 7> value={view.config.handSize} options={[[5, '5'], [7, '7']]} onPick={(n) => set({ handSize: n })} />
          </SettingRow>
          <div className="setting-row stacked">
            <div className="grow">
              <b>🂠 Picks per turn</b>
              <span>When nothing matches, 1 card is picked for you. Above 1 you may pick more or Pass to stop early.</span>
            </div>
            <div className="mini-seg pick-seg" role="group" aria-label="Picks per turn">
              {Array.from({ length: CRAZY7_MAX_PICKS }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={cx(view.config.maxPicks === n && 'on')}
                  aria-pressed={view.config.maxPicks === n}
                  onClick={() => view.config.maxPicks !== n && set({ maxPicks: n })}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <SettingRow title="7️⃣ Stack 7s" desc={view.config.c7Power ? 'Answer a 7 or a 2 with a 7 or a 2: the next player picks the total' : 'Answer a 7 with a 7: the next player picks 4, then 6…'}>
            <Choice value={view.config.stack7} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ stack7: on })} />
          </SettingRow>
          <SettingRow title="⚡ Power cards" desc="J changes the suit · 8 skips the next player · A reverses · 2 makes the next player pick 2">
            <Choice value={view.config.c7Power === true} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ c7Power: on })} />
          </SettingRow>
          <p className="label">Cards</p>
          <div className="seg">
            <Option on={view.config.decks === 1} disabled={false} title="1 deck" desc="52 cards" onClick={() => set({ decks: 1 })} />
            <Option on={view.config.decks === 2} disabled={false} title="2 decks" desc="104 cards, more 7s" onClick={() => set({ decks: 2 })} />
          </div>
        </section>
      )}

      {canSet && rang && (
        <section className="panel">
          <h2 className="section-title">Game settings</h2>
          {coinsOn && <StakePicker stake={stake} fee={fee} give={view.give} players={view.players.length} config={view.config} bots={bots.length > 0} isHost={isHost} limit={stakeLimit(view)} onPick={(n) => set({ stake: n })} />}
          <div className="setting-row stacked">
            <div className="grow">
              <b>🂠 Picks per turn</b>
              <span>Nothing fits? Keep picking until a card fits, up to this many. At 1 you pick one card, then play it or pass.</span>
            </div>
            <div className="mini-seg pick-seg" role="group" aria-label="Picks per turn">
              {Array.from({ length: RANG_MAX_PICKS }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={cx((view.config.rangPicks ?? 1) === n && 'on')}
                  aria-pressed={(view.config.rangPicks ?? 1) === n}
                  onClick={() => (view.config.rangPicks ?? 1) !== n && set({ rangPicks: n })}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <SettingRow title="➕ Stack +2 and +4" desc="Answer a +2 with a +2 or +4, a +4 with a +4: the next player picks the total">
            <Choice value={view.config.rangStack !== false} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ rangStack: on })} />
          </SettingRow>
          <SettingRow title="⚔️ Challenge the +4" desc="Hit by a +4? Challenge it: if they held the colour, they take the +4 back and pick 4; if not, you pick 6">
            <Choice value={view.config.rangChallenge !== false} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ rangChallenge: on })} />
          </SettingRow>
          <SettingRow title="🔄 7-0 swap" desc="A 7 swaps hands with a player you pick · a 0 passes every hand on">
            <Choice value={view.config.rangSwap === true} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ rangSwap: on })} />
          </SettingRow>
          <SettingRow title="👯 Doubles" desc="On a number, put down all your cards of that number at once (on a 4: every 4 you hold)">
            <Choice value={view.config.rangDoubles === true} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ rangDoubles: on })} />
          </SettingRow>
          <SettingRow title="⚡ Force play" desc="A card you pick that fits is played at once">
            <Choice value={view.config.rangForce === true} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ rangForce: on })} />
          </SettingRow>
          <SettingRow title="🃏 Cards each" desc="Dealt to every player at the start">
            <Choice<5 | 7 | 10> value={view.config.rangHand ?? 7} options={[[5, '5'], [7, '7'], [10, '10']]} onPick={(n) => set({ rangHand: n })} />
          </SettingRow>
          <SettingRow title="📢 Forgot last card" desc="Cards picked by a player caught not saying last card">
            <Choice<1 | 2 | 4> value={view.config.rangMissed ?? 2} options={[[1, '1'], [2, '2'], [4, '4']]} onPick={(n) => set({ rangMissed: n })} />
          </SettingRow>
          {/* stacked: three wide choices leave the text no room beside them */}
          <div className="setting-row stacked">
            <div className="grow">
              <b>⏱ Game time</b>
              <span>When time runs out, the fewest points left win; equal points share the place</span>
            </div>
            <div className="mini-seg" role="group" aria-label="Game time">
              {([[0, 'No limit'], [3, '3 min'], [5, '5 min']] as const).map(([n, label]) => (
                <button key={n} className={cx((view.config.rangTime ?? 0) === n && 'on')} aria-pressed={(view.config.rangTime ?? 0) === n} onClick={() => (view.config.rangTime ?? 0) !== n && set({ rangTime: n })}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <SettingRow title="👥 Teams" desc="2 vs 2: partners sit opposite; when one goes out, both win">
            <Choice value={view.config.teams} options={[[false, 'Off'], [true, '2 vs 2']]} onPick={(on) => set({ teams: on, ...(on && view.config.pairs ? { pairs: false } : {}) })} />
          </SettingRow>
        </section>
      )}

      {canSet && isBluff && <section className="panel">
        <h2 className="section-title">Game settings</h2>
        {/* the bots' level comes first: it sets how much can be staked */}
        {isHost && bots.length > 0 && <BotLevelPicker value={view.config.botLevel ?? 'expert'} priced={fee > 0} onPick={(level) => set({ botLevel: level })} />}
        {coinsOn && <StakePicker stake={stake} fee={fee} give={view.give} players={view.players.length} config={view.config} bots={bots.length > 0} isHost={isHost} limit={stakeLimit(view)} onPick={(n) => set({ stake: n })} />}
        <p className="label">Cards</p>
        <div className="seg">
          <Option on={view.config.decks === 1} disabled={!canSet} title="1 deck" desc="52 cards" onClick={() => set({ decks: 1 })} />
          <Option on={view.config.decks === 2} disabled={!canSet} title="2 decks" desc="104 cards" onClick={() => set({ decks: 2 })} />
        </div>
        <p className="label">When someone calls bluff</p>
        <div className="seg">
          <Option
            on={view.config.bluffRule === 'all'}
            disabled={!canSet}
            title="Show all"
            desc="Every card of that play is turned over"
            onClick={() => set({ bluffRule: 'all' })}
          />
          <Option
            on={view.config.bluffRule === 'one'}
            disabled={!canSet}
            title="Pick one"
            desc="Caller picks one card to turn over"
            onClick={() => set({ bluffRule: 'one' })}
          />
        </div>
        <p className="label">Extras</p>
        <SettingRow title="🔍 Peek power" desc="Secretly see one played card before calling">
          <Choice value={view.config.peeks > 0} options={[[false, 'No'], [true, 'Yes']]} onPick={(on) => set({ peeks: on ? 1 : 0 })} />
        </SettingRow>
        {view.config.peeks > 0 && (
          <SettingRow title="Peeks per player" desc="How many each player gets per game">
            <Choice value={view.config.peeks} options={[[1, '1'], [2, '2'], [3, '3']]} onPick={(n) => set({ peeks: n })} />
          </SettingRow>
        )}
        <SettingRow title="🔒 Card Shield" desc={`Lock a play of up to ${SHIELD_MAX_CARDS} cards: nobody can call or peek it. Not on your last cards`}>
          <Choice value={view.config.shields ?? 0} options={[[0, 'Off'], [1, '1'], [2, '2'], [3, '3']]} onPick={(n) => set({ shields: n })} />
        </SettingRow>
        {isHost && coinsOn && stake > 0 && (
          <SettingRow title="🎲 Bet your call" desc="Bet coins on your Bluff calls">
            <Choice value={view.config.bets} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ bets: on })} />
          </SettingRow>
        )}
        <SettingRow title="👥 Teams" desc="Partners play together, both must finish">
          <Choice value={view.config.teams} options={[[false, 'Off'], [true, '2 vs 2']]} onPick={(on) => set({ teams: on, ...(on && view.config.pairs ? { pairs: false } : {}) })} />
        </SettingRow>
        <SettingRow title="🤡 Saza for the loser" desc="The last player wears a silly badge until they win a game here">
          <Choice value={view.config.saza ?? false} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ saza: on })} />
        </SettingRow>
        <SettingRow title="🤥 Lie reveal" desc="When the game ends, show the lies nobody caught">
          <Choice value={!(view.config.secretLies ?? false)} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ secretLies: !on })} />
        </SettingRow>
        {/* older servers have no house twists */}
        {view.config.kismat !== undefined && (
          <>
            <div className="setting-row stacked twist-presets">
              <div className="grow">
                <b>🎭 Twists</b>
                <span>Classic: no twists · Chaos: both on. Or set each one below</span>
              </div>
              <Choice<'classic' | 'chaos' | null>
                value={twists}
                options={[
                  ['classic', 'Classic'],
                  ['chaos', 'Chaos'],
                ]}
                onPick={(v) => set({ kismat: v === 'chaos', seedhi: v === 'chaos' })}
              />
            </div>
            <SettingRow title="🍀 Kismat card" desc="A random rank each game is wild: it backs up any claim">
              <Choice value={view.config.kismat} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ kismat: on })} />
            </SettingRow>
            <SettingRow title="🪜 Seedhi" desc="Each claim goes one rank down, stays, or goes one up. K and A wrap">
              <Choice value={view.config.seedhi ?? false} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ seedhi: on })} />
            </SettingRow>
          </>
        )}
      </section>}

      {/* older servers have no turn timer */}
      {/* chess has its own clocks, so no turn timer */}
      {canSet && view.config.turnTimer !== undefined && view.config.game !== 'chess' && (
        <section className="panel">
          <div className="setting-row stacked">
            <div className="grow">
              <b>⏰ Turn timer</b>
              <span>{`Seconds a turn. Time up: the bot brain plays for you. Miss ${TURN_TIMER.missesToAway} in a row and you're away (${TURN_TIMER.awaySec}s turns)`}</span>
            </div>
            {/* older servers have only on (30 s) or off */}
            {view.config.turnSec === undefined ? (
              <Choice value={view.config.turnTimer} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ turnTimer: on })} />
            ) : (
              <Choice<number>
                value={view.config.turnTimer ? view.config.turnSec : 0}
                options={[[0, 'Off'], ...TURN_SECONDS.map((n): [number, string] => [n, `${n}s`])]}
                onPick={(n) => set(n === 0 ? { turnTimer: false } : { turnTimer: true, turnSec: n as TurnSeconds })}
              />
            )}
          </div>
          {/* off here, but a game that counts for rank runs a turn timer anyway, like staked tables */}
          {!view.config.turnTimer && view.ranked === true && <p className="muted small tap-hint">{RANKED_TIMER_TEXT}</p>}
        </section>
      )}

      {/* older servers have no voice notes */}
      {/* hidden while an admin has live voice off for the whole app */}
      {isHost && view.config.voice !== undefined && chatOn('voice', settings) && (
        <section className="panel">
          <SettingRow title="🎧 Live voice" desc="Logged-in players in the game can talk and hear each other. Never recorded">
            <Choice value={view.config.voice} options={[[false, 'Off'], [true, 'On']]} onPick={(on) => set({ voice: on })} />
          </SettingRow>
        </section>
      )}

      {/* host: the room's own options come after the game's: lock with a PIN, presets, watchers can talk */}
      {isHost && <h2 className="section-title lobby-group-title">Room options</h2>}
      {isHost && <RoomPrivacy view={view} actions={actions} auth={auth} />}
      {isHost && view.watchTalk !== undefined && (
        <section className="panel">
          <WatchTalkToggle view={view} actions={actions} />
        </section>
      )}

      {!rang && (
        <button className="link-btn tut-link" onClick={() => setLesson(view.config.game)}>
          {hasLearn(view.config.game) ? '▶️ See how to play, with examples' : '📘 How to play: 1-minute practice game'}
        </button>
      )}
      {/* my designs for this game (seated players and watchers alike; sent only while seated) */}
      <LobbyLookButton kind={view.config.game} level={auth.user ? levelOf(auth.user.stats) : 1} guest={!auth.user} />
      <details className="panel rules">
        <summary>How to play {info.name}</summary>
        {plugged ? (
          <Suspense fallback={null}>
            {view.config.game === 'chess' ? <ChessRules variant={gameOpt<ChessVariant>(view.config, 'variant')} /> : <PluggedRules kind={view.config.game} />}
          </Suspense>
        ) : (
          <CardRules config={view.config} />
        )}
      </details>

      <VoicePicker sample={plugged ? 'Please mera goti mat kaato' : rang ? `${me?.name ?? 'Ravi'} played a red seven. Priya is skipped` : crazy7 ? `${me?.name ?? 'Ravi'} played seven of spades. Priya picks 2` : `${me?.name ?? 'Ravi'} played four Queens`} />

      {/* the same login and seat in the other app */}
      <OpenOther place="row" />

      {/* a note over the buttons (why Start waits, a nudge, what two dice cost) gets a solid bar behind it, so nothing reads through */}
      <div className={cx('lobby-actions', !payLogin && ((isHost && startBlock) || (!isHost && (buzzed || (parts && seated && !seated.ready)))) && 'has-note')}>
        {payLogin ? (
          <div className="sticky-row">
            <button className="btn ghost leave-btn" onClick={actions.leave}>
              Leave
            </button>
            <button className="btn primary grow shine ready-go" onClick={() => setLoginOpen(true)}>
              <span>{COIN_UI.logIn}</span>
              <small>{COIN_UI.whenStarts(cost)}</small>
            </button>
          </div>
        ) : isHost ? (
          <>
            {startBlock && <p className="start-block">{startBlock}</p>}
            <div className="sticky-row">
              <button className="btn ghost leave-btn" onClick={actions.leave}>
                Leave
              </button>
              {notReady.length > 0 && view.players.length >= 2 && <BuzzButton actions={actions} />}
              <button className={cx('btn primary grow', startBlock === null ? 'shine' : 'blocked', fee > 0 && 'priced')} disabled={startBlock !== null} onClick={actions.start}>
                {startBlock === null
                  ? fee > 0
                    ? COIN_UI.start(view.players.length, cost)
                    : `Start · ${view.players.length} players${stake > 0 ? ` · 🪙 ${compactCoins(pot)}` : ''}`
                  : notReady.length > 0 && startBlock.startsWith('⏳')
                    ? `⏳ Waiting for ${notReady.length} ${notReady.length === 1 ? 'player' : 'players'}`
                    : '🔒 Start game'}
              </button>
            </div>
          </>
        ) : (
          <>
            {buzzed && <NudgeBanner nudge={buzzed} />}
            {/* before they tap Ready: two dice are on and what they cost */}
            {parts && seated && !seated.ready && <p className="small" style={{ textAlign: 'center', color: 'var(--gold)', fontWeight: 700 }}>{partsText(parts)}</p>}
            <div className="sticky-row">
              <button className="btn ghost leave-btn" onClick={actions.leave}>
                Leave
              </button>
              {seated ? (
                seated.ready ? (
                  // ready: tapping again asks everyone to wait a minute
                  <button className={cx('btn ready-btn grow', myCost > 0 && 'cn-costs')} onClick={() => void actions.setReady(false)}>
                    <span className="cn-ready-line">
                      <span>✅ You're ready</span>
                      <ReadyCoins cost={myCost} />
                    </span>
                    <small>Waiting for the host · tap to wait</small>
                  </button>
                ) : (
                  <button className={cx('btn primary grow shine ready-go', buzzed && 'nudged', myCost > 0 && 'cn-costs')} onClick={() => void actions.setReady(true)}>
                    <span className="cn-ready-line">
                      <span>{myCost > 0 ? COIN_UI.readyPay : "👍 I'm ready"}</span>
                      <ReadyCoins cost={myCost} />
                    </span>
                    {/* a game that costs coins says so here; a guest who may play for free pays nothing */}
                    {myCost === 0 && <small>{payGuests.length > 0 ? COIN_UI.guest : 'Host starts when all are ready'}</small>}
                  </button>
                )
              ) : (
                <p className="waiting grow">
                  ⏳ Waiting for the host to start
                  <span className="dots" aria-hidden>
                    <i>.</i>
                    <i>.</i>
                    <i>.</i>
                  </span>
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {loginOpen && <AccountSheet initial="register" auth={auth} onClose={() => setLoginOpen(false)} onToast={actions.toast} />}

      {viewing && (
        <PlayerSheet
          auth={auth}
          name={viewing.name}
          username={viewing.username}
          level={viewing.level}
          avatar={viewing.avatar}
          memberId={viewing.id}
          onThrow={viewing.id !== view.meId && !watcherMuted(view) ? (i) => void actions.throwAt(viewing.id, i) : undefined}
          onClose={() => setViewingId(null)}
        >
          {/* the co-host: pass the role to this person, or stop (on my own sheet) */}
          {!isHost && <CoHostButton view={view} actions={actions} person={viewing} boxed onDone={() => setViewingId(null)} />}
          {!isHost && viewing.id !== view.meId && <VoteRemoveButton targetId={viewing.id} name={viewing.name} onDone={() => setViewingId(null)} />}
          {isHost && viewing.id !== view.meId && (
            <div className="host-tools">
              <p className="label">Host tools</p>
              {confirmHost ? (
                <div className="confirm-inline">
                  <p>Make {viewing.name} the host? You'll lose the host controls.</p>
                  <div className="confirm-actions">
                    <button className="btn ghost" onClick={() => setConfirmHost(false)}>
                      Cancel
                    </button>
                    <button
                      className="btn primary"
                      onClick={() => {
                        setViewingId(null);
                        void actions.makeHost(viewing.id);
                      }}
                    >
                      Make host
                    </button>
                  </div>
                </div>
              ) : (
                <div className="menu-buttons">
                  <button className="btn block" disabled={!viewing.connected} onClick={() => setConfirmHost(true)}>
                    👑 Make {viewing.name} the host
                  </button>
                  {!viewing.connected && <p className="muted small">They're offline, so they can't be the host right now.</p>}
                  <CoHostButton view={view} actions={actions} person={viewing} onDone={() => setViewingId(null)} />
                  {view.watchers.some((w) => w.id === viewing.id) ? (
                    <button className="btn block" disabled={seatsFull} onClick={() => void actions.setWatching(false, viewing.id)}>
                      🎮 Move to playing{seatsFull ? ` · all ${maxSeats} seats taken` : ''}
                    </button>
                  ) : (
                    <button className="btn block" onClick={() => void actions.setWatching(true, viewing.id)}>
                      👀 Move to watching
                    </button>
                  )}
                  <button
                    className="btn block ghost danger-text"
                    onClick={() => {
                      setViewingId(null);
                      remove(viewing.id, viewing.name);
                    }}
                  >
                    Remove from room
                  </button>
                </div>
              )}
            </div>
          )}
        </PlayerSheet>
      )}
      <SwapPopup view={view} actions={actions} />
      <PairSwapPopup view={view} actions={actions} />
      {removing && (
        <ConfirmBox
          title={`Remove ${removing.name} from the room?`}
          body="They can join again with the room code."
          action="Remove"
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const id = removing.id;
            setRemoving(null);
            void actions.kick(id);
          }}
        />
      )}
      {friendsOpen && (
        <FriendsSheet auth={auth} roomCode={view.code} onInvite={actions.invite} onJoin={joinFriend} onClose={() => setFriendsOpen(false)} />
      )}
      {offerLesson && <LessonOffer game={view.config.game} onPractice={() => setLesson(view.config.game)} onSkip={() => lessonSeen(view.config.game)} />}
      {lesson && (
        // finishing, skipping or backing out all count as seen; a game starting closes it without counting
        <TutorialPage
          game={lesson}
          onDone={() => {
            lessonSeen(lesson);
            setLesson(null);
          }}
          onClose={() => {
            lessonSeen(lesson);
            setLesson(null);
          }}
        />
      )}
    </main>
  );
}
