import { useMemo, useState, type CSSProperties, type PointerEvent } from 'react';
import '../styles/hub.css';
import '../styles/feature-rotate.css';
import { GameArt } from '../art/GameArt';
import { Icon } from '../art/icons';
import { anyPriced, giveOf, priceOf } from '../coins/prices';
import { PriceTag } from '../coins/PriceTag';
import { COIN_UI } from '../coins/text';
import { cx } from '../lib/cards';
import { FEATURE_ROTATE_MS, useFeatureRotation, useFeatureSwipe } from '../lib/featureRotation';
import { loadLastPlayed } from '../lib/gamePick';
import { gameListed, isNewGame, listedGames } from '../lib/appSettings';
import { homeOrder } from '../lib/favGames';
import { filterGames, filterGroups, NO_FILTER } from '../hub/filter';
import { FilterBar, NoGameFits, SearchBox, useHindiNames } from '../hub/FilterBar';
import { isOfflineKind } from '../offline/setupTypes';
import { GAME_CATEGORIES, gameInfo, type GameCategory, type GameKind, type PublicSettings, type PublicUser } from '../types';
import type { Auth } from '../useAuth';
import { FavGameButton } from './FavGameButton';
import { LearnButton } from '../learn/LearnButton';

/** "2–4 players" / "2–5 players" */
export const playersText = (min: number, max: number) => (min === max ? `${min} players` : `${min}–${max} players`);

/** the banner's games in turn (only games on Home): Home's order */
const bannerGames = (s: PublicSettings | null, user: PublicUser | null): GameKind[] => homeOrder(listedGames(s), s, user).map((g) => g.kind);

/** the banner's first game */
export const featuredKind = (s: PublicSettings | null, user: PublicUser | null): GameKind => bannerGames(s, user)[0] ?? listedGames(null)[0].kind;

/** Home: one big card for the featured game with a gold Play button; it starts on the usual pick and moves through every game on Home every few seconds */
export function FeaturedGame({ kind: start, settings = null, user = null, onPlay }: { kind: GameKind; settings?: PublicSettings | null; user?: PublicUser | null; onPlay: (kind: GameKind) => void }) {
  const list = useMemo(() => bannerGames(settings, user), [settings, user]);
  // a finger or the mouse on the card keeps this game
  const [held, setHeld] = useState(false);
  const { kind, step } = useFeatureRotation(start, list, held);
  const swipe = useFeatureSwipe(step);
  const play = () => !swipe.swiped() && onPlay(kind);
  const g = gameInfo(kind);
  const isNew = isNewGame(g, settings);
  // its place among everyone's most played games (-1: not played yet)
  const rank = settings?.popular?.indexOf(kind) ?? -1;
  const price = priceOf(settings, kind);
  return (
    <section
      className={cx('nt-feature', held && 'is-held')}
      aria-label={`Featured: ${g.name}`}
      style={{ '--from': g.colors[0], '--to': g.colors[1], '--rotate-ms': `${FEATURE_ROTATE_MS}ms` } as CSSProperties}
      onPointerEnter={(e: PointerEvent) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onPointerDown={(e: PointerEvent) => {
        setHeld(true);
        swipe.onPointerDown(e);
      }}
      onPointerUp={(e: PointerEvent) => {
        if (e.pointerType !== 'mouse') setHeld(false);
        swipe.onPointerUp(e);
      }}
      onPointerCancel={() => setHeld(false)}
    >
      <div key={`art-${kind}`} className="nt-feature-art nt-feature-swap">
        <GameArt kind={kind} />
        {isNew && <span className="nt-badge new nt-feature-badge">New</span>}
      </div>
      {list.length > 1 && (
        <>
          <button type="button" className="nt-feature-nav prev" aria-label="Previous game" onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="nt-feature-nav next" aria-label="Next game" onClick={() => step(1)}>
            ›
          </button>
        </>
      )}
      {list.length > 1 && <span key={`t-${kind}`} className="nt-feature-timer" aria-hidden />}
      <LearnButton kind={kind} onPlay={onPlay} />
      <div key={`txt-${kind}`} className="nt-feature-body nt-feature-swap">
        <p className="nt-feature-kicker">{isNew ? 'New game' : user?.favGames?.includes(kind) ? 'Your favourite' : rank === 0 ? 'Most played' : rank > 0 && rank < 10 ? 'Popular' : 'Try this'}</p>
        <h2 className="nt-title nt-feature-name">{g.name}</h2>
        <p className="nt-feature-tag">{g.tagline}</p>
        <div className="nt-feature-row">
          <span className="nt-feature-players">
            <Icon name="friends" size={16} />
            {playersText(g.minPlayers, g.maxPlayers)}
          </span>
          {anyPriced(settings) && <span className={cx('nt-feature-players nt-feature-price', price === 0 && 'is-free')}>{COIN_UI.gameLine(price, giveOf(settings, kind))}</span>}
          <button type="button" className="nt-btn big nt-feature-play" onClick={play}>
            <Icon name="play" size={22} />
            {`Play ${g.name}`}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Home: every game as a tile; tapping one picks it for the next room */
export function GameHub({ picked, settings = null, auth, onPick }: { picked: GameKind | null; settings?: PublicSettings | null; auth?: Auth; onPick: (kind: GameKind) => void }) {
  const [picks, setCat] = useState<GameCategory | 'all' | 'new' | 'free'>('all');
  // for now only: a refresh shows every game again
  const [filter, setFilter] = useState(NO_FILTER);
  // read once per visit to Home; hidden or switched-off games left out
  const lastPlayed = useMemo(loadLastPlayed, []);
  const recent = lastPlayed.filter((k) => gameListed(k, settings));
  // my favourite games first (most played by me first), then NEW games, then most played by everyone (the server's last 30 days)
  const user = auth?.user ?? null;
  const favs = new Set(user?.favGames ?? []);
  const listed = homeOrder(listedGames(settings), settings, user);
  const fresh = listed.filter((g) => isNewGame(g, settings));
  // some games cost coins: the free ones have a chip too
  const priced = anyPriced(settings);
  const free = priced ? listed.filter((g) => priceOf(settings, g.kind) === 0) : [];
  const cat = (picks === 'new' && fresh.length === 0) || (picks === 'free' && free.length === 0) ? 'all' : picks;
  const facts = { settings, user, offline: isOfflineKind, hindi: useHindiNames(filter.text) };
  const ofCat = cat === 'new' ? fresh : cat === 'free' ? free : listed.filter((g) => cat === 'all' || g.category === cat);
  const games = filterGames(ofCat, filter, facts);

  const change = (c: Partial<typeof filter>) => setFilter((f) => ({ ...f, ...c }));

  return (
    <section className="game-hub" aria-label="Games">
      <div className="hub-head">
        <h2 className="section-title nt-title">All games</h2>
        <span className="muted small">{`${games.length} to play`}</span>
      </div>

      <SearchBox
        lift
        text={filter.text}
        onText={(text) => {
          // a name is looked for in every category
          if (text && !filter.text) setCat('all');
          change({ text });
        }}
      />

      <div className="hub-chips" role="tablist" aria-label="Game type">
        <FilterBar groups={filterGroups(listed, filter, facts, priced)} count={games.length} onChange={change} />
        {[
          { id: 'all' as const, name: 'All', emoji: '✨' },
          ...(fresh.length > 0 ? [{ id: 'new' as const, name: 'New', emoji: '🆕' }] : []),
          ...(free.length > 0 ? [{ id: 'free' as const, name: COIN_UI.free, emoji: '🆓' }] : []),
          ...GAME_CATEGORIES,
        ].map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={cx('nt-chip hub-chip', cat === c.id && 'on')} onClick={() => setCat(c.id)}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="hub-recent" role="group" aria-label="Last played">
          <span className="hub-recent-label">Last played</span>
          {recent.slice(0, 3).map((k) => {
            const g = gameInfo(k);
            return (
              <button key={k} type="button" className={cx('nt-chip hub-recent-pill', picked === k && 'on')} onClick={() => onPick(k)}>
                {g.emoji} {g.name}
              </button>
            );
          })}
        </div>
      )}

      {games.length === 0 ? (
        <NoGameFits
          onClear={() => {
            setCat('all');
            setFilter(NO_FILTER);
          }}
        />
      ) : (
        <div className="hub-grid">
          {games.map((g, i) => (
            // the tile and, for logged-in players, its favourite star (a separate button over the art)
            <div key={g.kind} className={cx('hub-cell', favs.has(g.kind) && 'fav')}>
            <button
              type="button"
              className={cx('hub-tile', picked === g.kind && 'on')}
              aria-pressed={picked === g.kind}
              style={{ '--from': g.colors[0], '--to': g.colors[1], '--i': Math.min(i, 8) } as CSSProperties}
              onClick={() => onPick(g.kind)}
            >
              {/* art on top; badges sit on the art so they never cover the text */}
              <span className="hub-art">
                <GameArt kind={g.kind} />
                {isNewGame(g, settings) && <span className="nt-badge new hub-new">New</span>}
                {recent[0] === g.kind && !isNewGame(g, settings) && <span className="hub-last">Last played</span>}
                {picked === g.kind && <span className="hub-tick" aria-hidden>✓</span>}
                {priced && (
                  <span aria-hidden>
                    <PriceTag s={settings} kind={g.kind} className="cn-on-art" />
                  </span>
                )}
              </span>
              <span className="hub-body">
                <b className="hub-name">{g.name}</b>
                <span className="hub-tag">{g.tagline}</span>
                <span className="hub-meta">
                  <Icon name="friends" size={14} />
                  {playersText(g.minPlayers, g.maxPlayers)}
                </span>
                {/* the price as words for screen readers (the tag on the art is only a number) */}
                {priced && <span className="sr-only">{COIN_UI.costs(priceOf(settings, g.kind), giveOf(settings, g.kind))}</span>}
              </span>
            </button>
            {user && auth && <FavGameButton name={g.name} on={favs.has(g.kind)} onSet={(on) => auth.setFavGame(g.kind, on)} />}
            <LearnButton kind={g.kind} onPlay={onPick} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
