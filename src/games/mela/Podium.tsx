import type { MelaView, RoomView } from '../../types';
import { TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';
import { PartyPodium } from '../dots/PartyPodium';
import { coinsText } from './geom';
import { MelaRecap } from './MelaPanel';

// Mela Maidan game over: most coins first (the server's places), leavers last; the fair as it ended beside the numbers

export function MelaPodium({ view, mv, colorOf, cols, rows, onDone }: { view: RoomView; mv: MelaView; colorOf: (id: string) => string; cols: number; rows: number; onDone: () => void }) {
  const order = mv.seats;
  const score = (id: string) => mv.scores[id] ?? 0;
  const gone = (id: string) => mv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const place = (id: string) => mv.places[id] ?? (gone(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  // 2v2: each player's own coins under their name, the team result over the recap
  const own = (id: string) => mv.ownScores?.[id] ?? score(id);
  const sub = (id: string) => (gone(id) ? `👋 Left · ${coinsText(own(id))}` : `🪙 ${coinsText(own(id))}`);
  const teamOf = (id: string) => (mv.teams?.[0].includes(id) ? 0 : 1);
  const tie = !!mv.teams && mv.teams.every((x) => x.some((id) => mv.winnerIds.includes(id)));
  const teamResult = !mv.teams || !mv.winnerIds.length ? '' : tie ? 'Tie' : `${TEAM_NAMES[teamOf(mv.winnerIds[0])]} wins`;
  const teamLine = mv.teamScores ? `${TEAM_MARKS[0]} ${mv.teamScores[0]} · ${TEAM_MARKS[1]} ${mv.teamScores[1]}` : '';
  const all = [...view.players, ...view.leftPlayers];
  const name = (id: string) => (id === view.meId ? 'You' : (all.find((p) => p.id === id)?.name ?? '?'));
  // the podium shows four places; a fifth player gets a line under it
  const fifth = ranking[4];
  return (
    <PartyPodium
      view={view}
      ranking={ranking}
      colorOf={colorOf}
      sub={sub}
      onDone={onDone}
      recap={
        <>
          {teamResult && !view.stopped && (
            <p className="ml-teamwin">
              <b>{teamResult}</b>
              <span>{teamLine}</span>
            </p>
          )}
          {fifth && (
            <p className="muted small ml-fifth">
              5️⃣ · <span data-no-translate>{name(fifth)}</span> · {sub(fifth)}
            </p>
          )}
          <MelaRecap av={mv} cols={cols} rows={rows} upright />
        </>
      }
    />
  );
}
