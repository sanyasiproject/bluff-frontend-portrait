import { lazy, Suspense } from 'react';

const NavaHowTo = lazy(() => import('./NavaHowTo').then((m) => ({ default: m.NavaHowTo })));

/** Navakankari's rules: drawn steps first, then the short list; shown in the lobby and as the How to play sheet */
export function NavaRules() {
  return (
    <div className="nv-rules-wrap">
      <Suspense fallback={<div className="nv-howto-wait" />}>
        <NavaHowTo flying />
      </Suspense>
      <ul className="ludo-rules">
        <li>⭕ 2 players, 9 gotis each, on 24 points of three nested squares.</li>
        <li>📍 Place your 9 gotis one at a time on the empty points.</li>
        <li>✨ Three of yours in a straight line is a line of three: take one of your rival's gotis.</li>
        <li>🛡️ You can't take a goti that is in a line of three, unless all of theirs are.</li>
        <li>➡️ Once all are placed, slide a goti along a line to the next empty point.</li>
        <li>✈️ With only 3 left you may fly to any empty point (if Flying is on).</li>
        <li>🔥 Two lines at once: with Take 2 you take two gotis.</li>
        <li>🏆 Bring your rival down to 2 gotis or leave them no move to win.</li>
        <li>🤝 50 moves with nothing taken, or the same position three times, is a draw.</li>
        <li>🔁 On Play again the loser starts.</li>
        <li>👆 Tap a glowing point to place. To move, tap a glowing goti, then a glowing point (or drag it).</li>
        <li>🔴 After a line of three, tap a red wobbling goti to take it.</li>
      </ul>
    </div>
  );
}
