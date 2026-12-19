import { RulePic } from '../coinrow/Rules';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { ChompBar } from './ChompBar';
import '../../styles/coinrow-ui.css';
import '../../styles/chomp.css';

/** a still bar for the rules */
const Mini = ({ widths, shade, poisoned }: { widths: number[]; shade?: [number, number]; poisoned?: boolean }) => (
  <ChompBar mini rows={4} cols={5} widths={widths} last={null} live={false} myColor="#ff5252" poisoned={!!poisoned} shade={shade} />
);

/** Chomp's rules: four little bars, then the short lines, the lobby option and controls; lobby, Rules page and How to play sheet */
export function ChompRules() {
  const [again] = useTapAgainToPlace();
  return (
    <div className="chp-rules">
      <div className="chp-rules-pics">
        <RulePic title="1 · Pick a square" sub="the shaded ones get eaten">
          <Mini widths={[5, 5, 5, 5]} shade={[1, 2]} />
        </RulePic>
        <RulePic title="2 · Bite" sub="right and below are gone">
          <Mini widths={[5, 2, 2, 2]} />
        </RulePic>
        <RulePic title="Poison last" sub="nobody may eat it early">
          <Mini widths={[1, 0, 0, 0]} />
        </RulePic>
        <RulePic title="Eat it, lose" sub="the others share 1st">
          <Mini widths={[0, 0, 0, 0]} poisoned />
        </RulePic>
      </div>
      <ul className="ludo-rules">
        <li>🍫 The bar has rows and columns of chocolate squares. The top left square is poison.</li>
        <li>😋 On your turn, pick any square that is left. You eat it and every square to its right and below it.</li>
        <li>🚫 You can't eat the poison while other squares are left.</li>
        <li>☠️ When only the poison is left, the player to move has to eat it.</li>
        <li>🏆 Whoever eats the poison loses. Everyone else shares 1st place.</li>
      </ul>
      <section className="cnr-sec">
        <h4>Lobby options</h4>
        <p>Bar: 4 × 5, 5 × 6, 6 × 7 or 7 × 8 squares (rows × columns).</p>
      </section>
      <section className="cnr-sec">
        <h4>Controls</h4>
        <p>{again ? 'Tap a square to see the bite shaded, then tap it again or press Eat.' : 'Tap a square to see the bite shaded, then press Eat.'}</p>
        <p>Your chip says when you eat: now, next, or your place in the queue.</p>
      </section>
    </div>
  );
}
