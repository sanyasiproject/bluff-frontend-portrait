// Grundy Split rules: three felt pictures (a split, no equal halves, no split left), the short lines, the lobby options and the controls
import { MindRulesSheet, MiniPiles, RulePic } from '../mindkit/rules';

export const GRUNDY_LINES = [
  'The game starts with one pile of coins (or 2 or 3 piles).',
  'On your turn, split one pile into two piles of different sizes.',
  'Equal halves are not allowed: 6 can become 1 + 5 or 2 + 4, never 3 + 3.',
  "Piles of 1 or 2 can't be split. If no pile can be split on your turn, you lose.",
];

export const GRUNDY_OPTIONS = ['Start: One pile, or 2 or 3 piles.', 'Coins: Few is 8 to 12 coins, Medium 12 to 18, Many 18 to 25.'];

export const GRUNDY_CONTROLS = ['Tap a pile of 3 or more coins.', 'Move the split point with − and +: the pile shows how it will part.', 'Then tap Split.'];

export function GrundyRules() {
  return (
    <MindRulesSheet
      pics={
        <>
          <RulePic title="1 · Split" sub="7 becomes 2 + 5">
            <MiniPiles piles={[2, 5]} tags={['✂', null]} />
          </RulePic>
          <RulePic title="No equal halves" sub="6 can't be 3 + 3">
            <MiniPiles piles={[3, 3]} dim={[0, 1]} tags={['✕', '✕']} />
          </RulePic>
          <RulePic title="No split left?" sub="Only 1s and 2s: you lose">
            <MiniPiles piles={[1, 2, 1, 2]} dim={[0, 1, 2, 3]} />
          </RulePic>
        </>
      }
      lines={GRUNDY_LINES}
      formats={{ teamLose: "The team that can't split on its turn loses.", koWin: 'Make the last split and you win the round.' }}
      options={GRUNDY_OPTIONS}
      controls={GRUNDY_CONTROLS}
    />
  );
}
