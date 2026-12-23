// Step 3, Ready: name, the named cup you play for, when it starts (or how long it's open), the entry and the prizes, "When do you play?", what needs fixing (with a jump to it), the cup as a summary, and the folded More rules
import { useState } from 'react';
import { cx } from '../../lib/cards';
import { formatCoins } from '../../lib/coins';
import { CUPS, CUP_TIER_NAMES, type CupSettings } from '../../types';
import { cupKindName } from '../engine';
import { entryOf, potFor, prizesWith, topWith, withEntry } from '../entry/amounts';
import { EntryPicker } from '../entry/EntryPicker';
import { ENTRY_UI } from '../entry/text';
import { FromEntries, PrizeMedals } from '../prize/bits';
import { biggerSize } from '../prize/money';
import { PrizeCalc } from '../prize/PrizeCalc';
import { Trophy } from '../Trophy';
import { settingsArt } from '../trophyArt';
import { MoreRules, type RuleKey } from './MoreRules';
import { WHEN } from './presets';
import { CupSummary } from './Summary';
import { Findable, OpenTimes, StartTime } from './When';

export type { RuleKey } from './MoreRules';

export interface ReadyStepProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
  /** the same rules with the entry that counts (one typed outside the limits doesn't) */
  counted: CupSettings;
  /** the most a host can ask each player; 0: every cup is free, so nothing about entries shows */
  entryMax: number;
  /** what's wrong with the entry, said beside it too */
  entryProblem: string | null;
  onTyping: (on: boolean) => void;
  /** what stops the cup from working, in plain sentences */
  problems: string[];
  /** go where a problem is fixed */
  onFix: (problem: string) => void;
  /** More rules: folded (null), open ('all'), or open at one rule */
  rule: RuleKey | 'all' | null;
  setRule: (rule: RuleKey | 'all' | null) => void;
  /** the host is editing a lobby cup's rules */
  edit: boolean;
  onHow: () => void;
}

/** "You're playing for": the named cup's trophy, its name, and the best tier this cup can give */
function PlayingFor({ s }: { s: CupSettings }) {
  const art = settingsArt(s);
  const who = `${s.maxSides} ${s.teams ? 'teams' : 'players'}`;
  return (
    <div className={cx('ccr-prize', `tier-${art.tier}`)} aria-label="You're playing for">
      <Trophy kind={art.kind} tier={art.tier} size={56} />
      <span className="ccr-prize-text">
        <small>You're playing for</small>
        <b>{cupKindName(art.kind, s.teams)}</b>
        <small className="ccr-prize-tier">{`Up to ${CUP_TIER_NAMES[art.tier]} with ${who}`}</small>
        <small className="ccr-prize-hint">More players and wins = a stronger trophy</small>
      </span>
    </div>
  );
}

/** the coins for the top three when the cup is full (everyone's entry in them), and how much a bigger cup would give */
function PrizeCard({ s, onGrow }: { s: CupSettings; onGrow: (sides: number) => void }) {
  const [calc, setCalc] = useState(false);
  const bigger = biggerSize(s);
  const pot = potFor(s.maxSides, s);
  return (
    <section className="cpz-ready" aria-label="Prizes">
      <header>
        <b>{s.teams ? `Prizes with ${s.maxSides} teams` : `Prizes with ${s.maxSides} players`}</b>
        <button type="button" className="ccw-link" onClick={() => setCalc(true)}>
          🧮 Calculator
        </button>
      </header>
      <PrizeMedals prizes={prizesWith(s.maxSides, s.teams, pot)} teams={s.teams} />
      <FromEntries pot={pot} />
      {bigger && (
        <button type="button" className="cpz-grow" onClick={() => onGrow(bigger)}>
          <span>{s.teams ? `Make room for ${bigger} teams` : `Make room for ${bigger} players`}</span>
          <b>{`1st wins up to ${formatCoins(topWith({ ...s, maxSides: bigger }))}`}</b>
        </button>
      )}
      {calc && <PrizeCalc teams={s.teams} sides={s.maxSides} entry={entryOf(s)} open={s.format === 'open'} onClose={() => setCalc(false)} />}
    </section>
  );
}

export function ReadyStep({ s, set, counted, entryMax, entryProblem, onTyping, problems, onFix, rule, setRule, edit, onHow }: ReadyStepProps) {
  return (
    <div className="ccw-step-body ccr">
      <header className="ccw-head">
        <h3>{edit ? 'Check and save' : 'Ready to go'}</h3>
        <button type="button" className="ccw-link" onClick={onHow}>
          ⓘ How it works
        </button>
      </header>
      {problems.length > 0 && (
        <ul className="ccr-problems" role="alert" aria-label="To fix">
          {problems.map((p) => (
            <li key={p}>
              <span className="ccr-problem-text">{p}</span>
              <button type="button" className="ccr-fix" onClick={() => onFix(p)}>
                Fix ›
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="ccr-id">
        <label className="ccr-name">
          <small>Cup name</small>
          <input
            className="input"
            value={s.name}
            maxLength={CUPS.nameMax}
            placeholder="Name your cup"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => set({ ...s, name: e.target.value })}
          />
        </label>
        <PlayingFor s={s} />
      </div>
      {s.format === 'open' ? <OpenTimes s={s} set={set} /> : <StartTime s={s} set={set} />}
      {edit
        ? entryOf(s) > 0 && <p className="cen is-fixed">{ENTRY_UI.fixed(entryOf(s))}</p>
        : entryMax > 0 && <EntryPicker entry={entryOf(s)} max={entryMax} onPick={(n) => set(withEntry(s, n))} problem={entryProblem} onTyping={onTyping} />}
      <PrizeCard s={counted} onGrow={(maxSides) => set({ ...s, maxSides })} />
      {s.format !== 'open' && (
        <section className="ccr-when" aria-label="When do you play?">
          <b className="ccr-when-title">When do you play?</b>
          <div className="ccr-when-row" role="radiogroup" aria-label="When do you play?">
            {WHEN.map((w) => (
              <button key={w.min} type="button" role="radio" aria-checked={s.turnUpMin === w.min} className={cx('ccr-when-opt', s.turnUpMin === w.min && 'on')} onClick={() => set({ ...s, turnUpMin: w.min })}>
                <span className="ccr-when-icon" aria-hidden>
                  {w.icon}
                </span>
                <b>{w.name}</b>
                <small>{w.line}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      <Findable s={s} set={set} />
      <CupSummary s={counted} />
      <MoreRules s={s} set={set} open={rule} setOpen={setRule} />
    </div>
  );
}
