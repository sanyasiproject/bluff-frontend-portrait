// Khota Sikka's shared pieces (byte-identical in both apps): seat colours, reading words, pan loading, the claim clock and 2v2 bits
import { useEffect, useRef, useState } from 'react';
import { KHOTA_PAN_MAX, PARTY_COLORS, type ContestTable, type KhotaSikkaView, type KhotaWeighing, type LockStep } from '../../types';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';

/** seat colours by seat index: the party colours, then purple for a fifth seat */
export const KS_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
const COLOR_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];
export const seatColor = (seat: number): string => KS_COLORS[seat] ?? '#cfcfcf';
export const seatColorName = (seat: number): string => COLOR_NAMES[seat] ?? 'Colour';

/** pan letters for three-pan weighings */
export const PAN_NAMES = ['A', 'B', 'C'];
export const dirWord = (dir: number): string => (dir > 0 ? 'heavy' : 'light');
export const pts = (k: number): string => `${k} point${k === 1 || k === -1 ? '' : 's'}`;
export const plus = (k: number): string => (k > 0 ? `+${k}` : k < 0 ? `−${-k}` : '0');

const andJoin = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** a two-pan needle in words */
export const readWord = (r: number): string => (r === 0 ? 'Balanced' : r > 0 ? `Left pan down ${r}` : `Right pan down ${-r}`);

/** any weighing's result in words */
export function resultWord(h: Pick<KhotaWeighing, 'ask' | 'reading' | 'result'>): string {
  if (h.ask === 'tilt') return readWord(h.reading);
  if (h.result.length === 3) return 'All three balanced';
  const what = h.ask === 'heaviest' ? 'Heaviest' : 'Middle';
  return h.result.length === 1 ? `${what}: pan ${PAN_NAMES[h.result[0]]}` : `${what}: pans ${andJoin(h.result.map((i) => PAN_NAMES[i]))}`;
}

/** coins in a pan, "1 · 4 · 7" */
export const panText = (p: number[]): string => p.join(' · ');

/** coin -> pan index while I load the pans */
export type Load = Record<number, number>;

/** a tap on a coin: off -> the first pan with room -> the next -> off */
export function cycleLoad(load: Load, coin: number, pans: number): Load {
  const next = { ...load };
  const count = (p: number) => Object.values(next).filter((x) => x === p).length;
  const from = coin in next ? next[coin] + 1 : 0;
  delete next[coin];
  for (let p = from; p < pans; p++) {
    if (count(p) < KHOTA_PAN_MAX) {
      next[coin] = p;
      break;
    }
  }
  return next;
}

/** the pans as lists, sorted */
export function loadPans(load: Load, pans: number): number[][] {
  return Array.from({ length: pans }, (_, p) =>
    Object.entries(load)
      .filter(([, x]) => x === p)
      .map(([c]) => Number(c))
      .sort((a, b) => a - b),
  );
}

/** why the pans can't be weighed yet, or null */
export function loadWhy(pans: number[][]): string | null {
  if (pans.some((p) => p.length === 0)) return pans.length === 3 ? 'Put coins on all three pans' : 'Put coins on both pans';
  if (pans.some((p) => p.length !== pans[0].length)) return 'Every pan needs the same number of coins';
  return null;
}

/** coins still allowed on the pans (none caught) */
export const freeCoins = (v: KhotaSikkaView): number[] => {
  const caught = new Set(v.caught.map((c) => c.coin));
  return Array.from({ length: v.coins }, (_, i) => i + 1).filter((c) => !caught.has(c));
};

/** whose forgery a coin was, once known (caught, or every one at the end) */
export function ownerOf(v: KhotaSikkaView, coin: number): { owner: string; dir: 1 | -1 } | null {
  const c = v.caught.find((x) => x.coin === coin);
  if (c) return { owner: c.owner, dir: c.dir };
  if (v.forgeries) for (const [owner, f] of Object.entries(v.forgeries)) if (f.coin === coin) return { owner, dir: f.dir };
  return null;
}

/** whole seconds left in a lock step by the server's clock, ticking; null with no step open */
export function useLockLeft(lock: LockStep): number | null {
  // server minus phone clock, measured when a view arrives
  const skew = useRef({ now: 0, by: 0 });
  if (skew.current.now !== lock.now) skew.current = { now: lock.now, by: lock.now - Date.now() };
  const [, tick] = useState(0);
  useEffect(() => {
    if (lock.endsAt === null) return;
    const t = window.setInterval(() => tick((k) => k + 1), 250);
    return () => window.clearInterval(t);
  }, [lock.endsAt]);
  if (lock.endsAt === null) return null;
  return Math.max(0, Math.ceil((lock.endsAt - (Date.now() + skew.current.by)) / 1000));
}

/** private notebook marks per coin: genuine, maybe heavy, maybe light */
export type NoteMark = '' | 'ok' | 'up' | 'down';
export const NEXT_MARK: Record<NoteMark, NoteMark> = { '': 'ok', ok: 'up', up: 'down', down: '' };
export const MARK_ICON: Record<NoteMark, string> = { '': '', ok: '✓', up: '▲', down: '▼' };

/** 2v2 (v.teams set): each player's team, colour and mark, my partner, the team banner and the end line; solo: nulls */
export function duoOf(v: Pick<ContestTable, 'teams' | 'teamScores' | 'ownScores' | 'over' | 'winnerIds'>, meId: string) {
  const teams = v.teams ?? null;
  const teamOf = (id: string | null | undefined): 0 | 1 | null => (!teams || !id ? null : teams[0].includes(id) ? 0 : teams[1].includes(id) ? 1 : null);
  const myTeam = teamOf(meId);
  const ts = v.teamScores ?? null;
  const won = v.winnerIds;
  const wonTeam = teams && won.length ? (teams.every((t) => t.some((id) => won.includes(id))) ? 'tie' : teamOf(won[0])) : null;
  return {
    on: teams !== null,
    teamOf,
    myTeam,
    partner: myTeam === null ? null : (teams![myTeam].find((x) => x !== meId) ?? null),
    /** a seat's colour: its team's in 2v2, else `solo` */
    paint: (id: string | null | undefined, solo: string): string => {
      const t = teamOf(id);
      return t === null ? solo : TEAM_COLORS[t];
    },
    mark: (id: string): string => {
      const t = teamOf(id);
      return t === null ? '' : TEAM_MARKS[t];
    },
    /** the colour chip's name: "🔵 Blue" */
    chip: (id: string): string | null => {
      const t = teamOf(id);
      return t === null ? null : `${TEAM_MARKS[t]} ${TEAM_COLOR_NAMES[t]}`;
    },
    /** what a player earned themselves (null solo) */
    own: (id: string): number | null => v.ownScores?.[id] ?? null,
    /** "🔵 14 · 🟠 9" */
    banner: teams && ts ? `${TEAM_MARKS[0]} ${ts[0]} · ${TEAM_MARKS[1]} ${ts[1]}` : null,
    /** once over: "🔵 Team blue wins" or "🤝 Tie" */
    endLine: !v.over || wonTeam === null ? null : wonTeam === 'tie' ? '🤝 Tie' : `${TEAM_MARKS[wonTeam]} ${TEAM_NAMES[wonTeam]} wins`,
  };
}

export type Duo = ReturnType<typeof duoOf>;
