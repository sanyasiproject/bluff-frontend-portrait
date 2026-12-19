// Wythoff rules: three felt pictures (one pile, the same from both, the last coin), the short lines, the lobby option and the controls
import { MindRulesSheet, MiniPiles, RulePic } from '../mindkit/rules';

export const WYTHOFF_LINES = [
  'There are two piles of coins: pile A and pile B.',
  'On your turn, take any number of coins from one pile, or the same number from both piles at once.',
  'You must take at least one coin. Whoever takes the last coin wins.',
];

export const WYTHOFF_OPTIONS = ['Pile size: Small is up to 10 coins a pile, Medium up to 16, Big up to 25.'];

export const WYTHOFF_CONTROLS = ['Tap pile A or pile B, or the Both button between them.', 'Choose how many with − and +, or tap a coin: it and every coin above it go.', 'Then tap Take.'];

export function WythoffRules() {
  return (
    <MindRulesSheet
      formats={{ koWin: 'Take the last coin and you win the round.' }}
      pics={
        <>
          <RulePic title="1 · One pile" sub="Any number from it">
            <MiniPiles piles={[5, 3]} picks={[3, 0]} tags={['−3', null]} />
          </RulePic>
          <RulePic title="2 · Or both" sub="The same number from each">
            <MiniPiles piles={[5, 3]} picks={[2, 2]} tags={['−2', '−2']} />
          </RulePic>
          <RulePic title="Last coin wins" sub="Take it to win">
            <MiniPiles piles={[0, 1]} cw={22} tags={[null, 'Last!']} />
          </RulePic>
        </>
      }
      lines={WYTHOFF_LINES}
      options={WYTHOFF_OPTIONS}
      controls={WYTHOFF_CONTROLS}
    />
  );
}
