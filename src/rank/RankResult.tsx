// Game over: how far each player's rank points moved, and why mine didn't. The same file in both apps.
import { cx } from '../lib/cards';
import { signedCoins } from '../lib/coins';
import type { PublicPlayer, RoomView } from '../types';
import { RANK_UI } from './text';
import '../styles/rank-ui.css';

/** a player's rank change beside their name ("🏅 +12"); a shared seat shows one for each person when they differ */
export function RankGain({ view, player }: { view: RoomView; player: Pick<PublicPlayer, 'id' | 'partners'> }) {
  const moved = [player.id, ...(player.partners ?? [])].flatMap((id) => {
    const rank = view.coinResults?.find((r) => r.playerId === id)?.rank;
    return rank ? [{ id, by: rank.after - rank.before }] : [];
  });
  if (!moved.length) return null;
  // partners who moved by the same amount share one chip
  const chips = moved.every((m) => m.by === moved[0].by) ? moved.slice(0, 1) : moved;
  return (
    <span className="rk-gains">
      {chips.map(({ id, by }) => (
        <span key={id} className={cx('rk-gain', by > 0 && 'up', by < 0 && 'down')}>
          🏅 {signedCoins(by)}
        </span>
      ))}
    </span>
  );
}

/** one line when my rank points didn't move, so nobody wonders why (meId: me as a person, also in a shared seat) */
export function RankWhy({ view, meId }: { view: RoomView; meId: string }) {
  if (typeof view.ranked !== 'boolean' || view.stopped) return null;
  // a guest has no result of their own
  const guest = view.players.some((p) => p.id === meId && !p.registered && !p.bot);
  const mine = view.coinResults?.find((r) => r.playerId === meId);
  const why = guest ? RANK_UI.guest : !mine || mine.rank ? null : !view.ranked ? RANK_UI.noPeople : !mine.counted ? RANK_UI.tooShort : null;
  return why ? <p className="muted small rk-why">{why}</p> : null;
}
