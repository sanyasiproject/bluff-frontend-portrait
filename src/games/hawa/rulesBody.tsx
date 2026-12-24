// Hawa Ka Rukh's rules for both apps: four small drawn strips (steering, holding, a jam, the edge), then short sections in plain words
import type { ReactNode } from 'react';
import { hawaHolders, HAWA_ROUNDS, HAWA_SHIFT_ROUND, type HawaBalloon, type HawaView } from '../../types';
import { HawaBoard } from './HawaBoard';
import { ghostOf } from './logic';

const ROWS = 8;
const COLS = 12;
// a simple wind: low drifts west, mid slides east and south, high races east
const WIND: [number, number][][] = [0, 1, 2].map((l) => Array.from({ length: ROWS * COLS }, (_, i) => (l === 0 ? [-1, 0] : l === 1 ? [1, (i % COLS) < 6 ? 1 : -1] : [2, 0]) as [number, number]));

const balloon = (seat: number, k: number, row: number, col: number, layer = 1): HawaBalloon => ({ seat, k, row, col, layer, out: false, homeRow: row, homeCol: col });

/** a small example strip: two seats, the given villages and balloons */
function fake(villages: [number, number, number][], balloons: HawaBalloon[]): HawaView {
  const vs = villages.map(([r, c, value]) => ({ cell: r * COLS + c, value }));
  return {
    seats: ['me', 'b'],
    scores: { me: 0, b: 0 },
    out: [],
    moves: 0,
    over: false,
    winnerIds: [],
    places: {},
    rows: ROWS,
    cols: COLS,
    sector: 6,
    wind: WIND,
    villages: vs,
    balloons,
    round: 3,
    rounds: HAWA_ROUNDS,
    shiftRound: HAWA_SHIFT_ROUND,
    holders: hawaHolders(vs, balloons, COLS),
    lock: { locked: [], endsAt: null, now: 0 },
    myDraft: null,
    myLock: null,
    last: null,
  };
}

const STEER = fake([[4, 5, 3], [2, 9, 2]], [balloon(0, 0, 3, 2)]);
const HOLD = fake([[3, 3, 3], [5, 8, 2]], [balloon(0, 0, 3, 2), balloon(1, 0, 4, 9)]);
const JAM = fake([[4, 6, 3]], [balloon(0, 0, 4, 4), balloon(1, 0, 4, 8)]);
const EDGE = fake([[2, 4, 2]], [balloon(0, 0, 0, 7)]);

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="hw-rule-pic">
      <div className="hw-frame" aria-hidden>
        {children}
      </div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the rules as four little strips */
export function HawaRulePics() {
  const b = STEER.balloons[0];
  const steer = [1, 0, -1].map((d) => ghostOf(STEER, b, d));
  const edge = [1, 0, -1].map((d) => ghostOf(EDGE, EDGE.balloons[0], d));
  return (
    <div className="hw-rule-pics">
      <Pic title="1 · Up, hold or down" sub="Gold marks: where each choice lands">
        <HawaBoard v={STEER} me={0} layer={1} ghosts={steer} draft={[1]} sel={0} label="Example strip" />
      </Pic>
      <Pic title="2 · The nearest balloon holds" sub="A ring in its colour: those points are theirs">
        <HawaBoard v={HOLD} me={0} layer={1} ghosts={[]} draft={[0]} sel={null} label="Example strip" />
      </Pic>
      <Pic title="3 · A tie jams" sub="Rivals equally near: a white ring, nobody scores">
        <HawaBoard v={JAM} me={0} layer={1} ghosts={[]} draft={[0]} sel={null} label="Example strip" />
      </Pic>
      <Pic title="4 · Off the edge" sub="✕: blown off the north or south edge">
        <HawaBoard v={EDGE} me={0} layer={1} ghosts={edge} draft={[0]} sel={0} label="Example strip" />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['🎈 The strip', ['A strip 8 rows high that wraps east to west (24 columns, 30 with five players). Each player owns one sector with the same winds and villages, so every seat starts equal.', 'Each player flies 2 balloons (3 with two players).']],
  ['🌬️ Three winds', ['High: a fast jet blowing east. Mid: cross-winds that slide balloons north or south. Low: slow eddies that circle the villages.', `From round ${HAWA_SHIFT_ROUND} the high jet turns and blows west: the monsoon shift.`]],
  ['🤫 All at once', ['Balloons cannot steer. Each round pick Up, Hold or Down (Upar, Wahi, Neeche) for every balloon and lock in. When everyone has locked, or the clock runs out, every balloon changes layer and the wind of its new layer carries it.']],
  ['🏘️ Villages', ['Every village within 2 cells of a balloon scores its value (1 to 3) each round for the player whose balloon is nearest.', 'Two rivals equally near jam it: nobody scores it.']],
  ['⚠️ The edges', ['A balloon blown off the north or south edge scores nothing that round, then relaunches at home on the middle layer.']],
  ['🏆 Winning', [`${HAWA_ROUNDS} rounds. The most village points wins; equal points share the place.`]],
  ['⏱️ Time', ['15 seconds a round. Choices you set count even if you forget to lock; with none, a simple choice is made for you.']],
  ['👆 Controls', ['Tap a balloon (or its chip) to pick it, then Up, Hold or Down. Gold marks on the map always show where each choice lands; the number under each button is what you would score if rivals held.', 'Low, Mid, High show that layer’s winds. Then Lock in.']],
];

export function HawaRulesBody() {
  return (
    <div className="hw-rules">
      <HawaRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="hw-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
