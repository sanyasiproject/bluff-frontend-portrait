import type { CSSProperties } from 'react';
import { PARTY_COLORS } from '../../types';
import { RulePic } from '../coinrow/Rules';
import { DomBoard, type DomDir } from './DomBoard';
import { DOM_TURNS, DomL } from './DomL';
import { TEAM_SEAT_COLORS } from './domTeams';
import '../../styles/coinrow-ui.css';
import '../../styles/domineering.css';

const C = [PARTY_COLORS[0], PARTY_COLORS[1]];
const DIRS: DomDir[] = ['down', 'across'];
// 2 vs 2: team colours (blue, orange; darker for the second partner), partners (seats 1 & 3, 2 & 4) share a way
const C4 = [...TEAM_SEAT_COLORS];
const DIRS4: DomDir[] = ['down', 'across', 'down', 'across'];
const E = -1;
// an L each (seat 1's top right, seat 0's bottom right) beside a domino each
const L_CELLS = [E, 0, 1, 1, E, 0, 1, E, 1, 1, 0, 0, E, E, E, 0];
const L_LAID = [
  { seat: 0, cells: [1, 5] },
  { seat: 1, cells: [2, 3, 6] },
  { seat: 0, cells: [10, 11, 15] },
  { seat: 1, cells: [8, 9] },
];

const Mini = ({ cells, ghost, stuck }: { cells: number[]; ghost?: number; stuck?: number }) => (
  <DomBoard mini size={4} cells={cells} colors={C} dirs={DIRS} last={null} live={false} myDir="down" mySeat={0} ghost={ghost} stuck={stuck} />
);

/** Domineering's rules: little boards, then the short lines, 2 vs 2, L corners with their 4 turns, lobby options and controls; lobby, Rules page and How to play sheet */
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
        <RulePic title="Tap: a ghost" sub="then press Place">
          <Mini cells={[E, 0, E, E, E, 0, E, E, 1, 1, E, E, E, E, E, E]} ghost={10} />
        </RulePic>
        <RulePic title="No room? You lose" sub="Across can't fit one">
          <Mini cells={[0, 0, 1, 1, 0, 0, 1, 1, 0, 0, E, 0, 0, 0, E, 0]} stuck={1} />
        </RulePic>
        <RulePic title="2 vs 2" sub="🔵 down, 🟠 across">
          <DomBoard mini size={4} cells={[E, 0, E, 2, E, 0, E, 2, 1, 1, E, E, E, E, 3, 3]} colors={C4} dirs={DIRS4} last={null} live={false} myDir="down" mySeat={0} />
        </RulePic>
        <RulePic title="L corner" sub="3 squares, any way round">
          <DomBoard mini size={4} cells={L_CELLS} laid={L_LAID} colors={C} dirs={DIRS} last={null} live={false} myDir="down" mySeat={0} />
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
        <h4>L corners</h4>
        <div className="dmn-turns" aria-hidden>
          {DOM_TURNS.map((k) => (
            <span key={k} className="dmn-turn" style={{ '--dc': C[0] } as CSSProperties}>
              <i />
              <i />
              <i />
              <i />
              <DomL corner={k} />
            </span>
          ))}
        </div>
        <p>With + L corners on in the lobby, you may lay an L corner instead of your domino.</p>
        <p>An L corner covers 3 empty squares of a 2 × 2 box, turned any of the 4 ways.</p>
        <p>Both sides may lay L corners. Your domino still goes only your way.</p>
        <p>If you can't lay a domino or an L corner on your turn, you lose.</p>
        <p>Moves left counts dominoes and L corners.</p>
      </section>
      <section className="cnr-sec">
        <h4>Both ways</h4>
        <p>With Directions: Both ways in the lobby, everyone may lay a domino down ↕ or across ↔.</p>
        <p>Pick Down ↕ or Across ↔ by the board, then tap a square. No room either way on your turn? You lose.</p>
      </section>
      <section className="cnr-sec">
        <h4>Lobby options</h4>
        <p>Board: 6 × 6, 7 × 7 or 8 × 8 squares.</p>
        <p>Host lays: Random, Down (Down moves first) or Across. With Random, the last game's loser lays down on Play again.</p>
        <p>Directions: Own way (one side down ↕, the other across ↔) or Both ways (everyone may lay down or across).</p>
        <p>Pieces: Dominoes, or + L corners (lay an L corner instead of a domino).</p>
        <p>Teams: 2 vs 2 with 4 players.</p>
      </section>
      <section className="cnr-sec">
        <h4>Controls</h4>
        <p>Tap a square to see a ghost domino, then press Place to lay it.</p>
        <p>Tap again to place (beside Place): On lets a second tap on the ghost lay it too. This phone keeps your choice.</p>
        <p>With L corners on, pick Domino or L corner by the board; ⟳ Turn turns the L.</p>
        <p>Dark squares are ones your domino can no longer cover.</p>
        <p>Moves left counts the spots each player could still use.</p>
      </section>
    </div>
  );
}
