// The 3–4 player formats of the coin-pile games: teams (2 vs 2, seats 0 & 2 against 1 & 3) and knockout (the last move wins the round and finishes, a fresh deal for the rest; misère: the last coin is out, the last one in wins)
import { useEffect, useRef, useState } from 'react';
import { placeLabel } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import type { MindLast, MindSides } from '../../types';

/** the app-wide 2v2 marks: 🔵 seats 0 & 2, 🟠 seats 1 & 3; partners share their team's colour */
export const TEAM_MARKS = ['🔵', '🟠'] as const;
export const TEAM_COLORS = ['#40c4ff', '#ff9e40'] as const;
export const TEAM_COLOR_NAMES = ['Blue', 'Orange'] as const;
export const TEAM_NAMES = ['Team blue', 'Team orange'] as const;

/** how long a new knockout deal's piles animate in */
export const DEAL_MS = 900;

/** what the format helpers read from a coin-pile view */
export interface SidesCore extends MindSides {
  seats: string[];
  turnId: string | null;
  last: MindLast | null;
  winner: string | null;
  places: Record<string, number>;
  /** Nim only: false = misère (whoever takes the last coin loses) */
  lastWins?: boolean;
}

export function useSides(g: SidesCore, meId: string) {
  const teams = g.format === 'teams' && !!g.teams;
  const ko = g.format === 'knockout';
  const teamOf = (id: string | null | undefined): 0 | 1 | null => {
    if (!teams || !id) return null;
    return g.teams![0].includes(id) ? 0 : g.teams![1].includes(id) ? 1 : null;
  };
  const partnerOf = (id: string | null | undefined): string | null => {
    const t = teamOf(id);
    return t === null ? null : (g.teams![t].find((x) => x !== id) ?? null);
  };
  // misère Nim knocks out whoever takes the last coin; every other knockout finishes the round's winner
  const misere = g.lastWins === false;
  const isOut = (id: string) => g.out.includes(id);
  const hasLeft = (id: string) => (g.left ?? []).includes(id);
  /** knockout: out of play by the board, not by leaving (a round winner, or misère: knocked out) */
  const gone = g.out.filter((id) => !hasLeft(id));
  /** 1 for the first one to finish or go out (leavers not counted), 0 while still in */
  const outNo = (id: string) => gone.indexOf(id) + 1;
  /** knockout: won a round and finished */
  const finished = (id: string) => ko && !misere && outNo(id) > 0;
  /** misère knockout: took the last coin and is out */
  const knocked = (id: string) => ko && misere && outNo(id) > 0;
  /** the round a finished player won */
  const wonRound = (id: string) => (finished(id) ? outNo(id) : 0);
  const done = g.winnerIds.length > 0 || !!g.winner;
  const won = (id: string) => (g.winnerIds.length ? g.winnerIds.includes(id) : id === g.winner);
  // knockout: round winners 1st, 2nd … as they finish (misère: the last one in 1st, the later out the better); leavers at the bottom
  const placeOf = (id: string) =>
    g.places[id] ?? (won(id) ? 1 : finished(id) ? outNo(id) : ko && isOut(id) ? g.seats.length + 1 - (g.out.indexOf(id) + 1) : ko && !misere ? g.seats.length : 2);
  const outText = (id: string) => `Out ${placeLabel(outNo(id))}`;
  /** "Won round 1 · 1st" */
  const wonText = (id: string) => `Won round ${wonRound(id)} · ${placeLabel(placeOf(id))}`;
  const mark = (id: string | null | undefined) => {
    const t = teamOf(id);
    return t === null ? '' : TEAM_MARKS[t];
  };

  // a new deal: the old round's last move no longer belongs to these piles (decided in render so it never flashes)
  const deal = useRef({ round: g.round, staleSeq: null as number | null });
  if (deal.current.round !== g.round) deal.current = { round: g.round, staleSeq: g.last?.seq ?? null };
  const stale = !!g.last && g.last.seq === deal.current.staleSeq;

  // the fresh piles drop in once (not when the table opens mid-round)
  const [dealt, setDealt] = useState(false);
  const seenRound = useRef(g.round);
  useEffect(() => {
    if (g.round === seenRound.current) return;
    const grew = g.round > seenRound.current;
    seenRound.current = g.round;
    if (!grew || reducedMotion()) return;
    setDealt(true);
    const t = window.setTimeout(() => setDealt(false), DEAL_MS);
    return () => window.clearTimeout(t);
  }, [g.round]);

  const myTeam = teamOf(meId);
  return {
    format: g.format,
    teams,
    ko,
    duel: !teams && !ko,
    round: g.round,
    teamOf,
    partnerOf,
    myTeam,
    myPartner: partnerOf(meId),
    misere,
    isOut,
    hasLeft,
    outNo,
    outText,
    finished,
    knocked,
    wonRound,
    wonText,
    inCount: g.seats.filter((id) => !isOut(id)).length,
    seatCount: g.seats.length,
    leftCount: (g.left ?? []).length,
    done,
    won,
    placeOf,
    mark,
    stale,
    dealt,
  };
}

export type Sides = ReturnType<typeof useSides>;

/** whose turn it is, in words; `line` is the duel's "Priya is thinking" */
export function sideStatus(s: Sides, o: { playing: boolean; turnId: string | null; myTurn: boolean; prompt: string; line: (id: string) => string }): string {
  if (!o.playing || s.done) return '';
  if (!o.turnId) return s.ko ? 'Dealing fresh piles…' : '';
  if (o.myTurn) return o.prompt;
  if (s.teams && s.myTeam !== null) return o.turnId === s.myPartner ? "Your partner's turn" : "Their team's turn";
  if (s.teams) return `${s.mark(o.turnId)} ${o.line(o.turnId)}`;
  if (s.ko) return `Round ${s.round} · ${o.line(o.turnId)}`;
  return o.line(o.turnId);
}

/** the line under a name at the end for teams and knockout (the duel keeps its own) */
export function sideLine(s: Sides, id: string, left: boolean): string {
  if (s.teams) return left ? `Team ${s.mark(id)} · Left the game` : `Team ${s.mark(id)}`;
  if (left || s.hasLeft(id)) return 'Left the game';
  if (s.misere) return s.won(id) ? 'Last one in' : s.isOut(id) ? s.outText(id) : '';
  // round winners by their round; the one left at the end finished last (or higher when others walked out)
  if (s.finished(id)) return `Won round ${s.wonRound(id)}`;
  const place = s.placeOf(id);
  if (place < s.seatCount - s.leftCount) return `Won round ${s.round}`;
  return place >= s.seatCount ? 'Finished last' : `Finished ${placeLabel(place)}`;
}

/** what leaving or removing someone means in this format */
export function sideLeave(s: Sides): { leave: string; kick: string } | null {
  if (s.teams) return { leave: 'Your partner plays on alone', kick: 'Their partner plays on alone' };
  if (s.ko) return { leave: "You're out of this game", kick: "They're out of this game" };
  return null;
}

/** one tip for the format */
export const sideTip = (s: Sides): string[] =>
  s.teams
    ? ['Your partner moves after the next rival: leave them a good spot']
    : s.ko
      ? [s.misere ? "Each round, don't be the one who takes the last coin" : 'Each round, make the last move to win it and finish high']
      : [];
