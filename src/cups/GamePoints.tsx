// "Points per game": how each game decides 1st, 2nd, 3rd…, and the cup points every place gets (the same for every game: only the place counts)
import { useMemo, useState } from 'react';
import { GameArt } from '../art/GameArt';
import { cx } from '../lib/cards';
import { gameInfo, type CupPointsRule, type GameKind } from '../types';
import { cupGameSizes, pointsFor } from './engine';
import { GAME_RANKS, LEAVE_LINE } from './gameRanks';

const PLACE = ['1st', '2nd', '3rd', '4th', '5th'];

/** "1st 3 · 2nd 2 · 3rd 1 · 4th 0" for a game of k */
export function placePointsLine(rule: CupPointsRule, k: number): string {
  const parts: string[] = [];
  for (let p = 1; p <= k; p++) parts.push(`${PLACE[p - 1]} ${pointsFor(rule, k, p, 1)}`);
  return parts.join(' · ');
}

/** one game's card: how places are decided, then the cup points for each table size it can have */
function GameCard({ kind, rule }: { kind: GameKind; rule: CupPointsRule }) {
  const info = gameInfo(kind);
  const how = GAME_RANKS[kind];
  const sizes = cupGameSizes({ game: kind });
  return (
    <article className="cgp-card">
      <header className="cgp-card-head">
        <span className="cgp-card-art">
          <GameArt kind={kind} />
        </span>
        <b>{info.name}</b>
      </header>
      {how && (
        <ul className="cgp-how">
          <li>
            <span aria-hidden>🥇</span>
            <span>{how.first}</span>
          </li>
          <li>
            <span aria-hidden>🔢</span>
            <span>{how.rest}</span>
          </li>
          {how.tie && (
            <li>
              <span aria-hidden>🤝</span>
              <span>{how.tie}</span>
            </li>
          )}
        </ul>
      )}
      <table className="cgp-points">
        <caption>Cup points</caption>
        <tbody>
          {sizes.map((k) => (
            <tr key={k}>
              <th scope="row">{k === 2 ? '1 v 1' : `Game of ${k}`}</th>
              <td>{k === 2 && rule === 'classic' ? 'Win 3 · Draw 1 · Lose 0' : placePointsLine(rule, k)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

/** every game (or a cup's own games): pick one to see how it ranks players and the points each place gets */
export function GamePoints({ kinds, rule = 'classic' }: { kinds: GameKind[]; rule?: CupPointsRule }) {
  const list = useMemo(() => kinds.filter((k) => cupGameSizes({ game: k }).length > 0), [kinds]);
  const [pick, setPick] = useState<GameKind | null>(list[0] ?? null);
  const now = pick && list.includes(pick) ? pick : (list[0] ?? null);
  return (
    <div className="cgp">
      <p className="cgp-lead">
        {rule === 'winner' ? 'In this cup only the winner of a game scores: 3 points.' : 'Cup points are the same for every game: only your place counts. Each game decides the places its own way.'}
      </p>
      <div className="cgp-picks" role="tablist" aria-label="Game">
        {list.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={k === now} className={cx('cgp-pick', k === now && 'on')} onClick={() => setPick(k)}>
            <span className="cgp-pick-art">
              <GameArt kind={k} />
            </span>
            <small>{gameInfo(k).name}</small>
          </button>
        ))}
      </div>
      {now && <GameCard kind={now} rule={rule} />}
      <p className="cgp-note">
        <span aria-hidden>🚪</span> {LEAVE_LINE}
      </p>
    </div>
  );
}
