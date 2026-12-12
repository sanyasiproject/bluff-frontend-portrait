import { useState, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { ankApply, ankPoints, ankRun, ankStepText, type AnkAnswer, type AnkError, type AnkOp, type AnkStep } from '../../types';
import { AnkTile } from './Parts';

// Ank Nishana sum builder: the framed slate (head, tiles, working line, made tiles), the signs on its ledge, my exercise book with Undo / Clear / Lock

export const OPS: { op: AnkOp; sign: string; label: string }[] = [
  { op: '+', sign: '+', label: 'Add' },
  { op: '-', sign: '−', label: 'Take away' },
  { op: '*', sign: '×', label: 'Times' },
  { op: '/', sign: '÷', label: 'Divide' },
];
export const signOf = (op: AnkOp) => OPS.find((o) => o.op === op)?.sign ?? op;

/** an AnkError in plain words (the server says the same) */
export const ANK_ERROR_TEXT: Record<AnkError, string> = {
  index: 'Use each number once',
  negative: 'No negatives',
  fraction: 'Only whole-number division',
  steps: 'Too many steps',
};

/** how close an answer is: exact, within 5, within 10, or no points */
export const bandOf = (diff: number | null | undefined) => (diff === 0 ? 'exact' : diff != null && diff <= 5 ? 'near' : diff != null && diff <= 10 ? 'close' : 'miss');

/** the value I give by default: the last step's result, else the number closest to the target */
export function defaultAnswer(nums: readonly number[], values: readonly number[], steps: readonly AnkStep[], target: number): number {
  if (steps.length > 0) return values.length - 1;
  let best = 0;
  nums.forEach((n, i) => {
    if (Math.abs(n - target) < Math.abs(nums[best] - target)) best = i;
  });
  return best;
}

export function AnkBuilder({ nums, target, live, busy, mine, watching, head, onLock, onSay, look }: {
  nums: number[];
  target: number;
  live: boolean;
  busy: boolean;
  mine: AnkAnswer | null;
  watching: boolean;
  /** the slate's top row: pips, target, seconds, the chalk stick */
  head: ReactNode;
  onLock: (steps: AnkStep[], answer: number) => void;
  onSay: (text: string, tone: 'good' | 'bad' | '') => void;
  /** my tile design (GAME_LOOKS ank tiles): classic maple when missing; made tiles and the gold / used marks stay */
  look?: string;
}) {
  const [steps, setSteps] = useState<AnkStep[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [op, setOp] = useState<AnkOp | null>(null);
  const [give, setGive] = useState<number | null>(null);
  const [oops, setOops] = useState<{ key: number; text: string } | null>(null);
  const [hitKey, setHitKey] = useState(0);
  const shown = mine ? mine.steps : steps;
  const run = ankRun(nums, shown);
  const values = run.values;
  const used = new Set(shown.flatMap((s) => [s.a, s.b]));
  const answer = mine ? mine.answer : give !== null && give < values.length && !used.has(give) ? give : defaultAnswer(nums, values, steps, target);
  const value = values[answer] ?? 0;
  const diff = Math.abs(value - target);
  // a free made tile that hits the target
  let hit: number | null = null;
  for (let i = values.length - 1; i >= nums.length; i--) if (!used.has(i) && values[i] === target) hit = hit ?? i;

  const bad = (text: string) => {
    sfx.wordBad();
    navigator.vibrate?.([30, 40, 30]);
    setOops({ key: Date.now(), text });
  };
  const tap = (i: number) => {
    if (!live) return;
    unlockAudio();
    setOops(null);
    if (pick === null || op === null) {
      sfx.wordTile(steps.length * 2);
      return setPick(pick === i ? null : i);
    }
    if (i === pick) return;
    const v = ankApply(values[pick], op, values[i]);
    if (typeof v !== 'number') return bad(ANK_ERROR_TEXT[v]);
    const next = [...steps, { a: pick, op, b: i }];
    const err = ankRun(nums, next).error;
    if (err) return bad(ANK_ERROR_TEXT[err]);
    sfx.utttMark();
    navigator.vibrate?.(12);
    setSteps(next);
    setPick(null);
    setOp(null);
    setGive(null);
    if (v === target) {
      sfx.gomokuFive();
      navigator.vibrate?.([20, 40, 60]);
      setHitKey(Date.now());
      onSay('🎯 Exact! Lock it in', 'good');
    }
  };
  const hold = (i: number) => {
    if (!live) return;
    sfx.gomokuGhost();
    navigator.vibrate?.(25);
    setGive(i);
    setPick(null);
    setOp(null);
  };
  const tapOp = (o: AnkOp) => {
    if (!live) return;
    if (pick === null) return onSay('Tap a number first', '');
    setOops(null);
    sfx.wordTile(steps.length * 2 + 1);
    setOp(op === o ? null : o);
  };
  const undo = () => {
    setOops(null);
    if (pick !== null || op !== null) {
      setPick(null);
      setOp(null);
      return;
    }
    setSteps(steps.slice(0, -1));
    setGive(null);
  };
  const clear = () => {
    setOops(null);
    setSteps([]);
    setPick(null);
    setOp(null);
    setGive(null);
  };

  const prompt = mine ? 'Locked in. Wait for the reveal' : watching ? 'Watching: answers show at the round end' : !live ? '' : hit !== null ? '🎯 Exact! Lock it in' : pick === null ? (steps.length ? 'Tap a number, or lock your answer' : 'Tap a number to start') : op === null ? 'Now pick a sign' : 'Now tap another number';
  const tile = (i: number, k: number, cap?: string) => (
    <AnkTile
      key={`${i}-${values[i]}`}
      k={k}
      value={values[i]}
      made={i >= nums.length}
      cap={cap}
      fresh={i >= nums.length && i === values.length - 1}
      hit={hit === i}
      used={used.has(i)}
      picked={pick === i}
      give={answer === i && (live || !!mine)}
      live={live}
      onTap={() => tap(i)}
      onHold={() => hold(i)}
    />
  );
  const made = shown.map((s, k) => (nums.length + k < values.length ? tile(nums.length + k, k, `${values[s.a]}${signOf(s.op)}${values[s.b]}`) : null));
  const band = bandOf(mine ? mine.diff : diff);
  const slot = (v: string | number | null, c: string) => <span className={cx('an-slot', c, v === null && 'empty')}>{v ?? ''}</span>;

  return (
    <>
      <div className={cx('an-board', live && 'live', mine && 'locked', hit !== null && 'hit', look && look !== 'classic' && `tl-${look}`)}>
        {head}
        <div className="an-tiles">{nums.map((_, i) => tile(i, i))}</div>
        <p key={oops?.key ?? (pick !== null && live ? 'w' : prompt)} className={cx('an-line', oops && 'bad', hit !== null && !oops && 'win')} aria-live="polite">
          {oops ? (
            oops.text
          ) : pick !== null && live ? (
            <span className="an-work" data-no-translate>
              {slot(values[pick], 'num')}
              {slot(op ? signOf(op) : null, 'sign')}
              {slot(null, 'num')}
              <i>=</i>
              {slot('?', 'res')}
            </span>
          ) : (
            prompt
          )}
        </p>
        <div className={cx('an-made', !made.length && 'empty')} aria-label="Your results">
          {made.length ? made : <span className="an-made-hint">{live ? 'New numbers you make land here' : ''}</span>}
        </div>
        {hit !== null && live && hitKey > 0 && (
          <b key={hitKey} className="an-stamp" aria-hidden>
            Exact!
          </b>
        )}
      </div>

      <div className="an-ledge">
        <span className="an-chalk" aria-hidden />
        <div className="an-ops">
          {OPS.map((o) => (
            <button key={o.op} type="button" className={cx('an-op', op === o.op && 'on', live && pick !== null && !op && 'ask')} aria-label={o.label} disabled={!live || pick === null} onClick={() => tapOp(o.op)}>
              {o.sign}
            </button>
          ))}
        </div>
        <span className="an-duster" aria-hidden />
      </div>

      {!watching && (
        <div className={cx('an-book', mine && 'done')}>
          <div className="an-book-page">
            <ol className="an-steps" aria-label="Your steps">
              {shown.map((s, k) => (
                <li key={k} className={cx(k === shown.length - 1 && !mine && 'new')} data-no-translate>
                  {ankStepText(values, s)}
                </li>
              ))}
              {shown.length === 0 && <li className="empty">{live ? 'Each step you make is written here' : 'Your steps show here'}</li>}
            </ol>
            <p className={cx('an-give', `b-${band}`)}>
              <small>{mine ? '🔒 Locked' : 'You give'}</small>
              <b data-no-translate>{mine ? mine.value : value}</b>
              <span>{diff === 0 && !mine ? `Exact! · ${ankPoints(0)} pts` : mine ? (mine.diff === 0 ? 'Exact!' : `${mine.diff} away`) : `${diff} away · ${ankPoints(diff)} pts`}</span>
            </p>
          </div>
          {live && (
            <div className="an-actions">
              <button type="button" className="btn an-undo" disabled={steps.length === 0 && pick === null} onClick={undo}>
                ↩ Undo
              </button>
              <button type="button" className="btn an-clear" disabled={steps.length === 0 && pick === null && give === null} onClick={clear}>
                ✕ Clear
              </button>
              <button type="button" className={cx('btn primary an-lock-btn', diff === 0 && 'gold')} disabled={busy} onClick={() => onLock(steps, answer)}>
                🔒 Lock answer
              </button>
            </div>
          )}
          {live && <p className="an-tip">Hold a tile to give that number instead</p>}
        </div>
      )}
    </>
  );
}
