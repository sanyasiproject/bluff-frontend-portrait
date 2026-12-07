/** Sikka Line's rules in short; shown in the lobby and as the How to play sheet */
export function SikkaRules() {
  return (
    <ul className="ludo-rules">
      <li>🪙 Take turns dropping a coin into a column. It falls to the lowest free spot.</li>
      <li>🏆 Line up 4 (or 5) of your colour across, down or diagonally to win.</li>
      <li>🛡️ Block your rivals' lines.</li>
      <li>🤝 In Jodi, partners share a colour and take turns A, B, A, B.</li>
      <li>A full board is a draw with 2 players; with 3 or 4 the longest line wins.</li>
      <li>🔁 On Play again the last player starts.</li>
      <li>👆 Tap a column (or the arrow above it) to drop. Press and slide to pick, lift to drop.</li>
    </ul>
  );
}
