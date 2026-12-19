import { AainaRulePics } from './RulePics';
import '../../styles/aaina.css';
import '../../styles/aaina-rules.css';

/** Aaina Mahal's rules: three small drawings (a beam bouncing, a push, the blocked way back), then the short lines; lobby, Rules page and How to play sheet */
export function AainaRules() {
  return (
    <div className="aa-rules">
      <AainaRulePics />
      <ul className="ludo-rules">
        <li>🪔 Every player has a lamp just outside the palace floor. Its beam goes straight and turns at every mirror.</li>
        <li>🖼️ Murals worth 1, 2 or 3 points hang round the edge.</li>
        <li>🔄 On your turn you may flip the spare mirror first. A plain tile can't flip.</li>
        <li>➡️ Then push it into row or column 2, 4 or 6 from any side. The line moves one tile and the tile pushed out becomes the next spare.</li>
        <li>🚫 You can't push in at the far end of the line just pushed. That would undo it.</li>
        <li>✨ After every push, each beam that ends on a mural scores its points for that lamp's player. Every beam moves, so a push can score for others too.</li>
        <li>🏆 The game lasts 6, 8 or 10 rounds (the host picks), one push each per round. The most points wins.</li>
        <li>👋 A player who leaves keeps their lamp lit, but it scores no more.</li>
        <li>👆 Tap a gold arrow to see where every beam would go and who would score; tap another to change your mind.</li>
        <li>🔁 Tap Flip to turn the spare mirror, then Push to play it.</li>
      </ul>
    </div>
  );
}
