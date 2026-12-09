// Step 3, Ready: name, trophy, "When do you play?", what needs fixing (with a jump to it), the cup as a summary, and the folded More rules
import { cx } from '../../lib/cards';
import { CUPS, CUP_TROPHIES, type CupSettings } from '../../types';
import { Trophy } from '../Trophy';
import { MoreRules, type RuleKey } from './MoreRules';
import { WHEN } from './presets';
import { CupSummary } from './Summary';

export type { RuleKey } from './MoreRules';

export interface ReadyStepProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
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

export function ReadyStep({ s, set, problems, onFix, rule, setRule, edit, onHow }: ReadyStepProps) {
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
        <div className="ccr-trophies" role="radiogroup" aria-label="Trophy">
          {CUP_TROPHIES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={s.trophy === t.id} className={cx('ccr-trophy', s.trophy === t.id && 'on')} onClick={() => set({ ...s, trophy: t.id })}>
              <Trophy look={t.id} size={44} glow={s.trophy === t.id} />
              <small>{t.name}</small>
            </button>
          ))}
        </div>
      </div>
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
      <CupSummary s={s} />
      <MoreRules s={s} set={set} open={rule} setOpen={setRule} />
    </div>
  );
}
