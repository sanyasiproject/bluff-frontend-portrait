// A bead as a small icon (seat colour and mark, gold diamond for -1), for seat cards, chips and the pick
import { SEAT_MARKS, seatColor } from './logic';

/** color: the paint instead of the seat's (2v2: the team's colour) */
export function BeadIcon({ seat, size = 16, mine = false, color }: { seat: number; size?: number; mine?: boolean; color?: string }) {
  const mark = SEAT_MARKS[seat] ?? 'none';
  const d = { stroke: 'rgba(16,19,26,0.85)', strokeWidth: 1.6, strokeLinecap: 'round' as const };
  return (
    <svg className="jm-bead-icon" width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      {seat < 0 ? (
        <rect x={5} y={5} width={10} height={10} rx={1.2} transform="rotate(45 10 10)" fill="#f6c453" stroke="#fff3c4" strokeWidth={1.2} />
      ) : (
        <>
          {mine && <circle cx={10} cy={10} r={9.2} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={1} />}
          <circle cx={10} cy={10} r={7} fill={color ?? seatColor(seat)} stroke="#10131a" strokeWidth={1.2} />
          {mark === 'bar' && <line x1={7} y1={10} x2={13} y2={10} {...d} />}
          {mark === 'pipe' && <line x1={10} y1={7} x2={10} y2={13} {...d} />}
          {mark === 'cross' && <path d="M7.5 7.5L12.5 12.5M12.5 7.5L7.5 12.5" {...d} />}
          {mark === 'dot' && <circle cx={10} cy={10} r={1.8} fill="rgba(16,19,26,0.85)" />}
        </>
      )}
    </svg>
  );
}
