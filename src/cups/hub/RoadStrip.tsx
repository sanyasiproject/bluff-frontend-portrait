// "Road to the trophy": my way through the cup as stops (R1 ✓ → QF ✓ → SF ● → 🏆), my face on the stop I'm at
import { cx } from '../../lib/cards';
import type { CupMatchView, CupView } from '../../types';
import { SideAvatars } from '../bits';
import { matchSides, placeOrder } from '../engine';
import { Trophy } from '../Trophy';
import { cupArt } from '../trophyArt';
import { shortName } from './util';

type StopState = 'won' | 'lost' | 'now' | 'next' | 'later' | 'pass';

interface Stop {
  key: string;
  label: string;
  state: StopState;
}

/** the side went on from (or won) a decided match */
function wentOn(cup: CupView, m: CupMatchView, side: string): boolean {
  const absent = m.absent ?? [];
  if (absent.includes(side)) return false;
  const i = placeOrder(cup, m)
    .filter((s) => !absent.includes(s))
    .indexOf(side);
  return i >= 0 && i < Math.max(1, m.advance);
}

/** my stops so far (a table stage is one stop), then the matches my win would lead to */
export function roadOf(cup: CupView, side: string): Stop[] {
  const tableIds = new Set(cup.stages.filter((st) => st.kind === 'league' || st.kind === 'group').map((st) => st.id));
  const stops: Stop[] = [];
  let tail: { match: string | null; stage: string | null; rank: number; open: boolean } | null = null;
  for (const m of cup.matches.filter((x) => matchSides(x).includes(side))) {
    if (tableIds.has(m.stage)) {
      if (stops.some((s) => s.key === m.stage)) continue;
      const st = cup.stages.find((x) => x.id === m.stage)!;
      const row = cup.tables[st.id]?.find((r) => r.side === side);
      const state: StopState = !st.done ? 'now' : row?.goesOn || (st.cut === 0 && row?.rank === 1) ? 'won' : 'lost';
      stops.push({ key: st.id, label: st.kind === 'group' ? `Group ${st.id.slice(1)}` : 'Table', state });
      // a table still on leads on from its top spot; a finished one from my place, if I went on
      tail = { match: null, stage: st.id, rank: st.done ? (row?.rank ?? 0) : 1, open: !st.done || state === 'won' };
    } else if (m.slots.length < 2) {
      stops.push({ key: m.id, label: 'Pass', state: 'pass' });
      tail = { match: m.id, stage: null, rank: 0, open: false };
    } else {
      const state: StopState = m.status === 'done' ? (wentOn(cup, m, side) ? 'won' : 'lost') : m.status === 'waiting' ? 'next' : 'now';
      stops.push({ key: m.id, label: shortName(m.label), state });
      tail = { match: m.id, stage: null, rank: 0, open: m.status !== 'done' };
    }
  }
  // the way on if I keep winning: the spot fed by the winner (or the table's top)
  for (let guard = 0; tail?.open && guard < 8; guard++) {
    const at = tail;
    const next = cup.matches.find(
      (x) =>
        x.label !== 'Third place' &&
        x.slots.some((s) => s.src && (at.stage ? 'stage' in s.src && s.src.stage === at.stage && s.src.rank === at.rank : 'match' in s.src && s.src.match === at.match && s.src.place === 1)),
    );
    if (!next || stops.some((s) => s.key === next.id)) break;
    stops.push({ key: next.id, label: shortName(next.label), state: 'later' });
    tail = { match: next.id, stage: null, rank: 0, open: true };
  }
  return stops.length > 6 ? [stops[0], { key: 'gap', label: '…', state: stops[1].state }, ...stops.slice(-4)] : stops;
}

const MARK: Record<StopState, string> = { won: '✓', lost: '✕', now: '●', next: '•', later: '', pass: '🎟️' };

export function RoadStrip({ cup, side }: { cup: CupView; side: string }) {
  const stops = roadOf(cup, side);
  if (!stops.length) return null;
  const champion = cup.championId === side;
  const out = !champion && stops.every((s) => s.state !== 'now' && s.state !== 'next' && s.state !== 'later');
  // my face sits on the first stop still to play, else on the last one
  const ahead = stops.findIndex((s) => s.state === 'now' || s.state === 'next' || s.state === 'later');
  const here = ahead >= 0 ? ahead : stops.length - 1;
  return (
    <section className={cx('cup-road', out && 'is-out')} aria-label="Road to the trophy">
      <span className="cup-road-title">Road to the trophy</span>
      <ol className="cup-road-stops">
        {stops.map((s, i) => (
          <li key={s.key} className={cx('cup-road-stop', `is-${s.state}`, i > 0 && (stops[i - 1].state === 'won' || stops[i - 1].state === 'pass') && 'passed', i === here && 'here')}>
            <span className="cup-road-dot">{i === here ? <SideAvatars cup={cup} side={side} size="sm" /> : <i aria-hidden>{MARK[s.state]}</i>}</span>
            <small>{s.label}</small>
          </li>
        ))}
        <li className={cx('cup-road-stop is-cup', (stops[stops.length - 1].state === 'won' || champion) && 'passed', champion && 'won', out && 'lost')}>
          <span className="cup-road-dot">
            <Trophy {...cupArt(cup)} size={26} className={cx(out && 'is-grey')} />
          </span>
          <small>Cup</small>
        </li>
      </ol>
    </section>
  );
}
