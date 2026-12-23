// Small helpers for the cup page: plain words, who I am in the cup, match people and waits, share links, once-per-phone flags
import type { CupEntrant, CupMatchView, CupStageView, CupTable, CupView, GameKind } from '../../types';
import { liveSides, matchSides, sideOfAccount } from '../engine';
import { sideLabel } from '../bits';
import type { CupMe } from '../kit';
import type { CupsSource } from '../source';

/** what the lobby, running and finished views get from the page */
export interface HubViewProps {
  cup: CupView;
  me: CupMe | null;
  mine: MeInCup;
  source: CupsSource;
  /** the connection dropped: the last view stays, actions wait */
  offline: boolean;
}

// ---------- plain words (logic and UX critiques: free pass, round, points table) ----------

/** a news line's own picture ("👋 Zoya joined") and the words after it */
export function lead(text: string): { icon: string | null; rest: string } {
  const m = /^(\p{Extended_Pictographic}\uFE0F?)\s*/u.exec(text);
  return m ? { icon: m[1], rest: text.slice(m[0].length) } : { icon: null, rest: text };
}

/** engine words in plain English: Day / Matchday → Round, bye → free pass, League → Points table */
export function plain(text: string): string {
  return text
    .replace(/\bMatchdays\b/g, 'Rounds')
    .replace(/\bMatchday\b/g, 'Round')
    .replace(/\bmatchdays\b/g, 'rounds')
    .replace(/\bmatchday\b/g, 'round')
    .replace(/\bDay (\d+)\b/g, 'Round $1')
    .replace(/\bbyes\b/g, 'free passes')
    .replace(/\bbye\b/g, 'free pass')
    .replace(/^Bye$/, 'Free pass')
    .replace(/^League\b/, 'Points table');
}

/** a stage's name for people ("Points table", "Group A", "Knockout", "Playoffs") */
export const stageName = (st: Pick<CupStageView, 'name'>): string => plain(st.name);

/** a match's name for people ("Semi-final 1", "Round 3", "Group A · Round 2") */
export const matchName = (m: Pick<CupMatchView, 'label'>): string => plain(m.label);

/** a short name for chips: QF, SF, Final, Q1, Elim, R2, 3rd */
export function shortName(label: string): string {
  return plain(label)
    .replace(/^Quarter-final \d$/, 'QF')
    .replace(/^Semi-final( \d)?$/, 'SF')
    .replace(/^Qualifier (\d)$/, 'Q$1')
    .replace(/^Eliminator$/, 'Elim')
    .replace(/^Third place$/, '3rd')
    .replace(/^Round of 16$/, 'R16')
    .replace(/^Round (\d+)$/, 'R$1')
    .replace(/^Group ([A-D]) · Round (\d+)$/, '$1 · R$2');
}

/** a short name with its number, for pills ("SF2", "QF3", "Q1", "R4") */
export function shortNo(label: string): string {
  const l = plain(label);
  const n = /^(Quarter|Semi)-final (\d)$/.exec(l);
  return n ? `${n[1] === 'Semi' ? 'SF' : 'QF'}${n[2]}` : shortName(l);
}

// ---------- me in the cup ----------

export interface MeInCup {
  id: string | null;
  entrant: CupEntrant | null;
  /** joined and not left */
  member: boolean;
  /** my side (account id, or my team's id); null if I'm not in it (or no team yet) */
  side: string | null;
  host: boolean;
}

export function meInCup(cup: CupView, meId: string | null | undefined): MeInCup {
  const entrant = meId ? (cup.entrants.find((e) => e.id === meId) ?? null) : null;
  return {
    id: meId ?? null,
    entrant,
    member: !!entrant && !entrant.left,
    side: entrant && meId ? sideOfAccount(cup, meId) : null,
    host: !!meId && cup.hostId === meId,
  };
}

/** the sides of a match that aren't mine */
export const othersIn = (cup: CupView, m: CupMatchView, side: string | null): string[] => liveSides(cup, m).filter((s) => s !== side);

/** "Amit", "Amit and Ravi", "Amit, Ravi and Zoya", "Amit, Ravi and 2 more" */
export function namesText(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

export const sidesText = (cup: CupView, sides: string[]): string => namesText(sides.map((s) => sideLabel(cup, s)));

/** "1–0" for a series of two sides (best of 3 / 5); null otherwise */
export function seriesText(m: CupMatchView, sides: string[] = matchSides(m)): string | null {
  if (m.bestOf < 2 || sides.length !== 2) return null;
  return `${m.score[sides[0]] ?? 0}–${m.score[sides[1]] ?? 0}`;
}

/** the game this match plays (null: a surprise, picked when it's ready) */
export const gameOf = (m: CupMatchView): GameKind | null => m.game?.game ?? null;

/** my table in a match: the one I still have to play (the decider after my board), else my last one */
export const tableOf = (m: CupMatchView, accountId: string | null): CupTable | null => {
  const mine = accountId ? m.tables.filter((t) => t.players.includes(accountId)) : [];
  return mine.find((t) => t.status !== 'done') ?? mine[mine.length - 1] ?? null;
};

/** two boards at once (team cups with a one-v-one game) */
export const isBoards = (m: CupMatchView): boolean => m.tables.some((t) => t.board > 0);

// ---------- what a waiting match waits for ----------

/** the matches an empty spot or a side of this match still waits on (first live ones) */
export function feedersOf(cup: CupView, m: CupMatchView): CupMatchView[] {
  const ids = new Set<string>();
  for (const s of m.slots) {
    if (s.side || !s.src) continue;
    const src = s.src;
    if ('match' in src) ids.add(src.match);
    else cup.matches.filter((x) => x.stage === src.stage && x.status !== 'done').forEach((x) => ids.add(x.id));
  }
  const mine = matchSides(m);
  for (const x of cup.matches) {
    if (x.stage === m.stage && x.round < m.round && x.status !== 'done' && matchSides(x).some((s) => mine.includes(s))) ids.add(x.id);
  }
  const list = cup.matches.filter((x) => ids.has(x.id) && x.status !== 'done' && x.slots.length > 1);
  return [...list.filter((x) => x.status === 'live'), ...list.filter((x) => x.status !== 'live')];
}

/** "after Semi-final 2", "after Group A" (short: "SF2"); null when it waits on nothing known */
export function waitsFor(cup: CupView, m: CupMatchView, short = false): string | null {
  const open = m.slots.filter((s) => !s.side && s.src).map((s) => s.src!);
  const tables = [...new Set(open.flatMap((s) => ('stage' in s ? [s.stage] : [])))];
  if (tables.length) {
    const names = tables.map((id) => cup.stages.find((st) => st.id === id)).filter((st): st is CupStageView => !!st && !st.done).map(stageName);
    if (names.length) return short ? names.map((n) => n.replace(/^Group /, 'Gr ').replace(/^Points table$/, 'Table')).join(' + ') : names.join(' and ');
  }
  const feeders = feedersOf(cup, m).filter((x) => x.stage === m.stage || open.some((s) => 'match' in s && s.match === x.id));
  if (!feeders.length) return null;
  const names = feeders.slice(0, 2).map((x) => (short ? shortNo(x.label) : matchName(x)));
  return short ? names.join(' + ') : namesText(names);
}

// ---------- sharing ----------

/** WhatsApp with a message already written (a brag; invites use the kit's cupWhatsappUrl) */
export const whatsappHref = (text: string, link: string): string => `https://wa.me/?text=${encodeURIComponent(`${text}\n${link}`)}`;

// ---------- once per phone ----------

const SEEN_KEY = 'bluff.cupsSeen';

function seenList(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** this phone has seen it before (a ceremony, a walkover note, the first-run cards) */
export const wasSeen = (key: string): boolean => seenList().includes(key);

export function markSeen(key: string): void {
  try {
    const list = seenList().filter((k) => k !== key);
    localStorage.setItem(SEEN_KEY, JSON.stringify([...list.slice(-199), key]));
  } catch {
    // storage blocked: it shows again next time
  }
}

// ---------- time ----------

/** "just now", "5 min ago", "2 h ago", "3 days ago" */
export function agoText(at: number, now: number): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

/** "5 min", "2 h", "1 day": how long joining takes */
export function turnUpText(min: number): string {
  if (!min) return 'No time limit';
  if (min < 60) return `${min} min to join`;
  if (min < 1440) return `${Math.round(min / 60)} h to join`;
  return `${Math.round(min / 1440)} day to join`;
}
