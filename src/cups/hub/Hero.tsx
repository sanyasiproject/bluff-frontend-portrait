// "What do I do now?": my state in the running cup as one line (≤ 8 words) and one button; a ready match is a ticket
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { gameInfo, type CupMatchView, type CupSrc, type CupTable, type CupView } from '../../types';
import { SideAvatars } from '../bits';
import { liveSides, matchSides, ordinal, phaseName, sideStatus, standings } from '../engine';
import type { CupsSource } from '../source';
import { Trophy } from '../Trophy';
import { BoardChooser } from './MatchSheet';
import { FormatChip } from './Rules';
import { Ticket } from './Ticket';
import { feedersOf, gameOf, isBoards, markSeen, matchName, othersIn, plain, seriesText, shortNo, sidesText, stageName, tableOf, waitsFor, wasSeen, type HubViewProps } from './util';

type View =
  | { kind: 'ticket' | 'live' | 'paused'; m: CupMatchView }
  | { kind: 'boards'; m: CupMatchView; t: CupTable; other: CupTable | null }
  | { kind: 'waiting'; m: CupMatchView | null; feeder: CupMatchView | null }
  | { kind: 'table'; m: CupMatchView }
  | { kind: 'pass' | 'walkover'; m: CupMatchView; next: CupMatchView | null }
  | { kind: 'missed'; m: CupMatchView; place: number | null }
  | { kind: 'out'; place: number | null; left: boolean }
  | { kind: 'watching' };

const isTableStage = (cup: CupView, stage: string) => cup.stages.some((st) => st.id === stage && (st.kind === 'league' || st.kind === 'group'));

/** the most exciting live match: the latest in play order (finals last) */
export const bestLive = (cup: CupView): CupMatchView | null => [...cup.matches].reverse().find((m) => m.status === 'live' && m.slots.length > 1) ?? null;

/** a spot a finished table sends me to that isn't filled in yet (a view from just before): I'm still in */
function spotFromTable(cup: CupView, side: string): CupMatchView | null {
  const mine = (src: CupSrc | null) => !!src && 'stage' in src && !!cup.tables[src.stage]?.some((r) => r.side === side && r.goesOn && r.rank === src.rank);
  return cup.matches.find((x) => x.status !== 'done' && x.slots.some((s) => !s.side && mine(s.src))) ?? null;
}

function viewOf(cup: CupView, side: string | null, meId: string | null, fresh: (key: string) => boolean): View {
  if (!side || !cup.sides.includes(side)) return { kind: 'watching' };
  const st = sideStatus(cup, side);
  const m = st.match;
  if ((st.state === 'ready' || st.state === 'live') && m) {
    const t = isBoards(m) ? tableOf(m, meId) : null;
    if (t?.status === 'done') return { kind: 'boards', m, t, other: m.tables.find((x) => x !== t && x.status === 'live') ?? null };
    if (m.hold) return { kind: 'paused', m };
    return { kind: st.state === 'ready' ? 'ticket' : 'live', m };
  }
  const done = cup.matches.filter((x) => x.status === 'done' && matchSides(x).includes(side));
  const last = done[done.length - 1] ?? null;
  if (st.state === 'out') {
    const spot = spotFromTable(cup, side);
    if (spot && !cup.gone.includes(side)) return { kind: 'waiting', m: spot, feeder: feedersOf(cup, spot).find((x) => x.status === 'live') ?? null };
    if (last && (last.absent ?? []).includes(side)) return { kind: 'missed', m: last, place: st.place };
    return { kind: 'out', place: st.place, left: cup.gone.includes(side) };
  }
  if (st.state !== 'waiting') return { kind: 'watching' };
  if (last && last.slots.length === 1) return { kind: 'pass', m: last, next: m };
  const absent = last?.absent ?? [];
  if (last && absent.length && !absent.includes(side) && !isTableStage(cup, last.stage) && fresh(`wo:${cup.id}:${last.id}`)) return { kind: 'walkover', m: last, next: m };
  if (m && isTableStage(cup, m.stage)) return { kind: 'table', m };
  return { kind: 'waiting', m, feeder: m ? (feedersOf(cup, m).find((x) => x.status === 'live') ?? null) : null };
}

/** my place move since the last round of a table (+ up, − down) */
function rankMove(cup: CupView, stage: string, side: string): number {
  const done = cup.matches.filter((x) => x.stage === stage && x.status === 'done');
  const last = Math.max(-1, ...done.map((x) => x.round));
  if (last < 1) return 0;
  try {
    const before = standings({ ...cup, matches: cup.matches.filter((x) => !(x.stage === stage && x.round === last)) }, stage);
    const was = before.find((r) => r.side === side)?.rank;
    const now = cup.tables[stage]?.find((r) => r.side === side)?.rank;
    return was && now ? was - now : 0;
  } catch {
    return 0;
  }
}

/** where the top of a table goes: "Final", "Semi-finals", "Playoffs" */
function nextFromTable(cup: CupView, stage: string): string {
  const m = cup.matches.find((x) => x.slots.some((s) => s.src && 'stage' in s.src && s.src.stage === stage));
  if (!m) return 'the cup';
  return m.phase === 'playoffs' ? 'Playoffs' : phaseName(m.phase);
}

/** where a match sits, for the kicker: "Semi-finals", "Group A", "Playoffs" (a league's round is in the title) */
function whereText(cup: CupView, m: CupMatchView): string {
  const st = cup.stages.find((x) => x.id === m.stage);
  if (!st || st.kind === 'league') return '';
  if (st.kind === 'group') return stageName(st);
  return m.phase === 'playoffs' ? 'Playoffs' : phaseName(m.phase);
}

/** a hero card: kicker, one big line, a smaller line, art on the right and one button */
function Card({ cls, kicker, title, line, art, children }: { cls: string; kicker: ReactNode; title: ReactNode; line?: ReactNode; art?: ReactNode; children?: ReactNode }) {
  return (
    <section className={cx('cup-hero', cls)}>
      <div className="cup-hero-text">
        <div className="cup-hero-kicker">{kicker}</div>
        <h3 className="cup-hero-title">{title}</h3>
        {line && <p className="cup-hero-line">{line}</p>}
        {children && <div className="cup-hero-acts">{children}</div>}
      </div>
      {art && (
        <div className="cup-hero-art" aria-hidden>
          {art}
        </div>
      )}
    </section>
  );
}

const Art = ({ m }: { m: CupMatchView | null }) => {
  const game = m ? gameOf(m) : null;
  return game ? <GameArt kind={gameInfo(game).kind} /> : <GameArt kind="surprise" emoji="🎲" colors={['#8b5cff', '#ff4fa3']} />;
};

/** a match's short name on a Watch button: "SF2", or "Group B" for a group game */
function watchName(cup: CupView, m: CupMatchView): string {
  const st = cup.stages.find((x) => x.id === m.stage);
  return st?.kind === 'group' ? stageName(st) : shortNo(m.label);
}

/** a button that watches a match (boards: pick the board, unless one is given) */
function WatchBtn({ cup, m, source, label, primary, board }: { cup: CupView; m: CupMatchView; source: CupsSource; label?: string; primary?: boolean; board?: number }) {
  const [busy, setBusy] = useState(false);
  const [boards, setBoards] = useState(false);
  const go = async () => {
    if (isBoards(m) && board === undefined) return setBoards(true);
    setBusy(true);
    if (!(await source.watch(cup.id, m.id, board))) setBusy(false);
  };
  return (
    <>
      <button type="button" className={cx('btn', primary ? 'primary' : 'ghost')} disabled={busy} onClick={() => void go()}>
        {busy ? 'Opening…' : (label ?? `👀 Watch ${watchName(cup, m)}`)}
      </button>
      {boards && <BoardChooser cup={cup} m={m} source={source} onClose={() => setBoards(false)} />}
    </>
  );
}

export function Hero({ cup, mine, source, offline, onBracket }: HubViewProps & { onBracket: () => void }) {
  const seen = useRef<Record<string, boolean>>({});
  // a walkover note shows once per phone: decided on first sight, remembered from then on
  const fresh = (key: string) => (seen.current[key] ??= !wasSeen(key));
  const view = viewOf(cup, mine.side, mine.id, fresh);
  const woKey = view.kind === 'walkover' ? `wo:${cup.id}:${view.m.id}` : null;
  useEffect(() => {
    if (woKey) markSeen(woKey);
  }, [woKey]);
  const [busy, setBusy] = useState(false);
  const live = bestLive(cup);
  const fmt = <FormatChip settings={cup.settings} />;
  const kickerOf = (m: CupMatchView | null) => (
    <>
      {fmt}
      {m && <span>{whereText(cup, m)}</span>}
    </>
  );
  const keepWatching = live ? <WatchBtn cup={cup} m={live} source={source} label="👀 Keep watching" /> : (
    <button type="button" className="btn ghost" onClick={onBracket}>
      🏆 See the bracket
    </button>
  );
  const back = async (m: CupMatchView) => {
    setBusy(true);
    if (!(await source.play(cup.id, m.id))) setBusy(false);
  };
  switch (view.kind) {
    case 'ticket':
      return <Ticket cup={cup} m={view.m} mine={mine} source={source} offline={offline} />;
    case 'live': {
      const score = mine.side ? seriesText(view.m, [mine.side, ...othersIn(cup, view.m, mine.side)]) : null;
      return (
        <Card cls="is-live" kicker={kickerOf(view.m)} title={view.m.bestOf > 1 && view.m.games.length ? `Game ${view.m.games.length + 1} of ${view.m.bestOf} · ${score}` : "You're playing"} line={`${matchName(view.m)} · v ${sidesText(cup, othersIn(cup, view.m, mine.side))}`} art={<Art m={view.m} />}>
          <button type="button" className="btn primary shine" disabled={busy || offline} onClick={() => void back(view.m)}>
            {busy ? 'Opening…' : '↩ Back to game'}
          </button>
        </Card>
      );
    }
    case 'paused':
      return <Card cls="is-paused" kicker={kickerOf(view.m)} title={`${matchName(view.m)} · paused`} line={plain(view.m.hold ?? '').replace(/^Paused: /, '')} art={<Art m={view.m} />} />;
    case 'boards': {
      const p = view.t.places;
      const res = !p || !mine.side ? 'played' : p[0]?.includes(mine.side) ? (p[0].length > 1 ? 'drew' : 'won') : 'lost';
      return (
        <Card cls="is-live" kicker={kickerOf(view.m)} title={`You ${res} Board ${view.t.board}`} line={view.other ? `Board ${view.other.board} is live` : 'Waiting for the other board'} art={<Art m={view.m} />}>
          {view.other && <WatchBtn cup={cup} m={view.m} source={source} label={`👀 Watch Board ${view.other.board}`} board={view.other.board} primary />}
        </Card>
      );
    }
    case 'table': {
      const st = cup.stages.find((x) => x.id === view.m.stage)!;
      const rounds = Math.max(...cup.matches.filter((x) => x.stage === st.id).map((x) => x.round)) + 1;
      const row = cup.tables[st.id]?.find((r) => r.side === mine.side);
      const move = mine.side ? rankMove(cup, st.id, mine.side) : 0;
      const watch = cup.matches.find((x) => x.stage === st.id && x.status === 'live');
      return (
        <Card
          cls="is-table"
          kicker={kickerOf(view.m)}
          title={`Round ${view.m.round + 1} of ${rounds}`}
          line={st.cut ? `Top ${st.cut} → ${nextFromTable(cup, st.id)}` : 'Top of the table wins'}
          art={
            row && (
              <span className={cx('cup-hero-rank', row.goesOn && 'in')}>
                <b>{ordinal(row.rank)}</b>
                {move !== 0 && <i className={move > 0 ? 'up' : 'down'}>{move > 0 ? `▲${move}` : `▼${-move}`}</i>}
              </span>
            )
          }
        >
          {watch && <WatchBtn cup={cup} m={watch} source={source} />}
        </Card>
      );
    }
    case 'pass': {
      const feeder = view.next ? feedersOf(cup, view.next).find((x) => x.status === 'live') : null;
      return (
        <Card cls="is-pass" kicker={kickerOf(view.next)} title="Free pass 🎟️" line={view.next ? `Straight to ${matchName(view.next)}` : 'Straight to the next round'} art={<Trophy look={cup.settings.trophy} size={84} glow />}>
          {feeder && <WatchBtn cup={cup} m={feeder} source={source} />}
        </Card>
      );
    }
    case 'walkover':
      return (
        <Card cls="is-pass" kicker={kickerOf(view.m)} title={`${sidesText(cup, view.m.absent ?? [])} didn't come`} line={view.next ? `You go on to ${matchName(view.next)}` : 'You go on'} art={<Trophy look={cup.settings.trophy} size={84} glow />} />
      );
    case 'waiting': {
      const after = view.m ? waitsFor(cup, view.m) : null;
      return (
        <Card cls="is-waiting" kicker={kickerOf(view.m)} title={view.m ? `Next: ${matchName(view.m)}` : 'Waiting for other games'} line={after ? `after ${after}` : view.m ? 'Starts when everyone is free' : undefined} art={<Art m={view.m} />}>
          {view.feeder ? <WatchBtn cup={cup} m={view.feeder} source={source} /> : live && <WatchBtn cup={cup} m={live} source={source} />}
        </Card>
      );
    }
    case 'missed':
      return (
        <Card cls="is-out" kicker={kickerOf(view.m)} title={`You missed ${matchName(view.m)}`} line={view.place ? `You're out · ${ordinal(view.place)}` : "You're out"} art={<Trophy look={cup.settings.trophy} size={84} className="is-grey" />}>
          {keepWatching}
        </Card>
      );
    case 'out':
      return (
        <Card cls="is-out" kicker={fmt} title={view.left ? 'You left the cup' : `You're out${view.place ? ` · ${ordinal(view.place)}` : ''}`} line="Cheer the others on" art={<Trophy look={cup.settings.trophy} size={84} className="is-grey" />}>
          {keepWatching}
        </Card>
      );
    default: {
      const n = cup.matches.filter((m) => m.status === 'live' && m.slots.length > 1).length;
      return (
        <Card cls="is-watching" kicker={fmt} title="You're watching" line={live ? `${n === 1 ? '1 match' : `${n} matches`} live now` : 'No match is live right now'} art={live ? <span className="cup-hero-faces">{liveSides(cup, live).slice(0, 2).map((s) => <SideAvatars key={s} cup={cup} side={s} size="md" />)}</span> : <Trophy look={cup.settings.trophy} size={84} glow />}>
          {live ? <WatchBtn cup={cup} m={live} source={source} primary /> : <button type="button" className="btn ghost" onClick={onBracket}>🏆 See the bracket</button>}
        </Card>
      );
    }
  }
}
