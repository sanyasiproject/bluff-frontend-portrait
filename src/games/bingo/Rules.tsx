import '../../styles/bingo-rules.css';
import type { ReactNode } from 'react';
import { ArtArrange, ArtCall, ArtEvery, ArtLines } from './RulesArt';

// Bingo's rules: four illustrated steps, then the fine print; shown in the lobby and as the How to play sheet

const STEPS: [ReactNode, string, string][] = [
  [<ArtArrange key="a" />, 'Arrange 1 to 25 on your grid', 'Tap a cell for the next number, tap again to take it back, or Auto-fill. Nobody else sees your grid.'],
  [<ArtCall key="c" />, 'Take turns calling a number', 'On your turn, tap any number on your grid that is not crossed yet.'],
  [<ArtEvery key="e" />, 'Called numbers mark every grid', "The same number is crossed on everyone's grid, wherever they put it."],
  [<ArtLines key="l" />, '5 lines lights B-I-N-G-O and wins', 'Each full row, column or diagonal lights one letter. Light all 5 first to win.'],
];

export function BingoRules() {
  return (
    <div className="bg-rules">
      <ol className="bg-rule-steps">
        {STEPS.map(([art, title, body], i) => (
          <li key={title} className="bg-rule-step">
            <span className="bg-rule-no" aria-hidden>
              {i + 1}
            </span>
            {art}
            <b>{title}</b>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <ul className="bg-rule-more">
        <li>Each turn has a timer. If it runs out, a number is called for you.</li>
        <li>If two get BINGO on the same call, the caller wins, else the next one after the caller.</li>
      </ul>
    </div>
  );
}
