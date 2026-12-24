// Goti Kood's rules: short steps, each with a small drawn board, then the style details; in the lobby and the How to play sheet
import '../../styles/goti-rules.css';
import { MiniBoard, type MiniBoardProps } from './RulesArt';

/** each step: a title, one short line and its drawing */
const STEPS: { title: string; text: string; board: MiniBoardProps }[] = [
  {
    title: '1 · Move',
    text: 'Slide a goti one square diagonally forward, dark squares only.',
    board: { cols: 4, rows: 3, label: 'A goti steps forward', pieces: [{ at: [2, 1], side: 'w', mark: 'go' }], dots: [[1, 0], [1, 2]], arrows: [{ from: [2, 1], to: [1, 0], tone: 'go' }, { from: [2, 1], to: [1, 2], tone: 'go' }] },
  },
  {
    title: '2 · Jump to take',
    text: 'Hop over a rival goti onto the empty square behind it. It’s yours.',
    board: { cols: 4, rows: 3, label: 'A jump takes a goti', pieces: [{ at: [2, 1], side: 'w', mark: 'cap' }, { at: [1, 2], side: 'b', mark: 'prey' }], arrows: [{ from: [2, 1], to: [0, 3], jump: true, tone: 'cap' }] },
  },
  {
    title: '3 · Keep jumping',
    text: 'Can you jump again from where you land? Go on. The whole chain is one move.',
    board: {
      cols: 5,
      rows: 5,
      label: 'Two jumps in one move',
      pieces: [{ at: [4, 1], side: 'w', mark: 'cap' }, { at: [3, 2], side: 'b', mark: 'prey' }, { at: [1, 2], side: 'b', mark: 'prey' }],
      arrows: [{ from: [4, 1], to: [2, 3], jump: true, tone: 'cap', n: 1 }, { from: [2, 3], to: [0, 1], jump: true, tone: 'cap', n: 2 }],
    },
  },
  {
    title: '4 · Crown a king',
    text: 'Reach the far row and your goti becomes a king 👑. Kings move backward too.',
    board: { cols: 4, rows: 3, label: 'A goti is crowned on the far row', farRow: true, pieces: [{ at: [1, 2], side: 'w', mark: 'faded' }, { at: [0, 1], side: 'w', king: true }], arrows: [{ from: [1, 2], to: [0, 1], tone: 'go' }] },
  },
  {
    title: '5 · Must capture',
    text: 'With Must capture on, a jump has to be taken. Orange gotis show who can.',
    board: {
      cols: 4,
      rows: 3,
      label: 'A capture must be taken',
      pieces: [{ at: [2, 1], side: 'w', mark: 'cap' }, { at: [1, 2], side: 'b', mark: 'prey' }],
      arrows: [{ from: [2, 1], to: [0, 3], jump: true, tone: 'cap' }, { from: [2, 1], to: [1, 0], tone: 'no' }],
    },
  },
  {
    title: '6 · Win',
    text: 'Take all their gotis, or leave them with no move.',
    board: { cols: 3, rows: 3, label: 'Black has no move left', pieces: [{ at: [0, 1], side: 'b', mark: 'stuck' }, { at: [1, 0], side: 'w' }, { at: [1, 2], side: 'w' }, { at: [2, 1], side: 'w' }] },
  },
];

/** Goti Kood's rules in short; shown in the lobby and as the How to play sheet */
export function GotiRules() {
  return (
    <div className="gt-rules">
      <ol className="gt-rule-steps">
        {STEPS.map((s) => (
          <li key={s.title} className="gt-rule-step">
            <MiniBoard {...s.board} />
            <span>
              <b>{s.title}</b>
              <small>{s.text}</small>
            </span>
          </li>
        ))}
      </ol>
      <ul className="ludo-rules">
        <li>2 players, White and Black. White moves first.</li>
        <li>Classic 8 × 8: men capture forward only, kings step one square. A man crowned mid-chain stops there.</li>
        <li>Russian 8 × 8: men also capture backward; kings fly along diagonals.</li>
        <li>International 10 × 10: 20 each, men capture backward, flying kings, and you must take the most pieces you can.</li>
        <li>🤝 Draw by agreement, the same position three times, or 40 moves each with only kings moving and no capture (International: 25).</li>
        <li>🔁 Host plays Random: on Play again the loser plays White.</li>
        <li>👆 Tap a glowing goti, then tap where it lands (tap each landing in a chain), or drag it.</li>
      </ul>
    </div>
  );
}
