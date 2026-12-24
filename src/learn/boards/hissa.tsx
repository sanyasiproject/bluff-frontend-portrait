// Hissa's sample market: the game's own strip, knives and piles (HissaBoard), below it everyone's baskets with the points each good gives. Every point comes from the game's own hissaScores
import '../../styles/learn-hissa.css';
import type { CSSProperties } from 'react';
import { forYou, knifePieces, PILE_COLORS, PILE_NAMES, pieceShort, scoreWith } from '../../games/hissa/logic';
import { HissaBoard, type BoardMode } from '../../games/hissa/Parts';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { cx } from '../../lib/cards';
import { HISSA_GOODS, HISSA_ROUNDS, HISSA_SPOILED, hissaAdd, hissaPool, hissaScores, PARTY_COLORS_8, type HissaTile, type HissaView } from '../../types';
import type { LearnPop } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
/** mango, chilli, onion, coconut, banana; x = spoiled */
const LETTERS = 'mconbx';

export interface HissaScene {
  tiles: HissaTile[];
  /** everyone's baskets of each good, then spoiled tiles; you first */
  have: number[][];
  cutter: number;
  round: number;
  /** who is on turn: cuts, or takes a piece */
  turn: number | null;
  /** the pieces once cut (tile indexes) and who took each */
  pieces: number[][] | null;
  taken: (number | null)[];
  out: number[];
  /** Free split: piles instead of knives */
  free?: boolean;
  /** 2 vs 2: you and Ravi, Asha and Meera; pooled: one row for each team */
  teams?: boolean;
  pooled?: boolean;
  /** my knives so far; free split: my pile for each tile, and the pile letter I hold */
  knives?: number[];
  piles?: number[];
  pile?: number;
  /** the piece I tapped */
  pick?: number;
  /** only this much of the picture */
  only?: 'strip' | 'baskets';
  /** points are shown for these goods only ("mc"); all when missing */
  paid?: string;
  key?: string;
}

/** "m2 c1 x": 2 baskets of mango, 1 of chilli, a spoiled tile */
const tilesOf = (s: string): HissaTile[] => s.split(' ').map((t) => (t === 'x' ? { good: -1, baskets: 0 } : { good: LETTERS.indexOf(t[0]), baskets: Number(t[1]) }));
/** "m4 x1": 4 baskets of mango and 1 spoiled tile */
const holding = (s: string): number[] => {
  const h = [0, 0, 0, 0, 0, 0];
  s.split(' ').forEach((t) => t && (h[LETTERS.indexOf(t[0])] = Number(t.slice(1))));
  return h;
};

/** a round before the cut: the strip and everyone's baskets */
export const market = (strip: string, have: string[], more?: Partial<HissaScene>): HissaScene => {
  const cutter = more?.cutter ?? 0;
  return { tiles: tilesOf(strip), have: have.map(holding), cutter, round: 1, turn: cutter, pieces: null, taken: [], out: [], ...more };
};
/** who takes next, from the cutter's left; the last piece is the cutter's at once, so nobody is on turn */
function nextTurn(s: HissaScene): number | null {
  if (s.taken.filter((t) => t === null).length < 2) return null;
  const n = s.have.length;
  for (let k = 1; k <= n; k++) {
    const seat = (s.cutter + k) % n;
    if (!s.out.includes(seat) && !s.taken.includes(seat)) return seat;
  }
  return null;
}
/** the cut: knives in these gaps (gap 0 is behind the first tile), or a free split's piles "0 2|1 3" */
export function cut(s: HissaScene, where: number[] | string): HissaScene {
  const pieces = typeof where === 'string' ? where.split('|').map((p) => p.split(' ').map(Number)) : knifePieces(s.tiles.length, where);
  const next = { ...s, pieces, taken: pieces.map(() => null), knives: undefined, piles: undefined };
  return { ...next, turn: nextTurn(next) };
}
/** the one on turn takes this piece, the last one goes to the cutter */
export function take(s: HissaScene, piece: number): HissaScene {
  const who = s.turn ?? s.cutter;
  const next = {
    ...s,
    pick: undefined,
    taken: s.taken.map((t, i) => (i === piece ? who : t)),
    have: s.have.map((h, seat) => (seat === who ? hissaAdd(h, s.pieces![piece].map((t) => s.tiles[t])) : h)),
  };
  return { ...next, turn: nextTurn(next) };
}

/** what each good gives a player (6, 3 or nothing) and, last, what spoiled tiles cost */
const gives = (have: number[][]): number[][] => {
  const per = [...LETTERS].map((_, g) => hissaScores(have.map((h) => h.map((v, k) => (k === g ? v : 0)))));
  return have.map((_, seat) => per.map((x) => x[seat] || 0));
};
export const points = (s: HissaScene): number[] => hissaScores(s.have).map((x) => x || 0);
export const teamPoints = (s: HissaScene): number[] => hissaScores(hissaPool(s.have)).map((x) => x || 0);

const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
/** where a player's points for a good stand ("0m"), the whole row, a column's heading */
export const pay = (seat: number, good: string): string => `[data-pay="${seat}${good}"]`;
export const cell = (seat: number, good: string): string => `[data-cell="${seat}${good}"]`;
export const row = (seat: number): string => `[data-row="${seat}"]`;
/** what changed between two pictures, good by good; it flies to the points */
export function signs(from: HissaScene, to: HissaScene, goods = LETTERS): LearnPop[] {
  const [a, b] = [gives(from.have), gives(to.have)];
  return b.flatMap((x, seat) => [...goods].flatMap((letter) => {
    const d = x[LETTERS.indexOf(letter)] - a[seat][LETTERS.indexOf(letter)];
    return d ? [{ at: pay(seat, letter), text: signed(d), seat, tone: d > 0 ? ('good' as const) : ('bad' as const) }] : [];
  }));
}
/** selectors: a tile, the finger's place on it and at the gap behind it, a piece, a pile, its letter, the button, whose turn it is */
export const tile = (i: number): string => `.hs-strip > :nth-child(${2 * i + 1})`;
export const spot = (i: number): string => `[data-spot="${i}"]`;
export const gap = (i: number): string => `[data-gap="${i}"]`;
export const piece = (i: number): string => `[data-piece="${i}"]`;
export const heap = (i: number): string => `.hs-piles > :nth-child(${i + 1})`;
export const letter = (i: number): string => `[data-letter="${i}"]`;
export const BUTTON = '[data-press]';
export const TURN = '[data-turn]';
export const TOP = '.lxhs-top';

const paint = (color: string) => ({ '--pc': color }) as CSSProperties;
const none = () => undefined;

/** the picture as the table would get it from the server */
function viewOf(s: HissaScene): HissaView {
  const seats = NAMES.slice(0, s.have.length);
  const name = (i: number | null) => (i === null ? null : NAMES[i]);
  return {
    seats, out: s.out.map((i) => NAMES[i]), scores: {}, moves: 0, over: false, winnerIds: [], places: {}, teamScores: null, ownScores: null,
    teams: s.teams ? [['You', 'Ravi'], ['Asha', 'Meera']] : null, split: s.free ? 'free' : 'strip', round: s.round, rounds: HISSA_ROUNDS[seats.length],
    tiles: s.tiles, phase: s.pieces ? 'choose' : 'cut', cutter: NAMES[s.cutter], turnId: name(s.turn), pieces: s.pieces, taken: s.taken.map(name),
    have: Object.fromEntries(seats.map((id, i) => [id, s.have[i]])), teamHave: s.teams ? hissaPool(s.have) : null, last: null,
  };
}

/** over the strip: each piece with its owner, my pile letters, and places for the finger that leave the numbers free */
function Pieces({ s, colorOf }: { s: HissaScene; colorOf: (id: string) => string }) {
  const pieces = s.pieces ?? knifePieces(s.tiles.length, s.knives ?? []);
  return (
    <div className="lxhs-over" aria-hidden>
      {pieces.map((p, i) => {
        const who = s.pieces ? s.taken[i] : null;
        return (
          <span key={i} className={cx('lxhs-piece', who !== null && 'lxhs-mine')} data-piece={i} style={{ '--m': p.length, ...(who !== null ? paint(colorOf(NAMES[who])) : {}) } as CSSProperties}>
            {p.map((t) => (
              <i key={t} className="lxhs-spot" data-spot={t} style={{ '--at': t - p[0] } as CSSProperties} />
            ))}
            {p.map((t) => (s.piles?.[t] ?? -1) >= 0 && <span key={`m${t}`} className="lxhs-mark" data-mark={PILE_NAMES[s.piles![t]]} style={{ '--at': t - p[0], ...paint(PILE_COLORS[s.piles![t]]) } as CSSProperties} />)}
            {p.map((t) => t < s.tiles.length - 1 && <i key={`g${t}`} data-gap={t} style={{ '--at': t - p[0] + 1 } as CSSProperties} />)}
            {who !== null && <b>{NAMES[who]}</b>}
          </span>
        );
      })}
    </div>
  );
}

/** what I hold in my hand: the pile letters, what my piece gives me, the button (as in the game's side panel) */
function Hand({ s, v }: { s: HissaScene; v: HissaView }) {
  const n = s.have.length - s.out.length;
  if (s.pieces) {
    const tiles = s.pick === undefined ? [] : s.pieces[s.pick].map((t) => s.tiles[t]);
    const g = scoreWith(v, 'You', tiles);
    return (
      <div className="lxhs-hand">
        <b className="lxhs-gain">{s.pick === undefined ? 'Tap a glowing piece' : `${pieceShort(tiles)} · ${forYou(g.after - g.now, s.teams)}`}</b>
        <b className={cx('lxhs-press', s.pick === undefined && 'lxhs-off')} data-press>Take</b>
      </div>
    );
  }
  const left = (s.piles ?? s.tiles.map(() => -1)).filter((p) => p < 0).length;
  const ready = s.free ? left === 0 : s.knives?.length === n - 1;
  return (
    <div className="lxhs-hand">
      {s.free ? (
        <span className="lxhs-letters">
          {Array.from({ length: n }, (_, i) => (
            <b key={i} className={cx(s.pile === i && 'lxhs-on')} data-letter={i} style={paint(PILE_COLORS[i])}>
              {PILE_NAMES[i]}
            </b>
          ))}
        </span>
      ) : (
        <b className="lxhs-gain">{ready ? 'Now press Cut' : 'Tap a gap'}</b>
      )}
      <b className={cx('lxhs-press', !ready && 'lxhs-off')} data-press>{s.free ? (left ? `${left} to place` : 'Cut') : `Cut ${s.knives?.length ?? 0}/${n - 1}`}</b>
    </div>
  );
}

/** everyone's baskets as in the game (the most of a good in gold), under each number the points it gives */
function Baskets({ s, colorOf }: { s: HissaScene; colorOf: (id: string) => string }) {
  const rows = s.pooled ? hissaPool(s.have) : s.have;
  const pays = gives(rows);
  return (
    <table className="hs-tally lxhs-tally" data-rows={rows.length} data-pooled={s.pooled}>
      <thead>
        <tr>
          <th />
          {[...HISSA_GOODS.map((g) => g.emoji), '🤢'].map((e) => (
            <th key={e}>{e}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((h, seat) => (
          <tr key={seat} className={cx(!s.pooled && s.out.includes(seat) && 'out')} data-row={seat}>
            <th>
              <span className="lxhs-name" style={paint(colorOf(NAMES[seat]))}>{s.pooled ? `${NAMES[seat]} + ${NAMES[seat + 2]}` : NAMES[seat]}</span>
            </th>
            {[...LETTERS].map((l, g) => {
              const p = s.teams && !s.pooled ? 0 : s.paid !== undefined && !s.paid.includes(l) ? 0 : pays[seat][g];
              const bad = l === 'x';
              return (
                <td key={l} className={cx(!bad && p >= 6 && 'top', bad && h[5] > 0 && 'bad', !h[g] && 'lxhs-none')} data-cell={`${seat}${l}`}>
                  <b>{bad && h[5] ? `−${-HISSA_SPOILED * h[5]}` : h[g]}</b>
                  <i className={cx(p === 3 && 'lxhs-second')} data-pay={`${seat}${l}`}>{!bad && p > 0 ? `+${p}` : ''}</i>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function HissaScenes({ scene: s }: { scene: HissaScene }) {
  const v = viewOf(s);
  const colorOf = (id: string) => (s.teams ? TEAM_COLORS[NAMES.indexOf(id) % 2] : PARTY_COLORS_8[NAMES.indexOf(id)]);
  const mode: BoardMode = s.turn !== 0 ? 'watch' : s.pieces ? 'choose' : s.free ? 'cutFree' : 'cutStrip';
  const who = s.turn === null ? '' : NAMES[s.turn];
  const one = s.tiles.length <= 7;
  return (
    <div className="lxhs" data-only={s.only} style={{ '--n': s.tiles.length, '--k': (s.pieces?.length ?? (s.knives?.length ?? 0) + 1) - 1 } as CSSProperties} data-long={!one || undefined}>
      <div className="lxhs-top">
        <b>{`🔪 Round ${v.round} of ${v.rounds}`}</b>
        {who && (
          <b className="lxhs-turn" style={paint(colorOf(who))} data-turn>
            {s.pieces ? (who === 'You' ? 'You choose' : `${who} chooses`) : who === 'You' ? 'You cut' : `${who} cuts`}
          </b>
        )}
      </div>
      {s.only !== 'baskets' && (
        <div className="lxhs-place" key={`${s.key}${s.round}`} style={Object.fromEntries(s.taken.flatMap((t, i) => (t === null ? [] : [[`--o${i}`, colorOf(NAMES[t])]]))) as CSSProperties}>
          <HissaBoard v={v} mode={mode} knives={s.knives ?? []} piles={s.piles ?? s.tiles.map(() => -1)} pick={s.pick ?? null} colorOf={colorOf} name={(id) => id} onGap={none} onTile={none} onPiece={none} />
          {!(s.free && s.pieces) && one && <Pieces s={s} colorOf={colorOf} />}
        </div>
      )}
      {mode !== 'watch' ? <Hand s={s} v={v} /> : <i data-press hidden />}
      {s.only !== 'strip' && <Baskets s={s} colorOf={colorOf} />}
    </div>
  );
}
