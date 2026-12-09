// The host's tools on a ready or live match (⋯): start now without who's missing, give the win (one v one), play it again; each confirmed
import { useState, type ReactNode } from 'react';
import { ConfirmBox } from '../../components/ConfirmBox';
import { cx } from '../../lib/cards';
import type { CupMatchView, CupView } from '../../types';
import { SideChip } from '../bits';
import { liveSides } from '../engine';
import { CupModal, cupToast, useServerNow } from '../kit';
import type { CupsSource } from '../source';
import { matchName, namesText, sidesText, type MeInCup } from './util';

type Action = 'startNow' | 'walkover' | 'replay';
type Step = null | 'menu' | 'pick' | { action: Action; side?: string };

/** account ids expected at the match's tables who aren't seated and connected (null: the server didn't say) */
function missingOf(cup: CupView, m: CupMatchView): string[] | null {
  if (!m.tables.length || m.tables.some((t) => !t.here)) return null;
  const ids = m.tables.flatMap((t) => t.players.filter((p) => !t.here!.includes(p)));
  return ids.map((id) => cup.entrants.find((e) => e.id === id)?.name ?? 'Someone');
}

export function HostTools({ cup, m, mine, source, label, className, startOpen }: {
  cup: CupView;
  m: CupMatchView;
  mine: MeInCup;
  source: CupsSource;
  label?: ReactNode;
  className?: string;
  /** dev previews: the tools start open */
  startOpen?: boolean;
}) {
  const [step, setStep] = useState<Step>(() => (startOpen ? 'menu' : null));
  const now = useServerNow(5000);
  const sides = liveSides(cup, m);
  const missing = missingOf(cup, m);
  // the host can't settle their own match before its time to join runs out
  const own = !!mine.side && sides.includes(mine.side) && (m.deadline === null || now < m.deadline);
  const name = matchName(m);
  const run = async (action: Action, side?: string) => {
    setStep(null);
    try {
      await source.host(cup.id, m.id, action, side);
      cupToast(action === 'startNow' ? `Starting ${name}…` : action === 'walkover' ? `${name} goes to ${sidesText(cup, side ? [side] : [])}` : `${name} starts again`);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  const confirm = typeof step === 'object' && step ? step : null;
  const startLine = missing?.length ? `Start now without ${namesText(missing)}` : 'Start now';
  return (
    <>
      <button type="button" className={cx('cup-tools-btn', className)} aria-label={`Host tools for ${name}`} onClick={() => setStep('menu')}>
        {label ?? (
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
            <circle cx="4" cy="10" r="2" fill="currentColor" />
            <circle cx="10" cy="10" r="2" fill="currentColor" />
            <circle cx="16" cy="10" r="2" fill="currentColor" />
          </svg>
        )}
      </button>
      {(step === 'menu' || step === 'pick') && (
        <CupModal onClose={() => setStep(null)}>
          <div className="cup-tools">
            <header className="cup-how-head">
              <h3>{step === 'pick' ? 'Give the win to…' : 'Host tools'}</h3>
              <button type="button" className="cup-x" aria-label="Close" onClick={() => setStep(null)}>
                ✕
              </button>
            </header>
            <p className="cup-tools-match">{`${name} · ${m.status === 'live' ? 'playing now' : 'waiting to start'}`}</p>
            {own ? (
              <p className="cup-tools-own">This is your own match: wait until its time to join runs out.</p>
            ) : step === 'pick' ? (
              <ul className="cup-tools-list">
                {sides.map((s) => (
                  <li key={s}>
                    <button type="button" className="cup-tools-row" onClick={() => setStep({ action: 'walkover', side: s })}>
                      <SideChip cup={cup} side={s} meId={mine.id} size="md" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="cup-tools-list">
                {m.status === 'ready' && (
                  <li>
                    <button type="button" className="cup-tools-row" onClick={() => setStep({ action: 'startNow' })}>
                      <i aria-hidden>▶</i>
                      <span>
                        <b>{startLine}</b>
                        <small>{missing?.length ? 'They lose this match' : 'Everyone here plays now'}</small>
                      </span>
                    </button>
                  </li>
                )}
                {sides.length === 2 && (
                  <li>
                    <button type="button" className="cup-tools-row" onClick={() => setStep('pick')}>
                      <i aria-hidden>🏅</i>
                      <span>
                        <b>Give win to…</b>
                        <small>The other side loses this match</small>
                      </span>
                    </button>
                  </li>
                )}
                {m.status === 'live' && (
                  <li>
                    <button type="button" className="cup-tools-row" onClick={() => setStep({ action: 'replay' })}>
                      <i aria-hidden>🔁</i>
                      <span>
                        <b>Play again</b>
                        <small>The game now on won't count</small>
                      </span>
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>
        </CupModal>
      )}
      {confirm?.action === 'startNow' && (
        <ConfirmBox
          title={`Start ${name} now?`}
          body={missing?.length ? `${namesText(missing)} didn't come and ${missing.length === 1 ? 'loses' : 'lose'} this match.` : 'Everyone here plays now.'}
          action="Start now"
          danger={!!missing?.length}
          onCancel={() => setStep('menu')}
          onConfirm={() => void run('startNow')}
        />
      )}
      {confirm?.action === 'walkover' && confirm.side && (
        <ConfirmBox
          title={`Give ${name} to ${sidesText(cup, [confirm.side])}?`}
          body={`${sidesText(cup, sides.filter((s) => s !== confirm.side))} ${sides.length > 2 ? 'lose' : 'loses'} this match. This can't be undone.`}
          action="Give win"
          onCancel={() => setStep('pick')}
          onConfirm={() => void run('walkover', confirm.side)}
        />
      )}
      {confirm?.action === 'replay' && (
        <ConfirmBox
          title={`Play ${name} again?`}
          body="The game now on won't count. Games already won in the series stay."
          action="Play again"
          onCancel={() => setStep('menu')}
          onConfirm={() => void run('replay')}
        />
      )}
    </>
  );
}
