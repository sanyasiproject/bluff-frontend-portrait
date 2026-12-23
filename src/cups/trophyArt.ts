// Which trophy to draw for a cup: its named kind, and the tier it gives (the best it can give until it's won)
import { CUP_TIER_NAMES, type CupCore, type CupFormat, type CupKind, type CupSettings, type CupTier, type CupTrophyLook } from '../types';
import { championWins, cupKindName, cupKindOf, cupPlayers, cupTier, cupTopTier } from './engine';

export interface TrophyArt {
  kind: CupKind;
  tier: CupTier;
}

/** a cup's trophy: the real tier once there's a champion, else the best its size can give */
export function cupArt(cup: Pick<CupCore, 'settings' | 'sides' | 'matches' | 'championId'>): TrophyArt {
  const s = cup.settings;
  const kind = cupKindOf(s);
  if (cup.championId) return { kind, tier: cupTier(cupPlayers(cup.sides.length, s.teams), championWins(cup)) };
  return { kind, tier: cupTopTier(s, cup.sides.length || s.maxSides) };
}

/** the wizard's cup: its kind and the best tier at its most players */
export const settingsArt = (s: CupSettings): TrophyArt => ({ kind: cupKindOf(s), tier: cupTopTier(s, s.maxSides) });

/** a card or a match link: its kind (older servers: from the format and look), drawn Gold */
export function linkArt(x: { kind?: CupKind; format?: CupFormat; trophy?: CupTrophyLook }): TrophyArt {
  const kind = x.kind ?? (x.format === 'league' ? 'league' : x.format === 'groups' ? 'groups' : x.format === 'open' ? 'open' : x.trophy === 'silver' ? 'tables' : 'knockout');
  return { kind, tier: 'gold' };
}

/** "Gold · Knockout Cup" */
export const tierCupText = (a: TrophyArt, teams: boolean): string => `${CUP_TIER_NAMES[a.tier]} · ${cupKindName(a.kind, teams)}`;
