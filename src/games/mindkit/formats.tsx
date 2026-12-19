// Upright: the chips, toasts and podium lines of the coin-pile games' 3–4 player formats (teams, knockout)
import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { MEDAL } from '../../lib/common';
import type { RoomView } from '../../types';
import type { PartyToast } from '../dots/party';
import { TEAM_MARKS } from './sides';
import { mindSfx } from './sounds';
import type { Mind, MindCore } from './useMind';

/** a chip's numbers: the medal at the end, else the turns (duel), the team mark, or in / out (knockout) */
export function chipTag(m: Mind, id: string, place: number): ReactNode {
  const s = m.sides;
  if (place) return <b className="pg-num">{MEDAL[place - 1]}</b>;
  const t = s.teamOf(id);
  if (t !== null)
    return (
      <>
        <b className="pg-num">{TEAM_MARKS[t]}</b>
        {id === s.myPartner && <small className="mk-chip-tag">🤝 Partner</small>}
      </>
    );
  if (s.ko)
    return s.isOut(id) ? (
      <>
        <b className="pg-num">❌</b>
        <small className="mk-chip-tag">{s.outText(id)}</small>
      </>
    ) : (
      <small className="mk-chip-tag in">✅ Still in</small>
    );
  const n = m.turnsOf(id);
  return <b key={n} className="pg-num bump">{`🔁 ${n}`}</b>;
}

/** a chip's extra classes: knocked out (dimmed), the team */
export function chipClass(m: Mind, id: string, over: boolean): string | undefined {
  const s = m.sides;
  const t = s.teamOf(id);
  return cx(s.ko && s.isOut(id) && !over && 'mk-chip-out', t !== null && `mk-team-${t}`, id === s.myPartner && 'mk-chip-partner') || undefined;
}

/** the end toast: my team, the winning team, or the winner */
export function winToast(view: RoomView, g: MindCore, m: Mind): string {
  const s = m.sides;
  const w = g.winnerIds[0] ?? g.winner;
  if (s.teams) return s.won(view.meId) ? '🏆 Your team wins!' : `🏆 Team ${s.mark(w)} wins`;
  return s.won(view.meId) ? '🏆 You win!' : `🏆 ${m.t.plainName(w)} wins`;
}

/** knockout: someone out, a fresh deal; teams: my partner left */
export function useSideToasts(view: RoomView, g: MindCore, m: Mind, say: (text: string, tone: PartyToast['tone']) => void) {
  const s = m.sides;
  const outs = useRef(g.out.length);
  useEffect(() => {
    const before = outs.current;
    outs.current = g.out.length;
    if (g.out.length <= before || s.done) return;
    const id = g.out[g.out.length - 1];
    if (s.teams && id === s.myPartner) return say('🚪 Your partner left · you play on for the team', 'bad');
    if (!s.ko || view.leftPlayers.some((p) => p.id === id)) return;
    mindSfx.out();
    say(id === view.meId ? `❌ You're out · ${s.outText(id)}` : `${m.t.plainName(id)} is out ❌`, 'bad');
  }, [g.out.length]);
  const round = useRef(g.round);
  useEffect(() => {
    const before = round.current;
    round.current = g.round;
    if (g.round <= before || s.done) return;
    mindSfx.deal();
    say(`🔄 Round ${g.round} · fresh piles`, 'gold');
  }, [g.round]);
}
