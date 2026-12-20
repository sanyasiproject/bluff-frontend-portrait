import type { CSSProperties, ReactNode } from 'react';
import { PARTY_COLORS } from '../../types';
import { TapuBoard } from './Board';
import '../../styles/tapu.css';
import '../../styles/tapu-land.css';
import '../../styles/tapu-fx.css';
import '../../styles/tapu-ui.css';

/** a rule as a little island and two lines */
function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="tp-rule-pic">
      <div aria-hidden>{children}</div>
      <figcaption>
        {title}
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

const C = [PARTY_COLORS[1], PARTY_COLORS[0]];
const ALL = Array<boolean>(9).fill(true);
const around = new Set([0, 1, 2, 3, 5, 6, 7, 8]);

/** Tapu's rules: four little islands (step, sink, stuck, last one moving), then the short lines; lobby, Rules page and How to play sheet */
export function TapuRules() {
  return (
    <div className="tp-rules">
      <div className="tp-rules-pics" style={{ '--turn-col': C[0] } as CSSProperties}>
        <Pic title="1 · Step" sub="One square, any way">
          <TapuBoard mini size={3} tiles={ALL} pieces={[4]} colors={C} steps={around} mine={0} />
        </Pic>
        <Pic title="2 · Sink" sub="Any empty tile goes under">
          <TapuBoard mini size={3} tiles={ALL.map((_, i) => i !== 2)} pieces={[3]} colors={C} sinkable={new Set([0, 1, 4, 5, 6, 7, 8])} mode="sink" trail={{ seq: 1, from: 4, to: 3, sunk: 2, color: C[0] }} />
        </Pic>
        <Pic title="Stuck? Out" sub="No tile to step to">
          <TapuBoard mini size={3} tiles={ALL.map((_, i) => i === 4)} pieces={[4]} colors={C} moves={[0]} />
        </Pic>
        <Pic title="Last one moving" sub="wins the island">
          <TapuBoard mini size={3} tiles={ALL.map((_, i) => i !== 0 && i !== 6)} pieces={[4, -1]} colors={C} champ={0} />
        </Pic>
      </div>
      <ul className="ludo-rules">
        <li>🏝️ Everyone has one goti on an island of sand tiles (7 × 7 or 8 × 8) in the sea.</li>
        <li>👣 On your turn, step your goti one square in any direction onto a tile.</li>
        <li>🌊 Then sink one empty tile into the sea. The tile you just left counts.</li>
        <li>🚫 Gotis can't share a tile or cross the water.</li>
        <li>🪤 If you can't step at the start of your turn, you're out. Trap your rivals!</li>
        <li>🏆 The last one who can still move wins.</li>
        <li>👥 With 6 or more players the island is 2 tiles bigger each way.</li>
        <li>👆 Tap a tile with footprints to step, then tap any empty tile to sink it.</li>
        <li>👣 The number on each goti and chip is how many steps that player has right now.</li>
      </ul>
    </div>
  );
}
