import { SPRINT_BOOST, SPRINT_CRUISE, SPRINT_FUEL_CAN, SPRINT_GAS, SPRINT_GRACE_MS, SPRINT_HZ, SPRINT_JUMP_STEPS, SPRINT_SHIELD_STEPS, SPRINT_TURBO_STEPS } from '../../types';
import { kmh } from './Parts';

/** Sadak Sprint's rules in short; shown in the lobby and as the How to play sheet */
export function SprintRules() {
  const sec = (steps: number) => steps / SPRINT_HZ;
  return (
    <ul className="ludo-rules">
      <li>🏎️ 2 to 4 players race the same straight road at the same time. The host picks the race (Normal or Super powers), its length and a Normal or Busy road.</li>
      <li>👻 Cars never crash into each other: the others show as see-through ghosts. The number on each car is its place right now, the same as on the race path above the road and in the small list in the corner.</li>
      <li>👆 Tap the left or right side of the road, or swipe, to move one lane. Arrow keys ← → or A and D on a computer.</li>
      <li>{`⏩ Your car drives at ${kmh(SPRINT_CRUISE)} km/h by itself. Hold Gas (or ↑ / W) and it keeps speeding up, to ${kmh(SPRINT_GAS)} km/h; let go and it slows back.`}</li>
      <li>🚧 Cones and 🕳️ potholes slow you down hard. 🛢️ Oil slows you and spins you: no steering, Gas or Nitro for a second.</li>
      <li>🛣️ Normal race: just dodge and use your Gas. No cans and no Nitro.</li>
      <li>⚡ Super powers race: drive over a can to take it.</li>
      <li>{`⛽ A Nitro can fills your tank by ${SPRINT_FUEL_CAN} at once. Hold 💨 Nitro (or Space) for ${kmh(SPRINT_BOOST)} km/h while the fuel lasts.`}</li>
      <li>🛡️ 🦘 🚀 Shield, Jump and Turbo wait on the Power button: tap it (or E) when you need it. You keep one at a time; a new can replaces it.</li>
      <li>{`🛡️ Shield: for ${sec(SPRINT_SHIELD_STEPS)} seconds your next cone, pothole or oil does nothing. 🦘 Jump: ${sec(SPRINT_JUMP_STEPS)} second in the air, over everything. 🚀 Turbo: ${kmh(SPRINT_BOOST)} km/h for ${sec(SPRINT_TURBO_STEPS)} seconds, no fuel needed.`}</li>
      <li>{`🏁 First over the line wins. Once someone finishes, the rest have ${SPRINT_GRACE_MS / 1000} seconds; then whoever got furthest places higher.`}</li>
    </ul>
  );
}
