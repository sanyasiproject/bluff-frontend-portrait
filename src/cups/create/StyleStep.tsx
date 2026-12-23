// Step 1, Style: solo or teams of 2 (teams: their matches the usual way or Pair up), then picture cards that set every rule (a points table also picks what comes after it)
import { Fragment, useEffect, useRef, type CSSProperties } from 'react';
import { reducedMotion } from '../../lib/motion';
import { cx } from '../../lib/cards';
import type { CupSettings } from '../../types';
import { Seg } from '../bits';
import { cupSideRange } from '../engine';
import { PLAYOFF_CHIPS, STYLES, applyStyle, styleFlow, styleLine, styleOf, withPlayoff, withTeams } from './presets';
import { StyleArt } from './StyleArt';

export interface StyleStepProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
  /** opens How it works for the rules as they stand */
  onHow: () => void;
}

/** team cups: how team matches play (default the usual way) */
const PAIRS_CHIPS = [
  [false, 'Usual way'],
  [true, 'Pair up'],
] as const;

/** "Tables of 4 → Semis → Final" with small arrows between the steps */
export function StyleFlow({ s, className }: { s: CupSettings; className?: string }) {
  return (
    <span className={cx('ccs-flow', className)}>
      {styleFlow(s).map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <i className="ccs-arrow" aria-hidden>
              →
            </i>
          )}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
}

export function StyleStep({ s, set, onHow }: StyleStepProps) {
  const current = styleOf(s);
  const noun = s.teams ? 'teams' : 'players';
  // picking the points table shows "After the table" under the cards: bring it into view
  const after = useRef<HTMLElement>(null);
  const was = useRef(current);
  useEffect(() => {
    if (current === 'league' && was.current !== 'league') after.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    was.current = current;
  }, [current]);
  return (
    <div className="ccw-step-body ccs">
      <header className="ccw-head">
        <h3>Pick a style</h3>
        <button type="button" className="ccw-link" onClick={onHow}>
          ⓘ How it works
        </button>
      </header>
      <Seg
        label="Who plays"
        value={s.teams}
        onChange={(teams) => set(withTeams(s, teams))}
        options={[
          { value: false, label: 'Solo', icon: '👤', hint: 'Play for yourself' },
          { value: true, label: 'Teams of 2', icon: '👥', hint: 'Pairs win together' },
        ]}
        className="ccs-who"
      />
      {/* teams of 2: their matches the usual way, or Pair up (each team on one seat in games for 2 that can be shared) */}
      {s.teams && (
        <section className="ccs-after ccs-pairs" aria-label="Team matches">
          <b className="ccs-after-title">Team matches</b>
          <div className="ccs-after-chips" role="radiogroup" aria-label="Team matches">
            {PAIRS_CHIPS.map(([on, label]) => (
              <button key={label} type="button" role="radio" aria-checked={!!s.pairs === on} className={cx('nt-chip', !!s.pairs === on && 'on')} onClick={() => set({ ...s, pairs: on })}>
                {label}
              </button>
            ))}
          </div>
          <small className="ccs-pairs-line">Pair up: each team shares one seat; either partner can play. Real-time games play the usual way.</small>
        </section>
      )}
      <div className="ccs-cards" role="radiogroup" aria-label="Style">
        {STYLES.map((style, i) => {
          const on = style === current;
          // tables of 4 and open cups are for solo cups: shown as they'd be, greyed
          const off = s.teams && (style === 'tables' || style === 'open');
          const preview = on ? s : applyStyle(off ? { ...s, teams: false } : s, style);
          const r = cupSideRange(preview);
          return (
            <button
              key={style}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={off}
              className={cx('ccs-card', `is-${style}`, on && 'on', off && 'off')}
              style={{ '--i': i } as CSSProperties}
              onClick={() => !on && set(applyStyle(s, style))}
            >
              <span className="ccs-art" aria-hidden>
                <StyleArt settings={preview} />
              </span>
              <span className="ccs-text">
                <b className="ccs-name">
                  <StyleFlow s={preview} />
                  {style === 'open' && !on && <em className="ccs-new">NEW</em>}
                </b>
                <small className="ccs-line">{styleLine(preview)}</small>
                <small className="ccs-good">{off ? 'Solo cups only' : `Good for ${r.min}–${r.max} ${noun}`}</small>
              </span>
              {on && (
                <i className="ccs-tick" aria-hidden>
                  ✓
                </i>
              )}
            </button>
          );
        })}
      </div>
      {current === 'league' && (
        <section ref={after} className="ccs-after" aria-label="After the table">
          <b className="ccs-after-title">After the table</b>
          <div className="ccs-after-chips" role="radiogroup" aria-label="After the table">
            {PLAYOFF_CHIPS.filter((c) => !(c.solo && s.teams)).map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={s.playoff === c.id} className={cx('nt-chip', s.playoff === c.id && 'on')} onClick={() => set(withPlayoff(s, c.id))}>
                {c.chip}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
