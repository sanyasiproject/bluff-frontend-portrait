// Cups home: my cups (the one that needs me first, as a hero), make a cup, join with a code, and my trophy shelf.
// Wide: the rail holds Create and Join, the main pane my cups; a cup that needs me takes the top and Create moves to the header
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { cx } from '../lib/cards';
import { CUP_PRIZE_DAILY, CUPS, type CupCard, type MyCupsResponse } from '../types';
import { EmptyArt } from './bits';
import { CodeBox } from './create/CodeBox';
import { FriendCupCard, HomeSkeleton, MyCupCard, ReadyHero, TrophyStrip } from './create/HomeCards';
import { STYLES, applyStyle, startSettings, styleLine, type CupStyle } from './create/presets';
import { StyleArt } from './create/StyleArt';
import { StyleFlow } from './create/StyleStep';
import { ENTRY_UI } from './entry/text';
import { CupsIntro } from './HowItWorks';
import { CupFullPage, CupModal, useCupEntryMax, useCupGames, useCupMe } from './kit';
import { useMyCups, type MyCupsState } from './live';
import { openCreate } from './nav';
import { SampleCup } from './SampleCup';
import { Coins } from './prize/bits';
import { TOP_PRIZE } from './prize/money';
import { PrizeCalc } from './prize/PrizeCalc';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import '../styles/cups-create.css';
import '../styles/cups-open.css';

export interface CupsHomeProps {
  source: CupsSource;
  /** a cup's page; join: Join was tapped on its card */
  onOpen: (code: string, opts?: { join?: boolean }) => void;
  onCreate: () => void;
  onClose: () => void;
}

/** my place in a cup, most urgent first */
const RANK: Record<NonNullable<CupCard['mine']>, number> = { ready: 0, playing: 1, lobby: 2, waiting: 3, out: 4, champion: 5 };
const finished = (c: CupCard) => c.status === 'done' || c.status === 'ended';

function sorted(cups: CupCard[]): CupCard[] {
  return [...cups].sort((a, b) => Number(finished(a)) - Number(finished(b)) || (RANK[a.mine ?? 'out'] ?? 9) - (RANK[b.mine ?? 'out'] ?? 9) || b.updatedAt - a.updatedAt);
}

// dev previews: ?cupsPreview=home&home=empty|loading|error|offline|limit|calm|how&at=<selector>
const DEV_HOME = import.meta.env.DEV ? new URLSearchParams(location.search).get('home') : null;

function devState(st: MyCupsState): MyCupsState {
  if (!DEV_HOME || (st.loading && !st.data)) return st;
  const data = st.data;
  if (DEV_HOME === 'loading') return { ...st, data: null, error: null, loading: true };
  if (DEV_HOME === 'error') return { ...st, data: null, error: 'No connection to the server, try again', loading: false };
  if (DEV_HOME === 'offline') return { ...st, error: 'No connection to the server, try again' };
  if (!data) return st;
  if (DEV_HOME === 'empty') return { ...st, data: { cups: [], trophies: [] } };
  if (DEV_HOME === 'calm') return { ...st, data: { ...data, cups: data.cups.filter((c) => c.mine !== 'ready' && c.mine !== 'playing') } };
  if (DEV_HOME === 'limit' && data.cups[0]) {
    const more: CupCard[] = Array.from({ length: CUPS.memberLimit }, (_, i) => ({ ...data.cups[0], id: `x${i}`, code: `XXXX${'ABCDEF'[i]}`, mine: 'waiting', status: 'running', next: null }));
    return { ...st, data: { ...data, cups: [...data.cups.filter((c) => c.mine !== 'ready'), ...more] } satisfies MyCupsResponse };
  }
  return st;
}

export function CupsHome({ source, onOpen, onCreate, onClose }: CupsHomeProps) {
  const me = useCupMe();
  const live = useMyCups(source);
  const { data, error, loading } = devState(live);
  const [showDone, setShowDone] = useState(false);
  const [how, setHow] = useState(DEV_HOME === 'how');
  const [calc, setCalc] = useState(DEV_HOME === 'calc');
  // dev previews: &at=<selector> scrolls that part into view
  useEffect(() => {
    const at = import.meta.env.DEV ? new URLSearchParams(location.search).get('at') : null;
    if (at) window.setTimeout(() => document.querySelector(at)?.scrollIntoView({ block: 'start' }), 600);
  }, []);
  const cups = useMemo(() => sorted(data?.cups ?? []), [data]);
  const open = cups.filter((c) => !finished(c));
  const done = cups.filter(finished);
  const hero = me ? (open.find((c) => c.mine === 'ready' || c.mine === 'playing') ?? null) : null;
  const rest = open.filter((c) => c !== hero);
  const friends = data?.friends ?? [];
  const inCups = open.filter((c) => c.mine !== null).length;
  const full = inCups >= CUPS.memberLimit;
  const offline = !!error && !!data;
  // the host may ask for an entry (the admin allows it)
  const entries = useCupEntryMax() > 0;
  return (
    <CupFullPage
      title="🏆 Cups"
      onBack={onClose}
      className={cx('cups-split cch', hero && 'has-hero')}
      actions={
        hero ? (
          <button type="button" className="btn small cch-new" disabled={full} onClick={onCreate}>
            ＋ New cup
          </button>
        ) : undefined
      }
    >
      <aside className="cups-pane cch-rail">
        {!hero && (
          <section className="cch-make">
            <span className="cch-make-art" aria-hidden>
              <Trophy look="gold" size={72} glow shine />
            </span>
            <span className="cch-make-text">
              <b>Make a cup</b>
              <small className="cpz-make-sum">
                Win up to <Coins n={TOP_PRIZE} size={15} />
              </small>
              <small>{entries ? ENTRY_UI.home : 'Free entry. More players, bigger prize'}</small>
            </span>
            <button type="button" className="btn primary block cch-make-go" disabled={full} onClick={onCreate}>
              🏆 Create a cup
            </button>
          </section>
        )}
        <section className="cch-join">
          <b className="cch-join-title">Have a code?</b>
          <CodeBox check={(code) => source.card(code)} onOpen={onOpen} disabled={offline} />
        </section>
        {full && <p className="cch-limit">{`You're in ${inCups} cups · finish one first`}</p>}
        <button type="button" className="cch-how cpz-how" onClick={() => setCalc(true)}>
          🧮 Prize calculator
          {!!data?.prizesToday && <small>{`${data.prizesToday}/${CUP_PRIZE_DAILY} prizes won today`}</small>}
        </button>
        <button type="button" className="cch-how" onClick={() => setHow(true)}>
          ⓘ How cups work
        </button>
        {hero && data && <TrophyStrip trophies={data.trophies} />}
      </aside>
      <section className="cups-pane cch-main" aria-label="Your cups">
        {offline && (
          <div className="cch-offline" role="status">
            <span>📡 Reconnecting… this is your last list</span>
            <button type="button" className="btn small" onClick={live.refresh}>
              Try again
            </button>
          </div>
        )}
        {!me ? (
          <EmptyArt title="Log in to play cups" line="Cups keep your matches and trophies on your account" />
        ) : !data ? (
          loading ? (
            <HomeSkeleton />
          ) : (
            <EmptyArt art="list" title="Couldn't load your cups" line={error ?? undefined}>
              <button type="button" className="btn" onClick={live.refresh}>
                Try again
              </button>
            </EmptyArt>
          )
        ) : (
          <>
            {hero && <ReadyHero source={source} card={hero} me={me} onOpen={onOpen} offline={offline} />}
            {friends.length > 0 && (
              <div className="cch-list cch-friends">
                <h3 className="cch-list-title">{friends.length === 1 ? "Your friend's cup" : "Your friends' cups"}</h3>
                {friends.map((c, i) => (
                  <FriendCupCard key={c.id} card={c} source={source} onOpen={onOpen} offline={offline || full} style={{ '--i': i } as CSSProperties} />
                ))}
              </div>
            )}
            {open.length === 0 && <FirstCup again={cups.length > 0 || friends.length > 0} />}
            {rest.length > 0 && (
              <div className="cch-list">
                <h3 className="cch-list-title">{hero ? 'Your other cups' : 'Your cups'}</h3>
                {rest.map((c, i) => (
                  <MyCupCard key={c.id} card={c} onOpen={onOpen} style={{ '--i': i } as CSSProperties} />
                ))}
              </div>
            )}
            {done.length > 0 && (
              <div className={cx('cch-list cch-done', showDone && 'open')}>
                <button type="button" className="cch-fold" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}>
                  <span>{`Finished cups (${done.length})`}</span>
                  <i aria-hidden>⌄</i>
                </button>
                {showDone && done.map((c) => <MyCupCard key={c.id} card={c} onOpen={onOpen} />)}
              </div>
            )}
          </>
        )}
        {me && data && !hero && <TrophyStrip trophies={data.trophies} />}
      </section>
      {how && <HowCups onClose={() => setHow(false)} />}
      {calc && <PrizeCalc onClose={() => setCalc(false)} />}
    </CupFullPage>
  );
}

/** no cups yet (or none running): the styles as pictures, each opens the wizard set to it */
function FirstCup({ again = false }: { again?: boolean }) {
  const me = useCupMe();
  const games = useCupGames();
  const base = useMemo(() => startSettings(undefined, me?.name ?? '', games), [me?.name, games]);
  return (
    <div className="cch-first">
      <header className="cch-first-head">
        <b>{again ? 'Start a new cup' : 'No cups yet'}</b>
        <small>Pick a style to start. Friends join with a code</small>
      </header>
      <div className="cch-first-styles">
        {STYLES.map((style, i) => {
          const s = applyStyle(base, style);
          return (
            <button key={style} type="button" className={cx('cch-style', `is-${style}`)} style={{ '--i': i } as CSSProperties} onClick={() => openCreate(s)}>
              <span className="cch-style-art" aria-hidden>
                <StyleArt settings={s} />
              </span>
              <b className="cch-style-name">
                <StyleFlow s={s} />
              </b>
              <small className="cch-style-line">{styleLine(s)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** cups in a nutshell: three steps, then the styles in pictures */
function HowCups({ onClose }: { onClose: () => void }) {
  const me = useCupMe();
  const games = useCupGames();
  const base = useMemo(() => startSettings(undefined, me?.name ?? '', games), [me?.name, games]);
  const [sample, setSample] = useState<CupStyle | null>(null);
  if (sample) return <SampleCup start={sample} onClose={() => setSample(null)} />;
  return (
    <CupModal onClose={onClose} wide>
      <div className="ccx-how-pop cch-howcups">
        <h3 className="ccx-how-title">How cups work</h3>
        <CupsIntro />
        <div className="cch-how-styles">
          {STYLES.map((style) => {
            const s = applyStyle(base, style);
            return (
              <figure key={style} className={cx('cch-how-style', `is-${style}`)}>
                <StyleArt settings={s} />
                <figcaption>
                  <b>
                    <StyleFlow s={s} />
                  </b>
                  <small>{styleLine(s)}</small>
                  <button type="button" className="btn ghost small csx-open" onClick={() => setSample(style)}>
                    ▶ See an example
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <div className="csx-how-foot">
          <button type="button" className="btn ghost csx-open-all" onClick={() => setSample('ko')}>
            ▶ See a sample cup
          </button>
          <button type="button" className="btn primary ccx-how-ok" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </CupModal>
  );
}
