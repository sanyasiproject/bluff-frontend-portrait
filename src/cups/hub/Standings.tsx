// A league or group table: medals, faces, P W D L (or 1st and 2nd in bigger games), points, form, and a cut line saying
// what comes next. Shared byte-identical in both apps; the caller picks the group (stage).
import { Fragment, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { CUPS, type CupMatchView, type CupRow, type CupView } from '../../types';
import { SideAvatars, sideLabel, sideMembers, teamOf } from '../bits';
import { openSizes, ordinal, phaseName, pointsFor, standings } from '../engine';
import '../../styles/cups.css';
import '../../styles/cups-bracket.css';

export interface StandingsProps {
  cup: CupView;
  stage: string;
  meSide: string | null;
}

/** column heads; the one-letter ones carry a zero-width mark so Hindi can name them without touching other screens' letters */
const HEAD = { p: 'P​', w: 'W​', d: 'D​', l: 'L​', first: '1st', second: '2nd', pts: 'Pts', avg: 'Avg', form: 'Form' };

/** a stage's rows: the server's table, else worked out here */
export function stageRows(cup: CupView, stage: string): CupRow[] {
  const given = cup.tables?.[stage];
  return given?.length ? given : standings(cup, stage);
}

/** what the top of the table goes on to: "Top 2 → Final", "1st → Final", "Top 4 → Quarter-finals"; null when nobody goes on */
export function nextText(cup: CupView, stage: string): string | null {
  const st = cup.stages.find((s) => s.id === stage);
  if (!st || st.cut <= 0) return null;
  let to = 'Playoffs';
  if (st.kind === 'group') {
    const first = cup.matches.filter((m) => m.stage === 'ko' && m.slots.length > 1).sort((a, b) => a.round - b.round)[0];
    to = first ? phaseName(first.phase) : 'Knockout';
  } else if (cup.settings.playoff === 'final') to = 'Final';
  else if (cup.settings.playoff === 'semis4') to = 'Semi-finals';
  else if (cup.settings.playoff === 'table3' || cup.settings.playoff === 'table4') to = 'Final table';
  return st.cut === 1 ? `1st → ${to}` : `Top ${st.cut} → ${to}`;
}

/** how this stage's games give points: "Win 3 · Draw 1 · Loss 0", "1st 3 · 2nd 2 · 3rd 1 · 4th 0" */
function legend(cup: CupView, ms: CupMatchView[]): string[] {
  const rule = cup.settings.points;
  // an open cup's page has only its latest games: every size its games can have
  const seen = cup.settings.format === 'open' ? cup.settings.games.list.flatMap((p) => openSizes(cup.settings, p)) : ms.map((m) => m.slots.length);
  const sizes = [...new Set(seen)].filter((k) => k >= 2).sort((a, b) => a - b);
  return sizes.map((k) =>
    k === 2
      ? `Win ${pointsFor(rule, 2, 1, 1)} · Draw ${pointsFor(rule, 2, 1, 2)} · Loss ${pointsFor(rule, 2, 2, 1)}`
      : Array.from({ length: k }, (_, i) => `${ordinal(i + 1)} ${pointsFor(rule, k, i + 1, 1)}`).join(' · '),
  );
}

/** one result in the form column: ✓ won, – shared 1st, ✕ lost, or the place in bigger games */
function FormDot({ f }: { f: string }) {
  const tone = f === 'W' ? 'w' : f === 'D' ? 'd' : f === 'L' ? 'l' : f === '1' ? 'p1' : f === '2' ? 'p2' : f === '3' ? 'p3' : 'pn';
  const title = f === 'W' ? 'Won' : f === 'D' ? 'Draw' : f === 'L' ? 'Lost' : ordinal(Number(f) || 0);
  return (
    <i className={`cup-st-dot f-${tone}`} title={title}>
      {f === 'W' ? '✓' : f === 'D' ? '–' : f === 'L' ? '✕' : f}
    </i>
  );
}

/** the table, with the goes-on stripe and the cut line labelled with what comes next */
export function Standings({ cup, stage, meSide }: StandingsProps) {
  const st = cup.stages.find((s) => s.id === stage);
  const rows = st ? stageRows(cup, stage) : [];
  if (!st || !rows.length) return <p className="cup-st-empty">The table fills in once the cup starts</p>;
  const ms = cup.matches.filter((m) => m.stage === stage);
  const open = cup.settings.format === 'open';
  const big = open ? cup.settings.leagueSize !== 2 : ms.some((m) => m.slots.length > 2) || (cup.settings.leagueSize !== 2 && !cup.settings.teams && !ms.length);
  const started = rows.some((r) => r.played > 0);
  const next = nextText(cup, stage);
  const avg = !!st.byAverage;
  const tossed = rows.some((r) => r.toss);
  const rounds = new Set(ms.map((m) => m.round)).size;
  const onRound = ms.find((m) => m.status !== 'done')?.round;
  const playing = (side: string, status: 'live' | 'ready') => ms.some((m) => m.status === status && m.slots.some((s) => s.side === side));
  const cols = 5 + (big ? 2 : 3) + (avg ? 1 : 0);
  return (
    <div className={cx('cup-st', big && 'big')}>
      <div className="cup-st-cap">
        <b className="cup-st-name">{st.kind === 'league' ? 'Points table' : st.name}</b>
        {st.done ? (
          <span className="cup-st-state done">✓ Done</span>
        ) : ms.some((m) => m.status === 'live') ? (
          <span className="cup-st-state live">
            <i className="cup-live-dot" aria-hidden />
            LIVE
          </span>
        ) : null}
        {!st.done && !open && onRound !== undefined && rounds > 0 && <span className="cup-st-round">{`Round ${onRound + 1} of ${rounds}`}</span>}
      </div>
      <table className="cup-st-table">
        <thead>
          <tr>
            <th className="c-rank">#</th>
            <th className="c-who">{cup.settings.teams ? 'Team' : 'Player'}</th>
            <th title="Played">{HEAD.p}</th>
            {big ? (
              <>
                <th className="c-wdl" title="1st places">
                  {HEAD.first}
                </th>
                <th className="c-wdl" title="2nd places">
                  {HEAD.second}
                </th>
              </>
            ) : (
              <>
                <th className="c-wdl" title="Won">
                  {HEAD.w}
                </th>
                <th className="c-wdl" title="Draw">
                  {HEAD.d}
                </th>
                <th className="c-wdl" title="Lost">
                  {HEAD.l}
                </th>
              </>
            )}
            <th className="c-pts" title="Points">
              {HEAD.pts}
            </th>
            {avg && (
              <th className="c-avg" title="Points per game">
                {HEAD.avg}
              </th>
            )}
            <th className="c-form" title="Last 5 games">
              {HEAD.form}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const team = teamOf(cup, r.side);
            const gone = cup.gone.includes(r.side) || sideMembers(cup, r.side).every((p) => p.left);
            const me = r.side === meSide;
            const cut = !!next && started && i === st.cut - 1 && i < rows.length - 1;
            return (
              <Fragment key={r.side}>
                <tr
                  className={cx('cup-st-row', r.goesOn && 'goes', me && 'me', gone && 'gone', team && 'team')}
                  style={team ? ({ '--team': team.color } as CSSProperties) : undefined}
                >
                  <td className="c-rank">{started && r.rank <= 3 && !gone ? <b className={`cup-st-medal m${r.rank}`}>{r.rank}</b> : <span>{r.rank}</span>}</td>
                  <td className="c-who">
                    <span className="cup-st-who">
                      <SideAvatars cup={cup} side={r.side} size="sm" />
                      <b className="cup-st-player" data-no-translate>
                        {sideLabel(cup, r.side)}
                      </b>
                      {me && <em className="cup-you">You</em>}
                      {playing(r.side, 'live') && <i className="cup-live-dot" title="Playing now" />}
                      {playing(r.side, 'ready') && (
                        <i className="cup-st-ready" title="Ready to play">
                          ▶
                        </i>
                      )}
                      {r.toss && (
                        <i className="cup-st-toss" title="Placed by a coin toss">
                          🪙
                        </i>
                      )}
                      {gone && <small className="cup-st-left">left</small>}
                    </span>
                  </td>
                  <td>
                    {/* short of the games it takes: those played to the end, as they count */}
                    {open && (r.real ?? 0) < CUPS.openMin ? (r.real ?? 0) : r.played}
                    {open && (r.real ?? 0) < CUPS.openMin && r.played > 0 && (
                      <i className="cup-st-short" title={`${CUPS.openMin} games to win coins`}>
                        {`/${CUPS.openMin}`}
                      </i>
                    )}
                  </td>
                  {big ? (
                    <>
                      <td className="c-wdl">{r.firsts}</td>
                      <td className="c-wdl">{r.seconds}</td>
                    </>
                  ) : (
                    <>
                      <td className="c-wdl">{r.won}</td>
                      <td className="c-wdl">{r.drawn}</td>
                      <td className="c-wdl">{r.lost}</td>
                    </>
                  )}
                  <td className="c-pts">{Number.isInteger(r.points) ? r.points : r.points.toFixed(1)}</td>
                  {avg && <td className="c-avg">{r.played ? (r.points / r.played).toFixed(1) : '–'}</td>}
                  <td className="c-form">
                    <span className="cup-st-form">{r.form.length ? r.form.map((f, k) => <FormDot key={k} f={f} />) : <i className="cup-st-none">–</i>}</span>
                  </td>
                </tr>
                {cut && (
                  <tr className="cup-st-cut" aria-hidden>
                    <td colSpan={cols}>
                      <span>{next}</span>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <div className="cup-st-notes">
        {open && <p>{`Your best ${CUPS.openBest} games count. Play ${CUPS.openMin} to win coins`}</p>}
        {avg && <p>Ranked by points per game: some played fewer games</p>}
        {tossed && <p>🪙 Level on everything: a coin toss placed them</p>}
        {legend(cup, ms).map((l) => (
          <p key={l} className="cup-st-legend">
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}
