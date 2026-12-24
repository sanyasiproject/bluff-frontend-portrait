// Bandar Aaya!'s rules for both apps: four little courtyards (a move, a monkey's step, a catch, the banana), then short sections in plain words
import type { ReactNode } from 'react';
import type { BandarKid, BandarMonkey } from '../../types';
import { BANDAR_COLORS } from './bits';
import { BandarYard } from './BandarYard';

const SIZE = 5;
const TREES = Array.from({ length: SIZE * SIZE }, (_, i) => i === 18);
const kid = (cell: number, mangoes = 0): BandarKid => ({ cell, mangoes, banana: true });
const monkey = (cell: number, pinned = 0): BandarMonkey => ({ cell, home: 0, pinned });
const around = (c: number) => new Map([-6, -5, -4, -1, 0, 1, 4, 5, 6].map((d, k) => [c + d, k] as [number, number]).filter(([x]) => !TREES[x]));

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="bn-rule-pic">
      <div className="bn-frame" aria-hidden>
        {children}
      </div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the rules as four little courtyards */
export function BandarRulePics() {
  const base = { size: SIZE, trees: TREES, gates: [] as number[], homes: [] as number[], colors: BANDAR_COLORS, marks: ['Y', 'R'], me: 0, small: true, label: 'Example courtyard' };
  return (
    <div className="bn-rule-pics">
      <Pic title="1 · Pick a move" sub="One of the 8 squares around you, or stay. Trees block">
        <BandarYard {...base} mangoes={[7]} kids={[kid(12)]} monkeys={[]} targets={around(12)} sel={7} />
      </Pic>
      <Pic title="2 · Monkeys step" sub="One straight step toward the nearest kid">
        <BandarYard {...base} mangoes={[]} kids={[kid(12)]} monkeys={[monkey(0)]} ghosts={[1]} />
      </Pic>
      <Pic title="3 · Caught!" sub="A monkey lands on you: it snatches up to 3 mangoes">
        <BandarYard {...base} mangoes={[]} kids={[kid(11, 4)]} monkeys={[monkey(13)]} targets={around(11)} sel={12} ghosts={[12]} danger />
      </Pic>
      <Pic title="4 · Banana" sub="Monkeys within 4 squares sit out 2 steps">
        <BandarYard {...base} mangoes={[]} kids={[kid(12)]} monkeys={[monkey(0, 2), monkey(24, 2)]} pinFrom={12} />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['🌳 The courtyard', ['A square yard of grass with tree trunks, a gate for each kid and monkey homes in the middle. Mangoes lie on the grass.']],
  ['👣 Each round', ['Everyone picks one of nine moves in secret (eight directions or stay) and locks in. Then all kids move at once.', 'Stand on a mango at the end of a round to pick it up. Two kids on one mango: nobody gets it.']],
  ['🐒 The monkeys', ['Each monkey takes one straight step (never diagonal) toward its nearest kid. Ties go to the kid with more mangoes, then the lower seat.', 'Two monkeys on one square squabble: all but one climb back home.']],
  ['😱 Caught', ['A monkey that reaches you (or that you walk into) snatches up to 3 mangoes, scatters them nearby and climbs home. You start again at your gate.']],
  ['🍌 Banana', ['Once a game, throw your banana with your move: every monkey within 4 squares of you sits out the next 2 steps.']],
  ['📈 More monkeys', ['Monkeys start one more than the players. One more joins after rounds 4, 8, 12 and 16, up to two per player.']],
  ['🏆 Winning', ['After 20 rounds the most mangoes wins. Equal mangoes share the place.']],
  ['👆 Controls', ['Tap a glowing square or an arrow to pick your move. Dashed rings show where every monkey would step if the others stay put.', 'Turn on the banana if you want to throw it, then tap Lock in before the clock runs out.']],
];

export function BandarRulesBody() {
  return (
    <div className="bn-rules">
      <BandarRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="bn-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
