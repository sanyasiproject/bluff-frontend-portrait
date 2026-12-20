// Jhoomar helpers for both apps: seat colours (five), each seat's bead mark for colour-blind players, what a snip would drop
import { PARTY_COLORS, jhoomarColour, jhoomarFalls, type JhoomarBead, type JhoomarThread, type JhoomarView } from '../../types';
import { TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';

/** seat colours: the party four and a purple fifth */
export const JHOOMAR_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
const NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];

export const seatColor = (seat: number): string => (seat < 0 ? '#f6c453' : JHOOMAR_COLORS[seat % JHOOMAR_COLORS.length]);
export const seatColorName = (seat: number): string => NAMES[seat] ?? 'Colour';

/** a bead colour's paint (JhoomarBead.owner): 2v2 (teams), its team's colour; else its seat's */
export const beadColor = (owner: number, teams: boolean): string => (teams && owner >= 0 ? TEAM_COLORS[owner % 2] : seatColor(owner));
/** the bead colour a seat plays (2v2: its team's, so partners share one), -1 for watchers */
export const myBeadColour = (jv: JhoomarView, seat: number): number => (seat < 0 ? -1 : jhoomarColour(seat, !!jv.teams));
/** 2v2 once over: "🔵 Team blue wins" or "🤝 Tie" (both teams among the winners); null solo or with no winner */
export function jhoomarTeamResult(jv: JhoomarView): string | null {
  if (!jv.teams || jv.winnerIds.length === 0) return null;
  const won = [0, 1].filter((t) => jv.teams![t].some((id) => jv.winnerIds.includes(id)));
  return won.length > 1 ? '🤝 Tie' : `${TEAM_MARKS[won[0]]} ${TEAM_NAMES[won[0]]} wins`;
}

/** a bead's own mark inside it, one per seat, so colours never have to be told apart alone */
export type BeadMark = 'none' | 'bar' | 'pipe' | 'cross' | 'dot';
export const SEAT_MARKS: readonly BeadMark[] = ['none', 'bar', 'pipe', 'cross', 'dot'];

/** what snipping `thread` would drop, and the haul for the seat snipping */
export function snipPreview(beads: readonly JhoomarBead[], threads: readonly JhoomarThread[], seat: number, thread: number, lastcut: boolean) {
  const fell = jhoomarFalls(beads, threads, thread);
  let rival = 0;
  let gold = 0;
  let own = 0;
  for (const i of fell) {
    const o = beads[i].owner;
    if (o === seat) own++;
    else if (o < 0) gold++;
    else rival++;
  }
  return { fell, rival, gold, own, gained: lastcut ? 1 : rival + 2 * gold };
}

const beadsFall = (k: number) => (k === 1 ? '1 bead falls' : `${k} beads fall`);

/** the status line for a picked thread */
export function previewLine(p: ReturnType<typeof snipPreview>, lastcut: boolean): string {
  if (p.fell.length === 0) return lastcut ? 'Nothing falls. +1 for the cut' : 'Nothing falls: a quiet snip';
  const n = beadsFall(p.fell.length);
  if (lastcut) return `${n}. +1 for the cut`;
  if (p.gained > 0 && p.own > 0) return `${n}: +${p.gained} for you, ${p.own} of yours lost`;
  if (p.gained > 0) return `${n}: +${p.gained} for you`;
  return `${n}: ${p.own} of yours lost`;
}

/** a thread in words, for screen readers */
export function threadLabel(beads: readonly JhoomarBead[], t: JhoomarThread, nameOfSeat: (seat: number) => string): string {
  const bead = (i: number) => (beads[i].owner < 0 ? 'a gold bead' : `${nameOfSeat(beads[i].owner)} bead`);
  return t.a < 0 ? `Thread from the ceiling to ${bead(t.b)}` : `Thread between ${bead(t.a)} and ${bead(t.b)}`;
}
