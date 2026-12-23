// "More rules", folded: a row per rule showing its value; tap a row to change it (players, players per game, who goes on, best of,
// third place, points, who plays whom, rounds, time to join)
import type { ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { CUPS, type CupSettings } from '../../types';
import { Seg, Stepper } from '../bits';
import { cupSideRange } from '../engine';
import { AUTO_ROUNDS, JOIN_CHOICES, PLAYOFF_CHIPS, bestOfText, joinText, perGameText, roundsText, sidesText, styleFlow, withPlayoff, withRules } from './presets';

export type RuleKey = 'players' | 'perGame' | 'goOn' | 'bestOf' | 'third' | 'points' | 'draw' | 'rounds' | 'join';

export interface MoreRulesProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
  /** null: folded; 'all': open; a rule: open with that row's choices showing */
  open: RuleKey | 'all' | null;
  setOpen: (open: RuleKey | 'all' | null) => void;
}

interface Row {
  key: RuleKey;
  icon: string;
  label: string;
  value: string;
  control: ReactNode;
  hint?: string;
}

/** "3 min", "2 h", "No limit" */
const joinChip = (min: number) => (min <= 0 ? 'No limit' : min < 60 ? `${min} min` : `${Math.round(min / 60)} h`);

/** the knockout part has one-v-one matches (where best of and third place mean something) */
function hasDuels(s: CupSettings): boolean {
  if (s.format === 'open') return false;
  if (s.format === 'knockout') return s.teams || s.koSize === 2 || s.koDuelFinals;
  if (s.format === 'league') return ['final', 'ladder3', 'semis4', 'ipl4'].includes(s.playoff);
  return true;
}

/** semi-finals one v one, then a final: a third-place match can be played */
function hasSemis(s: CupSettings): boolean {
  if (s.format === 'open') return false;
  if (s.format === 'knockout') return hasDuels(s);
  if (s.format === 'league') return s.playoff === 'semis4';
  return s.groupCount * s.groupAdvance >= 4;
}

function rowsOf(s: CupSettings, set: (next: CupSettings) => void): Row[] {
  const change = (c: Partial<CupSettings>) => set(withRules(s, c));
  const r = cupSideRange(s);
  const open = s.format === 'open';
  const rows: Row[] = [
    {
      key: 'players',
      icon: '👥',
      label: s.teams ? 'Teams' : 'Players',
      value: `Up to ${sidesText(s)}`,
      control: <Stepper label="Most players" value={s.maxSides} min={Math.min(r.min, r.max)} max={r.max} onChange={(v) => set({ ...s, maxSides: v })} format={(v) => sidesText(s, v)} />,
      hint: open ? 'They can join until the cup closes' : `Start any time once ${r.min} ${s.teams ? 'teams' : 'players'} are in`,
    },
  ];
  if (!s.teams) {
    const ko = s.format === 'knockout';
    const sizes = ko ? [2, 3, 4] : open ? [2, 3, 4, 5] : [2, 3, 4, 5, 0];
    rows.push({
      key: 'perGame',
      icon: '🎲',
      label: open ? 'Biggest game' : 'Players in each game',
      value: perGameText(s),
      control: (
        <Seg
          size="sm"
          label="Players in each game"
          value={ko ? s.koSize : s.leagueSize}
          onChange={(k) => change(ko ? { koSize: k, koAdvance: k === 4 ? 2 : 1, koDuelFinals: k > 2 } : { leagueSize: k })}
          options={sizes.map((k) => ({ value: k, label: k === 2 ? '1v1' : k === 0 ? 'Everyone' : String(k) }))}
        />
      ),
      hint: ko ? 'Bigger games mean fewer rounds' : open ? 'Fewer people free? A smaller game starts' : 'Everyone: one game of all players each round',
    });
  }
  if (s.format === 'knockout' && !s.teams && s.koSize > 2)
    rows.push({
      key: 'goOn',
      icon: '⬆️',
      label: 'Who goes on',
      value: `Top ${s.koAdvance} of each table${s.koDuelFinals ? ' · 1v1 semis' : ''}`,
      control: (
        <>
          <Seg size="sm" label="Who goes on" value={s.koAdvance} onChange={(v) => change({ koAdvance: v })} options={[{ value: 1, label: 'Top 1' }, { value: 2, label: 'Top 2' }]} />
          <Seg size="sm" label="Semi-finals and final" value={s.koDuelFinals} onChange={(v) => change({ koDuelFinals: v })} options={[{ value: true, label: 'Semis and final 1v1' }, { value: false, label: 'One final table' }]} />
        </>
      ),
    });
  if (s.format === 'groups')
    rows.push({
      key: 'goOn',
      icon: '🧩',
      label: 'Groups',
      value: `${s.groupCount} groups · top ${s.groupAdvance} go on`,
      control: (
        <>
          <Seg size="sm" label="Groups" value={s.groupCount} onChange={(v) => change({ groupCount: v })} options={[{ value: 2, label: '2 groups' }, { value: 4, label: '4 groups' }]} />
          <Seg size="sm" label="Who goes on" value={s.groupAdvance} onChange={(v) => change({ groupAdvance: v })} options={[{ value: 1, label: 'Top 1' }, { value: 2, label: 'Top 2' }]} />
        </>
      ),
    });
  if (s.format === 'league')
    rows.push({
      key: 'goOn',
      icon: '⬆️',
      label: 'After the table',
      value: styleFlow(s).slice(1).join(' → ') || 'Top of the table wins',
      control: (
        <div className="ccm-chips" role="radiogroup" aria-label="After the table">
          {PLAYOFF_CHIPS.filter((c) => !(c.solo && s.teams)).map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={s.playoff === c.id} className={cx('nt-chip', s.playoff === c.id && 'on')} onClick={() => set(withPlayoff(s, c.id))}>
              {c.chip}
            </button>
          ))}
        </div>
      ),
    });
  if (hasDuels(s))
    rows.push({
      key: 'bestOf',
      icon: '🔁',
      label: 'Best of',
      value: bestOfText(s),
      control: (
        <>
          <Seg size="sm" label="Matches" value={s.bestOf} onChange={(v) => change({ bestOf: v })} options={[{ value: 1, label: 'Matches: 1 game' }, { value: 3, label: 'Best of 3' }]} />
          <Seg size="sm" label="Final" value={s.finalBestOf} onChange={(v) => change({ finalBestOf: v })} options={[{ value: 1, label: 'Final: 1 game' }, { value: 3, label: 'Best of 3' }, { value: 5, label: 'Best of 5' }]} />
        </>
      ),
      hint: 'Best of 3: first to win 2 games',
    });
  if (hasSemis(s))
    rows.push({
      key: 'third',
      icon: '🥉',
      label: 'Third-place match',
      value: s.thirdPlace ? 'On' : 'Off',
      control: <Seg size="sm" label="Third-place match" value={s.thirdPlace} onChange={(v) => change({ thirdPlace: v })} options={[{ value: false, label: 'Off' }, { value: true, label: 'On' }]} />,
      hint: 'The two semi-final losers play for 3rd',
    });
  if (s.format !== 'knockout') {
    const duel = s.teams || s.leagueSize === 2;
    rows.push({
      key: 'points',
      icon: '⭐',
      label: 'Points',
      value: s.points === 'winner' ? 'Winner only' : duel ? 'Win 3 · draw 1' : 'By place',
      control: (
        <Seg
          size="sm"
          label="Points"
          value={s.points}
          onChange={(v) => change({ points: v })}
          options={[
            { value: 'classic', label: duel ? 'Win 3 · draw 1' : 'By place', hint: duel ? 'Lose 0' : '1st 3 · 2nd 2 · 3rd 1' },
            { value: 'winner', label: 'Winner only', hint: 'Only 1st scores 3' },
          ]}
        />
      ),
    });
    if (!open) rows.push({
      key: 'rounds',
      icon: '📅',
      label: 'Rounds',
      value: roundsText(s.rounds),
      control: <Stepper label="Rounds" value={s.rounds} min={AUTO_ROUNDS} max={CUPS.maxRounds} onChange={(v) => change({ rounds: v })} format={roundsText} />,
      hint: 'Auto: everyone meets about once',
    });
  }
  if (!open) rows.push({
    key: 'draw',
    icon: '🎯',
    label: 'Who plays whom',
    value: s.draw === 'host' ? 'You arrange' : 'Random',
    control: <Seg size="sm" label="Who plays whom" value={s.draw} onChange={(v) => change({ draw: v })} options={[{ value: 'random', label: 'Random', icon: '🎲' }, { value: 'host', label: "I'll arrange", icon: '✋' }]} />,
  });
  rows.push({
    key: 'join',
    icon: '⏱',
    label: 'Time to join',
    value: joinText(s.turnUpMin),
    control: (
      <div className="ccm-chips" role="radiogroup" aria-label="Time to join">
        {JOIN_CHOICES.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={s.turnUpMin === m} className={cx('nt-chip', s.turnUpMin === m && 'on')} onClick={() => change({ turnUpMin: m })}>
            {joinChip(m)}
          </button>
        ))}
      </div>
    ),
    hint: open ? 'If someone misses it, that game is dropped' : 'A player who misses it loses that match',
  });
  return rows;
}

export function MoreRules({ s, set, open, setOpen }: MoreRulesProps) {
  const rows = rowsOf(s, set);
  return (
    <section className={cx('ccm', open && 'open')}>
      <button type="button" className="ccm-toggle" aria-expanded={!!open} onClick={() => setOpen(open ? null : 'all')}>
        <span className="ccm-toggle-icon" aria-hidden>
          ⚙️
        </span>
        <b>More rules</b>
        <small className="ccm-toggle-sum">{open ? 'Tap a rule to change it' : rows.slice(0, 3).map((r) => r.value).join(' · ')}</small>
        <i className="ccm-chev" aria-hidden>
          ⌄
        </i>
      </button>
      {open && (
        <ul className="ccm-rows">
          {rows.map((row) => {
            const on = open === row.key;
            return (
              <li key={row.key} className={cx('ccm-row', on && 'on')}>
                <button type="button" className="ccm-head" aria-expanded={on} onClick={() => setOpen(on ? 'all' : row.key)}>
                  <span className="ccm-icon" aria-hidden>
                    {row.icon}
                  </span>
                  <span className="ccm-label">{row.label}</span>
                  <span className="ccm-value">{row.value}</span>
                  <i className="ccm-row-chev" aria-hidden>
                    ›
                  </i>
                </button>
                {on && (
                  <div className="ccm-ctl">
                    {row.control}
                    {row.hint && <small className="ccm-hint">{row.hint}</small>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
