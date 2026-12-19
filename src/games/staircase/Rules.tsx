// Staircase Nim rules: three felt pictures (down one step, off from step 1, the last move), the short lines, the lobby options and the controls
import { MindRulesSheet, MiniStairs, RulePic } from '../mindkit/rules';

export const STAIRCASE_LINES = [
  'Coins sit on a staircase of 4 to 6 steps. Step 1 is the lowest.',
  'On your turn, pick a step with coins and move one or more of them down one step.',
  'Coins moved down from step 1 leave the stairs for the ground.',
  'Whoever makes the last move (all coins on the ground) wins.',
];

export const STAIRCASE_OPTIONS = ['Steps: 4, 5 or 6 steps.', 'Coins: Few is 1 to 4 coins a step, More is 2 to 7 coins a step.'];

export const STAIRCASE_CONTROLS = ['Tap a step with coins.', 'Choose how many with − and +, or tap a coin: it and every coin above it go.', 'Then tap Move.'];

export function StaircaseRules() {
  return (
    <MindRulesSheet
      pics={
        <>
          <RulePic title="1 · Down one step" sub="Step 3 to step 2">
            <MiniStairs steps={[1, 2, 3]} hot={2} pick={2} tag="−2" />
          </RulePic>
          <RulePic title="2 · Off the stairs" sub="From step 1 to the ground">
            <MiniStairs steps={[2, 0, 1]} ground={3} hot={0} pick={2} tag="−2" />
          </RulePic>
          <RulePic title="Last move wins" sub="All coins on the ground">
            <MiniStairs steps={[1, 0, 0]} ground={5} hot={0} pick={1} tag="Last!" />
          </RulePic>
        </>
      }
      lines={STAIRCASE_LINES}
      options={STAIRCASE_OPTIONS}
      controls={STAIRCASE_CONTROLS}
    />
  );
}
