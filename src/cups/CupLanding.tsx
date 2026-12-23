// A cup link opened without an account: the cup itself comes first (who invites, its name, game and prize, who is in, when it starts) with
// one Join button. The account comes after that tap, and the cup's page then joins by itself. Back goes Home; the cup waits there in the strip
import { useEffect, useState } from 'react';
import { BaithakWordmark } from '../art/BaithakLogo';
import { useInviter } from '../bring/from';
import { AccountSheet, type AccountMode } from '../components/AccountSheet';
import { Avatar } from '../components/Avatar';
import { BackButton } from '../components/BackButton';
import { LangToggle } from '../components/LangToggle';
import { ApiError } from '../lib/api';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { CUP_FINISH_PRIZE, FRIEND_REWARD, type CupCard } from '../types';
import type { Auth } from '../useAuth';
import { Countdown, GameBadge } from './bits';
import { canJoinCard, FORMAT_CHIP, openText, startText, whoText } from './cardText';
import { entryOf, topWith } from './entry/amounts';
import { ENTRY_UI } from './entry/text';
import { useServerNow } from './kit';
import { askJoin, closeCups, holdCup, useCupNav } from './nav';
import { Coins } from './prize/bits';
import { Coin } from './prize/Coin';
import { cardPrize } from './prize/money';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';
import '../styles/cup-landing.css';

const REFRESH_MS = 20_000;
/** a sleeping server or no network: asked again sooner */
const RETRY_MS = 4_000;

/** the cup's public card, read again now and then so people joining show up */
function useLinkCard(source: CupsSource, code: string) {
  const [state, setState] = useState<{ card: CupCard | null; missing: boolean; failed: boolean }>({ card: null, missing: false, failed: false });
  useEffect(() => {
    let on = true;
    let timer: number | undefined;
    const again = (ms: number) => {
      if (on) timer = window.setTimeout(read, ms);
    };
    function read(): void {
      if (document.hidden) return again(RETRY_MS);
      source.card(code).then(
        (card) => {
          if (on) setState({ card, missing: false, failed: false });
          again(REFRESH_MS);
        },
        (err) => {
          const missing = err instanceof ApiError && err.status === 404;
          if (on) setState((had) => ({ card: missing ? null : had.card, missing, failed: !missing }));
          again(missing ? REFRESH_MS * 3 : RETRY_MS);
        },
      );
    }
    read();
    return () => {
      on = false;
      window.clearTimeout(timer);
    };
  }, [source, code]);
  return state;
}

/** what can be done here: join, or only look (and why) */
function lookOf(card: CupCard | null, now: number): { join: boolean; why: string | null; more: string | null } {
  if (!card || canJoinCard(card, now)) return { join: true, why: null, more: null };
  if (card.status === 'done' || card.status === 'ended')
    return { join: false, why: card.championName ? `🏆 ${card.championName} won this cup` : 'This cup is over', more: 'Make a free account and start your own cup.' };
  const why = card.format === 'open' && card.closeAt && now >= card.closeAt ? 'This cup has closed' : card.format !== 'open' && card.status === 'running' ? 'This cup has already started' : 'This cup is full';
  return { join: false, why, more: 'Make a free account to watch it, or to start your own cup.' };
}

export function CupLanding({ source, auth }: { source: CupsSource; auth: Auth }) {
  const nav = useCupNav();
  const code = nav.code ?? '';
  const { card, missing, failed } = useLinkCard(source, code);
  const now = useServerNow(5000);
  const inviter = useInviter();
  const [sheet, setSheet] = useState<AccountMode | null>(null);
  const [slow, setSlow] = useState(false);
  useBack(holdCup);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 3000);
    return () => window.clearTimeout(t);
  }, []);

  const { join, why, more } = lookOf(card, now);
  const open = (mode: AccountMode) => {
    askJoin(join);
    setSheet(mode);
  };
  const games = card?.games ?? (nav.hint?.game ? [nav.hint.game] : []);
  // coins to come in (0: free); the account comes first, then the cup's page asks before it takes them
  const entry = card ? entryOf(card) : (nav.hint?.entry ?? 0);
  // a typed code says nothing about the cup until the server answers
  const known = !!card || !!nav.hint;
  const has = card ? cardPrize(card) : null;
  // the most 1st place can win; once a cup without late joining is on, just what it gives
  const top = card ? (has === null ? null : join || card.format === 'open' ? topWith(card) : has) : (nav.hint?.top ?? null);
  const grows = !!has && !!top && has < top;
  const over = card?.status === 'done' || card?.status === 'ended';
  const who = card && whoText(card);
  const when = card && join ? (card.format === 'open' ? openText(card, now) : (startText(card, now) ?? 'Starts when everyone is ready')) : null;
  const soon = card && join && card.startAt && card.startAt > now && card.startAt - now < 12 * 3_600_000 ? card.startAt : null;
  const reward = join && inviter && !missing ? `🎁 New here? ${formatCoins(FRIEND_REWARD.welcome)} more coins after your first full game` : null;

  return (
    <main className="cl nt-night nt-scope">
      <header className="cl-top">
        <BackButton onClick={holdCup} />
        <BaithakWordmark size={20} className="cl-brand" />
        <LangToggle />
      </header>
      {missing ? (
        <div className="cl-body is-missing">
          <Trophy look="silver" size={96} className="is-grey" />
          <h1 className="cl-name">No cup with this code</h1>
          <p className="cl-more">Check the 5 letters with your friend, or make your own cup.</p>
          <div className="cl-actions">
            <button type="button" className="btn primary block cl-join" onClick={closeCups}>
              See all games
            </button>
          </div>
        </div>
      ) : (
        <div className="cl-body">
          <section className="cl-art">
            <i className="cl-rays" aria-hidden />
            <Trophy {...linkArt(card ?? {})} size={150} glow shine className="cl-trophy" />
            {!!top && (
              <div className="cl-prize">
                <small>{join ? 'Win up to' : over ? '1st place won' : '1st place wins'}</small>
                <Coins n={top} size={30} className="cpz-big" />
                {join && <small>{grows ? `${formatCoins(has)} now. More players, bigger prize` : 'More players, bigger prize'}</small>}
              </div>
            )}
          </section>
          <div className="cl-side">
            <section className="cl-info">
              <p className="cl-by">{nav.by ? `${nav.by} invited you` : `Cup code ${code}`}</p>
              <h1 className="cl-name" data-no-translate>
                {card?.name ?? nav.hint?.name ?? code}
              </h1>
              {(card || games.length > 0) && (
                <p className="cl-tags">
                  {games.slice(0, 2).map((g) => (
                    <GameBadge key={g} game={g} size="sm" />
                  ))}
                  {games.length > 2 && <span className="cl-tag">{`+${games.length - 2} more ${games.length === 3 ? 'game' : 'games'}`}</span>}
                  {card && <span className="cl-tag">{FORMAT_CHIP[card.format]}</span>}
                  {card?.teams && <span className="cl-tag">👥 Teams of 2</span>}
                </p>
              )}
              <ul className={cx('cl-facts', entry ? 'has-entry' : !card && 'is-free')}>
                {card && who && (
                  <li>
                    <span className="cl-faces" aria-hidden>
                      {card.people?.slice(0, 4).map((p, i) => <Avatar key={i} name={p.name} avatar={p.avatar} size="sm" />)}
                    </span>
                    <span>{who}</span>
                    {!over && <b className="cl-count">{`${card.sides}/${card.maxSides}${card.teams ? ' teams' : ''}`}</b>}
                  </li>
                )}
                {when && (
                  <li>
                    <i aria-hidden>⏰</i>
                    <span>{when}</span>
                    {soon && <Countdown to={soon} className="cl-count" />}
                  </li>
                )}
                {join && known && (
                  <li className={entry ? undefined : 'cl-free'}>
                    <i aria-hidden>🎟️</i>
                    <span>{entry ? ENTRY_UI.forWinners(entry) : 'Free entry'}</span>
                  </li>
                )}
                {join && card && !!top && card.maxSides > 3 && (
                  <li className="cl-finish">
                    <i aria-hidden>
                      <Coin size={20} />
                    </i>
                    <span>{`${formatCoins(CUP_FINISH_PRIZE)} coins even if you don't win: just play to the end`}</span>
                  </li>
                )}
              </ul>
              {why && (
                <div className="cl-why">
                  <b>{why}</b>
                  {more && <span>{more}</span>}
                </div>
              )}
              {!card && (slow || failed) && (
                <p className="cl-wait">
                  <span className="dot" aria-hidden /> <span>Waking up the server… this can take up to a minute after a break.</span>
                </p>
              )}
            </section>
            <section className="cl-actions">
              <button type="button" className={cx('btn primary block cl-join', join && 'shine', join && !!entry && 'is-paid')} onClick={() => open('register')}>
                {join ? (entry ? ENTRY_UI.joinFor(entry) : known ? 'Join free' : 'Join the cup') : 'Sign up free'}
              </button>
              <button type="button" className="btn ghost block cl-login" onClick={() => open('login')}>
                I have an account
              </button>
              <p className="cl-small">Only a name and a password. No phone number, no email.</p>
              {reward && <p className="cl-reward">{reward}</p>}
            </section>
          </div>
        </div>
      )}
      {sheet && <AccountSheet initial={sheet} auth={auth} onClose={() => setSheet(null)} />}
    </main>
  );
}
