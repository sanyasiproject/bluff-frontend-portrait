// Raat Bazaar's rules for both apps: four little markets (send a runner, open a stall, a split, a setup stall), then short sections
import type { ReactNode } from 'react';
import type { RaatNode, RaatRunner, RaatStall } from '../../types';
import { MarketBoard } from './MarketBoard';

const NODES: RaatNode[] = [
  { x: 0.26, y: 0.88 },
  { x: 0.74, y: 0.88 },
  { x: 0.26, y: 0.58 },
  { x: 0.74, y: 0.58 },
  { x: 0.5, y: 0.4 },
  { x: 0.2, y: 0.16 },
  { x: 0.8, y: 0.16 },
];
const LANES: [number, number][] = [[0, 2], [1, 3], [2, 4], [3, 4], [2, 5], [4, 5], [4, 6], [3, 6]];
const GATES = [0, 1];
const MARKS = ['Y', 'R'];
const NAMES = ['You', 'Rival'];
const stall = (node: number, rate: number, extra: Partial<RaatStall> = {}): RaatStall => ({ node, rate, setup: false, openedBy: [], minute: null, paid: 0, ...extra });
const run = (seat: number, k: number, node: number, work = 0): RaatRunner => ({ seat, k, node, work });
const STALLS = [stall(4, 3), stall(5, 7), stall(6, 4)];

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="rb-rule-pic">
      <div className="rb-frame" aria-hidden>
        {children}
      </div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the rules as four little markets */
export function RaatRulePics() {
  const base = { nodes: NODES, lanes: LANES, gates: GATES, marks: MARKS, names: NAMES, me: 0, small: true, label: 'Example market' };
  return (
    <div className="rb-rule-pics">
      <Pic title="1 · Send a runner" sub="Tap a stall: it walks one lane a minute">
        <MarketBoard {...base} stalls={STALLS} runners={[run(0, 0, 0), run(0, 1, 0), run(1, 0, 1), run(1, 1, 1)]} orders={[5, null]} routes={[{ k: 0, path: [0, 2, 5] }]} steer={0} />
      </Pic>
      <Pic title="2 · Open it" sub="Rate 7 at minute 3 pays 7 × 17 = 119">
        <MarketBoard {...base} stalls={[stall(4, 3), stall(5, 7, { openedBy: [0], minute: 3, paid: 119 }), stall(6, 4)]} runners={[run(0, 0, 5), run(0, 1, 2), run(1, 0, 3), run(1, 1, 1)]} />
      </Pic>
      <Pic title="3 · Same minute: split" sub="Both open the 3 at minute 4: 24 each">
        <MarketBoard {...base} stalls={[stall(4, 3, { openedBy: [0, 1], minute: 4, paid: 24 }), stall(5, 7), stall(6, 4)]} runners={[run(0, 0, 4), run(0, 1, 2), run(1, 0, 4), run(1, 1, 3)]} />
      </Pic>
      <Pic title="Setup stall" sub="Two minutes of work, double pay">
        <MarketBoard {...base} stalls={[stall(4, 3), stall(5, 7), stall(6, 4, { setup: true })]} runners={[run(0, 0, 2), run(0, 1, 0), run(1, 0, 6, 1), run(1, 1, 1)]} />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['🏮 The market', ['A night market of lanes and junctions. Some junctions hold a stall with a rate from 2 to 9. Everyone has a gate and two runners that start there.']],
  ['⏱️ Minutes', ['A market lasts 20 minutes. Each minute, every runner walks one lane toward its order, or opens the stall it stands on. Everyone moves at the same time.']],
  ['💰 Pay', ['A stall pays its rate for every minute left: a 7 opened at minute 4 pays 7 × 16 = 112. Open big stalls early.', 'Two players opening one stall in the same minute split it. A stall already open is gone.']],
  ['👣 Standing orders', ['Tap a runner, then a stall or junction: it keeps walking there by itself and opens the stall when it arrives. Tap the same spot again or Stop to clear it.', 'Once both your runners have orders you are locked in. You can still change them until the minute ends. Done locks you in without orders.']],
  ['🏁 The end', ['A market ends after minute 20 or when every stall is open. With 3 markets each has a new map and the scores add up. Most money wins; ties share the place.']],
  ['⚙️ Options', ['Markets: 1 or 3 (scores add up).', 'Setup stalls: about a third of the stalls (×2) take 2 minutes of work and pay double. Walking away loses the work.']],
  ['🧠 Tips', ['Count lanes: a rival nearer to a stall will get there first.', 'Send your two runners different ways.', 'A small stall on the way is often worth a minute.']],
];

export function RaatRulesBody() {
  return (
    <div className="rb-rules">
      <RaatRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="rb-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
