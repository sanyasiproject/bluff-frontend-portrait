// Dhoop Chhaon's board (byte-identical in Upright): the solar park on walnut-framed felt, pieces by height in seat colours, this phase's shadows, the sun's side and my plan
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { dhoopCentre } from '../../types';
import { ACT_ICON, KIND_NAME, cellName, fallWord, phaseName, seatColor, shadeFrom, shadowCover, type DhoopBoardNow } from './logic';

export interface BoardPop {
  key: string;
  cell: number;
  text: string;
  color: string;
}

export interface BoardBadge {
  text: string;
  locked?: boolean;
}

interface Props {
  size: number;
  /** what to draw: the park now, or after my plan */
  shown: DhoopBoardNow;
  /** the park as it really is (cells that differ are drawn as planned) */
  real: DhoopBoardNow;
  phase: number;
  names: (seat: number) => string;
  mySeat: number;
  badges?: ReadonlyMap<number, BoardBadge>;
  /** cells the last reveal changed (they bump once) */
  bumped?: ReadonlySet<number>;
  bumpKey?: number;
  pops?: BoardPop[];
  can?: (i: number) => boolean;
  onTap?: (i: number) => void;
  label: string;
  className?: string;
  /** 2v2: each seat's team (partners never shade each other), as dhoopTeam */
  team?: readonly number[] | null;
  /** a seat's piece colour (2v2: its team's); default the seat colour */
  colorOf?: (seat: number) => string;
}

/** the sun sits opposite the shadows: east in the morning, south at noon, west in the evening */
const SUN_SIDE = ['e', 's', 'w'] as const;

export function DhoopBoard({ size, shown, real, phase, names, mySeat, badges, bumped, bumpKey, pops = [], can, onTap, label, className, team = null, colorOf = seatColor }: Props) {
  const from = shadeFrom(shown, size, phase, team);
  const cover = shadowCover(shown, size, phase);
  const whose = (seat: number) => (seat === mySeat ? 'your' : `${names(seat)}'s`);
  return (
    <div className={cx('dh-frame', className)}>
      <i key={phase % 3} className={cx('dh-sun', SUN_SIDE[phase % 3])} aria-hidden>
        ☀️
      </i>
      <div className="dh-felt">
        <div className="dh-grid" role="group" aria-label={`${label}. ${phaseName(phase)}: shadows fall ${fallWord(phase)}`} style={{ '--n': size } as CSSProperties}>
          {shown.owner.map((o, i) => {
            const h = shown.height[i];
            const centre = dhoopCentre(size, i);
            const shaded = o >= 0 && from[i] >= 0;
            const planned = o !== real.owner[i] || h !== real.height[i];
            const tap = !!onTap && !!can?.(i);
            const badge = badges?.get(i);
            const parts = [cellName(size, i)];
            if (o >= 0) parts.push(`${whose(o)} ${KIND_NAME[h]}`);
            else parts.push('empty');
            if (shaded) parts.push(`in ${whose(shown.owner[from[i]])} shade`);
            else if (o < 0 && cover[i]) parts.push('in shade');
            if (centre) parts.push('centre, +2 on a sale');
            if (badge) parts.push(`planned ${badge.text}`);
            return (
              <button
                key={i}
                type="button"
                className={cx('dh-cell', centre && 'centre', o < 0 && cover[i] && 'dark', tap && 'live', planned && 'planned')}
                disabled={!tap}
                aria-label={parts.join(', ')}
                onClick={tap ? () => onTap?.(i) : undefined}
              >
                {o >= 0 && (
                  <i
                    key={bumped?.has(i) ? `b${bumpKey}` : 'p'}
                    className={cx('dh-pc', `h${h}`, shaded && 'shade', bumped?.has(i) && 'bump', planned && 'ghost')}
                    style={{ '--pc': colorOf(o) } as CSSProperties}
                    aria-hidden
                  >
                    <b>{h}</b>
                  </i>
                )}
                {badge && <i className={cx('dh-badge', badge.locked && 'locked')}>{badge.text}</i>}
              </button>
            );
          })}
          {pops.map((p) => (
            <i key={p.key} className="dh-pop" style={{ '--r': Math.floor(p.cell / size), '--c': p.cell % size, '--pc': p.color } as CSSProperties} aria-hidden>
              {p.text}
            </i>
          ))}
        </div>
      </div>
    </div>
  );
}

/** a planned action's badge: "1 🌱", "2 ⬆️", "💰" */
export const badgeText = (k: number, kind: 'plant' | 'grow' | 'sell', locked = false): string => `${locked ? '🔒' : `${k + 1}`}${ACT_ICON[kind]}`;
