// Imli Daana for the tables: seat colours, a sow traced pit by pit (the preview and the reveal), the plain-words lines. Identical in both apps
import { IMLI_FULL, PARTY_COLORS, imliSow, type ImliView } from '../../types';
import { TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';

export const IMLI_COLORS: readonly string[] = [...PARTY_COLORS, '#c58cff'];
export const imliColor = (seat: number): string => IMLI_COLORS[Math.max(0, seat) % IMLI_COLORS.length];
export const IMLI_COLOR_NAMES: readonly string[] = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];

/** a seat's colour: 2v2 (v.teams set) its team's, seats 0 & 2 blue and 1 & 3 orange; solo its own */
export const imliSeatColor = (v: Pick<ImliView, 'teams'>, seat: number): string => (v.teams ? TEAM_COLORS[Math.max(0, seat) % 2] : imliColor(seat));

/** 2v2: the team banner "🔵 12 · 🟠 9" from the pooled scores; null in solo play */
export const imliTeamLine = (v: Pick<ImliView, 'teams' | 'teamScores'>): string | null => (v.teams && v.teamScores ? `${TEAM_MARKS[0]} ${v.teamScores[0]} · ${TEAM_MARKS[1]} ${v.teamScores[1]}` : null);

/** one seed of a sow: the pit it reached and whether a full pit turned it into a toll */
export interface ImliStep {
  pit: number;
  toll: boolean;
}

/** a sow from `from` traced seed by seed, plus what imliSow makes of it */
export function imliTrace(pits: readonly number[], from: number, players: number, kitty: number) {
  const n = pits.length;
  const p = pits.slice();
  let hand = p[from];
  p[from] = 0;
  let pos = from;
  const steps: ImliStep[] = [];
  while (hand > 1) {
    pos = (pos + 1) % n;
    const toll = p[pos] >= IMLI_FULL;
    if (!toll) p[pos]++;
    steps.push({ pit: pos, toll });
    hand--;
  }
  pos = (pos + 1) % n;
  steps.push({ pit: pos, toll: false });
  const r = imliSow(pits, from, players, kitty);
  return { steps, seeds: pits[from], before: p[pos], ...r, kittyWon: r.capture > 0 ? kitty : 0 };
}

export type ImliPlan = ReturnType<typeof imliTrace>;

const seedWord = (k: number) => (k === 1 ? 'seed' : 'seeds');
export const seedsOf = (k: number) => `${k} ${seedWord(k)}`;

/** the preview of a picked pit, in short words */
export function planLine(plan: ImliPlan, two: boolean): string {
  const parts = [`Sow ${seedsOf(plan.seeds)}`];
  if (plan.toll) parts.push(`${plan.toll} toll from full pits`);
  if (plan.capture) parts.push(plan.kittyWon ? `the last seed captures ${plan.capture} + the kitty's ${plan.kittyWon}` : `the last seed captures ${plan.capture}`);
  else if (plan.before === 0) parts.push(two ? 'the last seed hits an empty pit and goes to your rival' : 'the last seed hits an empty pit and goes to the kitty');
  else parts.push(two ? 'the last seed hits a full pit and goes to your rival' : 'the last seed hits a full pit and goes to the kitty');
  return parts.join(' · ');
}

/** what a pit would bring me now, for the landing hints: +N, or ✗ when the last seed strays */
export function pitBadge(v: ImliView, pit: number): string {
  if (v.pits[pit] === 0) return '';
  const r = imliSow(v.pits, pit, v.seats.length, v.kitty);
  if (r.stray) return r.toll ? `+${r.toll} ✗` : '✗';
  return `+${r.toMover}`;
}

/** the last sow as one log line */
export function sowLine(last: NonNullable<ImliView['last']>, who: string, two: boolean, rival: string): string {
  let s = `${who} sowed pit ${last.from + 1}`;
  if (last.toll) s += ` · ${last.toll} toll`;
  if (last.capture) s += ` · captured ${last.capture}${last.kittyWon ? ` + kitty ${last.kittyWon}` : ''}`;
  else s += two ? ` · last seed to ${rival}` : ' · last seed to the kitty';
  return s;
}

/** pit positions round the ring (clockwise from the top) in a 100 x 100 box, and the pit radius */
export function ringLayout(n: number): { x: number; y: number }[] {
  const R = 37;
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return { x: 50 + R * Math.sin(a), y: 50 - R * Math.cos(a) };
  });
}
export const pitRadius = (n: number): number => Math.min(10.5, (Math.PI * 37) / n - 1.2);
