// The brass balance (byte-identical in both apps): two pans that tip by the needle's notches, or three pans with the named ones glowing
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { PAN_NAMES } from './logic';

const PIVOT = { x: 160, y: 40 };
const ARM = 112;
/** degrees per notch (the beam tips 3 notches at most) */
const STEP = 6;

function Coins({ coins, x, y, mine, mate }: { coins: number[]; x: number; y: number; mine?: number | null; mate?: number | null }) {
  const gap = 18;
  const start = x - ((coins.length - 1) * gap) / 2;
  return (
    <g className="ks-pan-coins">
      {coins.map((c, i) => (
        <g key={c} className={cx('ks-pcoin', c === mine && 'mine', c === mate && 'mate')} transform={`translate(${start + i * gap} ${y})`}>
          <circle r={8.5} />
          <text y={3.5} textAnchor="middle">
            {c}
          </text>
        </g>
      ))}
    </g>
  );
}

/** one pan hanging from (hx, hy): strings, a bowl and its coins */
function Pan({ coins, hx, hy, tone, mine, mate, letter }: { coins: number[]; hx: number; hy: number; tone: string; mine?: number | null; mate?: number | null; letter?: string }) {
  const half = Math.max(30, 9 + coins.length * 9);
  return (
    <g className={cx('ks-pan', tone)}>
      <path className="ks-string" d={`M${hx} ${hy} L${hx - half + 6} ${hy + 52} M${hx} ${hy} L${hx + half - 6} ${hy + 52}`} />
      <path className="ks-bowl" d={`M${hx - half} ${hy + 52} Q${hx} ${hy + 80} ${hx + half} ${hy + 52} Z`} />
      <Coins coins={coins} x={hx} y={hy + 60} mine={mine} mate={mate} />
      {letter && (
        <text className="ks-pan-letter" x={hx} y={hy + 92} textAnchor="middle">
          {letter}
        </text>
      )}
    </g>
  );
}

interface Props {
  /** two or three pans of coin numbers (empty pans while loading) */
  pans: number[][];
  ask: 'tilt' | 'heaviest' | 'middle';
  /** the needle (two pans); null while not weighed */
  reading: number | null;
  /** the pans named (three pans); null while not weighed */
  result: number[] | null;
  /** what the balance shows, for screen readers and under it */
  label: string;
  /** my own forgery's coin, ringed on the pans */
  mine?: number | null;
  /** 2v2: my partner's forgery's coin, ringed dashed */
  mate?: number | null;
  /** re-keys the weighing so a new reading swings in */
  swing?: string | number;
}

export function Balance({ pans, ask, reading, result, label, mine, mate, swing }: Props) {
  const three = pans.length === 3;
  const notch = reading === null ? 0 : Math.max(-3, Math.min(3, reading));
  const deg = -notch * STEP;
  const rad = (deg * Math.PI) / 180;
  const lx = (1 - Math.cos(rad)) * ARM;
  const ly = -Math.sin(rad) * ARM;
  const tilt = reading !== null && reading !== 0;
  return (
    <figure className={cx('ks-balance', three && 'three', reading !== null && 'weighed', tilt && 'tipped')} aria-label={label} role="img">
      <svg viewBox="0 0 320 150" aria-hidden>
        <defs>
          <linearGradient id="ksBrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe8a3" />
            <stop offset="0.5" stopColor="#d9b25a" />
            <stop offset="1" stopColor="#8a6a2c" />
          </linearGradient>
        </defs>
        <rect className="ks-post" x={PIVOT.x - 4} y={PIVOT.y} width={8} height={96} rx={3} />
        <rect className="ks-base" x={PIVOT.x - 44} y={134} width={88} height={10} rx={5} />
        {three ? (
          <>
            <rect className="ks-beam-bar" x={40} y={PIVOT.y - 3} width={240} height={6} rx={3} />
            {pans.map((p, i) => {
              const hx = 56 + i * 104;
              const named = result?.includes(i) ?? false;
              return <Pan key={i} coins={p} hx={hx} hy={PIVOT.y} tone={cx(`p${i}`, named && 'named')} mine={mine} mate={mate} letter={PAN_NAMES[i]} />;
            })}
          </>
        ) : (
          <>
            <g className="ks-dial">
              {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
                const a = ((-k * STEP - 90) * Math.PI) / 180;
                return <line key={k} x1={PIVOT.x + Math.cos(a) * 30} y1={PIVOT.y + Math.sin(a) * 30} x2={PIVOT.x + Math.cos(a) * (k === 0 ? 38 : 35)} y2={PIVOT.y + Math.sin(a) * (k === 0 ? 38 : 35)} />;
              })}
            </g>
            <g key={`b${swing}`} className="ks-beam" style={{ transform: `rotate(${deg}deg)`, '--deg': `${deg}deg` } as CSSProperties}>
              <rect x={PIVOT.x - ARM - 8} y={PIVOT.y - 3} width={2 * ARM + 16} height={6} rx={3} />
              <path className="ks-needle" d={`M${PIVOT.x - 2} ${PIVOT.y} L${PIVOT.x} ${PIVOT.y - 34} L${PIVOT.x + 2} ${PIVOT.y} Z`} />
            </g>
            <g key={`l${swing}`} className="ks-hang" style={{ transform: `translate(${lx}px, ${ly}px)` }}>
              <Pan coins={pans[0] ?? []} hx={PIVOT.x - ARM} hy={PIVOT.y} tone="left" mine={mine} mate={mate} />
            </g>
            <g key={`r${swing}`} className="ks-hang" style={{ transform: `translate(${-lx}px, ${-ly}px)` }}>
              <Pan coins={pans[1] ?? []} hx={PIVOT.x + ARM} hy={PIVOT.y} tone="right" mine={mine} mate={mate} />
            </g>
          </>
        )}
        <circle className="ks-pivot" cx={PIVOT.x} cy={PIVOT.y} r={6} />
      </svg>
      <figcaption className={cx('ks-read', reading !== null && !three && 'shown', result && three && 'shown')}>{label}</figcaption>
      {ask !== 'tilt' && <span className="ks-ask">{ask === 'heaviest' ? 'Which pan is heaviest?' : 'Which pan is in the middle?'}</span>}
    </figure>
  );
}
