// The gold strip at the top of every lobby, a player's small division badge and the place ladder. The same file in both apps.
import { cx, placeLabel } from '../lib/cards';
import { gameInfo, RANK_DIVISIONS, rankName, type PublicPlayer, type RoomView } from '../types';
import { RANK_UI } from './text';
import '../styles/rank-ui.css';

type Rank = NonNullable<PublicPlayer['rank']>;
const divisionOf = (rank: Rank) => RANK_DIVISIONS.find((d) => d.id === rank.division) ?? RANK_DIVISIONS[0];

/** a player's division and tier, small, for lobby rows */
export function RankMini({ rank }: { rank: Rank }) {
  const d = divisionOf(rank);
  return (
    <span className={cx('rank-mini', `rank-${d.id}`)}>
      {d.emoji} {rankName(rank.points, d.id)}
    </span>
  );
}

/** the places that move rank here: logged-in people only, and one for a team or a side of two */
function placesOf(view: RoomView): number {
  const c = view.config;
  if (c.teams && c.game !== 'crazy7' && gameInfo(c.game).teams) return 2;
  const counts = (id: string) => view.players.some((p) => p.id === id && p.registered && !p.bot);
  return (view.sides ?? view.players.map((p) => [p.id])).filter((ids) => ids.some(counts)).length;
}

/** how good a place is between equal players: 0.5 to 0.9 for 1st, about 0 in the middle, below 0 for the last ones (the rating's own formula) */
function worth(place: number, n: number): number {
  let v = 1;
  for (let q = 1; q <= place; q++) v -= 1 / (n - q + 1);
  return v;
}

/** 1st ▲ 2nd ▲ 3rd ▼: what each place does to rank points */
function PlaceLadder({ n }: { n: number }) {
  return (
    <div className="rk-ladder" role="img" aria-label={RANK_UI.ladder}>
      {Array.from({ length: n }, (_, i) => i + 1).map((place) => {
        const v = worth(place, n);
        const way = v > 0.1 ? 'up' : v < -0.1 ? 'down' : 'same';
        return (
          <i key={place} className={cx('rk-place', way)}>
            {placeLabel(place)}
            <em aria-hidden style={{ opacity: way === 'same' ? 0.7 : Math.min(1, 0.45 + Math.abs(v) * 0.6) }}>
              {way === 'up' ? '▲' : way === 'down' ? '▼' : '•'}
            </em>
          </i>
        );
      })}
    </div>
  );
}

/** every game is ranked: the strip says so, where I stand, and what each place does (older servers don't say: nothing) */
export function RankBanner({ view }: { view: RoomView }) {
  if (typeof view.ranked !== 'boolean') return null;
  const me = view.players.find((p) => p.id === view.meId);
  const d = me?.rank ? divisionOf(me.rank) : null;
  const line = !me
    ? RANK_UI.watching
    : !me.registered
      ? RANK_UI.guest
      : !view.ranked
        ? RANK_UI.needPeople
        : me.rank && d
          ? RANK_UI.you(`${d.emoji} ${rankName(me.rank.points, d.id)}`)
          : RANK_UI.ladder;
  return (
    <section className={cx('mode-banner ranked', d && `rank-${d.id}`, !view.ranked && 'rk-wait')}>
      <b>🏅 {RANK_UI.title}</b>
      <span>{line}</span>
      {view.ranked && <PlaceLadder n={placesOf(view)} />}
    </section>
  );
}
