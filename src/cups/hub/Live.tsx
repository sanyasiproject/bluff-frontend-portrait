// The cup while it's on: left = my hero, a host nudge, the road to the trophy, live now and the latest results; right = the tabs
import { useState } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { gameInfo, type CupFeedItem, type CupMatchView, type CupView } from '../../types';
import { StatusPill } from '../bits';
import { liveSides } from '../engine';
import { useServerNow } from '../kit';
import { PrizeBar } from '../prize/PrizePot';
import type { CupsSource } from '../source';
import { devOpen } from './dev';
import { FirstRun } from './FirstRun';
import { bestLive, Hero } from './Hero';
import { HostTools } from './HostTools';
import { MatchAction } from './MatchCard';
import { MatchSheet } from './MatchSheet';
import { RoadStrip } from './RoadStrip';
import { HubTabs, type HubTab } from './Tabs';
import { agoText, gameOf, type HubViewProps, lead, matchName, type MeInCup, plain, sidesText } from './util';

const LIVE_SHOWN = 4;

/** a match in one line: art, name, who, status, Watch */
function MiniMatch({ cup, m, mine, source, onOpen }: { cup: CupView; m: CupMatchView; mine: MeInCup; source: CupsSource; onOpen: (id: string) => void }) {
  const game = gameOf(m);
  return (
    <li className={cx('cup-mini', `is-${m.status}`)}>
      <button type="button" className="cup-mini-main" onClick={() => onOpen(m.id)}>
        <span className="cup-mini-art" aria-hidden>
          {game ? <GameArt kind={gameInfo(game).kind} /> : <GameArt kind="surprise" emoji="🎲" colors={['#8b5cff', '#ff4fa3']} />}
        </span>
        <span className="cup-mini-text">
          <b>{matchName(m)}</b>
          <small data-no-translate>{sidesText(cup, liveSides(cup, m))}</small>
        </span>
      </button>
      <StatusPill status={m.status === 'live' ? 'live' : 'ready'} />
      <MatchAction cup={cup} m={m} mine={mine} source={source} />
    </li>
  );
}

/** live and ready matches other than the one my hero shows */
export function LiveNow({ cup, mine, source, onOpen, onAll }: { cup: CupView; mine: MeInCup; source: CupsSource; onOpen: (id: string) => void; onAll: () => void }) {
  const notMine = (m: CupMatchView) => !mine.side || !liveSides(cup, m).includes(mine.side);
  const list = [...cup.matches.filter((m) => m.status === 'live'), ...cup.matches.filter((m) => m.status === 'ready')].filter((m) => m.slots.length > 1 && notMine(m));
  if (!list.length) return null;
  return (
    <section className="cup-sec cup-livenow">
      <header className="cup-sec-head">
        <span className="cup-sec-icon" aria-hidden>
          📺
        </span>
        <h3 className="cup-sec-title">On now</h3>
        {list.length > LIVE_SHOWN && (
          <button type="button" className="cup-link-btn" onClick={onAll}>
            {`All ${list.length} →`}
          </button>
        )}
      </header>
      <ul className="cup-mini-list">
        {list.slice(0, LIVE_SHOWN).map((m) => (
          <MiniMatch key={m.id} cup={cup} m={m} mine={mine} source={source} onOpen={onOpen} />
        ))}
      </ul>
    </section>
  );
}

const FEED_ICON: Record<CupFeedItem['kind'], string> = { start: '🚦', ready: '▶️', result: '✅', walkover: '🏳️', bye: '🎟️', replay: '🔁', toss: '🪙', left: '🚪', champion: '🏆', ended: '⏹️', join: '👋', time: '⏰' };

/** the latest lines of the cup's feed, the newest sliding in */
export function Ticker({ cup, shown = 3 }: { cup: CupView; shown?: number }) {
  const now = useServerNow(30_000);
  if (!cup.feed.length) return null;
  return (
    <section className="cup-sec cup-ticker" aria-label="Latest">
      <header className="cup-sec-head">
        <span className="cup-sec-icon" aria-hidden>
          📣
        </span>
        <h3 className="cup-sec-title">Latest</h3>
      </header>
      <ul className="cup-ticker-list" aria-live="polite">
        {cup.feed.slice(0, shown).map((f) => {
          const { icon, rest } = lead(f.text);
          return (
            <li key={`${f.at}-${f.text}`} className={cx('cup-ticker-line', `is-${f.kind}`)}>
              <i aria-hidden>{icon ?? FEED_ICON[f.kind] ?? '•'}</i>
              <span>{plain(rest)}</span>
              <small>{agoText(f.at, now)}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** host: a match has waited 2+ minutes to start: say so, with the tools beside it */
function HostNudge({ cup, mine, source }: { cup: CupView; mine: MeInCup; source: CupsSource }) {
  const now = useServerNow(15_000);
  const slow = cup.matches.filter((m) => m.status === 'ready' && m.readyAt && now - m.readyAt >= 120_000).sort((a, b) => (a.readyAt ?? 0) - (b.readyAt ?? 0))[0];
  if (!slow?.readyAt) return null;
  const min = Math.floor((now - slow.readyAt) / 60_000);
  return (
    <div className="cup-nudge" role="status">
      <i aria-hidden>⏳</i>
      <span>{`${matchName(slow)} has waited ${min} min`}</span>
      <HostTools cup={cup} m={slow} mine={mine} source={source} label="Host tools" className="cup-nudge-btn" startOpen={devOpen('tools')} />
    </div>
  );
}

export function Live(props: HubViewProps) {
  const { cup, mine, source } = props;
  const [tab, setTab] = useState<HubTab | undefined>(undefined);
  const [open, setOpen] = useState<string | null>(() => (devOpen('match') ? (bestLive(cup)?.id ?? null) : null));
  const sheet = open ? (cup.matches.find((m) => m.id === open) ?? null) : null;
  const inCup = !!mine.side && cup.sides.includes(mine.side);
  return (
    <>
      <div className="cups-pane cup-hub-left">
        <Hero {...props} onBracket={() => setTab('bracket')} />
        <PrizeBar cup={cup} />
        {mine.host && <HostNudge cup={cup} mine={mine} source={source} />}
        {inCup && <RoadStrip cup={cup} side={mine.side!} />}
        <LiveNow cup={cup} mine={mine} source={source} onOpen={setOpen} onAll={() => setTab('matches')} />
        <Ticker cup={cup} />
      </div>
      <div className="cups-pane cup-hub-right">
        {inCup && <FirstRun />}
        <HubTabs cup={cup} mine={mine} source={source} onOpen={setOpen} tab={tab} onTab={setTab} />
      </div>
      {sheet && <MatchSheet cup={cup} m={sheet} mine={mine} source={source} onClose={() => setOpen(null)} />}
    </>
  );
}
