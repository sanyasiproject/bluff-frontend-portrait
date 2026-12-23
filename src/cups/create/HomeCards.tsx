// Cups home pieces: a cup in my list (trophy, name, format, games, players, a coloured status line), the hero for a match of mine
// that is ready (a ticket: game art stub, faces, countdown ring, ▶ Play), the trophy shelf strip and the loading skeleton
import { useState, type CSSProperties } from 'react';
import { GameArt } from '../../art/GameArt';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import { CUP_TIER_NAMES, gameInfo, type CupCard, type CupMatchView, type CupTrophy, type CupView } from '../../types';
import { Countdown, EntryChip, SideAvatars, isMySide } from '../bits';
import { FORMAT_CHIP, friendCupText, openText, startText } from '../cardText';
import { entryOf } from '../entry/amounts';
import { cupToast, prefetchGame, useServerNow, type CupMe } from '../kit';
import { joinCup, useCupView } from '../live';
import { formatCoins } from '../../lib/coins';
import { PrizeChip } from '../prize/bits';
import { cardPrize } from '../prize/money';
import type { CupsSource } from '../source';
import { shelfCups } from '../shelf';
import { Trophy } from '../Trophy';
import { linkArt } from '../trophyArt';

type Tone = 'ready' | 'live' | 'lobby' | 'wait' | 'out' | 'won' | 'done';

/** where I stand in a cup as a colour and a few words */
export function cardStatus(c: CupCard, now: number): { tone: Tone; text: string } {
  const label = c.next?.label;
  if (c.status === 'ended') return { tone: 'done', text: 'Cup ended' };
  if (c.mine === 'champion') return { tone: 'won', text: 'You won! 🏆' };
  if (c.status === 'done') return { tone: 'done', text: c.championName ? 'won the cup' : 'Finished' };
  if (c.status === 'lobby') return { tone: 'lobby', text: startText(c, now) ?? (c.sides >= c.maxSides ? 'Full · waiting to start' : 'Waiting to start') };
  if (c.mine === 'ready') return { tone: 'ready', text: label ? `Your ${label} is ready` : 'Your match is ready' };
  if (c.mine === 'playing') return { tone: 'live', text: label ? `Playing ${label} now` : "You're playing now" };
  if (c.format === 'open' && c.mine !== 'out') return { tone: c.waiting ? 'live' : 'lobby', text: openText(c, now) };
  if (c.mine === 'out') return { tone: 'out', text: c.format === 'open' ? 'You left · you can come back' : "You're out · watch the rest" };
  return { tone: 'wait', text: label ? `Next: ${label}` : 'Waiting for your next match' };
}

/** a cup in my list; the whole card opens it */
export function MyCupCard({ card, onOpen, style }: { card: CupCard; onOpen: (code: string) => void; style?: CSSProperties }) {
  const st = cardStatus(card, useServerNow(15_000));
  const deadline = st.tone === 'ready' ? card.next?.deadline : null;
  const going = card.status === 'lobby' || card.status === 'running';
  const prize = card.won ? null : going ? cardPrize(card) : null;
  return (
    <button type="button" className={cx('cch-card', `is-${st.tone}`)} style={style} onClick={() => onOpen(card.code)}>
      <span className="cch-card-trophy" aria-hidden>
        <Trophy {...linkArt(card)} size={40} glow={st.tone === 'won' || st.tone === 'ready'} />
      </span>
      <span className="cch-card-body">
        <b className="cch-card-name" data-no-translate>
          {card.name}
        </b>
        <span className="cch-card-meta">
          <span className="cch-fmt">{FORMAT_CHIP[card.format]}</span>
          <span className="cch-card-games" aria-hidden>
            {card.games.slice(0, 3).map((g) => (
              <i key={g}>
                <GameArt kind={g} />
              </i>
            ))}
            {card.games.length > 3 && <em>+{card.games.length - 3}</em>}
          </span>
          <span className="cch-card-count">👥 {`${card.sides}/${card.maxSides}${card.teams ? ' teams' : ''}`}</span>
          {card.won ? <PrizeChip className="is-won">{`+${formatCoins(card.won)}`}</PrizeChip> : prize ? <PrizeChip>{formatCoins(prize)}</PrizeChip> : null}
          {going && <EntryChip entry={card.entry} />}
        </span>
        <span className="cch-card-status">
          <i className="cch-dot" aria-hidden />
          {st.tone === 'done' && card.championName && (
            <span className="cch-card-champ" data-no-translate>
              {card.championName}
            </span>
          )}
          <span>{st.text}</span>
          {deadline ? <Countdown to={deadline} /> : null}
        </span>
      </span>
      <i className="cch-card-go" aria-hidden>
        ›
      </i>
    </button>
  );
}

/** a friend's cup I can join: whose it is, when it starts (or how long it's open), its prize and entry, and one Join button (with an entry the cup's page asks first: it knows whether mine is still in) */
export function FriendCupCard({ card, source, onOpen, offline, style }: { card: CupCard; source: CupsSource; onOpen: (code: string, opts?: { join?: boolean }) => void; offline?: boolean; style?: CSSProperties }) {
  const now = useServerNow(15_000);
  const [busy, setBusy] = useState(false);
  const open = card.format === 'open';
  const prize = cardPrize(card);
  const entry = entryOf(card);
  const join = async () => {
    if (entry) return onOpen(card.code, { join: true });
    setBusy(true);
    await joinCup(source, card.code);
    onOpen(card.code);
  };
  return (
    <article className={cx('cch-card cch-friend', open && 'is-open')} style={style}>
      <button type="button" className="cch-friend-main" onClick={() => onOpen(card.code)}>
        <span className="cch-friend-face" aria-hidden>
          <Avatar name={card.friend?.name ?? card.hostName} avatar={card.friend?.avatar ?? null} size="md" />
          <Trophy {...linkArt(card)} size={24} className="cch-friend-cup" />
        </span>
        <span className="cch-card-body">
          <b className="cch-card-name" data-no-translate>
            {card.name}
          </b>
          <span className="cch-card-meta">
            <span className="cch-fmt">{FORMAT_CHIP[card.format]}</span>
            <span>{`${card.friend?.name ?? card.hostName} is in`}</span>
            <span className="cch-card-count">👥 {`${card.sides}/${card.maxSides}${card.teams ? ' teams' : ''}`}</span>
            {prize ? <PrizeChip>{formatCoins(prize)}</PrizeChip> : null}
            <EntryChip entry={entry} />
          </span>
          <span className="cch-card-status">
            <i className="cch-dot" aria-hidden />
            <span>{friendCupText(card, now)}</span>
          </span>
        </span>
      </button>
      <button type="button" className="btn primary small cch-friend-join" disabled={busy || offline} onClick={() => void join()}>
        {busy ? '…' : 'Join'}
      </button>
    </article>
  );
}

/** my ready (or live) match in a cup: the first one with my side in it */
function myMatch(cup: CupView, meId: string): CupMatchView | null {
  const mine = cup.matches.filter((m) => m.slots.some((x) => isMySide(cup, x.side, meId)));
  return mine.find((m) => m.status === 'ready') ?? mine.find((m) => m.status === 'live') ?? null;
}

/** the cup that needs me now, as a ticket: ▶ Play takes my seat (Back to game when it's on) */
export function ReadyHero({ source, card, me, onOpen, offline }: { source: CupsSource; card: CupCard; me: CupMe; onOpen: (code: string) => void; offline?: boolean }) {
  const { cup } = useCupView(source, card.code);
  const [busy, setBusy] = useState(false);
  const match = cup ? myMatch(cup, me.id) : null;
  const mySide = match && cup ? (match.slots.find((x) => isMySide(cup, x.side, me.id))?.side ?? null) : null;
  const others = match && cup ? match.slots.map((x) => x.side).filter((x): x is string => !!x && x !== mySide) : [];
  const live = match ? match.status === 'live' : card.mine === 'playing';
  const label = match?.label ?? card.next?.label ?? null;
  const deadline = live ? null : (match?.deadline ?? card.next?.deadline ?? null);
  // until the cup is read, a one-game cup still shows its game
  const game = match?.game?.game ?? (!match && card.games.length === 1 ? card.games[0] : null);
  const play = async () => {
    if (!cup || !match) {
      onOpen(card.code);
      return;
    }
    setBusy(true);
    prefetchGame(game);
    const ok = await source.play(cup.id, match.id).catch((err: unknown) => {
      cupToast(err instanceof Error ? err.message : 'Could not open the table');
      return false;
    });
    // on success the app shows the room; stay on "Opening table…" until it does
    if (!ok) setBusy(false);
  };
  return (
    <article className={cx('cch-hero', live && 'live')} aria-label={card.name}>
      <span className="cch-hero-rays" aria-hidden />
      <div className="cch-hero-stub">
        <span className="cch-hero-art" aria-hidden>
          {game ? <GameArt kind={game} /> : <GameArt kind="surprise" emoji={match ? '🎲' : '🏆'} colors={['#8b5cff', '#ff4fa3']} />}
        </span>
        <small className="cch-hero-game">{game ? gameInfo(game).name : match ? 'Surprise 🎲' : 'Your match'}</small>
      </div>
      <div className="cch-hero-main">
        <button type="button" className="cch-hero-cup" onClick={() => onOpen(card.code)}>
          <Trophy {...linkArt(card)} size={20} />
          <span data-no-translate>{card.name}</span>
          <i aria-hidden>›</i>
        </button>
        <b className="cch-hero-title">{live ? (label ? `${label} is on` : 'Your match is on') : label ? `Your ${label} is ready` : 'Your match is ready'}</b>
        <div className="cch-hero-row">
          <span className="cch-hero-vs">
            {cup && mySide ? <SideAvatars cup={cup} side={mySide} size="md" /> : <Avatar name={me.name} avatar={me.avatar} size="md" />}
            {others.length > 0 && cup && (
              <>
                <i className="cch-hero-vs-mark" aria-hidden>
                  vs
                </i>
                {others.slice(0, 3).map((o) => (
                  <SideAvatars key={o} cup={cup} side={o} size="md" />
                ))}
                {others.length > 3 && <em className="cch-hero-more">+{others.length - 3}</em>}
              </>
            )}
          </span>
          {deadline ? <Countdown to={deadline} from={match?.readyAt} ring size={48} label="to join" className="cch-hero-ring" /> : null}
          <button type="button" className={cx('btn primary cch-hero-play', !busy && 'shine')} disabled={busy || offline} onClick={play}>
            {busy ? 'Opening table…' : live ? '↩ Back to game' : '▶ Play'}
          </button>
        </div>
      </div>
    </article>
  );
}

/** my named cups in one slim strip, best first, with "×N" (or a hint to win the first) */
export function TrophyStrip({ trophies }: { trophies: CupTrophy[] }) {
  const cups = shelfCups(trophies);
  return (
    <section className={cx('cch-shelf', trophies.length === 0 && 'empty')} aria-label="Trophy shelf">
      <header className="cch-shelf-head">
        <b>🏆 Trophy shelf</b>
        {trophies.length > 0 && <small>{trophies.length === 1 ? '1 cup won' : `${trophies.length} cups won`}</small>}
      </header>
      {trophies.length === 0 ? (
        <p className="cch-shelf-hint">Win a cup to put its trophy here</p>
      ) : (
        <ul className="cch-shelf-row">
          {cups.map((c, i) => (
            <li key={c.key} className={`tier-${c.tier}`} style={{ '--i': i } as CSSProperties} title={`${CUP_TIER_NAMES[c.tier]} · ${c.name}`}>
              <Trophy kind={c.kind} tier={c.tier} size={34} />
              <small>{c.name}</small>
              <b className="cch-shelf-count">{`×${c.count}`}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** grey shapes where the hero and three cups will be */
export function HomeSkeleton() {
  return (
    <div className="cch-skel" role="status" aria-label="Loading your cups">
      <i className="cch-skel-hero" />
      <i />
      <i />
      <i />
    </div>
  );
}
