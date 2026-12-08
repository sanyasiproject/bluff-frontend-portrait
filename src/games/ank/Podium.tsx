import { cx } from '../../lib/cards';
import type { AnkView, RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';

// Ank Nishana game over: the server's places, then a table of every round's points

const CHALK = '#e8e4d8';

export function AnkPodium({ view, av, order, onDone }: { view: RoomView; av: AnkView; order: string[]; onDone: () => void }) {
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? 'Someone'));
  const pts = (id: string) => av.scores[id] ?? 0;
  const ranking = [...order].sort((a, b) => (av.places[a] ?? 99) - (av.places[b] ?? 99) || pts(b) - pts(a) || order.indexOf(a) - order.indexOf(b));
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={(id) => (id === view.meId ? 'var(--nt-gold-hi)' : CHALK)}
      sub={(id) => `🧮 ${pts(id)} points · 🎯 ${av.exacts[id] ?? 0}`}
      onDone={onDone}
      recap={
        <>
          <p className="label">🧮 Round by round</p>
          <AnkHistory av={av} ranking={ranking} name={name} meId={view.meId} />
        </>
      }
    />
  );
}

/** players down the side, rounds across, the total last; exact answers in gold */
export function AnkHistory({ av, ranking, name, meId }: { av: AnkView; ranking: string[]; name: (id: string) => string; meId: string }) {
  return (
    <div className="an-hist-wrap">
      <table className="an-hist">
        <thead>
          <tr>
            <th />
            {av.history.map((h) => (
              <th key={h.round} data-no-translate>{`R${h.round}`}</th>
            ))}
            <th>Σ</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((id) => (
            <tr key={id} className={cx(id === meId && 'me')}>
              <th data-no-translate>{name(id)}</th>
              {av.history.map((h) => {
                const a = h.answers[id];
                return (
                  <td key={h.round} className={cx(a?.diff === 0 && 'exact', a?.first && 'first')} data-no-translate>
                    {a ? a.points : '–'}
                  </td>
                );
              })}
              <td className="total" data-no-translate>
                {av.scores[id] ?? 0}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="an-hist-key">Gold: exact · ★ first exact</p>
    </div>
  );
}
