// Mela Maidan's small parts (both apps, byte-identical): the action panel, a stall icon for seats and the end recap
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { MelaView } from '../../types';
import { MelaMap } from './MelaMap';
import { coinsText, plotsText, RULE_LABEL, RULE_LINE, type MelaPlan } from './geom';

interface PanelProps {
  av: MelaView;
  /** my turn: place and swap are mine */
  mine: boolean;
  busy: boolean;
  plan: MelaPlan | null;
  free: number;
  /** the line when it isn't my turn */
  waiting: string;
  /** the last few moves, newest first */
  log: string[];
  onPlace: () => void;
  onSwap: () => void;
  className?: string;
}

/** the rule, plots left, what a picked plot would do, Open stall / Swap, and the last moves */
export function MelaPanel({ av, mine, busy, plan, free, waiting, log, onPlace, onSwap, className }: PanelProps) {
  const swap = mine && av.canSwap;
  return (
    <div className={cx('ml-panel', mine && 'mine', className)}>
      <div className="ml-rule">
        <b>{`🎪 ${RULE_LABEL[av.rule]}`}</b>
        <small>{RULE_LINE[av.rule]}</small>
      </div>
      <p className="ml-free">{`${free} of ${plotsText(av.plots.length)} free`}</p>
      {mine ? (
        <div className={cx('ml-plan', plan && 'on')} role="status">
          {plan ? (
            <>
              <b>{`+${coinsText(plan.coin)} for you`}</b>
              {plan.toRivals > 0 && <span className="ml-close rivals">{`✕ Closes ${plotsText(plan.toRivals)} to rivals`}</span>}
              {plan.toMe > 0 && <span className="ml-close me">{`✕ Closes ${plotsText(plan.toMe)} to you`}</span>}
              {plan.toRivals === 0 && plan.toMe === 0 && <span className="ml-close none">Closes nothing</span>}
            </>
          ) : (
            <span className="ml-hint">{swap ? 'Tap a glowing plot, or swap for their first stall' : 'Tap a glowing plot to see what it does'}</span>
          )}
        </div>
      ) : (
        waiting && <p className="ml-wait">{waiting}</p>
      )}
      {mine && (
        <div className="ml-btns">
          {swap && (
            <button className="btn ml-swap" disabled={busy} onClick={onSwap}>
              <span aria-hidden>🔁</span> Swap
            </button>
          )}
          <button className="btn primary ml-place shine" disabled={!plan || busy} onClick={onPlace}>
            {busy ? 'Placing…' : plan ? 'Open stall' : 'Pick a plot'}
          </button>
        </div>
      )}
      {log.length > 0 && (
        <ul className="ml-log" aria-label="Last moves">
          {log.map((l, i) => (
            <li key={`${i}-${l}`} className={cx(i === 0 && 'new')}>
              {l}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** a tiny striped stall in a seat's colour */
export function StallChip({ color, dim }: { color: string; dim?: boolean }) {
  return (
    <svg className={cx('ml-stall-chip', dim && 'dim')} viewBox="0 0 16 16" aria-hidden style={{ '--pc': color } as CSSProperties}>
      <rect x="3" y="7" width="10" height="7" rx="1.2" fill={color} />
      <path d="M1.5 7.5L3.5 2.5H12.5L14.5 7.5Z" fill="#fff8e6" stroke={color} strokeWidth="1" />
      <path d="M5.5 2.5L5 7.5M8 2.5V7.5M10.5 2.5L11 7.5" stroke={color} strokeWidth="1.6" />
      <rect x="6.5" y="10" width="3" height="4" rx="0.6" fill="#2a1c00" opacity="0.55" />
    </svg>
  );
}

/** the fair as it ended, beside the game in numbers */
export function MelaRecap({ av, cols, rows, upright }: { av: MelaView; cols: number; rows: number; upright?: boolean }) {
  const stalls = av.plots.filter((p) => p.owner >= 0);
  const coins = stalls.reduce((a, p) => a + p.coin, 0);
  return (
    <div className="ml-recap">
      <div className="ml-recap-map" aria-hidden>
        <MelaMap mini plots={av.plots} edges={av.edges} cols={cols} rows={rows} upright={upright} duo={!!av.teams} label="The fair as it ended" />
      </div>
      <ul className="ml-recap-stats">
        <li>
          <b>{stalls.length}</b>
          <small>stalls</small>
        </li>
        <li>
          <b>{av.plots.length - stalls.length}</b>
          <small>plots left empty</small>
        </li>
        <li>
          <b>{coins}</b>
          <small>coins in stalls</small>
        </li>
      </ul>
    </div>
  );
}
