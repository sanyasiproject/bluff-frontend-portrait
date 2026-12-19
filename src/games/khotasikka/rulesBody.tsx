// Khota Sikka's rules (byte-identical in both apps): four small pictures, then short sections in plain words
import type { ReactNode } from 'react';
import { Balance } from './Balance';
import { Tray, type CoinLook } from './Tray';
import { KS_COLORS } from './logic';

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="ks-rule-pic">
      <div aria-hidden>{children}</div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

const coin = (c: number, x: Partial<CoinLook> = {}): CoinLook => ({ coin: c, off: true, aria: `Coin ${c}`, ...x });
const noop = () => {};

/** the rules as four little pictures */
export function KhotaRulePics() {
  return (
    <div className="ks-rule-pics">
      <Pic title="Forge one coin" sub="Three secret coins are yours. Make one heavy or light">
        <Tray label="Example tray" cols={3} onTap={noop} looks={[coin(1, { dealt: true }), coin(2, { dealt: true, mine: true, tag: '★▲' }), coin(3, { dealt: true }), coin(4), coin(5), coin(6)]} />
      </Pic>
      <Pic title="Weigh" sub="One notch toward each heavy fake, away from each light one">
        <Balance pans={[[1, 4], [7, 10]]} ask="tilt" reading={-1} result={null} label="Right pan down 1" swing="rule" />
      </Pic>
      <Pic title="Claim a fake" sub="Right +3 (+2 each if shared), wrong −1">
        <Tray label="Example claim" cols={3} onTap={noop} looks={[coin(7, { sel: true }), coin(8), coin(9, { fake: { color: KS_COLORS[1], dir: -1, caught: true }, tag: '▼' })]} />
      </Pic>
      <Pic title="Three pans (expert)" sub="Ask which pan is heaviest, or in the middle">
        <Balance pans={[[2], [5], [11]]} ask="heaviest" reading={null} result={[1]} label="Heaviest: pan B" swing="rule3" />
      </Pic>
    </div>
  );
}

export function KhotaRulesBody({ expert }: { expert?: string }) {
  const jug = expert === 'jugaad' || expert === 'both';
  const three = expert === 'scales' || expert === 'both';
  return (
    <div className="ks-rules">
      <p className="ks-rule-lead">Everyone forges one coin. One brass balance weighs them all. Catch the others' fakes and keep yours hidden.</p>
      <KhotaRulePics />
      <h4>🪙 Deal and forge</h4>
      <p>Each player gets 3 secret coin numbers: 12 coins with 2 or 3 players, 15 with 4 or 5. Pick one of yours and forge it heavy or light. Nobody else knows which.</p>
      <h4>⚖️ Weigh on your turn</h4>
      <p>Put 1 to 4 coins on each pan, the same number on both, and weigh. The needle tips one notch toward each heavy fake and one notch away from each light one, so two fakes can cancel out. Everyone sees the reading.</p>
      <h4>🙋 Claim window</h4>
      <p>After every weighing everyone has 8 seconds to name one coin heavy or light, or pass. Right: +3, or +2 each if several are right. Wrong: −1. A caught coin turns face up and stays off the pans.</p>
      <h4>🏁 The end</h4>
      <p>Weighings each: 4 with 2 players, 3 with 3 or 4, 2 with 5. The game ends when they run out or every fake is caught. Each fake never caught pays its forger +4. Most points wins; equal points share a place.</p>
      <h4>💡 Tips</h4>
      <ul>
        <li>Your own dealt coins are genuine, except your fake: use them as known good coins.</li>
        <li>Leaving your fake off every weighing tells the others it sits among the coins left off.</li>
        <li>Tap 📓 Notes to mark coins in your own private notebook.</li>
      </ul>
      <h4>{jug ? '🪄 Jugaad (on at this table)' : '🪄 Jugaad (expert option)'}</h4>
      <p>Arm your Jugaad once: the next weighing your fake is on reads it the other way. Nobody sees it until the end, and claims are still judged on the true weight.</p>
      <h4>{three ? '⚖️ Three pans (on at this table)' : '⚖️ Three pans (expert option)'}</h4>
      <p>Twice a game, instead of two pans, load three equal pans and ask which is heaviest or which is in the middle. It uses one of your weighings. Pans that weigh the same are named together; all three equal shows level.</p>
    </div>
  );
}
