import type { ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { Coin } from './coinArt';
import '../../styles/coinrow-coin.css';
import '../../styles/coinrow-ui.css';

/** a small row of coins: some lit (can take), some gone */
export function MiniRow({ row, lit = [], gone = [], max = 9 }: { row: number[]; lit?: number[]; gone?: number[]; max?: number }) {
  return (
    <div className="cnr-mini" aria-hidden>
      {row.map((v, i) => (
        <Coin key={i} value={v} max={max} className={cx(lit.includes(i) && 'on', gone.includes(i) && 'gone')} />
      ))}
    </div>
  );
}

/** a rule as a little picture and two lines */
export function RulePic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="cnr-rule-pic">
      {children}
      <figcaption>
        {title}
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

const ROW = [4, 9, 2, 7, 3, 8];

/** Coins in a Row's rules: three little rows, then the short lines, lobby options and controls; lobby, Rules page and How to play sheet */
export function CoinRowRules() {
  const [again] = useTapAgainToPlace();
  return (
    <div className="cnr-rules">
      <div className="cnr-rules-pics">
        <RulePic title="Take an end" sub="the 4 on the left or the 8 on the right">
          <MiniRow row={ROW} lit={[0, 5]} />
        </RulePic>
        <RulePic title="1 or 2 (lobby option)" sub="2 from the right: 3 + 8 = 11">
          <MiniRow row={ROW} lit={[4, 5]} />
        </RulePic>
        <RulePic title="Biggest total wins" sub="9 is open now for the next player">
          <MiniRow row={ROW} gone={[0]} lit={[1]} />
        </RulePic>
      </div>
      <ul className="ludo-rules">
        <li>🪙 The coins lie in one long row. Each coin shows its value.</li>
        <li>↔️ On your turn, take one coin from the left end or the right end.</li>
        <li>✌️ With Take 1 or 2, you may take 1 or 2 coins from one end.</li>
        <li>🔁 Turns go round the table until the row is empty.</li>
        <li>🏆 The biggest total wins. Equal totals share the place.</li>
      </ul>
      <section className="cnr-sec">
        <h4>Lobby options</h4>
        <p>Coins: 10, 14 or 18 coins in the row.</p>
        <p>Take: 1 coin a turn, or 1 or 2 coins from one end.</p>
        <p>Values: coins worth 1 to 9, or 1 to 20.</p>
      </section>
      <section className="cnr-sec">
        <h4>Controls</h4>
        <p>{again ? 'Tap a glowing end coin, then tap it again or press Take.' : 'Tap a glowing end coin, then press Take.'}</p>
        <p>With 1 or 2: tap the next coin too, or switch between 1 coin and 2 coins.</p>
        <p>Your total is the 💰 number on your chip.</p>
      </section>
    </div>
  );
}
