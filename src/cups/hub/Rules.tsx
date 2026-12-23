// The cup's plan and rules at a glance: the format chip, the path as a chip flow (Groups → Semi-finals → Final) and key rules
import { Fragment } from 'react';
import { cx } from '../../lib/cards';
import { CUPS, gameInfo, type CupSettings } from '../../types';
import { CUP_FORMAT_INFO, CUP_PLAYOFF_INFO, CUP_POINTS_INFO, cupShape, cupSideRange } from '../engine';
import { GameBadge } from '../bits';
import { plain, turnUpText } from './util';

/** "⚔️ Knockout", "📊 Points table", "🧩 Groups" */
export function FormatChip({ settings, className }: { settings: Pick<CupSettings, 'format' | 'teams'>; className?: string }) {
  const info = CUP_FORMAT_INFO[settings.format];
  return (
    <span className={cx('cup-fmt-chip', className)}>
      <span aria-hidden>{info.emoji}</span>
      {plain(info.name)}
      {settings.teams && <em>2v2</em>}
    </span>
  );
}

/** the steps the cup goes through for this many sides */
export function shapeOf(settings: CupSettings, sides: number) {
  const range = cupSideRange(settings);
  try {
    return cupShape(settings, Math.max(range.min, Math.min(range.max, sides)));
  } catch {
    return { steps: [], matches: 0 };
  }
}

/** Groups → Semi-finals → Final, each step a chip with its detail under it */
export function PathFlow({ settings, sides, details = true, className }: { settings: CupSettings; sides: number; details?: boolean; className?: string }) {
  const { steps } = shapeOf(settings, sides);
  return (
    <ol className={cx('cup-path', className)}>
      {steps.map((st, i) => (
        <Fragment key={st.key}>
          {i > 0 && (
            <li className="cup-path-arrow" aria-hidden>
              →
            </li>
          )}
          <li className="cup-path-step">
            <b>{plain(st.name)}</b>
            {details && <small>{plain(st.detail)}</small>}
          </li>
        </Fragment>
      ))}
      <li className="cup-path-arrow" aria-hidden>
        →
      </li>
      <li className="cup-path-step is-cup" aria-label="The cup">
        🏆
      </li>
    </ol>
  );
}

/** the games line: one game, or the list with how they're picked */
export function gamesText(settings: CupSettings): string {
  const { mode, list } = settings.games;
  if (mode === 'one' || list.length < 2) return gameInfo(list[0]?.game ?? 'ludo').name;
  if (mode === 'surprise') return 'Surprise 🎲';
  if (mode === 'phase') return 'A game per stage';
  return 'Take turns';
}

/** short rule chips: games in a match, best of, third place, points, playoffs, who plays whom, time to join */
export function ruleChips(s: CupSettings): string[] {
  const out: string[] = [];
  if (s.format === 'open')
    return [
      s.leagueSize === 2 ? '1 v 1 games' : `Up to ${s.leagueSize || 5} in a game`,
      `Points ${CUP_POINTS_INFO[s.points].name}`,
      `Best ${CUPS.openBest} games count`,
      `${CUPS.openMin} games to win coins`,
      turnUpText(s.turnUpMin),
    ];
  if (s.teams) out.push('Teams of 2');
  if (s.teams && s.pairs) out.push('Pair up · each team shares one seat');
  if (s.format === 'knockout' && !s.teams && s.koSize > 2) out.push(`Games of ${s.koSize} · top ${s.koAdvance} go on`);
  if (s.format !== 'knockout') {
    out.push(s.leagueSize === 0 && !s.teams ? 'Everyone in one game' : s.teams || s.leagueSize === 2 ? '1 v 1 games' : `Games of ${s.leagueSize}`);
    out.push(`Points ${CUP_POINTS_INFO[s.points].name}`);
  }
  if (s.format === 'league') out.push(plain(CUP_PLAYOFF_INFO[s.playoff].short));
  if (s.format === 'groups') out.push(`Top ${s.groupAdvance} of each group go on`);
  if (s.bestOf > 1) out.push(`Best of ${s.bestOf}`);
  if (s.finalBestOf > 1) out.push(`Final: best of ${s.finalBestOf}`);
  if (s.thirdPlace) out.push('3rd place match');
  out.push(s.draw === 'host' ? 'Host arranges who plays whom' : 'Who plays whom: random');
  out.push(turnUpText(s.turnUpMin));
  return out;
}

/** the games, path and rules in one card body */
export function RulesSummary({ settings, sides, className }: { settings: CupSettings; sides: number; className?: string }) {
  const games = [...new Set(settings.games.list.map((g) => g.game))];
  return (
    <div className={cx('cup-rules', className)}>
      <div className="cup-rules-games">
        {games.slice(0, 4).map((g) => (
          <GameBadge key={g} game={g} size="sm" label={games.length === 1} />
        ))}
        {games.length > 1 && <span className="cup-rules-mode">{gamesText(settings)}</span>}
      </div>
      <PathFlow settings={settings} sides={sides} />
      <ul className="cup-rules-chips">
        {ruleChips(settings).map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
