import { OFFER_UI } from '../../fun/offerText';
import { useExtraCost } from '../../fun/prices';
import { useOffline } from '../../offline/context';
import { DARTS_TURN_CHOICES } from '../../types';

/** Darts' rules in short; shown in the lobby and as the How to play sheet */
export function DartsRules() {
  // only while it is on sale
  const sold = useExtraCost('rethrow').price > 0;
  const offline = useOffline() !== null;
  const choices = DARTS_TURN_CHOICES.join(', ').replace(/, (\d)$/, ' or $1');
  return (
    <ul className="ludo-rules">
      <li>2–8 players. Everyone starts at 301 (or 501, host's choice) and counts down to exactly 0.</li>
      <li>{`🎯 The host picks ${choices} darts a turn. A line sweeps up and down: tap to stop it at the height you want. Then a line sweeps left and right: tap again and the dart flies where they cross.`}</li>
      <li>The board scores like a real one: the number you hit, ×2 in the outer double ring, ×3 in the thin treble ring, 25 for the outer bull, 50 for the bull.</li>
      <li>💥 Bust: go below 0 and that turn's darts don't count; your turn ends.</li>
      <li>⚖️ Fair turns: everyone throws once a round, always starting from the same player. Hit 0 and you wait while the rest finish the round, so everyone gets the same number of turns.</li>
      <li>🎯 Bull-off: when two or more players hit 0 in the same round, each throws one dart at the bull. Closest to the centre places higher; an exact tie throws again.</li>
      <li>Land exactly on 0 to finish. Play goes on until every place is decided.</li>
      <li>🔥 With 3 darts a turn, 180 (three treble 20s) gets the big cheer.</li>
      <li>⏰ With the turn timer on, time up throws for you. Leaving mid-game counts as a loss.</li>
      {sold && !offline && <li>{`🎯 ${OFFER_UI.rules.rethrow}.`}</li>}
    </ul>
  );
}
