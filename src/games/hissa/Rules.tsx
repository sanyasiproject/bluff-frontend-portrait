// Hissa rules: a small strip with a knife in it, then short lines (the cut follows the lobby option); lobby Help, Rules page and How to play
import '../../styles/hissa.css';
import { gameOpt, HISSA_GOODS, type GameConfig } from '../../types';

/** the short rules; free split or knives follows the lobby option */
export function hissaRuleLines(config?: GameConfig): string[] {
  const free = config?.game === 'hissa' && gameOpt<string>(config, 'split') === 'free';
  return [
    `🧺 Each round a new strip of market tiles comes out. A tile holds 1 to 3 baskets of one good (${HISSA_GOODS.map((g) => g.emoji).join(' ')}), or it is spoiled 🤢.`,
    free
      ? '🔪 The cutter sorts every tile into piles, one pile per player. Any tiles can go together.'
      : '🔪 The cutter drops knives into the gaps, one fewer than there are players, so the strip falls into one piece per player.',
    "👉 Then everyone else takes a piece, one at a time, starting on the cutter's left. The cutter keeps the last piece.",
    '🔁 The cutter changes every round, so everyone cuts the same number of times.',
    '🏆 Scores count all the baskets you hold: the most of a good scores 6, the next most 3. Equal baskets: each gets the full points. Each spoiled tile costs 2.',
    '⏱️ A cutter has 45 seconds. When time runs out, a simple cut is made for them.',
    '🎉 After the last round the most points wins. Equal points share the place.',
    '👋 A player who leaves keeps their baskets but takes no more pieces.',
  ];
}

/** setups by players */
const SETUP = ['2 players: 7 tiles, one knife, 6 rounds', '3 players: 9 tiles, two knives, 6 rounds', '4 players: 12 tiles, three knives, 4 rounds', '5 players: 15 tiles, four knives, 5 rounds'];

const CONTROLS = [
  'Knives: tap a gap to drop a knife there, tap it again to lift it, then tap Cut.',
  'Free split: pick a pile letter, tap tiles to put them in it, then tap Cut.',
  'Your pick: tap a glowing piece to see what it gives you, then tap Take.',
];

/** a 5-tile strip cut once: mango 2, chilli 1 | spoiled, mango 3, onion 1 */
function RulePic() {
  const tiles: [string, string, string][] = [
    ['🥭', '2', '#ffb74d'],
    ['🌶️', '1', '#ef5350'],
    ['🤢', '−2', '#4a3a2a'],
    ['🥭', '3', '#ffb74d'],
    ['🧅', '1', '#ce93d8'],
  ];
  return (
    <figure className="hs-rule-pic">
      <div className="hs-rule-strip" role="img" aria-label="A strip of five tiles cut once after the second tile">
        {tiles.map(([e, n, bg], i) => (
          <span key={i} className="hs-rule-bit">
            <span className="hs-rule-tile" style={{ background: bg, color: i === 2 ? '#f6e9c8' : '#1a1206' }}>
              <span aria-hidden>{e}</span>
              <b>{n}</b>
            </span>
            {i === 1 && (
              <span className="hs-rule-knife" aria-hidden>
                🔪
              </span>
            )}
          </span>
        ))}
      </div>
      <figcaption>
        One knife, two pieces
        <small>The other player picks first, so the cutter wants both halves to look fair</small>
      </figcaption>
    </figure>
  );
}

export function HissaRules({ config }: { config?: GameConfig }) {
  return (
    <div className="hs-rules">
      <RulePic />
      <ul>
        {hissaRuleLines(config).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <section className="hs-rules-sec">
        <h4>Setup</h4>
        {SETUP.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
      <section className="hs-rules-sec">
        <h4>Controls</h4>
        {CONTROLS.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
    </div>
  );
}
