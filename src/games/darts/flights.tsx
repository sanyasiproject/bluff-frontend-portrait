// The picked dart flight designs (GAME_LOOKS darts 'flights'), the same file in both apps (Wide and Upright). A flight is drawn
// in its own frame: the root at 0,0 on the shaft, reaching along +x (about 21 long), the fin on the +y side; each app places two.
// The fin is always filled with the thrower's colour (var(--c) or var(--pc)); only its shape and pattern change. The first design
// (standard) is each app's own original flights and isn't here
import type { ReactNode } from 'react';

/** the flight designs, in GAME_LOOKS order; standard = the original flights */
export const FLIGHT_LOOKS = ['standard', 'kite', 'heart', 'feather'] as const;
export type FlightLook = (typeof FLIGHT_LOOKS)[number];
/** a design id from the server, unknown ones back to the original */
export const flightLook = (id: string | undefined): FlightLook => (FLIGHT_LOOKS as readonly string[]).includes(id ?? '') ? (id as FlightLook) : 'standard';

const HEART = 'M0 0C5-6 10-8.5 15-8C20.5-7.5 22-2.5 17 0C22 2.5 20.5 7.5 15 8C10 8.5 5 6 0 0Z';
const FEATHER = 'M0 0C4-3 10-3.5 16-2L15 0L19-.5C21.5.5 22.5 3 22 5.5C17 7.5 11 9.5 5 9L6.5 7L2.5 7.2C1 5.5.2 3 0 0Z';

/** one flight in the thrower's colour `c`, with its pattern; `edge` / `rim` / `rimOpacity` = its outline, as each app's original flights */
export function Flight({ look, c, edge = 0.8, rim = '#fff', rimOpacity = 0.7 }: { look: FlightLook; c: string; edge?: number; rim?: string; rimOpacity?: number }): ReactNode {
  const line = { fill: c, stroke: rim, strokeOpacity: rimOpacity, strokeWidth: edge, strokeLinejoin: 'round' as const };
  if (look === 'kite') {
    // a diamond, two-toned along its long stick, with the cross stick
    return (
      <>
        <path d="M0 0L10-1.2L21 5L7 9.5Z" {...line} />
        <path d="M0 0L21 5L7 9.5Z" fill="#fff" opacity=".38" />
        <path d="M.4.1L20.6 4.9M10-1L7.1 9.3" stroke="#fff" strokeOpacity=".8" strokeWidth={edge} fill="none" />
      </>
    );
  }
  if (look === 'heart') {
    // a heart, its point on the shaft, with a shine on the upper lobe
    return (
      <g transform="rotate(26) scale(.85)">
        <path d={HEART} {...line} />
        <path d="M11-5.2C13-6.6 16-6.4 17.6-4.6" stroke="#fff" strokeOpacity=".85" strokeWidth={edge * 1.3} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (look === 'feather') {
    // a notched feather vane round a white quill, with barbs
    return (
      <>
        <path d={FEATHER} {...line} />
        <path d="M4.5.5l1.6-3M9 1.6l1.8-3.6M13.5 2.7l2-3.6M18 3.8l1.8-3.2M5 1.3l-1 6M9.5 2.6l-1.6 6M14 3.7l-2 5M18.4 4.6l-1.6 3.6" stroke="#000" strokeOpacity=".28" strokeWidth={edge * 0.75} fill="none" />
        <path d="M.3.3Q12 3 22 5.4" stroke="#fff" strokeOpacity=".9" strokeWidth={edge * 1.2} fill="none" strokeLinecap="round" />
      </>
    );
  }
  return null;
}
