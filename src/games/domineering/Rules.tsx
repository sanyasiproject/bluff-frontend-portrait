import { PARTY_COLORS } from '../../types';
import { RulePic } from '../coinrow/Rules';
import { DomBoard, type DomDir } from './DomBoard';
import { TEAM_SEAT_COLORS } from './domTeams';
import '../../styles/coinrow-ui.css';
import '../../styles/domineering.css';

const C = [PARTY_COLORS[0], PARTY_COLORS[1]];
const DIRS: DomDir[] = ['down', 'across'];
// 2 vs 2: team colours (blue, orange; darker for the second partner), partners (seats 1 & 3, 2 & 4) share a way
const C4 = [...TEAM_SEAT_COLORS];
const DIRS4: DomDir[] = ['down', 'across', 'down', 'across'];
const E = -1;

const Mini = ({ cells, ghost, stuck }: { cells: number[]; ghost?: number; stuck?: number }) => (
  <DomBoard mini size={4} cells={cells} colors={C} dirs={DIRS} last={null} live={false} myDir="down" mySeat={0} ghost={ghost} stuck={stuck} />
);

/** Domineering's rules: little boards, then the short lines, 2 vs 2, lobby options and controls; lobby, Rules page and How to play sheet */
export function DomineeringRules() {
  return (
    <div className="dmn-rules">
      <div className="dmn-rules-pics">
        <RulePic title="Down ↕" sub="stands up and down">
          <Mini cells={[E, 0, E, E, E, 0, E, E, E, E, E, E, E, E, E, E]} />
        </RulePic>
        <RulePic title="Across ↔" sub="lies left to right">
          <Mini cells={[E, 0, E, E, E, 0, E, E, 1, 1, E, E, E, E, E, E]} />
        </RulePic>
        <RulePic title="Tap: a ghost" sub="tap again to lay it">
          <Mini cells={[E, 0, E, E, E, 0, E, E, 1, 1, E, E, E, E, E, E]} ghost={10} />
        </RulePic>
        <RulePic title="No room? You lose" sub="Across can't fit one">
          <Mini cells={[0, 0, 1, 1, 0, 0, 1, 1, 0, 0, E, 0, 0, 0, E, 0]} stuck={1} />
        </RulePic>
        <RulePic title="2 vs 2" sub="🔵 down, 🟠 across">
          <DomBoard mini size={4} cells={[E, 0, E, 2, E, 0, E, 2, 1, 1, E, E, E, E, 3, 3]} colors={C4} dirs={DIRS4} last={null} live={false} myDir="down" mySeat={0} />
        </RulePic>
      </div>
      <ul className="ludo-rules">
        <li>🟦 Two players share a square board. One lays dominoes down (standing up), the other across (lying flat).</li>
        <li>🧩 A domino covers two empty squares side by side, in your own direction only.</li>
        <li>↕ Down moves first, then you take turns.</li>
        <li>🚫 If there is no room for your domino on your turn, you lose.</li>
        <li>🏆 So the player who lays the last domino that fits wins.</li>
      </ul>
      <section className="cnr-sec">
        <h4>4 players: 2 vs 2</h4>
        <p>Play with 2 players, or 4 in 2 vs 2 (Teams on in the lobby).</p>
        <p>Partners sit opposite, 🔵 against 🟠. Both partners lay the same way: one team down ↕, the other across ↔.</p>
        <p>Turns go 🔵, 🟠, 🔵, 🟠, so partners take turns in turn.</p>
        <p>If a player has no room on their turn, their team loses and both partners of the other team win.</p>
        <p>If someone leaves, their partner plays on alone.</p>
      </section>
      <section className="cnr-sec">
        <h4>Lobby options</h4>
        <p>Board: 6 × 6, 7 × 7 or 8 × 8 squares.</p>
        <p>Host lays: Random, Down (Down moves first) or Across. With Random, the last game's loser lays down on Play again.</p>
        <p>Teams: 2 vs 2 with 4 players.</p>
      </section>
      <section className="cnr-sec">
        <h4>Controls</h4>
        <p>Tap a square to see a ghost domino your way, then tap it again or press Place.</p>
        <p>Dark squares are ones your domino can no longer cover.</p>
        <p>Moves left counts the spots each player could still use.</p>
      </section>
    </div>
  );
}
