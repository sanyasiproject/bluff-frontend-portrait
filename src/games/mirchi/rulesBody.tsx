// Mirchi Maidan rules for both apps: four little fields (numbers, dig and carry, a burn, a spare chilli), then short sections
import type { ReactNode } from 'react';
import { MIRCHI_BURNT, MIRCHI_CLOSED, type MirchiDigger, type MirchiView } from '../../types';
import { Field } from './Field';
import { seatColor } from './logic';

const C = MIRCHI_CLOSED;
const B = MIRCHI_BURNT;

/** a 5 x 5 example field (home row at the bottom) */
function mini(open: number[], extra: Partial<MirchiView> = {}, diggers: MirchiDigger[] = []): MirchiView {
  return {
    seats: ['me', 'b'], scores: {}, out: [], moves: 0, over: false, winnerIds: [], places: {},
    size: 5, homeRow: 4, phase: 'play', open, gold: open.map(() => false), burnt: [], dropped: [], diggers, sniffLeft: [],
    round: 1, rounds: 25, lock: { locked: [], endsAt: null, now: 0 }, myChillies: [], myHolding: diggers.map(() => false), mySpares: 2,
    mySniffed: [], myDraft: null, myLock: null, last: null, ...extra,
  };
}
const dig = (seat: number, k: number, cell: number, carry = 0): MirchiDigger => ({ seat, k, cell, carry, home: 20 + k });

const NUMBERS = mini([C, C, C, C, C, C, 1, 1, 1, C, C, 1, 0, 1, C, C, 1, 1, 1, C, 0, 0, 0, 0, 0]);
const CARRY = mini([C, C, C, C, C, C, C, C, C, C, C, 1, 0, 1, C, C, 1, 2, 1, C, 0, 0, 1, 0, 0], { gold: [false, false, false, false, false, false, false, true, false, false, ...new Array(15).fill(false)] }, [dig(0, 0, 12, 2)]);
const BURN = mini([C, C, C, C, C, C, B, 2, 1, C, C, 2, 1, 1, C, C, 1, 0, 1, C, 0, 0, 0, 0, 0], { burnt: [{ cell: 6, planter: 1 }], dropped: [{ cell: 12, baskets: 2 }] }, [dig(0, 0, 20)]);
const SPARE = mini([C, C, C, C, C, C, C, C, C, C, C, 1, 1, 1, C, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0], { myChillies: [11], myHolding: [true] }, [dig(0, 0, 22), dig(1, 0, 17)]);

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="mz-rule-pic">
      <div aria-hidden>{children}</div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

export function MirchiRulePics() {
  const colorOf = (seat: number) => seatColor(seat);
  return (
    <div className="mz-rule-pics">
      <Pic title="Numbers" sub="An open cell counts the chillies touching it">
        <Field v={NUMBERS} colorOf={colorOf} mySeat={0} label="Example field" />
      </Pic>
      <Pic title="Dig and carry" sub="A safe dig fills a basket, gold fills three">
        <Field v={CARRY} colorOf={colorOf} mySeat={0} label="Example field" />
      </Pic>
      <Pic title="Burnt" sub="Baskets drop, the digger walks home, the planter gets +2">
        <Field v={BURN} colorOf={colorOf} mySeat={0} label="Example field" />
      </Pic>
      <Pic title="Spare chilli" sub="Picked up at home, planted in a rival's way">
        <Field v={SPARE} colorOf={colorOf} mySeat={0} label="Example field" />
      </Pic>
    </div>
  );
}

export function MirchiRulesBody() {
  return (
    <div className="mz-rules">
      <MirchiRulePics />
      <h4>🌶️ Plant</h4>
      <p>Everyone secretly plants chillies at the same time: 5 each at two players, 4 at three or four, 3 at five. A few wild chillies join them. Never on the home row, the centre or a gold cell.</p>
      <p>Then the home row and the 3 × 3 centre open. Each open cell shows how many chillies touch it.</p>
      <h4>⛏️ Rounds</h4>
      <p>25 rounds. Each round give every digger one order and lock in. Everyone's orders play out together.</p>
      <ul>
        <li>🚶 Walk up to 2 steps over open cells.</li>
        <li>⛏️ Dig a closed cell next to the digger. Safe: it opens with its number and fills a basket (gold fills three). A 0 opens the cells around it too.</li>
        <li>🔥 A chilli burns the digger: its baskets drop where it stood, it walks home, and the planter gets +2 if it was a rival's chilli.</li>
        <li>🧺 On the home row, pick up one of your 2 spare chillies. 🌶️ Plant it next to the digger later. Rivals see only a wait.</li>
        <li>👃 Sniff once a game: you alone learn which closed cells around the digger hide chillies.</li>
      </ul>
      <h4>🏆 Scoring</h4>
      <p>A digger carries 3 baskets at most. Baskets score only when the digger ends a round on the home row: 1 point each. Walk onto dropped baskets to pick them up.</p>
      <p>A number never changes after its cell opens, so chillies planted later don't show. After 25 rounds the most points wins. Equal points share the place.</p>
      <p>👋 A player who leaves keeps their points but plays no more.</p>
    </div>
  );
}
