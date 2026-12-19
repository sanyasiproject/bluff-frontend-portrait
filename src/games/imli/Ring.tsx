// The Imli Daana ring: pits of tamarind seeds round green felt in a walnut frame; the kitty (or the seeds left) in the middle,
// a picked pit's path and landing, the last sow's seeds dropping one by one. Identical in both apps
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { IMLI_FULL } from '../../types';
import { pitRadius, ringLayout, type ImliStep } from './logic';

/** the last sow, replayed: seeds drop along `steps`, then the landing pit flashes */
export interface ImliReplay {
  seq: number;
  from: number;
  steps: ImliStep[];
  color: string;
  capture: boolean;
}

/** a floating "+3" or "✗" over a pit */
export interface ImliPop {
  key: string;
  pit: number;
  text: string;
  color: string;
}

interface Props {
  pits: number[];
  /** pits I may sow now */
  live: boolean;
  picked: number | null;
  /** the picked pit's path: steps and the landing pit */
  path: ImliStep[] | null;
  /** last sow's from and landing (dashed ring) while nothing is picked */
  lastFrom: number | null;
  lastLand: number | null;
  lastColor: string;
  replay: ImliReplay | null;
  pops: ImliPop[];
  /** landing hints: a badge per pit */
  badges: string[] | null;
  centerBig: string;
  centerSmall: string;
  onPick: (pit: number) => void;
}

// seed spots inside a pit, for 1..5 seeds (unit circle)
const SPOTS: [number, number][][] = [
  [],
  [[0, 0]],
  [[-0.32, 0], [0.32, 0]],
  [[-0.32, 0.22], [0.32, 0.22], [0, -0.32]],
  [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]],
  [[-0.34, -0.3], [0.34, -0.3], [-0.34, 0.3], [0.34, 0.3], [0, 0]],
];

export function ImliRing({ pits, live, picked, path, lastFrom, lastLand, lastColor, replay, pops, badges, centerBig, centerSmall, onPick }: Props) {
  const n = pits.length;
  const at = ringLayout(n);
  const r = pitRadius(n);
  const land = path ? path[path.length - 1].pit : null;
  const onPath = new Map<number, number>();
  path?.forEach((s, i) => onPath.set(s.pit, i));
  const dropAt = new Map<number, number>();
  replay?.steps.forEach((s, i) => {
    if (!dropAt.has(s.pit)) dropAt.set(s.pit, i);
  });
  return (
    <svg className="im-ring" viewBox="-4 -4 108 108" role="group" aria-label="The ring of pits: sow any pit with seeds, clockwise">
      <defs>
        <radialGradient id="im-felt" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#1f5c45" />
          <stop offset="55%" stopColor="#12402f" />
          <stop offset="100%" stopColor="#0a2a1e" />
        </radialGradient>
        <radialGradient id="im-hole" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#2a1a0e" />
          <stop offset="100%" stopColor="#0d0805" />
        </radialGradient>
      </defs>
      <rect className="im-frame" x="-3" y="-3" width="106" height="106" rx="11" />
      <rect className="im-felt" x="2" y="2" width="96" height="96" rx="7" fill="url(#im-felt)" />
      {/* the way the seeds go */}
      <circle className="im-track" cx="50" cy="50" r="37" />
      <g className="im-center" aria-hidden>
        <text x="50" y="49" className="im-center-big">{centerBig}</text>
        <text x="50" y="57" className="im-center-small">{centerSmall}</text>
      </g>
      {pits.map((v, i) => {
        const { x, y } = at[i];
        const can = live && v > 0;
        const step = onPath.get(i);
        const drop = replay ? dropAt.get(i) : undefined;
        const s = Math.min(v, IMLI_FULL);
        return (
          <g
            key={i}
            className={cx('im-pit', can && 'can', picked === i && 'picked', v >= IMLI_FULL && 'full', v === 0 && 'empty', step !== undefined && 'on-path', land === i && 'land')}
            transform={`translate(${x} ${y})`}
            role="button"
            tabIndex={can ? 0 : -1}
            aria-disabled={!can}
            aria-label={`Pit ${i + 1}, ${v} ${v === 1 ? 'seed' : 'seeds'}${v >= IMLI_FULL ? ', full: pays a toll' : ''}`}
            onClick={() => onPick(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPick(i);
              }
            }}
          >
            <g
              key={replay && (drop !== undefined || replay.from === i) ? `d${replay.seq}` : 'still'}
              className={cx('im-pit-body', drop !== undefined && 'drop', replay && replay.from === i && 'lift')}
              style={{ '--d': `${(drop ?? 0) * 110}ms` } as CSSProperties}
            >
              <circle className="im-hit" r={r + 2.5} />
              <circle className="im-hole" r={r} fill="url(#im-hole)" />
              {SPOTS[s].map(([dx, dy], k) => (
                <ellipse key={k} className="im-seed" cx={dx * r * 0.9} cy={dy * r * 0.9 - 1.2} rx={r * 0.2} ry={r * 0.14} transform={`rotate(${(k * 47) % 180} ${dx * r * 0.9} ${dy * r * 0.9 - 1.2})`} />
              ))}
              <text className="im-count" y={r * 0.62}>{v}</text>
            </g>
            {lastFrom === i && picked === null && <circle className="im-from" r={r + 1.6} style={{ stroke: lastColor } as CSSProperties} />}
            {(land === i || (picked === null && lastLand === i)) && <circle className="im-land" r={r + 2.6} style={{ stroke: land === i ? '#ffffff' : lastColor } as CSSProperties} />}
            {step !== undefined && land !== i && <text className="im-step" y={-r - 1.6}>{path![step].toll ? '🪙' : '•'}</text>}
            {badges && badges[i] && <text className={cx('im-badge', badges[i].includes('✗') && 'bad')} y={-r - 1.8}>{badges[i]}</text>}
            {replay && replay.steps.length > 0 && replay.steps[replay.steps.length - 1].pit === i && (
              <circle key={`f${replay.seq}`} className={cx('im-flash', replay.capture ? 'cap' : 'lost')} r={r} style={{ '--d': `${replay.steps.length * 110}ms`, fill: replay.capture ? replay.color : '#9e9e9e' } as CSSProperties} />
            )}
          </g>
        );
      })}
      {pops.map((p) => (
        <text key={p.key} className="im-pop" x={at[p.pit]?.x ?? 50} y={(at[p.pit]?.y ?? 50) - r - 3} style={{ fill: p.color } as CSSProperties}>
          {p.text}
        </text>
      ))}
    </svg>
  );
}
