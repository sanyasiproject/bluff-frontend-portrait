// Dev only: the bracket, table and race on fake cups, in a frame like the cup page's two panes.
// ?cupsPreview=bracket&bp=<name>&view=bracket|table|race&stage=gA&edit=1&pick=<side>&full=1 (names in MADE and FIXTURES). Not part of the shipped app.
import { Component, StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { CUP_TEAM_LOOKS, type CupGameResult, type CupSettings, type CupView } from '../../types';
import { Seg } from '../bits';
import { allTables, liveSides, planCup, refresh, reportGame } from '../engine';
import { FIXTURES, ME, baseSettings } from '../fixtures';
import { CupPreviewShell, cupToast } from '../kit';
import { Trophy } from '../Trophy';
import { cupArt } from '../trophyArt';
import { Bracket } from './Bracket';
import { Race } from './Race';
import { Standings } from './Standings';

/** a seeded random whole number below n (mulberry32) */
function seeded(seed: number): (n: number) => number {
  let a = seed >>> 0;
  return (n) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
  };
}

const PEOPLE = FIXTURES.ko4.entrants;

/** a cup the engine plans and plays: n sides, `played` matches decided at random, then `live` of the ready ones marked live */
function made(name: string, over: Partial<CupSettings>, n: number, played: number, live = 1, seed = 7): CupView {
  const rand = seeded(seed);
  const settings = baseSettings({ name, ...over });
  const people = PEOPLE.slice(0, settings.teams ? n * 2 : n);
  const teams = settings.teams
    ? Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, ...CUP_TEAM_LOOKS[i], members: [people[2 * i].id, people[2 * i + 1].id] as [string, string] }))
    : [];
  const sides = settings.teams ? teams.map((t) => t.id) : people.map((p) => p.id);
  const core = planCup(settings, sides, rand);
  refresh(core, rand);
  let games = 0;
  for (let k = 0; k < played; k++) {
    const m = core.matches.find((x) => x.status === 'ready');
    if (!m) break;
    while (m.status === 'ready') {
      const order = [...liveSides(core, m)].sort(() => rand(3) - 1);
      const tie = m.advance === 0 && rand(6) === 0 && order.length > 1;
      const places = tie ? [order.slice(0, 2), ...order.slice(2).map((s) => [s])] : order.map((s) => [s]);
      const game: CupGameResult = { places, at: Date.now() - (played - k) * 600_000, gameId: `g${++games}` };
      reportGame(core, m.id, game, rand);
    }
  }
  core.matches
    .filter((m) => m.status === 'ready')
    .slice(0, live)
    .forEach((m) => (m.status = 'live'));
  const done = !!core.championId;
  return {
    ...core,
    id: `c-${name}`,
    code: 'PREVU',
    hostId: people[0].id,
    status: done ? 'done' : 'running',
    entrants: people.map((p, i) => ({ ...p, team: settings.teams ? `t${Math.floor(i / 2) + 1}` : null, left: false, online: true })),
    teams,
    tables: allTables(core),
    feed: [],
    createdAt: Date.now() - 3 * 3_600_000,
    startedAt: Date.now() - 2 * 3_600_000,
    endedAt: done ? Date.now() : null,
    nextCode: null,
    endedWhy: null,
    now: Date.now(),
  };
}

/** engine-made cups for shapes the hand-made fixtures don't have */
const MADE: Record<string, () => CupView> = {
  byes: () => made('Free Pass Cup', {}, 6, 1),
  byes11: () => made('Eleven Cup', { maxSides: 16 }, 11, 4, 2),
  r16: () => made('Big Sixteen', { maxSides: 16, thirdPlace: true }, 16, 9, 2),
  r16done: () => made('Sixteen Done', { maxSides: 16, thirdPlace: true, trophy: 'kalash' }, 16, 40, 0),
  heats: () => made('Tables of Three', { maxSides: 16, koSize: 3, koAdvance: 1, koDuelFinals: true }, 12, 3),
  heats4: () => made('Tables of Four', { maxSides: 16, koSize: 4, koAdvance: 2, koDuelFinals: true, thirdPlace: true }, 10, 2),
  ladder: () => made('Ladder League', { format: 'league', leagueSize: 2, rounds: 5, playoff: 'ladder3', trophy: 'silver' }, 5, 11),
  semis4: () => made('Semis League', { format: 'league', leagueSize: 2, rounds: 5, playoff: 'semis4', thirdPlace: true }, 6, 20, 0),
  table3: () => made('Final Table', { format: 'league', leagueSize: 3, rounds: 4, playoff: 'table3' }, 6, 7),
  points: () => made('Just Points', { format: 'league', leagueSize: 2, rounds: 3, playoff: 'none' }, 6, 7),
  groups4: () => made('Four Groups', { format: 'groups', maxSides: 16, groupCount: 4, groupAdvance: 2, leagueSize: 2, rounds: 3, thirdPlace: true }, 16, 26, 2),
  teams8: () => made('Jodi Eight', { teams: true, maxSides: 8 }, 8, 5),
  iplteams: () => made('Jodi IPL', { teams: true, format: 'league', rounds: 3, playoff: 'ipl4', maxSides: 6 }, 6, 10),
};

const fixture = (name: string): CupView => (MADE[name] ?? (() => FIXTURES[name] ?? FIXTURES.ko))();

/** my side: me, or my team */
const sideOf = (cup: CupView): string | null =>
  cup.settings.teams ? (cup.teams.find((t) => t.members.includes(ME.id))?.id ?? null) : cup.entrants.some((e) => e.id === ME.id) ? ME.id : null;

// ---------- ?bp=fuzz&page=N: many engine-made cups, each bracket checked for boxes that overlap ----------

function fuzzCups(): { key: string; cup: CupView }[] {
  const out: { key: string; cup: CupView }[] = [];
  const add = (key: string, over: Partial<CupSettings>, n: number, plays = [0, 7, 99]) => {
    for (const played of plays) {
      try {
        out.push({ key: `${key} n${n} p${played}`, cup: made(key, over, n, played, 2, n * 31 + played) });
      } catch (e) {
        out.push({ key: `${key} n${n} p${played} PLAN-ERROR ${(e as Error).message}`, cup: FIXTURES.ko });
      }
    }
  };
  for (let n = 3; n <= 16; n++) add('ko', { maxSides: 16, thirdPlace: n % 2 === 0 }, n);
  for (let n = 2; n <= 8; n++) add('teams', { teams: true, maxSides: 8, thirdPlace: true }, n);
  for (const koSize of [3, 4])
    for (const koAdvance of [1, 2])
      for (const koDuelFinals of [false, true])
        for (let n = 5; n <= 16; n++)
          add(`heats${koSize}-${koAdvance}${koDuelFinals ? 'd' : ''}`, { maxSides: 16, koSize, koAdvance, koDuelFinals, thirdPlace: true }, n, [0, 99]);
  for (const playoff of ['final', 'ladder3', 'semis4', 'ipl4', 'table3', 'table4', 'none'] as const)
    for (const leagueSize of [2, 3])
      for (let n = 5; n <= 10; n++)
        add(`league-${playoff}-${leagueSize}`, { format: 'league', playoff, leagueSize, rounds: 3, maxSides: 16, thirdPlace: true }, n, [0, 99]);
  for (const groupCount of [2, 4])
    for (const groupAdvance of [1, 2])
      for (let n = groupCount * (groupAdvance + 1); n <= 16; n += 2)
        add(
          `groups-${groupCount}x${groupAdvance}`,
          { format: 'groups', groupCount, groupAdvance, leagueSize: 2, rounds: 2, maxSides: 16, thirdPlace: true },
          n,
        );
  return out;
}

/** a render error shows as a line instead of a blank page */
class Catch extends Component<{ name: string; children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: Error) {
    return { error: e.message };
  }
  render() {
    return this.state.error ? <p className="fuzz-error">{`RENDER-ERROR ${this.props.name}: ${this.state.error}`}</p> : this.props.children;
  }
}

/** boxes that overlap inside each bracket on the page, as report lines */
function overlaps(): string[] {
  const out: string[] = [];
  document.querySelectorAll<HTMLElement>('[data-fuzz]').forEach((item) => {
    const boxes = [...item.querySelectorAll<HTMLElement>('.cup-bk-box')].map((b) => ({
      l: parseFloat(b.style.left),
      t: parseFloat(b.style.top),
      w: parseFloat(b.style.width),
      h: parseFloat(b.style.height),
    }));
    let hits = 0;
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        if (a.l < b.l + b.w - 1 && b.l < a.l + a.w - 1 && a.t < b.t + b.h - 1 && b.t < a.t + a.h - 1) hits++;
      }),
    );
    if (!boxes.length) out.push(`EMPTY ${item.dataset.fuzz}`);
    if (hits) out.push(`OVERLAP ${item.dataset.fuzz}: ${hits}`);
  });
  return out;
}

function Fuzz({ page }: { page: number }) {
  const [all] = useState(fuzzCups);
  const [report, setReport] = useState('checking…');
  const items = all.slice(page * 60, page * 60 + 60);
  useEffect(() => {
    const t = window.setTimeout(() => {
      const bad = overlaps();
      const errors = document.querySelectorAll('.fuzz-error').length;
      setReport(`FUZZ page ${page}: ${items.length} of ${all.length} cups, ${errors} errors, ${bad.length} bad\n${bad.join('\n')}`);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [page, items.length, all.length]);
  return (
    <div style={{ padding: 8, color: '#fff' }}>
      <pre id="fuzz-report">{report}</pre>
      {items.map(({ key, cup }) => (
        <div key={key} data-fuzz={key} style={{ width: 640, height: 320, display: 'flex', flexDirection: 'column', marginBottom: 8 }}>
          <Catch name={key}>
            <Bracket cup={cup} meSide={ME.id} onMatch={() => undefined} />
          </Catch>
        </div>
      ))}
    </div>
  );
}

type View = 'bracket' | 'table' | 'race';

/** the cup page's frame: a stand-in hero on the left, the bracket / table / race on the right */
export function BracketPreview() {
  const q = new URLSearchParams(location.search);
  return q.get('bp') === 'fuzz' ? <Fuzz page={Number(q.get('page')) || 0} /> : <Frame />;
}

function Frame() {
  const q = new URLSearchParams(location.search);
  const [cup, setCup] = useState(() => fixture(q.get('bp') || 'ko'));
  const tables = cup.stages.filter((s) => s.kind === 'league' || s.kind === 'group');
  const [view, setView] = useState<View>((q.get('view') as View) || 'bracket');
  const [stage, setStage] = useState(q.get('stage') || tables[0]?.id || 'league');
  const [picked, setPicked] = useState<string | null>(q.get('pick'));
  const meSide = sideOf(cup);
  // arranging: tap two sides to swap them in the order
  const onTap = (side: string) => {
    if (!picked || picked === side) return setPicked(picked === side ? null : side);
    const order = cup.sides.length ? [...cup.sides] : cup.settings.teams ? cup.teams.map((t) => t.id) : cup.entrants.map((e) => e.id);
    const a = order.indexOf(picked);
    const b = order.indexOf(side);
    if (a >= 0 && b >= 0) [order[a], order[b]] = [order[b], order[a]];
    setCup({ ...cup, sides: order });
    setPicked(null);
  };
  useEffect(() => {
    if (q.has('full')) (document.querySelector('.cup-bk-max') as HTMLButtonElement | null)?.click();
  }, []);
  const views = [
    { value: 'bracket' as View, label: 'Bracket', icon: '🏆' },
    ...(tables.length
      ? [
          { value: 'table' as View, label: 'Table', icon: '📊' },
          { value: 'race' as View, label: 'Race', icon: '🏁' },
        ]
      : []),
  ];
  return (
    <div className="page nt-scope cups-page cups-split">
      <header className="page-head cups-head">
        <h2 className="grow cups-head-title">
          <Trophy {...cupArt(cup)} size={30} />
          <span data-no-translate>{cup.settings.name}</span>
        </h2>
      </header>
      <div className="page-body" style={{ gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.4fr)' }}>
        <div className="cups-pane">
          <section className="cup-sec" style={{ minHeight: 150, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <Trophy {...cupArt(cup)} size={72} glow />
            <p className="muted" style={{ margin: 0 }}>
              Hero (HUB-A) · {cup.status}
            </p>
          </section>
        </div>
        <div className="cups-pane" style={{ overflow: 'hidden', paddingBottom: 8 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 'none' }}>
            <Seg value={view} options={views} onChange={setView} size="sm" label="View" />
            {view !== 'bracket' && tables.length > 1 && (
              <Seg
                value={stage}
                options={tables.map((t) => ({ value: t.id, label: t.name.replace('Group ', '') }))}
                onChange={setStage}
                size="sm"
                label="Group"
              />
            )}
          </div>
          {view === 'bracket' && (
            <Bracket cup={cup} meSide={meSide} onMatch={(id) => cupToast(`Open match ${id}`)} editable={q.has('edit') ? { picked, onTap } : undefined} />
          )}
          {view === 'table' && <Standings cup={cup} stage={stage} meSide={meSide} />}
          {view === 'race' && <Race cup={cup} stage={stage} meSide={meSide} />}
        </div>
      </div>
    </div>
  );
}

/** the dev harness's entry: mounts the preview on its own page */
export function mountBracketPreview(el: HTMLElement): void {
  createRoot(el).render(
    <StrictMode>
      <CupPreviewShell me={ME}>
        <BracketPreview />
      </CupPreviewShell>
    </StrictMode>,
  );
}
