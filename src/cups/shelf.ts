// Trophies grouped by named cup for shelves: each cup's best tier, how many times it was won, the latest one
import { CUP_KINDS, CUP_TIER_NAMES, CUP_TIERS, CUPS, cupShelfKey, type CupKind, type CupTier, type CupTrophy, type FeaturedCup } from '../types';
import { cupKindName, trophyKind, trophyTier } from './engine';

const TIER_ICONS: Record<CupTier, string> = { bronze: '🥉', silver: '🥈', gold: '🥇', legend: '👑' };

/** "🥇 Gold": a tier chip */
export const tierChip = (t: CupTier): string => `${TIER_ICONS[t]} ${CUP_TIER_NAMES[t]}`;

export interface ShelfCup {
  key: string;
  kind: CupKind;
  teams: boolean;
  /** "Knockout Cup", "Team League Shield" */
  name: string;
  /** the best tier won */
  tier: CupTier;
  /** times won */
  count: number;
  /** the newest one won */
  last: CupTrophy;
}

/** named cups won, best first (Legend before Gold, then by kind); kinds: lifetime counts (stats.cupKinds) when more than the kept trophies */
export function shelfCups(trophies: CupTrophy[], kinds?: Partial<Record<CupKind, number>>): ShelfCup[] {
  const byKey = new Map<string, ShelfCup>();
  for (const t of trophies) {
    const kind = trophyKind(t);
    const tier = trophyTier(t);
    const key = cupShelfKey(kind, t.teams);
    const got = byKey.get(key);
    if (!got) byKey.set(key, { key, kind, teams: t.teams, name: cupKindName(kind, t.teams), tier, count: 1, last: t });
    else {
      got.count++;
      if (CUP_TIERS.indexOf(tier) > CUP_TIERS.indexOf(got.tier)) got.tier = tier;
      if (t.at > got.last.at) got.last = t;
    }
  }
  const out = [...byKey.values()];
  // older trophies fall off the account: the lifetime count tops the first group of that kind up
  for (const kind of CUP_KINDS) {
    const groups = out.filter((g) => g.kind === kind);
    const kept = groups.reduce((n, g) => n + g.count, 0);
    const extra = (kinds?.[kind] ?? 0) - kept;
    if (extra > 0 && groups[0]) groups[0].count += extra;
  }
  return out.sort((a, b) => CUP_TIERS.indexOf(b.tier) - CUP_TIERS.indexOf(a.tier) || CUP_KINDS.indexOf(a.kind) - CUP_KINDS.indexOf(b.kind) || Number(a.teams) - Number(b.teams));
}

/** the trophy case on a profile: the pinned cups in their order, or the single best when none are pinned */
export function caseCups(featured: FeaturedCup[] | undefined, trophies: CupTrophy[] | undefined, kinds?: Partial<Record<CupKind, number>>): ShelfCup[] {
  const shelf = shelfCups(trophies ?? [], kinds);
  const pinned = (featured ?? []).flatMap((f) => shelf.find((c) => c.key === cupShelfKey(f.kind, f.teams)) ?? []).slice(0, CUPS.featuredMax);
  return pinned.length > 0 ? pinned : shelf.slice(0, 1);
}

/** "Legend · Knockout Cup · won ×4" */
export const caseTipText = (c: ShelfCup): string => `${CUP_TIER_NAMES[c.tier]} · ${c.name} · won ×${c.count}`;
