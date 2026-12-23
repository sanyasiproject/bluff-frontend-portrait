// The Players tab: everyone and where they stand (playing, ready, waiting, out with a place, champion); team cups as team cards.
// While an open cup is on, its host can take someone out
import { useState, type CSSProperties } from 'react';
import { Avatar } from '../../components/Avatar';
import { ConfirmBox } from '../../components/ConfirmBox';
import { cx } from '../../lib/cards';
import type { CupEntrant, CupView } from '../../types';
import { sideStatus, type CupSideState } from '../engine';
import { entryOf } from '../entry/amounts';
import { ENTRY_UI } from '../entry/text';
import { cupToast } from '../kit';
import type { CupsSource } from '../source';
import { matchName, plain, type MeInCup } from './util';

const ICON: Record<CupSideState, string> = { ready: '▶', live: '🔴', waiting: '⏳', out: '✕', champion: '🏆', done: '🏁' };
const MEDAL = ['', '🥇', '🥈', '🥉'];
/** playing and ready first, then waiting, then finished by place, then out */
const RANK: Record<CupSideState, number> = { champion: 0, live: 1, ready: 2, waiting: 3, done: 4, out: 5 };

interface Row {
  side: string;
  state: CupSideState;
  text: string;
  place: number | null;
}

function rowOf(cup: CupView, side: string): Row {
  const st = sideStatus(cup, side);
  const text = st.state === 'live' && st.match ? `Playing ${matchName(st.match)}` : st.state === 'ready' && st.match ? `${matchName(st.match)} is ready` : plain(st.text);
  return { side, state: st.state, text, place: st.place };
}

function Face({ e, cup, meId }: { e: CupEntrant; cup: CupView; meId: string | null }) {
  return (
    <span className={cx('cup-pl-person', e.left && 'gone')}>
      <Avatar name={e.name} avatar={e.avatar} size="sm" className={cx(e.left && 'gone')}>
        <i className={cx('cup-online-dot', !e.online && 'off')} aria-hidden />
      </Avatar>
      <b data-no-translate>{e.name}</b>
      {e.id === cup.hostId && (
        <span className="cup-crown" aria-label="Host">
          👑
        </span>
      )}
      {e.id === meId && <em className="cup-you">You</em>}
    </span>
  );
}

function State({ row }: { row: Row }) {
  return (
    <span className={cx('cup-pl-state', `is-${row.state}`)}>
      <i aria-hidden>{row.place && row.place <= 3 && (row.state === 'done' || row.state === 'champion') ? MEDAL[row.place] : ICON[row.state]}</i>
      {row.text}
    </span>
  );
}

export function Players({ cup, mine, source }: { cup: CupView; mine: MeInCup; source: CupsSource }) {
  const [removing, setRemoving] = useState<CupEntrant | null>(null);
  const canRemove = mine.host && cup.settings.format === 'open' && cup.status === 'running';
  const remove = async (e: CupEntrant) => {
    setRemoving(null);
    try {
      await source.remove(cup.id, e.id);
      cupToast(`${e.name} removed from the cup`);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  const sorted = (rows: Row[]) => rows.sort((a, b) => RANK[a.state] - RANK[b.state] || (a.place ?? 99) - (b.place ?? 99));
  if (cup.settings.teams) {
    const rows = sorted(cup.teams.map((t) => rowOf(cup, t.id)));
    return (
      <ul className="cup-pl cup-pl-teams">
        {rows.map((row) => {
          const t = cup.teams.find((x) => x.id === row.side)!;
          return (
            <li key={t.id} className={cx('cup-pl-team', row.side === mine.side && 'me', `is-${row.state}`)} style={{ '--team': t.color } as CSSProperties}>
              <span className="cup-tm-team-name" data-no-translate>
                <i aria-hidden>{t.emoji}</i>
                {t.name}
              </span>
              <span className="cup-pl-pair">
                {t.members.map((id) => {
                  const e = cup.entrants.find((x) => x.id === id);
                  return e ? <Face key={id} e={e} cup={cup} meId={mine.id} /> : null;
                })}
              </span>
              <State row={row} />
            </li>
          );
        })}
      </ul>
    );
  }
  // a cup that ended before it started has no sides: show who joined
  const rows = cup.sides.length ? sorted(cup.sides.map((s) => rowOf(cup, s))) : cup.entrants.map((e): Row => ({ side: e.id, state: 'done', text: e.left ? 'Left the cup' : 'Joined', place: null }));
  return (
    <>
      <ul className="cup-pl">
        {rows.map((row) => {
          const e = cup.entrants.find((x) => x.id === row.side);
          if (!e) return null;
          return (
            <li key={row.side} className={cx('cup-pl-row', row.side === mine.side && 'me', `is-${row.state}`)}>
              <Avatar name={e.name} avatar={e.avatar} size="sm" className={cx(e.left && 'gone')}>
                <i className={cx('cup-online-dot', !e.online && 'off')} aria-hidden />
              </Avatar>
              <span className="cup-pl-text">
                <span className={cx('cup-pl-person', e.left && 'gone')}>
                  <b data-no-translate>{e.name}</b>
                  {e.id === cup.hostId && (
                    <span className="cup-crown" aria-label="Host">
                      👑
                    </span>
                  )}
                  {e.id === mine.id && <em className="cup-you">You</em>}
                </span>
                <State row={row} />
              </span>
              {canRemove && !e.left && e.id !== mine.id && (
                <button type="button" className="cup-x cup-pl-out" aria-label={`${e.name}: remove`} onClick={() => setRemoving(e)}>
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {removing && (
        <ConfirmBox title={`Take ${removing.name} out of the cup?`} body={`They can't come back into this cup.${removing.paid ? ` ${ENTRY_UI.removeBack(entryOf(cup.settings))}` : ''}`} action="Remove" onCancel={() => setRemoving(null)} onConfirm={() => void remove(removing)} />
      )}
    </>
  );
}
