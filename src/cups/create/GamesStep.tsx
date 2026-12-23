// Step 2, Games: pick one game or several; with 2 or more, how they're used (take turns, surprise, or one per stage)
import { useMemo } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { gameInfo, type CupGamePick, type CupGamesPlan, type CupSettings, type GameInfo } from '../../types';
import { Seg } from '../bits';
import { cupGameSizes, cupPhases, type CupPhase } from '../engine';
import { GamePicker } from '../GamePicker';
import { cupToast } from '../kit';
import { MODE_INFO, cupSizes, sizeWords } from './presets';

export interface GamesStepProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
  /** games the cup may play */
  games: GameInfo[];
}

type MultiMode = 'rotate' | 'surprise' | 'phase';
const MODES: MultiMode[] = ['rotate', 'surprise', 'phase'];

/** a stage can play this game (teams: always) */
const fitsPhase = (pick: CupGamePick, ph: CupPhase, teams: boolean) => teams || ph.sizes.every((k) => cupGameSizes(pick).includes(k));

/** a game per stage: keep what each stage had, else the next game on the list that fits it */
function stageGames(list: CupGamePick[], phases: CupPhase[], teams: boolean, before?: { list: CupGamePick[]; byPhase?: Record<string, number> }): Record<string, number> {
  const out: Record<string, number> = {};
  phases.forEach((ph, i) => {
    const had = before?.byPhase?.[ph.key];
    const kept = had === undefined ? -1 : list.findIndex((p) => p.game === before?.list[had]?.game);
    if (kept >= 0) out[ph.key] = kept;
    else {
      const order = list.map((_, j) => (i + j) % list.length);
      out[ph.key] = order.find((j) => fitsPhase(list[j], ph, teams)) ?? i % list.length;
    }
  });
  return out;
}

export function GamesStep({ s, set, games }: GamesStepProps) {
  const sizes = useMemo(() => cupSizes(s), [s]);
  const phases = useMemo(() => cupPhases(s, s.maxSides), [s]);
  const plan = s.games;
  const setPlan = (next: CupGamesPlan) => set({ ...s, games: next });
  const setList = (list: CupGamePick[]) => {
    if (list.length === 0) {
      cupToast('Keep at least one game');
      return;
    }
    const mode = list.length === 1 ? 'one' : plan.mode === 'one' ? 'rotate' : plan.mode;
    setPlan(mode === 'phase' ? { mode, list, byPhase: stageGames(list, phases, s.teams, plan) } : { mode, list });
  };
  const setMode = (mode: MultiMode) => setPlan(mode === 'phase' ? { mode, list: plan.list, byPhase: stageGames(plan.list, phases, s.teams, plan) } : { mode, list: plan.list });
  const many = plan.list.length > 1;
  const open = s.format === 'open';
  const modes = open ? MODES.filter((m) => m !== 'phase') : MODES;
  return (
    <div className="ccw-step-body ccg">
      <header className="ccw-head">
        <h3>Pick games</h3>
        <small className="ccw-head-note">{many ? `${plan.list.length} picked` : 'Tap to add more'}</small>
      </header>
      {many && (
        <Seg
          label="How the games are used"
          value={plan.mode as MultiMode}
          onChange={setMode}
          options={modes.map((m) => ({ value: m, label: MODE_INFO[m].name, icon: MODE_INFO[m].icon, hint: open && m === 'rotate' ? 'One after the other' : MODE_INFO[m].hint }))}
          className="ccg-modes"
        />
      )}
      {plan.mode === 'phase' && many && (
        <ul className="ccg-stages" aria-label="A game for each stage">
          {phases.map((ph) => {
            const now = plan.byPhase?.[ph.key] ?? 0;
            return (
              <li key={ph.key} className="ccg-stage">
                <span className="ccg-stage-name">
                  <b>{ph.name}</b>
                  {!s.teams && <small>{ph.sizes.map(sizeWords).join(' · ')}</small>}
                </span>
                <span className="ccg-stage-picks" role="radiogroup" aria-label={ph.name}>
                  {plan.list.map((p, j) => {
                    const ok = fitsPhase(p, ph, s.teams);
                    return (
                      <button
                        key={p.game}
                        type="button"
                        role="radio"
                        aria-checked={now === j}
                        disabled={!ok && now !== j}
                        title={ok ? undefined : `Not for ${ph.sizes.map(sizeWords).join(' or ')}`}
                        className={cx('ccg-stage-pick', now === j && 'on', !ok && 'bad')}
                        onClick={() => setPlan({ ...plan, byPhase: { ...plan.byPhase, [ph.key]: j } })}
                      >
                        <i aria-hidden>
                          <GameArt kind={p.game} />
                        </i>
                        {gameInfo(p.game).name}
                      </button>
                    );
                  })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <GamePicker list={plan.list} onChange={setList} games={games} sizes={sizes} teams={s.teams} pairs={s.teams && !!s.pairs} anySize={open} numbered={plan.mode === 'rotate'} />
    </div>
  );
}
