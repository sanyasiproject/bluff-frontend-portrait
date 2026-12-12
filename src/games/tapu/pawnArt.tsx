// Tapu pawn looks (each player's pick, seen by everyone): Naav, Kachhua and Raja shapes in the seat colour with small white, dark and gold touches; the seat mark stays on every one
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';
import { GOTI_MARKS } from './island';

/** each seat's pawn look (the player's pick, Classic by default) */
export const tapuLooks = (players: readonly PublicPlayer[], seats: readonly string[]): string[] => seats.map((id) => gameLookOf(players, 'tapu', id).pawn);

/** the seat mark (a 10 × 10 path) centred at x, y, s wide */
const Mark = ({ seat, x, y, s }: { seat: number; x: number; y: number; s: number }) => (
  <path className="tl-mark" transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 10})`} d={GOTI_MARKS[seat % GOTI_MARKS.length]} />
);

/** the shaped pawn for a look on a 20 × 20 box; null for Classic (the round goti) */
export function tapuPawnArt({ look, seat }: { look: string | undefined; seat: number }) {
  if (look === 'boat')
    return (
      <svg viewBox="0 0 20 20" aria-hidden>
        <path className="tl-body" d="M10 1 17.8 12.2H2.2Z" />
        <path className="tl-deep" d="M1.2 13h17.6l-2.7 4.6a1.6 1.6 0 0 1-1.4.8H5.3a1.6 1.6 0 0 1-1.4-.8Z" />
        <path className="tl-white" d="M3.6 15.4h12.8" />
        <Mark seat={seat} x={10} y={8.7} s={5.2} />
      </svg>
    );
  if (look === 'turtle')
    return (
      <svg viewBox="0 0 20 20" aria-hidden>
        <g className="tl-deep">
          <ellipse cx="10" cy="2.9" rx="2.3" ry="2.4" />
          <ellipse cx="4" cy="6.6" rx="2.7" ry="1.6" transform="rotate(-35 4 6.6)" />
          <ellipse cx="16" cy="6.6" rx="2.7" ry="1.6" transform="rotate(35 16 6.6)" />
          <ellipse cx="4.6" cy="15.7" rx="2.3" ry="1.4" transform="rotate(35 4.6 15.7)" />
          <ellipse cx="15.4" cy="15.7" rx="2.3" ry="1.4" transform="rotate(-35 15.4 15.7)" />
          <path d="M8.8 17.4 10 19.8l1.2-2.4Z" />
        </g>
        <circle className="tl-eye" cx="9" cy="2.2" r="0.5" />
        <circle className="tl-eye" cx="11" cy="2.2" r="0.5" />
        <ellipse className="tl-body" cx="10" cy="11" rx="6.6" ry="7" />
        <path className="tl-plate" d="M10 7.5 13 9.2v3.6L10 14.5 7 12.8V9.2ZM10 4.2v3.3M13 9.2l3.3-1.7M13 12.8l3.2 1.8M10 14.5v3.3M7 12.8l-3.2 1.8M7 9.2 3.7 7.5" />
        <ellipse className="tl-shine" cx="7.2" cy="7" rx="1.5" ry="0.9" transform="rotate(-35 7.2 7)" />
        <Mark seat={seat} x={10} y={11} s={4.4} />
      </svg>
    );
  if (look === 'crown')
    return (
      <svg viewBox="0 0 20 20" aria-hidden>
        <path className="tl-body" d="M2.6 17.8 1.5 7.2l4.7 4.2L10 3.8l3.8 7.6 4.7-4.2-1.1 10.6Z" />
        <path className="tl-band" d="M2.9 16.2h14.2" />
        <circle className="tl-gold" cx="1.6" cy="6.6" r="1.3" />
        <circle className="tl-gold" cx="10" cy="3.2" r="1.4" />
        <circle className="tl-gold" cx="18.4" cy="6.6" r="1.3" />
        <Mark seat={seat} x={10} y={12.4} s={4.4} />
      </svg>
    );
  return null;
}
