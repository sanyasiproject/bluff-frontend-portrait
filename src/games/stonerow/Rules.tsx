import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { coinTier } from '../coinrow/coinArt';
import { RulePic } from '../coinrow/Rules';
import '../../styles/coinrow-ui.css';
import '../../styles/stonerow.css';

/** a small row of piles: the first `lit` bracketed, the first `gone` already taken */
function MiniPiles({ row, lit = 0, gone = 0 }: { row: number[]; lit?: number; gone?: number }) {
  return (
    <div className="stn-mini" aria-hidden>
      {row.map((v, i) => (
        <span key={i} className={cx('stn-mpile', i < gone && 'gone', i >= gone && i < gone + lit && 'lit')}>
          <i className={cx('stn-stack', `t-${coinTier(v, 9)}`)} style={{ '--v': v, '--step': '3px', '--pw': '22px' } as CSSProperties} />
          <b>{v}</b>
        </span>
      ))}
    </div>
  );
}

/** Row of Piles' rules: two little pile rows, then the short lines, lobby options and controls; lobby, Rules page and How to play sheet */
export function StoneRowRules() {
  const [again] = useTapAgainToPlace();
  return (
    <div className="stn-rules">
      <div className="cnr-rules-pics">
        <RulePic title="First turn: up to 2" sub="take the 5, or the 5 and the 8">
          <MiniPiles row={[5, 8, 3, 9, 6, 2]} lit={2} />
        </RulePic>
        <RulePic title="Took 2? Now up to 4" sub="twice the biggest take so far">
          <MiniPiles row={[5, 8, 3, 9, 6, 2]} gone={2} lit={4} />
        </RulePic>
      </div>
      <ul className="ludo-rules">
        <li>🪨 The piles stand in one row. Each pile shows how many coins it holds.</li>
        <li>👈 On your turn, take the first piles from the left: one pile, or more up to the limit.</li>
        <li>📈 The limit is twice the biggest take so far, so it starts at 2.</li>
        <li>🔁 Turns go round the table until every pile is taken.</li>
        <li>🏆 The most coins wins. Equal totals share the place.</li>
      </ul>
      <section className="cnr-sec">
        <h4>Lobby options</h4>
        <p>Piles: 8, 10 or 12 piles in the row.</p>
        <p>Values: piles of 1 to 9 coins, or 1 to 20.</p>
      </section>
      <section className="cnr-sec">
        <h4>Controls</h4>
        <p>
          {again
            ? 'Tap the pile with the number you want: that many piles from the left light up. Then press Take or tap it again.'
            : 'Tap the pile with the number you want: that many piles from the left light up. Then press Take.'}
        </p>
        <p>The glowing bracket under the piles shows how far you may take.</p>
      </section>
    </div>
  );
}
