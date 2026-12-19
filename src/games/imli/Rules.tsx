// Imli Daana rules: a small drawn ring (a sow, a toll, a capture), then short lines; lobby, Rules page and How to play sheet
import '../../styles/imli.css';
import { IMLI_SETUP } from '../../types';

/** the short rules */
export function imliRuleLines(): string[] {
  return [
    '🫘 One ring of pits holds every seed, and every pit is shared. Nobody owns a side.',
    '👆 On your turn pick up all the seeds of any pit that has some, and drop them one by one into the next pits clockwise.',
    '🪙 A pit with 5 seeds is full. A seed that reaches it goes to your bank instead (a toll), while you still hold more than one seed.',
    '🎯 Your last seed captures: if its pit held 1 to 4 seeds, you bank them all plus the last seed.',
    '💨 If the last seed lands on an empty pit or a full one, it is lost: with 2 players it goes to your rival, with more it goes into the kitty in the middle.',
    '🏺 The next player to capture also takes the whole kitty.',
    '⭕ A game ends when the ring is empty. Seeds left in the kitty are lost.',
    '🏆 A match is one game per player, each started by the next seat. Banks add up and the biggest total wins. With One game, the biggest bank wins.',
    '👋 A player who leaves keeps the seeds they banked but plays no more.',
  ];
}

/** ring sizes by players, for the rules */
export const imliSizes = (): string => [2, 3, 4, 5].map((n) => `${n} players: ${IMLI_SETUP[n][0]} pits, ${IMLI_SETUP[n][1]} seeds`).join(' · ');

const CONTROLS = ['Tap a pit to see the path of its seeds and where the last one lands.', 'Tap Sow to play it, or tap another pit.', 'Turn on Landing hints to see what every pit would bring you now.'];

/** a 7-pit ring drawn small: a sow of 3 from the top pit, a toll at a full pit, the last seed capturing */
function RulePic() {
  const n = 7;
  const pits = [3, 5, 0, 2, 2, 4, 2];
  const pos = (i: number) => ({ x: 50 + 34 * Math.sin((2 * Math.PI * i) / n), y: 50 - 34 * Math.cos((2 * Math.PI * i) / n) });
  return (
    <svg className="im-rule-pic" viewBox="0 0 100 100" aria-label="A sow of 3 seeds: one toll from the full pit, one seed dropped, the last seed captures a pit of 2">
      <rect x="1" y="1" width="98" height="98" rx="10" className="im-frame" />
      <rect x="5" y="5" width="90" height="90" rx="7" fill="#14452f" />
      <circle cx="50" cy="50" r="34" className="im-track" />
      {pits.map((v, i) => {
        const p = pos(i);
        const cls = i === 0 ? 'from' : i === 1 ? 'toll' : i === 3 ? 'cap' : i === 2 ? 'step' : '';
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`} className={`im-rp ${cls}`}>
            <circle r="9" />
            <text y="3.2">{v}</text>
          </g>
        );
      })}
      <text x="50" y="48" className="im-rp-note">3 seeds</text>
      <text x="50" y="57" className="im-rp-note">🪙 toll · 🎯 +3</text>
    </svg>
  );
}

export function ImliRules() {
  return (
    <div className="im-rules">
      <RulePic />
      <ul className="ludo-rules">
        {imliRuleLines().map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <p className="muted small">{imliSizes()}</p>
      <section className="im-rules-sec">
        <h4>Controls</h4>
        {CONTROLS.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
    </div>
  );
}
