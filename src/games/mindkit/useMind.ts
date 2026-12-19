// Shared state for the coin-pile mind tables: seats and colours, my turn, sending a move, and the last move kept fresh while it animates
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../../lib/motion';
import { useTimeouts } from '../../lib/useTimeouts';
import type { MindLast, MindSides, PluggedMove } from '../../types';
import { partyColor, usePartyTable } from '../dots/party';
import type { PluggedTableProps } from '../registry';
import { TEAM_COLORS, useSides } from './sides';

/** what every coin-pile view has (with the 3–4 player format fields) */
export interface MindCore extends MindSides {
  seats: string[];
  turnId: string | null;
  last: MindLast | null;
  moves: number;
  winner: string | null;
  places: Record<string, number>;
}

/** how long a last move animates */
export const FRESH_MS = 1300;

/** `onLast` runs once per new move as it arrives (sounds), with reduced motion too */
export function useMind(props: PluggedTableProps, g: MindCore, onLast?: () => void) {
  const { view, actions } = props;
  const t = usePartyTable(view);
  const later = useTimeouts();
  const order = g.seats;
  const sides = useSides(g, view.meId);
  // teams: both partners wear their team's colour
  const colorOf = (id: string | null | undefined) => {
    const team = sides.teamOf(id);
    return team === null ? partyColor(order, id) : TEAM_COLORS[team];
  };
  const myTurn = t.playing && !t.watching && g.turnId === view.meId && !sides.done;
  const live = myTurn && !t.busy;

  // the last move animates once when it arrives (not when the table opens)
  const [fresh, setFresh] = useState<number | null>(null);
  const seen = useRef(g.last?.seq ?? 0);
  const onLastRef = useRef(onLast);
  onLastRef.current = onLast;
  useEffect(() => {
    const s = g.last?.seq ?? 0;
    if (s === seen.current) return;
    seen.current = s;
    if (g.last) onLastRef.current?.();
    if (!g.last || reducedMotion()) return setFresh(null);
    setFresh(s);
    later(() => setFresh((f) => (f === s ? null : f)), FRESH_MS);
  }, [g.last?.seq]);

  const send = async (move: PluggedMove) => {
    let ok = false;
    await t.act(async () => {
      ok = await actions.gameMove(move);
    });
    return ok;
  };

  /** coins fly up toward the mover's chip (the chips sit in seat order above the felt, 2 to 4 across) */
  const toward = (id: string | null | undefined) => {
    const row = order.filter((x) => view.players.some((p) => p.id === x));
    const n = Math.max(2, row.length);
    const i = Math.max(0, row.indexOf(id ?? ''));
    return { dx: Math.round((i - (n - 1) / 2) * (n === 2 ? 180 : n === 3 ? 120 : 92)), dy: -170 };
  };
  /** turns each player has played in a duel (strict turns, so they split from the last mover) */
  const turnsOf = (id: string) => {
    if (!g.last) return 0;
    return id === g.last.playerId ? Math.ceil(g.moves / 2) : Math.floor(g.moves / 2);
  };
  const isFresh = !!g.last && fresh === g.last.seq;
  return { t, order, colorOf, myTurn, live, busy: t.busy, fresh: isFresh, send, toward, turnsOf, name: t.name, sides, stale: sides.stale };
}

export type Mind = ReturnType<typeof useMind>;
