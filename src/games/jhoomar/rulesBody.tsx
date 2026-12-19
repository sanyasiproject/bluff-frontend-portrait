// Jhoomar's rules for both apps: five little chandeliers (your threads, a good haul, losing your own, a quiet snip, the end), then short sections
import type { ReactNode } from 'react';
import { jhoomarFalls, type JhoomarBead, type JhoomarThread } from '../../types';
import { JhoomarBoard } from './JhoomarBoard';

// a 4 x 3 chandelier: me (red) and blue, two gold beads
const OWNERS = [1, 0, 0, 1, 1, -1, 1, 0, 0, 1, -1, 1];
const PAIRS: [number, number][] = [[-1, 0], [-1, 2], [-1, 3], [0, 4], [4, 8], [1, 2], [1, 5], [5, 9], [2, 6], [6, 10], [3, 7], [7, 11], [10, 11]];
const BEADS: JhoomarBead[] = OWNERS.map((owner, cell) => ({ cell, owner, alive: true }));
const THREADS: JhoomarThread[] = PAIRS.map(([a, b]) => ({ a, b, alive: true }));
const MINE = new Set([1, 5, 6, 8, 10, 11, 4]);
const names = (s: number) => (s === 0 ? 'your' : s === 1 ? 'Blue' : 'a');

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="jm-rule-pic">
      <div aria-hidden>{children}</div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the chandelier with thread k picked: what would fall is dashed */
function Picked({ k }: { k: number }) {
  return <JhoomarBoard cols={4} rows={3} beads={BEADS} threads={THREADS} mySeat={0} legal={MINE} sel={k} ghost={new Set(jhoomarFalls(BEADS, THREADS, k))} nameOfSeat={names} label="Example chandelier" />;
}

/** later in a game: some threads cut, the beads below them gone */
function Later() {
  const threads = THREADS.map((t, k) => ({ ...t, alive: ![6, 7, 4].includes(k) }));
  const beads = BEADS.map((b, i) => ({ ...b, alive: ![5, 9, 8].includes(i) }));
  return <JhoomarBoard cols={4} rows={3} beads={beads} threads={threads} mySeat={0} nameOfSeat={names} label="Example chandelier" />;
}

/** the rules as five little chandeliers */
export function JhoomarRulePics() {
  return (
    <div className="jm-rule-pics">
      <Pic title="1 · Your threads" sub="You may snip a thread that touches one of your beads: they glow">
        <JhoomarBoard cols={4} rows={3} beads={BEADS} threads={THREADS} mySeat={0} legal={MINE} nameOfSeat={names} label="Example chandelier" />
      </Pic>
      <Pic title="2 · A good haul" sub="The gold and blue beads below fall: +2 and +1 for you">
        <Picked k={6} />
      </Pic>
      <Pic title="3 · Careful" sub="This snip drops your own bead: it is lost">
        <Picked k={4} />
      </Pic>
      <Pic title="4 · A quiet snip" sub="Still held by another thread: nothing falls">
        <Picked k={8} />
      </Pic>
      <Pic title="5 · The end" sub="Your basket, plus 1 for each of your beads still hanging">
        <Later />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['📿 The chandelier', ["Beads in every player's colour and a few gold beads hang from the ceiling bar on silk threads. Each colour has its own mark inside the bead, and your beads have a white ring."]],
  ['✂️ Your turn', ['Snip one thread that touches one of your beads. You must snip if you can; a player with no thread to snip is skipped.']],
  ['⬇️ What falls', ['Every bead no longer joined to the ceiling falls. Rival beads that fall on your snip go to your basket: +1 each, gold +2. Your own fallen beads are lost.']],
  ['🏁 The end', ['The game ends when the snips run out (8 each at 2 players, 7 at 3, 6 at 4 or 5) or nobody can snip.', 'Score: your basket plus 1 for each of your beads still hanging. Most points wins; equal points share the place.']],
  ['⚔️ Last cut (2 players)', ["An option for two players: no snip limit, every cut scores +1 and hanging beads score nothing. If you can't snip on your turn you lose: the last cut wins."]],
  ['🧠 Tips', ['A bead held by two threads is safe from one snip. Quiet snips that drop nothing keep your big cuts for later. Only players hanging beside you can hurt you.']],
  ['👆 Controls', ['Tap a glowing thread to see what would fall (dashed beads). Press Snip to cut it, or tap it again if "Tap again to place" is on.']],
];

export function JhoomarRulesBody() {
  return (
    <div className="jm-rules">
      <JhoomarRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="jm-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
