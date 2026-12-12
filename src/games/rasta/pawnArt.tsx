// Rasta Rok pawn looks (each player's pick, seen by everyone): the round goti, or a little scooter, truck or jeep side-on in the seat colour with dark wheels, pale windows and a gold lamp
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';

/** each seat's pawn look (the player's pick, Classic by default) */
export const rastaLooks = (players: readonly PublicPlayer[], seats: readonly string[]): string[] => seats.map((id) => gameLookOf(players, 'rasta', id).pawn);

const Wheel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle className="rr-wheel" cx={x} cy={y} r={r} />
    <circle className="rr-hub" cx={x} cy={y} r={r * 0.42} />
  </>
);

/** a goti's body in cell units round 0, 0 (kept upright by the board) */
export function PawnBody({ seat, look }: { seat: number; look?: string }) {
  if (look === 'scooter')
    return (
      <>
        <ellipse className="rr-pawn-shadow" cx={0} cy={0.28} rx={0.4} ry={0.07} />
        <Wheel x={-0.25} y={0.2} r={0.11} />
        <Wheel x={0.24} y={0.2} r={0.11} />
        <path className="rr-veh" d="M-0.41 0.14Q-0.43 -0.08 -0.16 -0.09H0.03L0.06 0.06H0.13L0.19 -0.26H0.28L0.26 0.06Q0.25 0.17 0.14 0.17H-0.35Q-0.41 0.17 -0.41 0.14Z" />
        <path className="rr-stripe" d="M-0.34 0.04H-0.08" />
        <rect className="rr-dark" x={-0.34} y={-0.16} width={0.32} height={0.075} rx={0.035} />
        <path className="rr-bar" d="M0.16 -0.28H0.33" />
        <circle className="rr-lamp" cx={0.29} cy={-0.17} r={0.04} />
      </>
    );
  if (look === 'truck')
    return (
      <>
        <ellipse className="rr-pawn-shadow" cx={0} cy={0.26} rx={0.44} ry={0.07} />
        <rect className="rr-dark" x={-0.42} y={0.09} width={0.84} height={0.07} rx={0.02} />
        <rect className="rr-veh" x={-0.43} y={-0.3} width={0.55} height={0.4} rx={0.04} />
        <path className="rr-veh" d="M0.15 0.12V-0.15Q0.15 -0.18 0.18 -0.18H0.3L0.43 -0.03V0.1Q0.43 0.12 0.41 0.12Z" />
        <path className="rr-glass" d="M0.2 -0.13H0.29L0.37 -0.04H0.2Z" />
        <path className="rr-stripe" d="M-0.37 -0.06H0.06" />
        <circle className="rr-lamp" cx={0.41} cy={0.04} r={0.03} />
        <Wheel x={-0.29} y={0.17} r={0.085} />
        <Wheel x={-0.11} y={0.17} r={0.085} />
        <Wheel x={0.29} y={0.17} r={0.085} />
      </>
    );
  if (look === 'jeep')
    return (
      <>
        <ellipse className="rr-pawn-shadow" cx={0} cy={0.27} rx={0.44} ry={0.07} />
        <circle className="rr-wheel" cx={-0.42} cy={-0.01} r={0.085} />
        <path className="rr-veh" d="M-0.41 0.13V-0.01Q-0.41 -0.05 -0.37 -0.05H-0.33L-0.29 -0.27H0.09L0.21 -0.05H0.37Q0.42 -0.05 0.42 0V0.13Q0.42 0.16 0.39 0.16H-0.38Q-0.41 0.16 -0.41 0.13Z" />
        <path className="rr-glass" d="M-0.25 -0.23H-0.1V-0.08H-0.28Z" />
        <path className="rr-glass" d="M-0.06 -0.23H0.07L0.15 -0.08H-0.06Z" />
        <path className="rr-bar" d="M-0.26 -0.31H0.06" />
        <circle className="rr-lamp" cx={0.39} cy={0.02} r={0.035} />
        <Wheel x={-0.23} y={0.16} r={0.11} />
        <Wheel x={0.24} y={0.16} r={0.11} />
      </>
    );
  return (
    <>
      <ellipse className="rr-pawn-shadow" cx={0.05} cy={0.1} rx={0.35} ry={0.3} />
      <circle className="rr-pawn-base" r={0.35} />
      <circle r={0.3} fill={`url(#rr-c-${seat})`} />
      <circle className="rr-pawn-rim" r={0.18} />
      <ellipse rx={0.12} ry={0.065} cx={-0.1} cy={-0.15} fill="#fff" opacity={0.6} />
    </>
  );
}
