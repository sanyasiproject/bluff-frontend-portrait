// Domineering 2 vs 2 helpers: team marks, partners, each team's way and moves, who ran out of room (the same file in both apps)
import type { DomineeringView } from '../../types';
import { TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import type { DomDir } from './DomBoard';

// the pile games' 2 vs 2 marks and colours: seats 1 & 3 are 🔵 blue, seats 2 & 4 🟠 orange
export { TEAM_COLORS, TEAM_MARKS };

/** the second partner of each team wears a darker shade, so the board shows who laid each domino */
const PARTNER_SHADES = ['#1e88e5', '#ef6c00'] as const;

/** 2 vs 2 colours by seat (seats 1 & 3 blue, 2 & 4 orange); the rules pictures use them too */
export const TEAM_SEAT_COLORS = [TEAM_COLORS[0], TEAM_COLORS[1], PARTNER_SHADES[0], PARTNER_SHADES[1]] as const;

/** the role's name and arrow */
export const roleName = (d: DomDir | undefined) => (d === 'across' ? 'Across' : 'Down');
export const roleArrow = (d: DomDir | undefined) => (d === 'across' ? '↔' : '↕');

/** Both ways is on: everyone lays down or across (roles don't count) */
export const layBoth = (dv: DomineeringView): boolean => dv.lay === 'both';

/** a player's way on their card: "Down ↕", "Across ↔", or "Any way ↕↔" with Both ways */
export const wayName = (dv: DomineeringView, id: string): string => (layBoth(dv) ? 'Any way ↕↔' : `${roleName(dv.roles[id])} ${roleArrow(dv.roles[id])}`);

/** the mini domino's class: the role, or a plus with Both ways */
export const wayClass = (dv: DomineeringView, id: string): string => (layBoth(dv) ? 'both' : (dv.roles[id] ?? 'down'));

/** 2 vs 2 is on (4 players, two teams) */
export const isTeams = (dv: DomineeringView): boolean => dv.format === 'teams' && !!dv.teams;

/** 0 for 🔵, 1 for 🟠, -1 outside teams */
export function teamOf(dv: DomineeringView, id: string | null | undefined): number {
  if (!dv.teams || !id) return -1;
  return dv.teams[0].includes(id) ? 0 : dv.teams[1].includes(id) ? 1 : -1;
}

export const markOf = (dv: DomineeringView, id: string | null | undefined): string => TEAM_MARKS[teamOf(dv, id)] ?? '';

/** a player's colour in 2 vs 2: the team's, darker for the second partner; null outside teams (the duel keeps seat colours) */
export function teamColor(dv: DomineeringView, id: string | null | undefined): string | null {
  const t = teamOf(dv, id);
  if (t < 0 || !id) return null;
  return dv.teams![t].indexOf(id) === 0 ? TEAM_COLORS[t] : PARTNER_SHADES[t];
}

export const partnerOf = (dv: DomineeringView, id: string | null | undefined): string | null => (id ? (dv.teams?.find((t) => t.includes(id))?.find((x) => x !== id) ?? null) : null);

/** the team's way: partners share it */
export const teamDir = (dv: DomineeringView, team: number): DomDir => dv.roles[dv.teams?.[team]?.[0] ?? ''] ?? (team === 0 ? 'down' : 'across');

/** "🔵 Team Down ↕" ("Team 🔵" with Both ways) */
export const teamName = (dv: DomineeringView, team: number): string =>
  layBoth(dv) ? `Team ${TEAM_MARKS[team]}` : `${TEAM_MARKS[team]} Team ${roleName(teamDir(dv, team))} ${roleArrow(teamDir(dv, team))}`;

/** a team's moves left: partners lay the same way, so the count of a partner still playing */
export function teamOptions(dv: DomineeringView, team: number): number {
  const ids = dv.teams?.[team] ?? [];
  const still = ids.filter((id) => !dv.out.includes(id));
  return Math.max(0, ...(still.length ? still : ids).map((id) => dv.options[id] ?? 0));
}

/** who won: both partners in 2 vs 2, else the one winner */
export const winnersOf = (dv: DomineeringView): string[] => (dv.winnerIds.length ? dv.winnerIds : dv.winner ? [dv.winner] : []);

/** the player who ran out of room at the end (the other side's next player after the last domino), if that is how it ended */
export function stuckOf(dv: DomineeringView, over: boolean, leftIds: string[]): string | null {
  const won = winnersOf(dv);
  if (!over || won.length === 0 || !dv.last) return null;
  const n = dv.seats.length;
  const s = dv.seats.indexOf(dv.last.playerId);
  if (s < 0 || n < 2) return null;
  // turns alternate the sides: the next seat, or the one after the partner when that seat left
  const next = [1, 3].map((k) => dv.seats[(s + k) % n]).find((id) => !won.includes(id) && !leftIds.includes(id) && !dv.out.includes(id));
  return next && (dv.options[next] ?? 0) === 0 ? next : null;
}
