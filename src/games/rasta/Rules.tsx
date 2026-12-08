import '../../styles/rasta-rules.css';
import { RastaArtSteps } from './RastaRulesArt';

/** Rasta Rok's rules: drawn steps, then how to build a wall; shown in the lobby and as the How to play sheet */
export function RastaRules() {
  return (
    <div className="rr-rules">
      <RastaArtSteps />
      <section className="rr-rules-how">
        <h4>Building a wall</h4>
        <p>
          <b>1</b>
          <span>Tap 🧱 Wall, then tap a groove between the slabs.</span>
        </p>
        <p>
          <b>2</b>
          <span>Tap the same spot again to turn it, or slide your finger to move it.</span>
        </p>
        <p>
          <b>3</b>
          <span>Green ✓ means it fits; red ✕ says why not. A +2 over a rival shows how much it slows them.</span>
        </p>
        <p>
          <b>4</b>
          <span>Tap ✓ Place.</span>
        </p>
      </section>
      <p className="rr-rules-note">With 2 players you have 10 walls each, with 4 players 5. Dots on the courtyard show your shortest way across.</p>
    </div>
  );
}
