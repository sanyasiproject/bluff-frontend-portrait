import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useBack } from '../lib/back';
import { claimText, cx, placeLabel, rankPlural } from '../lib/cards';
import { compactCoins, formatCoins, signedCoins } from '../lib/coins';
import { winnerMoment } from '../lib/celebrate';
import { confettiAt } from '../lib/motion';
import { nextGameReward, titleOf } from '../lib/progress';
import { LevelBadge } from './LevelBadge';
import {
  BET_STEPS,
  MIN_REWARD_GAME_LABEL,
  backsClaim,
  missionOf,
  RANKS,
  type Card,
  type CoinResult,
  type PublicPlayer,
  type Rank,
  type RevealView,
  type PlayerPlays,
  type RoomView,
  type SazaBadge,
} from '../types';
import { PlayingCard } from './PlayingCard';
import { Rolling } from './Rolling';
import { Avatar } from './Avatar';
import { LiveMark } from './LiveVoice';
import { SazaResult, SazaTag } from './Saza';
import { CoHostOver } from './CoHost';
import { LieRecapBox } from './LieRecap';
import { SecretsReveal } from './SecretMissions';
import { RankedLine } from './Ranked';
import { useOffline } from '../offline/context';
import { CupGameOverBar } from '../cups/CupGameOverBar';
import { startCost } from '../coins/prices';
import { COIN_UI } from '../coins/text';
import { ownNameOf, payersOf, selfIdOf, selfResultOf, sharesSeat } from '../lib/seats';
import { isLast, placeText } from '../rank/places';
import { RankGain, RankWhy } from '../rank/RankResult';

/** open popups, newest last: Escape closes only the top one */
const openPopups: object[] = [];

export function Backdrop({ center, onClose, children }: { center?: boolean; onClose?: () => void; children: ReactNode }) {
  // the phone's back button closes it too; screens without onClose (game over) stay put
  useBack(onClose);
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const me = {};
    openPopups.push(me);
    const el = box.current;
    // named by its heading, and focus moves inside so keyboards and screen readers land here
    const heading = el?.querySelector('h1, h2, h3');
    if (el && heading) {
      heading.id ||= `popup-h-${Math.random().toString(36).slice(2, 8)}`;
      el.setAttribute('aria-labelledby', heading.id);
    }
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || openPopups[openPopups.length - 1] !== me || !close.current) return;
      e.preventDefault();
      close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      openPopups.splice(openPopups.indexOf(me), 1);
    };
  }, []);
  return (
    <div className={cx('backdrop', center && 'center')} onClick={onClose}>
      <div ref={box} tabIndex={-1} className={center ? 'modal' : 'sheet'} role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

interface RankSheetProps {
  hand: Card[];
  selected: string[];
  busy: boolean;
  onPick: (rank: Rank) => void;
  onClose: () => void;
  /** this game's wild rank (Kismat card), if any */
  kismat?: Rank | null;
}

export function RankSheet({ hand, selected, busy, onPick, onClose, kismat = null }: RankSheetProps) {
  const cards = hand.filter((c) => selected.includes(c.id));
  // Kismat cards back up any claim, so only the other cards decide which call is true
  const ranks = new Set(cards.filter((c) => c.rank !== kismat).map((c) => c.rank));
  const honest = ranks.size === 1 ? [...ranks][0] : null;
  const allWild = cards.length > 0 && ranks.size === 0;
  return (
    <Backdrop onClose={onClose}>
      <h3>Call a rank for {selected.length} card{selected.length > 1 ? 's' : ''}</h3>
      <p className="muted small">
        {allWild
          ? `Your 🍀 Kismat ${cards.length === 1 ? 'card backs' : 'cards back'} up any rank you call.`
          : honest
            ? `Your cards really are ${rankPlural(honest)}${cards.length > 1 && cards.some((c) => c.rank === kismat) ? ' (🍀 wild ones count)' : ''}, or bluff with any other rank.`
            : 'Pick any rank: truth or bluff.'}
      </p>
      <div className="rank-grid">
        {RANKS.map((r) => (
          <button key={r} className={cx('rank-btn', (allWild || r === honest) && 'honest')} disabled={busy} onClick={() => onPick(r)}>
            {r}
          </button>
        ))}
      </div>
      <button className="btn ghost block" onClick={onClose}>
        Cancel
      </button>
    </Backdrop>
  );
}

interface PickSheetProps {
  count: number;
  /** the back of the player whose cards these are */
  back: string;
  /** and their shop aura */
  aura?: string | null;
  who: string;
  claim: string;
  onPick: (index: number) => void;
  onClose: () => void;
  /** this game's wild rank (Kismat card), if any */
  kismat?: Rank | null;
}

export function PickSheet({ count, back, aura, who, claim, onPick, onClose, kismat = null }: PickSheetProps) {
  return (
    <Backdrop onClose={onClose}>
      <h3>Pick one card to turn over</h3>
      <p className="muted small">
        {who} said {claim}. If your card doesn't match, they pick up the pile. If it matches, you do.
        {kismat && ` 🍀 ${rankPlural(kismat)} count as a match.`}
      </p>
      <div className="pick-row">
        {Array.from({ length: count }, (_, i) => (
          <PlayingCard key={i} faceDown back={back} aura={aura} size={count > 8 ? 'md' : 'lg'} className="pick-card" onClick={() => onPick(i)} />
        ))}
      </div>
      <button className="btn ghost block" onClick={onClose}>
        Cancel
      </button>
    </Backdrop>
  );
}

interface PeekSheetProps {
  count: number;
  /** the back of the player whose cards these are */
  back: string;
  /** and their shop aura */
  aura?: string | null;
  /** cards already peeked at in this play */
  peeked: { index: number; card: Card }[];
  left: number;
  /** the claim being peeked at and this game's Kismat rank, so a wild card reads as a match */
  claim?: Rank;
  kismat?: Rank | null;
  onPeek: (index: number) => Promise<void>;
  onClose: () => void;
}

/** tap a face-down card of the last play to see it; only you see it */
export function PeekSheet({ count, back, aura, peeked, left, claim, kismat = null, onPeek, onClose }: PeekSheetProps) {
  const [busy, setBusy] = useState(false);
  const seen = new Map(peeked.map((p) => [p.index, p.card]));
  return (
    <Backdrop onClose={onClose}>
      <h3>🔍 Peek at a card</h3>
      <p className="muted small">
        Tap a card to see it secretly. Others only see that you peeked. {left} peek{left === 1 ? '' : 's'} left this game.
      </p>
      {claim && kismat && kismat !== claim && peeked.some((p) => p.card.rank === kismat) && (
        <p className="wild-note">
          🍀 {rankPlural(kismat)} are wild: they count as {rankPlural(claim)}
        </p>
      )}
      <div className="pick-row">
        {Array.from({ length: count }, (_, i) => {
          const card = seen.get(i);
          return card ? (
            <PlayingCard key={i} card={card} size={count > 8 ? 'md' : 'lg'} className="flip" wild={kismat !== null && card.rank === kismat} />
          ) : (
            <PlayingCard
              key={i}
              faceDown
              back={back}
              aura={aura}
              size={count > 8 ? 'md' : 'lg'}
              className={cx('pick-card', (left === 0 || busy) && 'disabled')}
              onClick={
                left > 0 && !busy
                  ? async () => {
                      setBusy(true);
                      await onPeek(i);
                      setBusy(false);
                    }
                  : undefined
              }
            />
          );
        })}
      </div>
      <button className="btn ghost block" onClick={onClose}>
        Done
      </button>
    </Backdrop>
  );
}

/** pick how many coins to bet on the next Bluff call, before tapping Bluff */
export function BetSheet({ limit, value, onPick, onClose }: { limit: number; value: number; onPick: (n: number) => void; onClose: () => void }) {
  const steps = BET_STEPS.filter((n) => n <= limit);
  return (
    <Backdrop onClose={onClose}>
      <h3>🎲 Bet on your Bluff call</h3>
      <p className="bet-note">
        Pick your bet <b>first</b>, then tap <b>Bluff!</b> Right call: you win it from them. Wrong call: you pay it. Coins move when the
        game ends.
      </p>
      <div className="stake-grid">
        <button className={cx('stake-chip', value === 0 && 'on')} onClick={() => onPick(0)}>
          No bet
        </button>
        {steps.map((n) => (
          <button key={n} className={cx('stake-chip', value === n && 'on')} onClick={() => onPick(n)}>
            {compactCoins(n)}
          </button>
        ))}
      </div>
      <p className="muted small">You can bet up to {formatCoins(limit)} right now (never more than the stake).</p>
      <button className="btn ghost block" onClick={onClose}>
        Close
      </button>
    </Backdrop>
  );
}

interface RevealProps {
  reveal: RevealView;
  name: (id: string) => string;
  /** the back of the player who made the play, for cards left face down */
  back: string;
  /** that player's shop aura, for the same cards */
  aura?: string | null;
  onClose: () => void;
  /** this game's wild rank (Kismat card), if any */
  kismat?: Rank | null;
}

export function RevealOverlay({ reveal, name, back, aura, onClose, kismat = null }: RevealProps) {
  // a Kismat card that isn't the claimed rank still backs the claim: say why
  const wildHelped = kismat !== null && kismat !== reveal.rank && reveal.cards.some((c) => c?.rank === kismat);
  return (
    <Backdrop center onClose={onClose}>
      <div className={cx('reveal', reveal.bluff ? 'caught' : 'truth')} onClick={onClose}>
        <p className="muted small">
          {name(reveal.callerId)} called bluff on {name(reveal.playerId) === 'You' ? 'you' : name(reveal.playerId)}
        </p>
        <h3 className="reveal-title">{reveal.bluff ? 'Caught bluffing!' : 'It was the truth!'}</h3>
        <p className="small">Claimed {claimText(reveal.cards.length, reveal.rank)}</p>
        {wildHelped && <p className="small wild-note">🍀 {rankPlural(kismat)} are wild: they count as {rankPlural(reveal.rank)}</p>}
        <div className="reveal-cards">
          {reveal.cards.map((c, i) => (
            <div
              key={i}
              className={cx('reveal-slot', c && (backsClaim(c, reveal.rank, kismat) ? 'match' : 'miss'), reveal.pickedIndex === i && 'picked')}
            >
              <PlayingCard
                card={c}
                back={back}
                aura={aura}
                size={reveal.cards.length > 8 ? 'sm' : 'md'}
                wild={!!c && c.rank === kismat}
                className={c ? 'flip' : undefined}
                style={{ animationDelay: `${120 + Math.min(i, 10) * 110}ms` }}
              />
              {c && <span className="mark">{backsClaim(c, reveal.rank, kismat) ? '✓' : '✗'}</span>}
            </div>
          ))}
        </div>
        <p className="reveal-result">
          <b>{name(reveal.loserId)}</b> {name(reveal.loserId) === 'You' ? 'pick' : 'picks'} up {reveal.pileCount} {reveal.pileCount === 1 ? 'card' : 'cards'}
        </p>
        {reveal.bet > 0 && (
          <p className="reveal-bet">
            🎲 {name(reveal.loserId)} {name(reveal.loserId) === 'You' ? 'lose' : 'loses'} the 🪙 {formatCoins(reveal.bet)} bet to{' '}
            {name(reveal.loserId === reveal.callerId ? reveal.playerId : reveal.callerId)}
          </p>
        )}
      </div>
    </Backdrop>
  );
}

interface GameOverProps {
  view: RoomView;
  onLobby: () => void;
  /** host only: deal again with the same players and settings */
  onRematch?: () => Promise<unknown>;
  /** my level when the game started, to show a level up */
  startLevel?: number | null;
  /** Saza: the winner swaps the loser's badge */
  onPickSaza?: (badge: SazaBadge) => Promise<unknown>;
  /** lie reveal: everything one player put down and still held */
  onShowPlays?: (playerId: string) => Promise<PlayerPlays>;
}

export function GameOver({ view, onLobby, onRematch, startLevel, onPickSaza, onShowPlays }: GameOverProps) {
  const [busy, setBusy] = useState(false);
  // one phone, no server: no coins or XP, and the lobby button changes the players
  const offline = useOffline();
  const box = useRef<HTMLDivElement>(null);
  // winners (and watchers) get confetti; losers don't need it
  useEffect(() => {
    if (view.stopped || view.winnerIds.length === 0) return;
    if (view.winnerIds.includes(view.meId)) confettiAt(box.current, { count: 80, spread: 1.5 });
    else if (!view.players.some((p) => p.id === view.meId)) confettiAt(box.current, { count: 36, spread: 1 });
    // the trophy and fireworks for everyone, a crown on the winner's seat, 🙈 over the losers
    winnerMoment(view.winnerIds, [...view.loserIds.filter((id) => !view.winnerIds.includes(id))]);
  }, []);
  // finishing order, then whoever still held cards, lowest card value first
  const ranked = [...view.players].sort((a, b) => (a.place ?? 99) - (b.place ?? 99));
  // the last place only; everyone above it shows their own
  const lost = (p: PublicPlayer) => isLast(view, p);
  const won = (id: string) => view.winnerIds.includes(id);
  // 2v2: the winning team wins and everyone else lost (🤝: a draw)
  const winnersOnly = !!view.teams;
  const medal = (p: PublicPlayer) =>
    won(p.id) ? '🥇' : winnersOnly && view.winnerIds.length === 0 && p.place ? '🤝' : lost(p) || !p.place || winnersOnly ? '🙈' : (['🥇', '🥈', '🥉'][p.place - 1] ?? placeLabel(p.place));
  // 4th and below show the place as a word, smaller than a medal so it stays on one line
  const medalWord = (p: PublicPlayer) => !won(p.id) && !lost(p) && !winnersOnly && (p.place ?? 0) > 3;
  // still holding cards when it ended: ranked by their value (A 1 … K 13), or Rang card points
  const left = (p: PublicPlayer) => (p.cardCount > 0 && p.handValue !== null ? ` · ${p.handValue} ${view.rang ? 'pts' : 'value'}` : '');
  // the last one's cards count only where cards decide the places; in Bluff they simply lost
  const held = (p: PublicPlayer) => (lost(p) && !(view.endedEarly || view.crazy7 || view.rang) ? '' : left(p));
  const label = (p: PublicPlayer) =>
    won(p.id)
      ? `${p.place ? `${placeLabel(p.place)} · ` : ''}Winner`
      : lost(p) && winnersOnly
        ? 'Lost'
        : p.place
          ? placeText(p.place, lost(p), held(p))
          : lost(p)
            ? held(p)
              ? `Lost${held(p)}`
              : 'Loser'
            : '';
  const winningTeam = view.teams && view.winnerIds.length > 0 ? (view.teams[0].includes(view.winnerIds[0]) ? '🔵' : '🟠') : null;
  // players who used Leave game are still part of this game's result
  const nameOf = (id: string) =>
    id === view.meId || id === selfIdOf(view) ? 'You' : ([...view.players, ...view.leftPlayers].find((p) => p.id === id)?.name ?? 'Someone');
  return (
    <Backdrop center>
      <div className="reveal gameover" ref={box}>
        <h3 className="reveal-title">{view.stopped ? 'Game stopped' : view.endedEarly ? 'Game ended' : view.rang?.timedOut ? "⏱ Time's up" : 'Game over'}</h3>
        {view.rang?.timedOut && !view.stopped && <p className="muted small">Ranked by points left: fewest first, equal points share the place</p>}
        {winningTeam && (
          <p className="team-win">
            {winningTeam} Team {view.winnerIds.map(nameOf).join(' & ')} {view.winnerIds.includes(view.meId) ? 'win! 🎉' : 'win'}
          </p>
        )}
        {view.endedEarly && (
          <p className="muted small">
            The host ended it: {view.teams ? "1st place's team wins, everyone else loses" : '1st place wins, the rest by card value left (A 1 … K 13)'}
          </p>
        )}
        <ol className="results">
          {ranked.map((p, i) => (
            <li key={p.id} className={cx(lost(p) && 'loser', won(p.id) && 'winner')} style={{ '--i': i } as CSSProperties}>
              <span className={cx('medal', medalWord(p) && 'medal-word')}>{medal(p)}</span>
              <span className="grow">
                <span data-no-translate>{p.name}</span>
                {p.id === view.meId && <span className="muted"> (you)</span>} <LevelBadge level={p.level} /> <SazaTag badge={p.saza} />
              </span>
              <span className="rk-end">
                <RankGain view={view} player={p} />
                <span className="muted">{label(p)}</span>
              </span>
            </li>
          ))}
          {view.leftPlayers.map((p, i) => (
            <li key={p.id} className="loser" style={{ '--i': ranked.length + i } as CSSProperties}>
              <span className="medal">🚪</span>
              <span className="grow">
                <span data-no-translate>{p.name}</span> <LevelBadge level={p.level} />
              </span>
              <span className="rk-end">
                <RankGain view={view} player={p} />
                <span className="muted">Left · Lost</span>
              </span>
            </li>
          ))}
        </ol>
        <SazaResult view={view} nameOf={nameOf} onPick={onPickSaza} />
        <LieRecapBox view={view} nameOf={nameOf} onShowPlays={onShowPlays} />
        <SecretsReveal view={view} nameOf={nameOf} />
        {view.awards.length > 0 && (
          <div className="awards">
            <p className="label">Awards</p>
            {view.awards.map((a) => (
              <div key={a.title} className="award">
                <span className="award-emoji">{a.emoji}</span>
                <div className="grow">
                  <b>{a.title}</b>
                  <p className="muted small">
                    {a.playerIds.map(nameOf).join(' & ')} · {a.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        {offline ? <p className="muted small off-over-note">📴 Offline game · no coins, XP or ratings</p> : <CoinSummary view={view} nameOf={nameOf} startLevel={startLevel ?? null} />}
        {!offline && <RankWhy view={view} meId={selfIdOf(view)} />}
        {/* a cup match: the series score or the result and the way back to the cup, instead of rematch and lobby */}
        {view.cupMatch ? (
          <CupGameOverBar view={view} />
        ) : (
          <>
            {onRematch ? (
              <button
                className={cx('btn primary block shine', !!view.fee && 'priced')}
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await onRematch();
                  setBusy(false);
                }}
              >
                {view.fee ? COIN_UI.again(startCost(view)) : <>🔁 Play again{startCost(view) > 0 ? ` · 🪙 ${formatCoins(startCost(view))} each` : ''}</>}
              </button>
            ) : (
              <>
                <p className="muted small">Waiting for the host to play again…</p>
                {!!view.fee && <p className="muted small">{COIN_UI.next(startCost(view))}</p>}
              </>
            )}
            <button className="btn ghost block" onClick={onLobby}>
              {offline ? '👥 Change players' : 'Back to lobby'}
            </button>
            {/* the host and the co-host: give, pass or take back the co-host role, as in the lobby */}
            <CoHostOver />
          </>
        )}
      </div>
    </Backdrop>
  );
}

/** this game's XP plus its missions and secret card; older servers send neither */
const totalXp = (r: CoinResult) => r.xp + (r.secretXp ?? 0) + (r.missionsDone ?? []).reduce((sum, m) => sum + m.xp, 0);

/** coins and XP as one short label */
const paidText = (coins: number, xp: number) =>
  [coins > 0 && `+${formatCoins(coins)} 🪙`, xp > 0 && `+${formatCoins(xp)} XP`].filter(Boolean).join(' · ');

/** each mission this game finished for me, my secret card and shop boosts, with what they paid */
function MissionLines({ result }: { result: CoinResult }) {
  const done = result.missionsDone ?? [];
  const secretXp = result.secretXp ?? 0;
  // shop boosts: already counted in the totals, shown so the boost is felt
  const boostXp = result.boostXp ?? 0;
  const boostCoins = result.boostCoins ?? 0;
  return (
    <>
      {done.map((m, i) => {
        const def = missionOf(m.id);
        return (
          <p key={`${m.id}:${i}`} className="mission-line" style={{ '--i': i } as CSSProperties}>
            <span className="mission-line-title">
              🎯 Mission done
              {def && (
                <>
                  : <b>{def.title}</b>
                </>
              )}
            </span>
            <span className="mission-line-reward">{paidText(m.coins, m.xp)}</span>
          </p>
        );
      })}
      {secretXp > 0 && (
        <p className="mission-line secret" style={{ '--i': done.length } as CSSProperties}>
          <span className="mission-line-title">🤫 Secret mission done</span>
          <span className="mission-line-reward">{paidText(0, secretXp)}</span>
        </p>
      )}
      {boostXp > 0 && (
        <p className="mission-line boost" style={{ '--i': done.length + 1 } as CSSProperties}>
          <span className="mission-line-title">⚡ +{boostXp} XP from boost</span>
        </p>
      )}
      {boostCoins > 0 && (
        <p className="mission-line boost" style={{ '--i': done.length + 2 } as CSSProperties}>
          <span className="mission-line-title">🪙 +{formatCoins(boostCoins)} from Coin Magnet</span>
        </p>
      )}
      {(result.passXp ?? 0) > 0 && (
        <p className="mission-line" style={{ '--i': done.length + 3 } as CSSProperties}>
          <span className="mission-line-title">🎟️ +{result.passXp} season pass XP</span>
        </p>
      )}
    </>
  );
}

/** XP this game gave me (missions and secret card included), and a level up if it happened */
function XpLine({ result, startLevel }: { result: CoinResult; startLevel: number | null }) {
  const level = result.level;
  const levelUp = level !== null && startLevel !== null && level > startLevel;
  const title = level !== null ? titleOf(level) : null;
  return (
    <p className={cx('daily-line xp-line', levelUp && 'level-up')}>
      ⭐ +<Rolling value={totalXp(result)} format={formatCoins} /> XP
      {levelUp && title && (
        <>
          {' '}
          · 🎉 Level up! <b>Lv {level}</b> {title.emoji} {title.title}
        </>
      )}
    </p>
  );
}

/** your games today and the next daily reward, or why this game didn't count */
function DailyProgress({ result }: { result: CoinResult }) {
  const games = result.gamesToday ?? 0;
  if (!result.counted) {
    return <p className="daily-line">{`⏱ Under ${MIN_REWARD_GAME_LABEL}: this game doesn't count for daily rewards`}</p>;
  }
  const next = nextGameReward(games);
  return (
    <p className="daily-line">
      {`🎯 ${games} ${games === 1 ? 'game' : 'games'} today ·`}{' '}
      {next ? (
        <>
          {next.left} more for <b className="gold-text">+{formatCoins(next.coins)}</b>
        </>
      ) : (
        'all daily rewards collected'
      )}
    </p>
  );
}

/** what this game cost me to play: paid at the start, or back because it was stopped early */
function PriceLine({ result }: { result?: CoinResult }) {
  if (result?.feeBack) return <p className="muted small">{COIN_UI.back(result.feeBack)}</p>;
  return result?.fee ? <p className="muted small">{COIN_UI.paid(result.fee)}</p> : null;
}

/** who won or paid how many coins, daily game rewards, and your next daily target */
function CoinSummary({ view, nameOf, startLevel }: { view: RoomView; nameOf: (id: string) => string; startLevel: number | null }) {
  const stake = view.config.stake;
  const everyone = [...view.players, ...view.leftPlayers];
  if (!everyone.some((p) => p.registered)) return null;
  if (view.stopped) {
    // a game that costs coins: only what is known about mine
    const priced = !!view.fee || !!view.coinResults?.some((r) => r.fee || r.feeBack);
    if (priced) return <PriceLine result={selfResultOf(view)} />;
    return stake > 0 ? <p className="muted small">Stopped early · no coins moved</p> : null;
  }
  if (!view.coinResults) return <p className="muted small">Adding up coins…</p>;

  // shared seats: every partner has a row of their own, and mine is mine (not my seat's)
  const rows = view.coinResults.filter((r) => everyone.some((p) => p.id === r.playerId && p.registered) || sharesSeat(view, r.playerId));
  const mine = view.coinResults.find((r) => r.playerId === selfIdOf(view) && r.gamesToday !== null);
  const shared = view.players.some((p) => p.partners?.length);
  const rowName = (id: string) => (shared && id !== selfIdOf(view) ? (ownNameOf(view, id) ?? nameOf(id)) : nameOf(id));
  const showRows = stake > 0 || rows.some((r) => r.bonus > 0 || r.bets !== 0);
  if (!showRows && !mine) return null;
  return (
    <div className="coin-results">
      <p className="label">Rewards</p>
      {stake > 0 && (
        <p className="muted small">
          Pot 🪙 {formatCoins(stake * payersOf(view))} {view.teams ? 'split by the winning team' : 'goes to the winner'}
          {view.players.some((p) => p.bot) && ' · bots win nothing, coins lost to them are gone'}
        </p>
      )}
      <PriceLine result={mine} />
      {showRows &&
        rows.map((r) => (
          <div key={r.playerId} className="coin-row">
            <span className="grow">{rowName(r.playerId)}</span>
            {stake > 0 && (
              <span className={cx('coin-change', r.change >= 0 ? 'up' : 'down')}>
                🪙 <Rolling value={r.change} format={signedCoins} />
              </span>
            )}
            {r.bets !== 0 && (
              <span className={cx('coin-change', r.bets > 0 ? 'up' : 'down')}>
                🎲 <Rolling value={r.bets} format={signedCoins} />
              </span>
            )}
            {r.bonus > 0 && <span className="bonus-chip">🎯 +{formatCoins(r.bonus)}</span>}
          </div>
        ))}
      {rows.some((r) => r.bonus > 0) && <p className="muted small">🎯 Daily games reward</p>}
      {/* what this game gave me for playing it */}
      {!!mine?.give && (
        <div className="coin-row">
          <span className="grow">{COIN_UI.gave}</span>
          <span className="coin-change up">{`+${formatCoins(mine.give)}`}</span>
        </div>
      )}
      {/* my first full game after a friend's link */}
      {mine?.welcome && (
        <div className="coin-row">
          <span className="grow">{`🎁 Gift for coming through ${mine.welcome.from}'s link`}</span>
          <span className="coin-change up">{`+${formatCoins(mine.welcome.coins)}`}</span>
        </div>
      )}
      {mine && <MissionLines result={mine} />}
      {mine && <RankedLine result={mine} />}
      {mine && totalXp(mine) > 0 && <XpLine result={mine} startLevel={startLevel} />}
      {mine && <DailyProgress result={mine} />}
    </div>
  );
}

/** host's list of everyone in the room with a Remove button */
export function PlayersSheet({
  view,
  onRemove,
  onClose,
}: {
  view: RoomView;
  onRemove: (id: string, name: string) => void;
  onClose: () => void;
}) {
  const people = [
    ...view.players.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, level: p.level, watching: false, bot: p.bot, live: p.live, mic: p.mic })),
    // shared seats: the people playing a seat with its owner
    ...(view.mates ?? []).map((w) => ({ id: w.id, name: w.name, avatar: w.avatar, level: w.level, watching: false, bot: false, live: w.live, mic: w.mic })),
    ...view.watchers.map((w) => ({ id: w.id, name: w.name, avatar: w.avatar, level: w.level, watching: !sharesSeat(view, w.id), bot: false, live: w.live, mic: w.mic })),
  ].filter((p) => p.id !== selfIdOf(view));
  return (
    <Backdrop onClose={onClose}>
      <h3>People in this room</h3>
      {people.length === 0 && <p className="muted small">Nobody else is here.</p>}
      <ul className="player-list">
        {people.map((p) => (
          <li key={p.id} className="player-row">
            <Avatar name={p.name} avatar={p.avatar} bot={p.bot} size="sm">
              <LiveMark player={p} />
            </Avatar>
            <span className="grow">
              <span data-no-translate>{p.name}</span>
              <LevelBadge level={p.level} />
              {p.bot && <span className="muted"> · bot</span>}
              {p.watching && <span className="muted"> · watching</span>}
            </span>
            <button className="btn small ghost danger-text" onClick={() => onRemove(p.id, p.name)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button className="btn ghost block" onClick={onClose}>
        Close
      </button>
    </Backdrop>
  );
}
