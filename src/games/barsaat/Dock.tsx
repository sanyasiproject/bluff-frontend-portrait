// Barsaat's dock (byte-identical in Upright): round and clock, the preview, Khodo / Mitti / Baandh or the block meter, Lock in or Take field, the log
import { cx } from '../../lib/cards';
import type { BarsaatView } from '../../types';
import { LockClock } from './clock';
import type { CSSProperties } from 'react';
import { TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import { ACT_SIGN, cellName, fmt, monsoonAfter } from './logic';
import type { BarsaatState } from './useBarsaat';

const ACTS = [
  { act: 'dig', name: 'Khodo', sub: 'dig' },
  { act: 'pile', name: 'Mitti', sub: 'pile' },
  { act: 'dam', name: 'Baandh', sub: 'dam' },
] as const;
const VERB = { dig: 'Dig', pile: 'Pile', dam: 'Dam' } as const;

function Rounds({ bv }: { bv: BarsaatView }) {
  const baandh = bv.mode === 'baandh';
  return (
    <div className="bs-rounds" aria-hidden>
      {Array.from({ length: bv.rounds }, (_, k) => {
        const r = k + 1;
        const m = baandh ? monsoonAfter(r) : 0;
        const done = bv.phase === 'over' || (bv.phase === 'build' && r < bv.round);
        const now = bv.phase === 'build' && r === bv.round;
        return <i key={r} className={cx(done && 'done', now && 'now', m > 0 && 'monsoon')} data-m={m > 0 ? `×${m}` : undefined} />;
      })}
    </div>
  );
}

export function BarsaatDock({ bv, st, endsAt, className }: { bv: BarsaatView; st: BarsaatState; endsAt: number | null; className?: string }) {
  const draft = bv.phase === 'draft';
  const roundText = bv.phase === 'over' ? 'Final' : draft ? 'Field draft' : `Round ${bv.round} of ${bv.rounds}`;
  const mine = st.canLock || st.draftTurn;
  const locked = bv.myLock && bv.phase === 'build' ? (bv.myLock.action ? `You locked: ${VERB[bv.myLock.action.act]} ${cellName(bv.size, bv.myLock.action.cell)}` : bv.myLock.blocks.length === 1 ? 'You locked 1 block' : `You locked ${bv.myLock.blocks.length} blocks`) : '';
  // 2v2: the team scores beside the round
  const teams = bv.teamScores;
  return (
    <div className={cx('bs-dock', mine && 'mine', className)}>
      <div className={cx('bs-round', teams && 'duo')}>
        <b>{roundText}</b>
        {teams && (
          <span className="bs-teams">
            {teams.map((x, k) => (
              <em key={k} style={{ '--tc': TEAM_COLORS[k] } as CSSProperties}>
                <i>{TEAM_MARKS[k]}</i>
                {fmt(x)}
              </em>
            ))}
          </span>
        )}
        {st.playing && <LockClock endsAt={endsAt} />}
      </div>
      <Rounds bv={bv} />
      {st.preview && (
        <p className="bs-preview" role="status">
          <span>{st.preview}</span>
          {st.flipLine && <small>{st.flipLine}</small>}
        </p>
      )}
      {st.canLock && st.nadi && (
        <div className="bs-acts" role="group" aria-label="Action">
          {ACTS.map(({ act, name, sub }) => (
            <button key={act} type="button" className={cx('bs-act', st.act === act && 'on')} disabled={st.busy || (act === 'dam' && !st.hasDam)} aria-pressed={st.act === act} onClick={() => st.chooseAct(act)}>
              <b>{`${name} ${ACT_SIGN[act]}`}</b>
              <small>{act === 'dam' ? (st.hasDam ? 'once a game' : 'used') : sub}</small>
            </button>
          ))}
        </div>
      )}
      {st.canLock && !st.nadi && (
        <div className="bs-blocks">
          <span className="bs-meter" role="img" aria-label={`${st.blocks.length} of ${st.myBlocks} blocks placed`}>
            {Array.from({ length: st.myBlocks }, (_, k) => (
              <i key={k} className={cx(k < st.blocks.length && 'on')} />
            ))}
          </span>
          <button type="button" className="bs-clear" disabled={!st.blocks.length || st.busy} onClick={st.clear}>
            Clear
          </button>
        </div>
      )}
      {st.canLock && (
        <button type="button" className="bs-lock" disabled={!st.ready || st.busy} onClick={() => void st.lock()}>
          {st.busy ? 'Locking…' : 'Lock in'}
        </button>
      )}
      {st.draftTurn && (
        <button type="button" className="bs-lock" disabled={st.sel === null || st.busy} onClick={() => void st.takeField()}>
          Take field
        </button>
      )}
      {locked && <p className="bs-locked">{`🔒 ${locked}`}</p>}
      {st.log.length > 0 && (
        <ul className="bs-log">
          {st.log.slice(0, 3).map((l, k) => (
            <li key={`${k}.${l}`}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
