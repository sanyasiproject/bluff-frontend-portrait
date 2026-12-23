// The cup's tabs: Matches, Bracket (it has its own ⤢ full screen), Table (group chips, Table / Race) and Players; only the ones this cup has
import { useState, type ReactNode } from 'react';
import { Icon } from '../../art/icons';
import { cx } from '../../lib/cards';
import type { CupView } from '../../types';
import type { CupsSource } from '../source';
import { Bracket } from './Bracket';
import { devTab } from './dev';
import { MatchList } from './MatchList';
import { Players } from './Players';
import { Race } from './Race';
import { Standings } from './Standings';
import { stageName, type MeInCup } from './util';

export type HubTab = 'matches' | 'bracket' | 'table' | 'players';

const isTable = (kind: string) => kind === 'league' || kind === 'group';

/** the tab a cup opens on: the table while it's being played, else the bracket */
function firstTab(cup: CupView, bracket: boolean): HubTab {
  const tables = cup.stages.filter((st) => isTable(st.kind));
  const asked = devTab();
  if (asked === 'matches' || asked === 'players' || (asked === 'bracket' && bracket) || (asked === 'table' && tables.length)) return asked;
  if (cup.status === 'running' && tables.some((st) => !st.done)) return 'table';
  if (bracket) return 'bracket';
  return tables.length ? 'table' : 'matches';
}

export function HubTabs({ cup, mine, source, onOpen, tab: asked, onTab, className }: {
  cup: CupView;
  mine: MeInCup;
  source: CupsSource;
  onOpen: (id: string) => void;
  /** a tab the page wants open (e.g. "See the bracket"); the tabs choose by themselves until then */
  tab?: HubTab;
  onTab?: (tab: HubTab) => void;
  className?: string;
}) {
  const bracket = cup.stages.some((st) => (st.kind === 'knockout' || st.kind === 'playoff') && cup.matches.some((m) => m.stage === st.id));
  const tables = cup.stages.filter((st) => isTable(st.kind));
  const [own, setOwn] = useState<HubTab>(() => firstTab(cup, bracket));
  const tab = asked ?? own;
  const setTab = (t: HubTab) => {
    setOwn(t);
    onTab?.(t);
  };
  const [stage, setStage] = useState<string>(() => tables.find((st) => cup.tables[st.id]?.some((r) => r.side === mine.side))?.id ?? tables[0]?.id ?? '');
  const [race, setRace] = useState(false);
  const openCup = cup.settings.format === 'open';
  const list: { key: HubTab; label: string; icon: ReactNode }[] = [
    { key: 'matches', label: openCup ? 'Games' : 'Matches', icon: '🎮' },
    ...(bracket ? [{ key: 'bracket' as const, label: 'Bracket', icon: <Icon name="cups" size={18} /> }] : []),
    ...(tables.length ? [{ key: 'table' as const, label: 'Table', icon: '📊' }] : []),
    { key: 'players', label: 'Players', icon: '👥' },
  ];
  return (
    <section className={cx('cup-tabs', className)}>
      <div className="cup-tabs-bar">
        <div className="cup-tabs-list" role="tablist" aria-label="Cup">
          {list.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={cx('cup-tab', tab === t.key && 'on')} onClick={() => setTab(t.key)}>
              <span className="cup-tab-icon" aria-hidden>
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'table' && !openCup && (
        <div className="cup-tabs-sub">
          {tables.length > 1 && (
            <div className="cup-stage-chips" role="tablist" aria-label="Groups">
              {tables.map((st) => (
                <button key={st.id} type="button" role="tab" aria-selected={stage === st.id} className={cx('cup-stage-chip', stage === st.id && 'on', st.done && 'done')} onClick={() => setStage(st.id)}>
                  {stageName(st)}
                  {st.done && <i aria-hidden> ✓</i>}
                </button>
              ))}
            </div>
          )}
          <div className="cup-tabs-toggle" role="radiogroup" aria-label="Show as">
            <button type="button" role="radio" aria-checked={!race} className={cx(!race && 'on')} onClick={() => setRace(false)}>
              📊 Table
            </button>
            <button type="button" role="radio" aria-checked={race} className={cx(race && 'on')} onClick={() => setRace(true)}>
              🏁 Race
            </button>
          </div>
        </div>
      )}
      <div className={cx('cup-tab-body', `is-${tab}`)} role="tabpanel">
        {tab === 'matches' && <MatchList cup={cup} mine={mine} source={source} onOpen={onOpen} />}
        {tab === 'bracket' && <Bracket cup={cup} meSide={mine.side} onMatch={onOpen} />}
        {tab === 'table' && stage && (race && !openCup ? <Race cup={cup} stage={stage} meSide={mine.side} /> : <Standings cup={cup} stage={stage} meSide={mine.side} />)}
        {tab === 'players' && <Players cup={cup} mine={mine} source={source} />}
      </div>
    </section>
  );
}
