import { SPRINT_FUEL_CAN, SPRINT_GRACE_MS } from '../../types';

/** Sadak Sprint's rules in short; shown in the lobby and as the How to play sheet */
export function SprintRules() {
  return (
    <ul className="ludo-rules">
      <li>🏎️ 2 to 4 players race the same road at the same time. The host picks a Short, Normal or Long race and a Normal or Busy road.</li>
      <li>👻 Cars never crash into each other: the others show as see-through ghosts. The number on each car is its place right now, the same as on the race map.</li>
      <li>🛣️ The road bends left and right, but the car follows it by itself: you only pick a lane.</li>
      <li>👆 Tap the left or right side of the road, or swipe, to move one lane. Arrow keys or A and D on a computer.</li>
      <li>{`💨 Hold Nitro (or Space) to go faster. It burns fuel: a glowing can gives ${SPRINT_FUEL_CAN} more.`}</li>
      <li>🚧 Cones and 🕳️ potholes slow you down hard. 🛢️ Oil slows you and spins you: no steering for a second.</li>
      <li>{`🏁 First over the line wins. Once someone finishes, the rest have ${SPRINT_GRACE_MS / 1000} seconds; then whoever got furthest places higher.`}</li>
    </ul>
  );
}
