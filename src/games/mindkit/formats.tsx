// Upright: the chips, toasts and podium lines of the coin-pile games' 3–4 player formats (teams, knockout: round winners finish with 🏆, misère knock-outs ❌)
import { useEffect, useRef, type ReactNode } from 'react';
import { cx, placeLabel } from '../../lib/cards';
import { MEDAL } from '../../lib/common';
import type { RoomView } from '../../types';
import type { PartyToast } from '../dots/party';
import { TEAM_MARKS } from './sides';
import { mindSfx } from './sounds';
import type { Mind, MindCore } from './useMind';

/** a chip's numbers: the medal at the end, else the turns (duel), the team mark, or knockout's still in / won a round / left / out */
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
  if (s.ko) {
    if (s.hasLeft(id))
      return (
        <>
          <b className="pg-num">👋</b>
          <small className="mk-chip-tag">Left the game</small>
        </>
      );
    if (s.finished(id))
      return (
        <>
          <b className="pg-num">🏆</b>
          <small className="mk-chip-tag won">{s.wonText(id)}</small>
        </>
      );
    return s.isOut(id) ? (
      <>
        <b className="pg-num">❌</b>
        <small className="mk-chip-tag">{s.outText(id)}</small>
      </>
    ) : (
      <small className="mk-chip-tag in">✅ Still in</small>
    );
  }
  const n = m.turnsOf(id);
  return <b key={n} className="pg-num bump">{`🔁 ${n}`}</b>;
}

/** a chip's extra classes: knocked out or left (dimmed), a round winner done (gold), the team */
export function chipClass(m: Mind, id: string, over: boolean): string | undefined {
  const s = m.sides;
  const t = s.teamOf(id);
  const dim = s.ko && !over && (s.knocked(id) || s.hasLeft(id));
  return cx(dim && 'mk-chip-out', s.finished(id) && !over && 'mk-chip-won', t !== null && `mk-team-${t}`, id === s.myPartner && 'mk-chip-partner') || undefined;
}

/** the end toast: my team, the winning team, or the winner */
export function winToast(view: RoomView, g: MindCore, m: Mind): string {
  const s = m.sides;
  const w = g.winnerIds[0] ?? g.winner;
  if (s.teams) return s.won(view.meId) ? '🏆 Your team wins!' : `🏆 Team ${s.mark(w)} wins`;
  return s.won(view.meId) ? '🏆 You win!' : `🏆 ${m.t.plainName(w)} wins`;
}

/** knockout: a round won (misère: someone out), a fresh deal; teams: my partner left */
export function useSideToasts(view: RoomView, g: MindCore, m: Mind, say: (text: string, tone: PartyToast['tone']) => void) {
  const s = m.sides;
  const outs = useRef(g.out.length);
  useEffect(() => {
    const before = outs.current;
    outs.current = g.out.length;
    if (g.out.length <= before || s.done) return;
    const id = g.out[g.out.length - 1];
    if (s.teams && id === s.myPartner) return say('🚪 Your partner left · you play on for the team', 'bad');
    if (!s.ko || s.hasLeft(id) || view.leftPlayers.some((p) => p.id === id)) return;
    if (s.finished(id)) {
      const r = s.wonRound(id);
      mindSfx.won();
      say(id === view.meId ? `You win round ${r} 🏆` : `${m.t.plainName(id)} wins round ${r} 🏆 · ${placeLabel(s.placeOf(id))}`, 'gold');
      return;
    }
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
