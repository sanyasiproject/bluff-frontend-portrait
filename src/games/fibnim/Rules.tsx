// Fibonacci Nim rules: three felt pictures (first take, twice the last, the last coin), the short lines, the lobby option and the controls
import { MindRulesSheet, MiniPiles, RulePic } from '../mindkit/rules';

export const FIBNIM_LINES = [
  'There is one pile of coins. Two players take turns.',
  'The first take can be any number, but not the whole pile.',
  'After that, take at least 1 and at most twice what the other player just took.',
  'Whoever takes the last coin wins.',
];

export const FIBNIM_OPTIONS = ['Coins: Few is 15 to 25 coins, Medium 25 to 40, Many 40 to 60.'];

export const FIBNIM_CONTROLS = ['The felt shows the last take and the most you may take now.', 'Choose how many with − and +, or tap a coin: it and every coin above it go.', 'Then tap Take.'];

export function FibNimRules() {
  return (
    <MindRulesSheet
      formats={{ koWin: 'Take the last coin and you win the round.' }}
      pics={
        <>
          <RulePic title="1 · First take" sub="Anything but the whole pile">
            <MiniPiles piles={[9]} picks={[3]} tags={['−3']} />
          </RulePic>
          <RulePic title="2 · Up to twice" sub="They took 3, so up to 6">
            <MiniPiles piles={[6]} picks={[6]} tags={['≤ 6']} />
          </RulePic>
          <RulePic title="Last coin wins" sub="Take it to win">
            <MiniPiles piles={[2]} cw={22} picks={[2]} tags={['Last!']} />
          </RulePic>
        </>
      }
      lines={FIBNIM_LINES}
      options={FIBNIM_OPTIONS}
      controls={FIBNIM_CONTROLS}
    />
  );
}
