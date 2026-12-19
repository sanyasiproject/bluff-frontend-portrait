// Barsaat's rule pictures (byte-identical in Upright): a tiny island and a tiny Baandh board, drawn by the real board with the shared helpers
import type { BarsaatMode, BarsaatView } from '../../types';
import { BarsaatBoard } from './Board';
import { boardNow } from './logic';

const NADI_LAND = [
  [3, 5, 4, 2],
  [4, 6, 7, 3],
  [2, 7, 1, 6],
  [1, 3, 6, 2],
];
const BAANDH = [
  [2, 3, 3, 2, 1],
  [3, 1, 0, 2, 3],
  [3, 0, 1, 3, 2],
  [2, 3, 3, 3, 1],
  [1, 2, 2, 1, 0],
];
const BAANDH_FIELDS: Record<number, number> = { 6: 0, 11: 0, 7: 1, 12: 1 };

function sample(mode: BarsaatMode): BarsaatView {
  const nadi = mode === 'nadi';
  const size = nadi ? 6 : 5;
  const height: number[] = [];
  const coast: number[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const land = !nadi || (r > 0 && c > 0 && r < size - 1 && c < size - 1);
      height.push(nadi ? (land ? NADI_LAND[r - 1][c - 1] : -1) : BAANDH[r][c]);
      coast.push(land || !nadi ? -1 : r === 0 || (c === 0 && r < size - 1) ? 0 : 1);
    }
  }
  const cells = size * size;
  return {
    seats: ['a', 'b'],
    scores: {},
    out: [],
    moves: 0,
    over: false,
    winnerIds: [],
    places: {},
    mode,
    size,
    height,
    coast,
    changes: new Array<number>(cells).fill(0),
    level: [],
    draining: [],
    fields: height.map((_, i) => (nadi ? -1 : (BAANDH_FIELDS[i] ?? -1))),
    phase: 'build',
    turnId: null,
    round: 1,
    rounds: 8,
    damLeft: [],
    blocks: {},
    lock: { locked: [], endsAt: null, now: 0 },
    myLock: null,
    last: null,
  };
}

const NAMES = ['Red', 'Blue'];

export function RulePic({ mode }: { mode: BarsaatMode }) {
  const bv = sample(mode);
  const shown = boardNow(bv);
  return (
    <figure className="bs-rulepic">
      <BarsaatBoard bv={bv} shown={shown} real={bv.height} names={(s) => NAMES[s] ?? '?'} label={mode === 'nadi' ? 'A small island' : 'A small Baandh board'} className="mini" />
      <figcaption>{mode === 'nadi' ? 'Blue squares are lakes. The stripe under a square is the coast it drains to.' : 'Fields are ringed in their colour. Blue squares hold water that cannot run off.'}</figcaption>
    </figure>
  );
}
