// Every match in four groups: Live now, Up next, Later, Results (newest first); free passes left out; a tap opens the match
import { useState } from 'react';
import type { CupMatchView, CupView } from '../../types';
import { EmptyArt } from '../bits';
import type { CupsSource } from '../source';
import { MatchCard } from './MatchCard';
import type { MeInCup } from './util';

const LATER_SHOWN = 6;
const RESULTS_SHOWN = 8;

/** my matches first, then play order */
const mineFirst = (side: string | null) => (a: CupMatchView, b: CupMatchView) =>
  Number(!!side && b.slots.some((s) => s.side === side)) - Number(!!side && a.slots.some((s) => s.side === side));

export function MatchList({ cup, mine, source, onOpen }: { cup: CupView; mine: MeInCup; source: CupsSource; onOpen: (id: string) => void }) {
  const [moreLater, setMoreLater] = useState(false);
  const [moreDone, setMoreDone] = useState(false);
  const real = cup.matches.filter((m) => m.slots.length > 1);
  const live = real.filter((m) => m.status === 'live').sort(mineFirst(mine.side));
  const next = real.filter((m) => m.status === 'ready').sort(mineFirst(mine.side));
  const later = real.filter((m) => m.status === 'waiting');
  const done = real.filter((m) => m.status === 'done').reverse();
  const group = (key: string, icon: string, title: string, list: CupMatchView[], cap?: { open: boolean; set: (v: boolean) => void; n: number }) =>
    list.length > 0 && (
      <section key={key} className={`cup-list-group is-${key}`}>
        <h4 className="cup-list-head">
          <span aria-hidden>{icon}</span>
          {title}
          <em>{list.length}</em>
        </h4>
        <div className="cup-list-cards">
          {(cap && !cap.open ? list.slice(0, cap.n) : list).map((m) => (
            <MatchCard key={m.id} cup={cup} m={m} mine={mine} source={source} onOpen={onOpen} />
          ))}
        </div>
        {cap && !cap.open && list.length > cap.n && (
          <button type="button" className="cup-more-btn" onClick={() => cap.set(true)}>
            {`Show ${list.length - cap.n} more`}
          </button>
        )}
      </section>
    );
  if (!real.length)
    return cup.settings.format === 'open' ? (
      <EmptyArt art="list" title="No games yet" line="Tap Play now to start the first one" />
    ) : (
      <EmptyArt art="list" title="No matches yet" line="They appear here once the cup starts" />
    );
  return (
    <div className="cup-matchlist">
      {group('live', '🔴', 'Live now', live)}
      {group('next', '▶️', 'Up next', next)}
      {group('later', '⏳', 'Later', later, { open: moreLater, set: setMoreLater, n: LATER_SHOWN })}
      {group('done', '✅', 'Results', done, { open: moreDone, set: setMoreDone, n: RESULTS_SHOWN })}
    </div>
  );
}
