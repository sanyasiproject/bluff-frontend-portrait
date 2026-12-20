import { PARTY_COLORS } from '../../types';
import { MiniStand } from './Art';

const E = -1;
// 5 × 4 pictures, top row first: 0 is your colour, 1 a rival's
const DROP = [E, E, E, E, E, E, E, E, E, E, E, E, 0, E, E, 1, 0, 1, 0, E];
const LINE = [E, E, E, 0, E, E, E, 0, 1, E, E, 0, 1, 0, E, 0, 1, 0, 1, 1];
const BLOCK = [E, E, E, E, E, E, E, E, E, E, 0, E, E, E, E, 1, 1, 1, 0, E];
const JODI = [E, E, E, E, E, E, E, E, E, E, E, E, 0, 1, E, E, 0, 1, 0, 1];

const PICS = [
  { text: 'Pick a column: the coin drops to the lowest free hole', cells: DROP, ghost: { col: 2, color: 0, to: 7 }, rings: [[7, 'land']] as [number, 'land'][] },
  { text: 'Line up 4 across, down or diagonally', cells: LINE, win: [15, 11, 7, 3] },
  { text: "Block a rival's line before it's made", cells: BLOCK, rings: [[18, 'block']] as [number, 'block'][] },
  { text: 'Jodi: partners share a colour, turns go A, B, A, B', cells: JODI, tags: [[12, 'A'], [16, 'B'], [18, 'A']] as [number, string][] },
];

/** Sikka Line's rules: four small pictured steps, then the rest in short lines; shown in the lobby and as the How to play sheet */
export function SikkaRules() {
  return (
    <div className="sk-rules">
      <ol className="sk-rule-pics">
        {PICS.map((p, i) => (
          <li key={i} className="sk-rule-pic">
            <span className="sk-rule-step" aria-hidden>
              {i + 1}
            </span>
            <MiniStand id={`skr${i}`} cols={5} rows={4} cells={p.cells} palette={PARTY_COLORS} win={p.win} rings={p.rings} ghost={p.ghost} tags={p.tags} label={p.text} />
            <b>{p.text}</b>
          </li>
        ))}
      </ol>
      <ul className="ludo-rules">
        <li>🪙 Take turns dropping a coin into a column. It falls to the lowest free spot.</li>
        <li>🏆 Line up 4 (or 5) of your colour across, down or diagonally to win.</li>
        <li>🤝 In Jodi, partners share a colour and take turns A, B, A, B.</li>
        <li>A full board is a draw with 2 players; with 3 or more the longest line wins.</li>
        <li>🔁 On Play again the last player starts.</li>
        <li>👆 Tap a column to drop. Press and slide to pick, lift to drop.</li>
      </ul>
    </div>
  );
}
