// Game over in a cup match: the series and the next game's countdown, or the result and what's next for me
// ("▶ Play Final now" / "Through to the Final · waits for Semi-final 2" / "You're out · 3rd"; an open cup: "▶ Play next game"), plus team points and board lines
import { useEffect, useState, type CSSProperties } from 'react';
import { cx } from '../lib/cards';
import { CUPS, type CupMatchLink, type CupMatchView, type CupView, type RoomView } from '../types';
import { teamOf } from './bits';
import { pointsText } from './CupRoomChip';
import { cupsSource, useCupMe, useRoomBits, useServerNow } from './kit';
import { queueCup, useCupPlay, useCupView } from './live';
import { openCup } from './nav';
import type { CupsSource } from './source';
import { Trophy } from './Trophy';
import { linkArt } from './trophyArt';
import '../styles/cups.css';

/** the cups engine, loaded the first time a cup game ends (every room's game over is in the first download; the engine isn't) */
type Engine = typeof import('./engine');
let engine: Engine | null = null;
let engineLoad: Promise<Engine> | null = null;
function useEngine(): Engine | null {
  const [, loaded] = useState(0);
  useEffect(() => {
    if (engine) return;
    let on = true;
    engineLoad ??= import('./engine').then((m) => (engine = m));
    engineLoad.then(
      () => on && loaded((n) => n + 1),
      () => (engineLoad = null),
    );
    return () => {
      on = false;
    };
  }, []);
  return engine;
}

/** "1st", "2nd", "3rd", "4th" */
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** the series by side: "Ravi 1 – 0 Priya" as two scored names (best of 3 / 5, team boards) */
function Series({ link }: { link: CupMatchLink }) {
  if (link.score.length < 2 || (link.bestOf <= 1 && link.board === 0)) return null;
  const top = Math.max(...link.score.map((s) => s.wins));
  return (
    <div className="cup-go-series" aria-label="Series score">
      {link.score.map((s, i) => (
        <span key={`${s.name}-${i}`} className={cx('cup-go-side', s.wins === top && top > 0 && 'lead')}>
          <b data-no-translate>{s.name.replace(/^Team /, '')}</b>
          <em>{pointsText(s.wins)}</em>
        </span>
      ))}
    </div>
  );
}

/** a team game of 4 in one room: each team's points (4·3·2·1 by place) and its two places, "🦁 Sher 7 · 1st+2nd" */
function TeamPoints({ view, cup, match }: { view: RoomView; cup: CupView; match: CupMatchView | null }) {
  const link = view.cupMatch!;
  // Pair up: 4 people but one game for 2 (a team per seat), so no places to add up
  if (!cup.settings.teams || view.config.teams || view.config.pairs || link.board > 0 || link.players.length !== 4 || !link.expected) return null;
  const placeOf = (id: string) => view.players.find((p) => p.id === link.expected?.find((x) => x.id === id)?.member)?.place ?? null;
  const last = match?.games[match.games.length - 1] ?? null;
  const teams = cup.teams
    .filter((t) => t.members.some((id) => link.players.includes(id)))
    .map((t) => {
      const places = t.members.map(placeOf).filter((p): p is number => p !== null).sort((a, b) => a - b);
      return { team: t, places, points: last?.pts?.[t.id] ?? places.reduce((n, p) => n + Math.max(0, 5 - p), 0) };
    });
  if (teams.length !== 2 || teams.some((t) => t.places.length === 0)) return null;
  return (
    <div className="cup-go-teams">
      {teams.map(({ team, places, points }) => (
        <span key={team.id} className="cup-go-team" style={{ '--team': team.color } as CSSProperties}>
          <i aria-hidden>{team.emoji}</i>
          <b data-no-translate>{team.name.replace(/^Team /, '')}</b>
          <em>{pointsText(points)}</em>
          <small>{places.map(ordinal).join('+')}</small>
        </span>
      ))}
    </div>
  );
}

/** two boards at once while the other one is on: how each stands, "Board 1 ✓ Sher · Board 2 LIVE" (a decider says it in its line) */
function Boards({ cup, match }: { cup: CupView; match: CupMatchView }) {
  const boards = match.tables.filter((t) => t.board > 0).sort((a, b) => a.board - b.board);
  if (boards.length === 0 || boards.some((t) => t.board === 3)) return null;
  return (
    <div className="cup-go-boards">
      {boards.map((t) => {
        const won = t.places && t.places[0]?.length === 1 ? t.places[0][0] : null;
        const name = t.board === 3 ? 'Decider' : `Board ${t.board}`;
        return (
          <span key={t.board} className={cx('cup-go-board', `is-${t.status}`)}>
            <b>{name}</b>
            {t.status === 'done' ? (
              won ? (
                <em data-no-translate>{`✓ ${teamOf(cup, won)?.name.replace(/^Team /, '') ?? ''}`}</em>
              ) : (
                <em>Draw</em>
              )
            ) : (
              <em>{t.status === 'live' ? 'LIVE' : 'Waiting'}</em>
            )}
          </span>
        );
      })}
    </div>
  );
}

/** a button's job: play or watch a match (leaving this room first), wait for an open cup's next game, or go back to the cup's page */
interface Step {
  label: string;
  kind: 'play' | 'watch' | 'cup' | 'queue';
  match?: CupMatchView;
  board?: number;
}

const TO_CUP: Step = { label: '🏆 Back to cup', kind: 'cup' };

/** "the Final", but "Semi-final 1" / "Round 2" */
const theLabel = (label: string) => (/\d$/.test(label) ? label : `the ${label}`);

/** what a waiting match still waits for: the matches feeding its empty spots, unfinished tables, other sides' earlier games */
function waitsFor(E: Engine, cup: CupView, next: CupMatchView, side: string): { labels: string[]; live: CupMatchView | null } {
  const ms: CupMatchView[] = [];
  const stages: string[] = [];
  const add = (m: CupMatchView | undefined) => {
    if (m && m.status !== 'done' && !ms.includes(m)) ms.push(m);
  };
  for (const s of next.slots) {
    const src = s.src;
    if (s.side || !src) continue;
    if ('match' in src) add(cup.matches.find((m) => m.id === src.match));
    else {
      const st = cup.stages.find((x) => x.id === src.stage);
      if (st && !st.done && !stages.includes(st.name)) stages.push(st.name);
    }
  }
  for (const other of E.matchSides(next)) {
    if (other === side) continue;
    for (const m of cup.matches) if (m.stage === next.stage && m.round < next.round && E.matchSides(m).includes(other)) add(m);
  }
  return { labels: [...ms.map((m) => m.label), ...stages], live: ms.find((m) => m.status === 'live') ?? null };
}

/** an open cup, free again: how I'm doing and ▶ Play next game while it's open */
function openNext(E: Engine, cup: CupView, side: string, now: number): { line: string; main: Step; extra: Step | null } {
  if (cup.closed || (cup.settings.closeAt && now >= cup.settings.closeAt)) return { line: 'Time is up · counting the last games', main: TO_CUP, extra: null };
  const row = E.openRows(cup).find((r) => r.side === side);
  const need = CUPS.openMin - (row?.real ?? 0);
  const line = !row?.played ? '' : need > 1 ? `${need} more games to win coins` : need === 1 ? '1 more game to win coins' : `You're ${ordinal(row.rank)} now`;
  if ((row?.played ?? 0) >= CUPS.openMax) return { line, main: TO_CUP, extra: null };
  return { line, main: { label: '▶ Play next game', kind: 'queue' }, extra: TO_CUP };
}

/** after a decided match: where I stand (and what my next match waits for) and the one thing to do next */
function nextFor(E: Engine, cup: CupView, here: CupMatchView | null, meId: string | null, now: number): { line: string; wait?: string; main: Step; extra: Step | null } {
  const side = meId ? E.sideOfAccount(cup, meId) : null;
  if (!side || !cup.sides.includes(side)) return { line: '', main: TO_CUP, extra: null };
  const st = E.sideStatus(cup, side);
  const m = st.match;
  // the cup hasn't counted this game yet (its update is on the way)
  if (here && m?.id === here.id) return { line: '', main: TO_CUP, extra: null };
  if (st.state === 'champion') return { line: '🏆 You won the cup!', main: { label: '🏆 See your trophy', kind: 'cup' }, extra: null };
  if (st.state === 'done') return { line: st.place ? `The cup is over · you came ${ordinal(st.place)}` : 'The cup is over', main: TO_CUP, extra: null };
  if (st.state === 'out') return { line: st.place ? `You're out · ${ordinal(st.place)}` : "You're out", main: { label: '👀 Watch the cup', kind: 'cup' }, extra: null };
  if (m && st.state === 'ready') return { line: `Your ${m.label} is ready`, main: { label: `▶ Play ${m.label} now`, kind: 'play', match: m }, extra: TO_CUP };
  if (m && st.state === 'live') return { line: `Your ${m.label} has started`, main: { label: '↩ Back to game', kind: 'play', match: m }, extra: null };
  if (!m && cup.settings.format === 'open') return openNext(E, cup, side, now);
  if (!m) return { line: "You're through · waiting for other games", main: TO_CUP, extra: null };
  const wait = waitsFor(E, cup, m, side);
  const went = !!here?.result && here.advance > 0 && E.placeOrder(cup, here).filter((s) => !(here.absent ?? []).includes(s)).slice(0, here.advance).includes(side);
  const line = went ? `Through to ${theLabel(m.label)}` : `Next: ${m.label}`;
  return { line, wait: wait.labels[0], main: TO_CUP, extra: wait.live ? { label: `👀 Watch ${wait.live.label}`, kind: 'watch', match: wait.live } : null };
}

/** two boards at once, my board finished: the other board, or the captains' decider */
function boardsNext(match: CupMatchView, meId: string | null, myBoard: number): { line: string; main: Step } | null {
  const decider = match.tables.find((t) => t.board === 3 && t.status !== 'done');
  if (decider) {
    const line = 'Level! Captains play Board 3';
    if (meId && decider.players.includes(meId)) return { line, main: { label: '▶ Play the decider', kind: 'play', match } };
    return { line, main: decider.room ? { label: '👀 Watch Board 3', kind: 'watch', match, board: 3 } : TO_CUP };
  }
  const other = match.tables.find((t) => t.board > 0 && t.board < 3 && t.board !== myBoard && t.status !== 'done');
  if (!other) return null;
  return { line: `Board ${other.board} is still on`, main: other.room ? { label: `👀 Watch Board ${other.board}`, kind: 'watch', match, board: other.board } : TO_CUP };
}

/** replaces Play again / Back to lobby in a cup match room's game over; follows the cup to say what comes next */
export function CupGameOverBar({ view, source: given }: { view: RoomView; source?: CupsSource }) {
  const link = view.cupMatch;
  const source = given ?? cupsSource();
  const room = useRoomBits();
  const me = useCupMe();
  const now = useServerNow(250);
  const { cup } = useCupView(source, link?.code ?? null);
  const { play, watch, opening } = useCupPlay(source);
  const [busy, setBusy] = useState(false);
  const E = useEngine();
  if (!link) return null;
  const meId = me?.id ?? null;
  const match = cup?.matches.find((m) => m.id === link.matchId) ?? null;
  const playing = !!meId && link.players.includes(meId);
  const secs = link.nextGameAt ? Math.max(0, Math.ceil((link.nextGameAt - now) / 1000)) : null;
  const run = async (s: Step) => {
    setBusy(true);
    // if the seat can't be had, the cup's page is where I land
    openCup(link.code);
    if (s.kind === 'cup' || s.kind === 'queue') await room?.actions.leave();
    if (s.kind === 'queue') await queueCup(source, link.cupId, true);
    else if (s.match && s.kind === 'play') await play(link.cupId, s.match.id, s.match.game?.game);
    else if (s.match) await watch(link.cupId, s.match.id, s.board, s.match.game?.game);
    setBusy(false);
  };
  let line = '';
  let wait: string | undefined;
  let main: Step | null = null;
  let extra: Step | null = null;
  if (link.decided) {
    const next = cup && E ? nextFor(E, cup, match, meId, now) : null;
    line = next?.line ?? '';
    wait = next?.wait;
    main = next?.main ?? TO_CUP;
    extra = next?.extra ?? null;
  } else if (secs === null) {
    const boards = match && link.board > 0 ? boardsNext(match, meId, link.board) : null;
    line = boards?.line ?? 'The cup is counting this game…';
    main = boards?.main ?? TO_CUP;
  } else if (!playing) main = TO_CUP;
  const loud = !!link.decided && (main?.kind === 'play' || main?.kind === 'queue');
  return (
    <div className={cx('cup-go', link.decided && 'decided', loud && 'go')}>
      <div className="cup-go-head">
        <Trophy {...linkArt(link)} size={40} glow shine={!!link.decided} />
        <span className="cup-go-title">
          <b data-no-translate>{link.name}</b>
          <small>{[link.label, link.board === 3 ? 'Decider' : link.board > 0 ? `Board ${link.board}` : null, link.bestOf > 1 ? `Best of ${link.bestOf}` : null].filter(Boolean).join(' · ')}</small>
        </span>
      </div>
      <div className="cup-go-mid">
        <Series link={link} />
        {cup && <TeamPoints view={view} cup={cup} match={match} />}
        {cup && match && link.board > 0 && !link.decided && <Boards cup={cup} match={match} />}
        {link.decided && <p className="cup-go-decided">{link.decided}</p>}
        {secs !== null && !link.decided && (
          <p className="cup-go-next" aria-live="polite">
            {secs > 0 ? (
              <>
                Next game in <b className="cup-go-secs">{secs}</b>
              </>
            ) : (
              'Next game starting…'
            )}
          </p>
        )}
        {line && (
          <p className={cx('cup-go-next', link.decided && 'what')}>
            {line}
            {wait && (
              <>
                {' · '}
                <span className="cup-go-wait">{`waits for ${wait}`}</span>
              </>
            )}
          </p>
        )}
        {secs !== null && !link.decided && playing && <p className="cup-go-hint">Stay here: it starts by itself</p>}
      </div>
      {(main || extra) && (
        <div className="cup-go-btns">
          {main && (
            <button className={cx('btn block cup-go-back', link.decided || main.kind !== 'cup' ? 'primary shine' : 'ghost')} disabled={busy || !!opening} onClick={() => void run(main)}>
              {opening && main.kind !== 'cup' ? 'Opening table…' : main.label}
            </button>
          )}
          {extra && (
            <button className="btn ghost block cup-go-extra" disabled={busy || !!opening} onClick={() => void run(extra)}>
              {extra.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
