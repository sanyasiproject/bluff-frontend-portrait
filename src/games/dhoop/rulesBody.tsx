// Dhoop Chhaon's rules (byte-identical in Upright): a little park in the evening, the rules, then the controls; lobby Help, Rules page and How to play
import { DhoopBoard } from './Board';

export const DHOOP_RULES = [
  '☀️ A solar park, 7 × 7 (8 × 8 with 4 or 5 players). Everyone starts with an array (height 2) and a pole (height 0), and 4 sunshine.',
  '📍 Pieces grow one step at a time: pole 0, panel 1, array 2, tower 3.',
  '🤫 Each phase everyone secretly plans up to 2 actions on different cells, then locks in. Actions are paid from your sunshine.',
  '🌱 Plant a pole on an empty cell within 2 steps of one of your pieces. It costs 1 sunshine for each pole you already have.',
  '⬆️ Grow your piece one step. Panel 1, array 3, tower 7, plus 1 for each piece you already have at that height.',
  '💰 Sell a tower for 4 sunshine: it scores the tariff (20 at the start), 2 more on a centre cell. Every sale in a phase scores the same tariff, then it drops 1 for each sale.',
  '🌗 After the actions, every piece earns sunshine equal to its height, unless it is in shade. A piece shades as many cells as it is tall, and only pieces no taller than it.',
  '🧭 Shadows fall west in the morning, north at noon and east in the evening. 4 days of 3 phases make 12 phases.',
  '⚔️ Two players planting on the same cell: nobody plants there and both get their sunshine back.',
  '🏆 At sunset every 3 leftover sunshine scores 1 point. Points from sales plus that: the most points wins; equal scores share the place.',
  '⏱ 20 seconds a phase. If you have not locked in by then, a simple move is made for you. A player who leaves scores no more.',
];

export const DHOOP_CONTROLS = [
  'Tap an empty cell to plant, your piece to grow it, your tower to sell it. Tap it again to take it back.',
  'The dock shows what your plan costs, the sunshine you would earn and who shades you. Then Lock in (or Lock in a wait).',
  'Dark cells are in shade this phase. The sun badge on the frame shows where the sun is.',
];

const N = 5;
const at = (r: number, c: number) => r * N + c;
const owner = Array.from({ length: N * N }, () => -1);
const height = Array.from({ length: N * N }, () => 0);
// evening: the red tower at B3 shades the blue panel at C3 and the blue array at D3
for (const [r, c, o, h] of [[2, 1, 0, 3], [2, 2, 1, 1], [2, 3, 1, 2], [4, 1, 0, 0], [0, 3, 1, 3]] as const) {
  owner[at(r, c)] = o;
  height[at(r, c)] = h;
}
const PIC = { owner, height };

export function DhoopRulesBody() {
  return (
    <div className="dh-rules">
      <figure className="dh-rules-pic">
        <DhoopBoard size={N} shown={PIC} real={PIC} phase={2} names={(s) => (s === 0 ? 'Red' : 'Blue')} mySeat={-1} label="Evening: the red tower shades the blue panel and array east of it" />
        <figcaption>Evening: the red tower (3) shades the two blue pieces east of it. They earn nothing this phase.</figcaption>
      </figure>
      <ul>
        {DHOOP_RULES.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <h5>Controls</h5>
      {DHOOP_CONTROLS.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}
