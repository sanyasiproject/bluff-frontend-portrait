// Nim rules: three felt pictures (one pile, how many, the last coin), the short lines, the lobby options and the controls
import { gameOpt, NIM_ONE_PILE_TAKE, type GameConfig } from '../../types';
import { MindRulesSheet, MiniPiles, RulePic } from '../mindkit/rules';

/** the short rules; the take limit and the last-coin rule follow the lobby options */
export function nimRuleLines(config?: GameConfig): string[] {
  const mine = config?.game === 'nim';
  const take = mine ? Number(gameOpt<number>(config, 'take')) || (gameOpt<number>(config, 'piles') === 1 ? NIM_ONE_PILE_TAKE : 0) : 0;
  const loses = mine && gameOpt<string>(config, 'last') === 'loses';
  return [
    'Two players take turns. On your turn, take coins from one pile only.',
    take > 0 ? `Take 1 to ${take} coins from that pile.` : 'Take as many coins as you like from that pile, even all of it.',
    "You can't skip a turn, and you must take at least one coin.",
    loses ? 'Whoever takes the last coin loses.' : 'Whoever takes the last coin wins.',
  ];
}

export const NIM_OPTIONS = [
  'Piles: 1 to 6 piles on the table.',
  'Pile size: Small is 1 to 7 coins a pile, Medium 1 to 12, Big 5 to 20.',
  'Take at most: Any number, or a limit of 2 to 5 coins a turn.',
  'With one pile: Small is 10 to 15 coins, Medium 15 to 25, Big 25 to 40, and Any means up to 3 a turn.',
  'Last coin: Wins (take it to win) or Loses (whoever takes it loses).',
];

export const NIM_CONTROLS = ['Tap a pile to pick it.', 'Choose how many with − and +, or tap a coin: it and every coin above it go.', 'Then tap Take.'];

/** Upright's sheet has no room settings: the usual game (last coin wins), the options below */
export function NimRules() {
  const loses = false;
  return (
    <MindRulesSheet
      pics={
        <>
          <RulePic title="1 · One pile" sub="Take from it only">
            <MiniPiles piles={[4, 6, 3]} picks={[0, 2, 0]} tags={[null, '−2', null]} />
          </RulePic>
          <RulePic title="2 · How many" sub="Any number, or up to the limit">
            <MiniPiles piles={[5, 2]} picks={[5, 0]} tags={['−5', null]} />
          </RulePic>
          <RulePic title={loses ? 'Last coin loses' : 'Last coin wins'} sub={loses ? 'Leave it for them' : 'Take it to win'}>
            <MiniPiles piles={[0, 1, 0]} cw={22} tags={[null, 'Last!', null]} />
          </RulePic>
        </>
      }
      lines={nimRuleLines()}
      formats={loses ? { teamLose: 'The team that takes the last coin loses.', koOut: "Take the last coin and you're out." } : { koWin: 'Take the last coin and you win the round.' }}
      options={NIM_OPTIONS}
      controls={NIM_CONTROLS}
    />
  );
}
