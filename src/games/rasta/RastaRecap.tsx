// Rasta Rok's end recap under the podium: a row per runner (walls used, jumps, steps taken) and the game's biggest block
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { RastaView } from '../../types';
import type { RastaLog } from './useRastaLog';

interface Props {
  v: RastaView;
  log: RastaLog;
  colorOf: (id: string) => string;
  /** "You" for me, else the player's name */
  nameOf: (id: string) => string;
}

export function RastaRecap({ v, log, colorOf, nameOf }: Props) {
  // my own name is the word "You", which gets translated
  const who = (id: string) => {
    const n = nameOf(id);
    return n === 'You' ? <b>You</b> : <b data-no-translate>{n}</b>;
  };
  const order = [...v.seats].sort((a, b) => (v.places[a] ?? 9) - (v.places[b] ?? 9));
  const used = (id: string) => v.walls.filter((w) => w.by === id).length;
  const best = log.best;
  return (
    <div className="rr-recap">
      <table>
        <thead>
          <tr>
            <th />
            <th>Walls</th>
            <th>Jumps</th>
            <th>Steps</th>
          </tr>
        </thead>
        <tbody>
          {order.map((id) => {
            const s = v.seats.indexOf(id);
            return (
              <tr key={id} className={cx(id === v.winner && 'won')} style={{ ['--pc' as string]: colorOf(id) } as CSSProperties}>
                <td>
                  <i className="rr-recap-dot" />
                  {who(id)}
                </td>
                <td data-no-translate>{`🧱 ${used(id)}`}</td>
                <td data-no-translate>{`🦘 ${log.jumps[s] ?? 0}`}</td>
                <td data-no-translate>{`👣 ${log.steps[s] ?? 0}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="rr-recap-line">
        <span>{`🔁 ${v.moves} turns`}</span>
        {best && (
          <span className="rr-recap-best">
            <span>💥 Biggest block</span> {who(best.by)}
            <span aria-hidden>→</span>
            {who(best.to)} <b className="rr-recap-plus" data-no-translate>{`+${best.plus}`}</b>
          </span>
        )}
      </p>
    </div>
  );
}
