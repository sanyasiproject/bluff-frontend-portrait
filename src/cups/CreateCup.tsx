// The create wizard: Style · Games · Ready. The steps with their values are the summary (Wide: the left rail), Create is always in reach;
// the host editing a lobby cup's rules saves them instead
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { GameArt } from '../art/GameArt';
import { cx } from '../lib/cards';
import { CUPS, gameInfo, type CupSettings, type CupView, type GameKind } from '../types';
import { GamesStep } from './create/GamesStep';
import { applyStyle, gamesText, joinText, MODE_INFO, type CupStyle, startSettings, withTeams } from './create/presets';
import { ReadyStep, type RuleKey } from './create/ReadyStep';
import { StyleFlow, StyleStep } from './create/StyleStep';
import { CupSummary } from './create/Summary';
import { CUP_KIND_LOOK, cupKindOf, cupSettingsProblems, cupTimeProblems } from './engine';
import { HowItWorks } from './HowItWorks';
import { CupFullPage, cupToast, useCupGames, useCupMe, useServerNow } from './kit';
import { useCupView } from './live';
import type { CupsSource } from './source';
import { whenText } from './when';
import '../styles/cups-create.css';

export interface CreateCupProps {
  source: CupsSource;
  /** starting rules (a copy, or the lobby cup being edited) */
  initial?: CupSettings;
  /** the host edits this lobby cup's rules (source.setSettings) instead of making a new cup */
  editCode?: string;
  onDone: (cup: CupView) => void;
  onCancel: () => void;
}

export type WizardStep = 1 | 2 | 3;

const STEP_NAMES: Record<WizardStep, string> = { 1: 'Style', 2: 'Games', 3: 'Ready' };

/** which step fixes a problem sentence, and the More rules row for it */
function problemPlace(p: string): { step: WizardStep; rule?: RuleKey } {
  if (/^(Give your cup a name|Keep the name|Pick a trophy)/.test(p)) return { step: 3 };
  if (/^(Pick a start|Pick when the cup closes|Pick a meeting|Keep it open|An open cup closes)/.test(p)) return { step: 3 };
  if (/^An open cup is for single/.test(p)) return { step: 1 };
  if (/^Winner only/.test(p)) return { step: 3, rule: 'points' };
  if (/to join|turn up/.test(p)) return { step: 3, rule: 'join' };
  if (/rounds|matchdays/.test(p)) return { step: 3, rule: 'rounds' };
  if (/games take|go on from each game|^Everyone in one game/.test(p)) return { step: 3, rule: 'perGame' };
  if (/groups?\b/.test(p) && /top|need/.test(p)) return { step: 3, rule: 'goOn' };
  if (/game|stage|switched off|settings/.test(p)) return { step: 2 };
  if (/^Pick knockout|solo or teams|playoff|comes after/.test(p)) return { step: 1 };
  if (/best of|final is/.test(p)) return { step: 3, rule: 'bestOf' };
  if (/third/.test(p)) return { step: 3, rule: 'third' };
  if (/points/.test(p)) return { step: 3, rule: 'points' };
  if (/whom|arrange|draw/.test(p)) return { step: 3, rule: 'draw' };
  if (/semi-finals/.test(p)) return { step: 3, rule: 'goOn' };
  return { step: 3, rule: 'players' };
}

/** sides already in a lobby cup: players, or teams of 2 */
const joinedSides = (cup: CupView) => {
  const n = cup.entrants.filter((e) => !e.left).length;
  return cup.settings.teams ? Math.ceil(n / 2) : n;
};

// dev previews: ?cupsPreview=create&step=1..3&more=1&teams=1&style=tables&playoff=ipl4&games=ludo,chess&mode=phase&name=&at=.ccm&how=1&opts=ludo
const DEV_Q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;

function devStart(s: CupSettings): CupSettings {
  if (!DEV_Q) return s;
  let out = DEV_Q.has('teams') ? withTeams(s, true) : s;
  const style = DEV_Q.get('style') as CupStyle | null;
  if (style) out = applyStyle(out, style, (DEV_Q.get('playoff') as CupSettings['playoff'] | null) ?? undefined);
  const games = DEV_Q.get('games');
  if (games) {
    const list = games.split(',').map((g) => ({ game: g as GameKind }));
    out = { ...out, games: { mode: list.length > 1 ? ((DEV_Q.get('mode') as CupSettings['games']['mode'] | null) ?? 'rotate') : 'one', list } };
  }
  if (DEV_Q.has('name')) out = { ...out, name: DEV_Q.get('name') ?? '' };
  return out;
}

/** &more=1 opens More rules; &more=players opens it at that rule */
const devRule = (): RuleKey | 'all' | null => {
  const more = DEV_Q?.get('more');
  return !more ? null : more === '1' ? 'all' : (more as RuleKey);
};

/** the first step shown: Ready when editing a lobby cup's rules (dev previews: &step=) */
const firstStep = (edit: boolean): WizardStep => {
  const n = Number(DEV_Q?.get('step'));
  return n === 1 || n === 2 || n === 3 ? n : edit ? 3 : 1;
};

export function CreateCup({ source, initial, editCode, onDone, onCancel }: CreateCupProps) {
  const me = useCupMe();
  const games = useCupGames();
  const edit = useCupView(source, editCode ?? null);
  const [s, setS] = useState<CupSettings>(() => devStart(startSettings(initial, me?.name ?? '', games, !!editCode)));
  const now = useServerNow(20_000);
  const [step, setStep] = useState<WizardStep>(() => firstStep(!!editCode));
  const [rule, setRule] = useState<RuleKey | 'all' | null>(devRule);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [how, setHow] = useState(() => !!DEV_Q?.has('how'));
  const allowed = useCallback((k: GameKind) => games.some((g) => g.kind === k), [games]);
  // dev previews: &at=<selector> scrolls that part into view
  useEffect(() => {
    const at = DEV_Q?.get('at');
    if (at) window.setTimeout(() => document.querySelector(at)?.scrollIntoView({ block: 'start' }), 300);
  }, []);
  const joined = edit.cup ? joinedSides(edit.cup) : 0;
  const problems = useMemo(() => {
    const out = cupSettingsProblems(s, null, allowed);
    // the engine checks players and games only once the basics are right: look past a name that needs fixing too
    const name = s.name.trim();
    if (!name || name.length > CUPS.nameMax) for (const p of cupSettingsProblems({ ...s, name: 'Cup' }, null, allowed)) if (!out.includes(p)) out.push(p);
    if (editCode && joined > s.maxSides) out.push(`${joined} already joined. Keep room for at least ${joined}`);
    // a lobby cup keeps the start time it had, even once it has passed
    out.push(...cupTimeProblems(s, now, editCode ? initial : undefined));
    return out;
  }, [s, allowed, editCode, joined, initial, now]);
  const bad = (n: WizardStep) => problems.some((p) => problemPlace(p).step === n);
  const change = (next: CupSettings) => {
    setS(next);
    setError(null);
  };
  const fix = (p: string) => {
    const at = problemPlace(p);
    setStep(at.step);
    if (at.rule) setRule(at.rule);
  };
  const finish = async () => {
    if (busy) return;
    if (problems.length) {
      fix(problems[0]);
      cupToast(problems[0]);
      return;
    }
    setBusy(true);
    setError(null);
    // the old trophy look follows the named cup, for older apps
    const rules = { ...s, name: s.name.trim(), trophy: CUP_KIND_LOOK[cupKindOf(s)] };
    try {
      if (editCode) {
        const cup = edit.cup;
        if (!cup) throw new Error(edit.error ?? 'The cup is still loading. Try again');
        await source.setSettings(cup.id, rules);
        onDone({ ...cup, settings: rules });
      } else onDone(await source.create(rules));
    } catch (err) {
      const text = err instanceof Error && err.message ? err.message : 'Could not make the cup';
      setError(text);
      cupToast(text);
      setBusy(false);
    }
  };
  // back: one step at a time while making a cup; editing rules goes straight back to the cup
  const back = () => (!editCode && step > 1 ? setStep((step - 1) as WizardStep) : onCancel());
  const values: Record<WizardStep, { value: ReactNode; sub: string }> = {
    1: { value: <StyleFlow s={s} />, sub: `${s.teams ? (s.pairs ? 'Pair up' : 'Teams of 2') : 'Solo'} · up to ${s.maxSides}${s.teams ? ' teams' : ''}` },
    2: {
      value: (
        <>
          <span className="ccw-step-arts" aria-hidden>
            {s.games.list.slice(0, 3).map((p) => (
              <i key={p.game}>
                <GameArt kind={p.game} />
              </i>
            ))}
          </span>
          {gamesText(s.games.list, (k) => gameInfo(k).name)}
        </>
      ),
      sub: s.games.list.length > 1 ? MODE_INFO[s.games.mode].name : 'Every match',
    },
    3: { value: <span data-no-translate>{s.name.trim() || 'No name yet'}</span>, sub: s.format === 'open' && s.closeAt ? `Open till ${whenText(s.closeAt, now)}` : s.startAt ? `Starts ${whenText(s.startAt, now)}` : joinText(s.turnUpMin) },
  };
  return (
    <CupFullPage title={editCode ? 'Edit rules' : 'Make a cup'} onBack={back} className="cups-split ccw">
      <nav className="ccw-rail" aria-label="Steps">
        {([1, 2, 3] as WizardStep[]).map((n) => (
          <button key={n} type="button" className={cx('ccw-step', step === n && 'on', bad(n) && 'bad')} aria-current={step === n ? 'step' : undefined} onClick={() => setStep(n)}>
            <b className="ccw-step-no" aria-hidden>
              {bad(n) ? '!' : n}
            </b>
            <span className="ccw-step-text">
              <small className="ccw-step-name">{STEP_NAMES[n]}</small>
              <span className="ccw-step-value">{values[n].value}</span>
              <small className="ccw-step-sub">{values[n].sub}</small>
            </span>
          </button>
        ))}
        {step !== 3 && <CupSummary s={s} className="ccw-rail-sum" />}
      </nav>
      <div className="ccw-dock">
        {problems.length > 0 && (
          <button type="button" className="ccw-fix" onClick={() => fix(problems[0])}>
            ⚠️ {problems.length === 1 ? '1 thing to fix' : `${problems.length} things to fix`}
          </button>
        )}
        {error && (
          <p className="ccw-error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className={cx('btn primary block ccw-create', problems.length > 0 && 'wait')} disabled={busy} onClick={finish}>
          {busy ? (editCode ? 'Saving…' : 'Making your cup…') : editCode ? '💾 Save rules' : '🏆 Create cup'}
        </button>
      </div>
      <main className="ccw-main" key={step}>
        {step === 1 && <StyleStep s={s} set={change} onHow={() => setHow(true)} />}
        {step === 2 && <GamesStep s={s} set={change} games={games} />}
        {step === 3 && <ReadyStep s={s} set={change} problems={problems} onFix={fix} rule={rule} setRule={setRule} edit={!!editCode} onHow={() => setHow(true)} />}
        {step < 3 && (
          <button type="button" className="btn ccw-next" onClick={() => setStep((step + 1) as WizardStep)}>
            Next: {STEP_NAMES[(step + 1) as WizardStep]} ›
          </button>
        )}
      </main>
      {how && <HowItWorks settings={s} onClose={() => setHow(false)} />}
    </CupFullPage>
  );
}
