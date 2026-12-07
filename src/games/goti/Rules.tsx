/** Goti Kood's rules in short; shown in the lobby and as the How to play sheet */
export function GotiRules() {
  return (
    <ul className="ludo-rules">
      <li>2 players, White and Black. White moves first.</li>
      <li>⬛ Move your gotis diagonally forward on the dark squares, one square at a time.</li>
      <li>🦘 Jump over a rival's goti to capture it, and keep jumping if you can. A chain of jumps is one move.</li>
      <li>👑 Reach the far side to crown a king.</li>
      <li>Classic 8 × 8: men capture forward only, kings step one square. A man crowned mid-chain stops there.</li>
      <li>Russian 8 × 8: men also capture backward; kings fly along diagonals.</li>
      <li>International 10 × 10: 20 each, men capture backward, flying kings, and you must take the most pieces you can.</li>
      <li>⚠️ Must capture: Yes means a capture must be taken. The glowing orange gotis can capture.</li>
      <li>🚫 You lose when you can't move.</li>
      <li>🤝 Draw by agreement, the same position three times, or 40 moves each with no capture (International: 25).</li>
      <li>🔁 Host plays Random: on Play again the loser plays White.</li>
      <li>👆 Tap a glowing goti, then tap where it lands (tap each landing in a chain), or drag it.</li>
    </ul>
  );
}
