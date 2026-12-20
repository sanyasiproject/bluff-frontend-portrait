// Hissa helpers both layouts share: tile looks, pieces, what a piece adds for me, the log lines
import { HISSA_GOODS, hissaAdd, hissaPool, hissaScores, type HissaTile, type HissaView } from '../../types';

/** each good's tile colour (spoiled last) */
export const GOOD_BG = ['#ffb74d', '#ef5350', '#ce93d8', '#bcaaa4', '#fff176'];
export const SPOILED_BG = '#4a3a2a';
/** free split: each pile's colour and letter */
export const PILE_COLORS = ['#f6c453', '#4fc3f7', '#ff8a80', '#a5d6a7', '#e1bee7'];
export const PILE_NAMES = ['A', 'B', 'C', 'D', 'E'];

export const tileEmoji = (t: HissaTile) => (t.good < 0 ? '🤢' : HISSA_GOODS[t.good].emoji);
export const tileBg = (t: HissaTile) => (t.good < 0 ? SPOILED_BG : GOOD_BG[t.good]);
export const tileNum = (t: HissaTile) => (t.good < 0 ? '−2' : String(t.baskets));

export function tileAria(t: HissaTile): string {
  if (t.good < 0) return 'Spoiled tile, minus 2';
  return `${HISSA_GOODS[t.good].name}, ${t.baskets === 1 ? '1 basket' : `${t.baskets} baskets`}`;
}

/** which piece each tile is in (-1 before the cut) */
export function pieceOfTiles(v: HissaView): number[] {
  const out = v.tiles.map(() => -1);
  v.pieces?.forEach((p, i) => p.forEach((t) => (out[t] = i)));
  return out;
}

/** a piece in short: "🥭3 🌶️1 🤢" (baskets of each good added up) */
export function pieceShort(tiles: readonly HissaTile[]): string {
  const per = HISSA_GOODS.map(() => 0);
  let bad = 0;
  for (const t of tiles) {
    if (t.good < 0) bad++;
    else per[t.good] += t.baskets;
  }
  const parts = HISSA_GOODS.flatMap((g, i) => (per[i] > 0 ? [`${g.emoji}${per[i]}`] : []));
  for (let i = 0; i < bad; i++) parts.push('🤢');
  return parts.join(' ') || '–';
}

/** my score now and after taking these tiles (everyone's holdings decide the majorities); 2v2: my team's, on pooled baskets as the server scores it */
export function scoreWith(v: HissaView, me: string, tiles: readonly HissaTile[]): { now: number; after: number } {
  const i = v.seats.indexOf(me);
  if (i < 0) return { now: 0, after: 0 };
  const have = v.seats.map((id) => v.have[id] ?? [0, 0, 0, 0, 0, 0]);
  if (v.teams) {
    const next = have.map((h, j) => (j === i ? hissaAdd(h, tiles) : h));
    return { now: hissaScores(hissaPool(have))[i % 2] || 0, after: hissaScores(hissaPool(next))[i % 2] || 0 };
  }
  const now = hissaScores(have)[i] || 0;
  const after = hissaScores(have.map((h, j) => (j === i ? hissaAdd(h, tiles) : h)))[i] || 0;
  return { now, after };
}

/** per good: the most anyone holds (0 for none), for the tally's gold marks */
export function goodTops(v: HissaView): number[] {
  return HISSA_GOODS.map((_, g) => Math.max(0, ...v.seats.map((id) => v.have[id]?.[g] ?? 0)));
}

/** pieces a strip of knives makes, as tile indexes (the knives are gaps: gap g sits between tile g and g + 1) */
export function knifePieces(tiles: number, knives: readonly number[]): number[][] {
  const cuts = [...knives].sort((a, b) => a - b);
  const out: number[][] = [];
  let start = 0;
  for (const g of [...cuts, tiles - 1]) {
    out.push(Array.from({ length: g - start + 1 }, (_, i) => start + i));
    start = g + 1;
  }
  return out;
}

/** "+3 for you", "+0 for you", "−2 for you" (2v2: "for your team") */
export const forYou = (n: number, team = false) => `${n > 0 ? '+' : n < 0 ? '−' : '+'}${Math.abs(n)} for ${team ? 'your team' : 'you'}`;

/** what changed between two views, as log lines (takes come one by one or several at once) */
export function logLines(prev: HissaView | null, v: HissaView, name: (id: string) => string): string[] {
  if (!prev) return [];
  const out: string[] = [];
  if (v.round !== prev.round && v.phase === 'cut') out.push(`Round ${v.round}: ${name(v.cutter)} cuts`);
  if (v.pieces && (!prev.pieces || prev.round !== v.round)) out.push(`${name(v.cutter)} cut the strip into ${v.pieces.length} pieces`);
  if (v.pieces) {
    // the cutter's keep comes after the takes it followed
    const kept: string[] = [];
    v.taken.forEach((who, i) => {
      if (!who) return;
      const was = prev.round === v.round && prev.pieces ? prev.taken[i] : null;
      if (was) return;
      const tiles = v.pieces![i].map((t) => v.tiles[t]);
      if (who === v.cutter && v.taken.every((x) => x !== null)) kept.push(`${name(who)} kept the last piece: ${pieceShort(tiles)}`);
      else out.push(`${name(who)} took ${pieceShort(tiles)}`);
    });
    out.push(...kept);
  }
  return out;
}
