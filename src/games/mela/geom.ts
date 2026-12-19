// Mela Maidan helpers shared by both apps (byte-identical): seat colours, grid size, open plots and what a stall would close
import { MELA_SHAPE, PARTY_COLORS, melaLegal, melaNeighbours, type MelaPlot, type MelaRule, type MelaView } from '../../types';

/** seat colours: the four party colours, then purple for a fifth seat */
export const MELA_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const melaColor = (seat: number): string => MELA_COLORS[Math.max(0, seat) % MELA_COLORS.length];
/** the fifth colour has no party name */
export const melaColorName = (seat: number): string | undefined => (seat === 4 ? 'Purple' : undefined);

/** the lobby's names for the three rules */
export const RULE_LABEL: Record<MelaRule, string> = { snort: 'Mela', col: 'Bikhre', ekrang: 'Ek Rang' };
/** each rule in one line */
export const RULE_LINE: Record<MelaRule, string> = {
  snort: 'Your stalls may touch, rivals may not',
  col: 'Your own stalls may not touch',
  ekrang: 'No two stalls may touch',
};

/** the plot grid (columns × rows) the server drew for this many seats */
export function melaGrid(av: Pick<MelaView, 'seats' | 'plots'>): { cols: number; rows: number } {
  const shape = MELA_SHAPE[av.seats.length];
  if (shape) return { cols: shape[0], rows: shape[1] };
  const n = Math.max(1, av.plots.length);
  const rows = Math.max(2, Math.round(Math.sqrt(n * 0.7)));
  return { cols: Math.max(2, Math.ceil(n / rows)), rows };
}

export interface MelaBoardInfo {
  nb: number[][];
  /** some seat still in play may take it */
  open: boolean[];
}

/** neighbours, and which empty plots anyone still in play could take */
export function melaBoard(av: Pick<MelaView, 'plots' | 'edges' | 'rule'>, inPlay: number[]): MelaBoardInfo {
  const nb = melaNeighbours(av.plots.length, av.edges);
  const open = av.plots.map(() => false);
  for (const s of inPlay) for (const i of melaLegal(av.plots, nb, s, av.rule)) open[i] = true;
  return { nb, open };
}

export type CloseFor = 'rivals' | 'me' | 'all';

export interface MelaPlan {
  plot: number;
  coin: number;
  /** empty plots this stall would close, and for whom */
  closes: Map<number, CloseFor>;
  toRivals: number;
  toMe: number;
}

/** what opening a stall on `plot` would do: the coins, and the plots it closes to rivals or to me */
export function melaPlan(plots: readonly MelaPlot[], nb: number[][], rule: MelaRule, me: number, inPlay: number[], plot: number): MelaPlan {
  const after = plots.map((p, i) => (i === plot ? { ...p, owner: me } : p));
  const lost = (seat: number) => {
    const before = new Set(melaLegal(plots, nb, seat, rule));
    const now = new Set(melaLegal(after, nb, seat, rule));
    return nb[plot].filter((j) => before.has(j) && !now.has(j));
  };
  const mine = new Set(lost(me));
  const theirs = new Set(inPlay.filter((s) => s !== me).flatMap(lost));
  const closes = new Map<number, CloseFor>();
  for (const j of nb[plot]) {
    if (mine.has(j) && theirs.has(j)) closes.set(j, 'all');
    else if (mine.has(j)) closes.set(j, 'me');
    else if (theirs.has(j)) closes.set(j, 'rivals');
  }
  return { plot, coin: plots[plot].coin, closes, toRivals: theirs.size, toMe: mine.size };
}

/** why a plot can't be taken now, in a few words */
export function whyNot(plots: readonly MelaPlot[], rule: MelaRule, me: number, plot: number): string {
  if (plots[plot].owner >= 0) return plots[plot].owner === me ? 'That stall is already yours' : 'That plot already has a stall';
  if (rule === 'ekrang') return 'A stall already touches that plot';
  return rule === 'snort' ? "A rival's stall touches that plot" : 'Your own stall touches that plot';
}

export const coinsText = (n: number): string => (n === 1 ? '1 coin' : `${Number.isInteger(n) ? n : n.toFixed(1)} coins`);
export const plotsText = (n: number): string => (n === 1 ? '1 plot' : `${n} plots`);
