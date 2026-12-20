// Hawa pieces both apps share: the round timeline with the monsoon shift, the layer picker, the minimap and the balloon dock
import type { CSSProperties, MouseEvent } from 'react';
import { cx } from '../../lib/cards';
import type { HawaView } from '../../types';
import { TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import { CHOICE_NAME, ghostOf, HAWA_CHOICES, hawaSeatColor, LAYER_NAME, myBalloons, previewGain } from './logic';

/** round ticks 1..rounds; the shift round on is marked with the west wind */
export function HawaTimeline({ v }: { v: HawaView }) {
  return (
    <ol className="hw-time" aria-label={v.over ? 'Final' : `Round ${v.round} of ${v.rounds}`}>
      {Array.from({ length: v.rounds }, (_, i) => {
        const r = i + 1;
        const done = v.over || r < v.round;
        return (
          <li key={r} className={cx('hw-rnd', done && 'done', !v.over && r === v.round && 'now', r >= v.shiftRound && 'west', r === v.shiftRound && 'shift')}>
            {r === v.shiftRound ? '⇐' : r}
          </li>
        );
      })}
    </ol>
  );
}

/** which layer's wind the map shows: Auto follows my picked balloon's next layer */
export function LayerPick({ layer, auto, onPick }: { layer: number; auto: boolean; onPick: (l: number | null) => void }) {
  return (
    <div className="hw-layers" role="group" aria-label="Wind layer">
      {[2, 1, 0].map((l) => (
        <button key={l} type="button" className={cx('hw-lay', layer === l && 'on', layer === l && auto && 'auto')} aria-pressed={layer === l} onClick={() => onPick(layer === l && !auto ? null : l)}>
          {LAYER_NAME[l]}
        </button>
      ))}
    </div>
  );
}

/** the whole strip small, with the window the big map shows; a tap moves the window there */
export function HawaMini({ v, me, start, width, onPick }: { v: HawaView; me: number; start: number; width: number; onPick: (col: number) => void }) {
  const { cols, rows } = v;
  const hawaColor = (seat: number) => hawaSeatColor(v, seat);
  const tap = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPick(Math.floor(((e.clientX - r.left) / r.width) * cols));
  };
  const box = (x: number, w: number) => <rect className="hw-mini-win" x={x} y={0.2} width={w} height={rows - 0.4} rx={0.6} />;
  const end = start + width;
  return (
    <svg className="hw-mini" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" onClick={tap} role="img" aria-label="Whole strip">
      {v.seats.map((_, s) => (
        <rect key={s} x={(s * cols) / v.seats.length} y={0} width={cols / v.seats.length} height={rows} className={cx('hw-mini-sec', s % 2 && 'alt')} />
      ))}
      {v.villages.map((x, i) => (
        <rect key={i} x={(x.cell % cols) + 0.2} y={Math.floor(x.cell / cols) + 0.2} width={0.6} height={0.6} className="hw-mini-v" style={v.holders[i] >= 0 ? { fill: hawaColor(v.holders[i]) } : undefined} />
      ))}
      {v.balloons.filter((b) => !b.out).map((b) => (
        <rect key={`${b.seat}-${b.k}`} x={b.col} y={b.row} width={1} height={1} rx={0.3} className={cx('hw-mini-b', b.seat === me && 'mine')} style={{ fill: hawaColor(b.seat) }} />
      ))}
      {end <= cols ? box(start, width) : (
        <>
          {box(start, cols - start)}
          {box(0, end - cols)}
        </>
      )}
    </svg>
  );
}

interface DockProps {
  v: HawaView;
  seat: number;
  draft: readonly number[];
  sel: number;
  onSel: (k: number) => void;
  onChoose: (d: number) => void;
  /** I may still change my choices */
  live: boolean;
}

/** a chip per balloon (layer and choice), then Up / Hold / Down for the picked one with where it lands */
export function HawaDock({ v, seat, draft, sel, onSel, onChoose, live }: DockProps) {
  const mine = myBalloons(v, seat);
  const hawaColor = (s: number) => hawaSeatColor(v, s);
  const b = mine.find((x) => x.k === sel) ?? mine[0];
  return (
    <div className="hw-dock">
      <div className="hw-chips" role="group" aria-label="Your balloons">
        {mine.map((x) => (
          <button key={x.k} type="button" className={cx('hw-bchip', x.k === sel && 'on', x.out && 'out')} style={{ '--bc': hawaColor(seat) } as CSSProperties} aria-pressed={x.k === sel} onClick={() => onSel(x.k)}>
            <i aria-hidden>{x.k + 1}</i>
            <span>{x.out ? `B${x.k + 1} · relaunching` : `B${x.k + 1} · ${LAYER_NAME[x.layer]} · ${CHOICE_NAME[draft[x.k] ?? 0]}`}</span>
          </button>
        ))}
      </div>
      <div className="hw-opts" role="group" aria-label={`Balloon ${(b?.k ?? 0) + 1}`}>
        {HAWA_CHOICES.map((d) => {
          const g = b ? ghostOf(v, b, d) : null;
          const on = !!b && !b.out && (draft[b.k] ?? 0) === d;
          const pick = [...draft];
          if (b) pick[b.k] = d;
          const gain = b && g && !g.lost ? previewGain(v, seat, pick) : 0;
          const sub = !b ? '' : b.out ? 'Relaunches' : g?.lost ? 'Blown off!' : `+${gain}`;
          return (
            <button key={d} type="button" className={cx('hw-opt', on && 'on', g?.lost && 'risk')} disabled={!live || !b || b.out} aria-pressed={on} aria-label={`${CHOICE_NAME[d]} for balloon ${(b?.k ?? 0) + 1}`} onClick={() => onChoose(d)}>
              <b>{`${d === 1 ? '⬆' : d === 0 ? '⏺' : '⬇'} ${CHOICE_NAME[d]}`}</b>
              <small>{sub}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 2v2: both teams' pooled points ("🔵 40 · 🟠 37"), the leader lit; nothing solo */
export function HawaTeamBar({ v, className }: { v: HawaView; className?: string }) {
  const s = v.teamScores;
  if (!v.teams || !s) return null;
  return (
    <p className={cx('hw-teambar', className)}>
      {([0, 1] as const).map((t) => (
        <span key={t} className={cx('hw-tb', s[t] > s[1 - t] && 'lead')} style={{ '--tc': TEAM_COLORS[t] } as CSSProperties}>
          <i aria-hidden>{TEAM_MARKS[t]}</i>
          <b key={s[t]}>{s[t]}</b>
        </span>
      ))}
    </p>
  );
}
