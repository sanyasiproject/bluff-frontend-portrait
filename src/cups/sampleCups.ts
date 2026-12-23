// Sample cups for "See a sample cup": made-up players moving through each style, step by step (the same rules the server plays)
import type { CupStyle } from './create/presets';

/** one game in a step: who sits at it, and once it's played the finishing order (or a 1 v 1 draw) */
export interface SampleGame {
  label: string;
  seats: string[];
  /** finishing order once played; missing: not played yet */
  places?: string[];
  draw?: boolean;
  /** how many go on from this game (marked ✓); the rest are out (✕); missing: points only, nobody goes out */
  advance?: number;
}

export type SampleBlock =
  | { kind: 'games'; title?: string; games: SampleGame[] }
  | { kind: 'table'; title: string; rows: { name: string; played: number; pts: number }[]; cut: number }
  | { kind: 'names'; title: string; names: string[]; tone: 'in' | 'out' | 'champ' };

export interface SampleStep {
  title: string;
  say: string;
  blocks: SampleBlock[];
}

export interface SampleCup {
  style: CupStyle;
  name: string;
  steps: SampleStep[];
}

/** the sample players, in colour order */
export const SAMPLE_PLAYERS = ['Asha', 'Ravi', 'Meena', 'Kabir', 'Zoya', 'Dev', 'Neha', 'Arjun'];

const duel = (label: string, a: string, b: string, winner?: string, advance = 1): SampleGame =>
  winner ? { label, seats: [a, b], places: winner === a ? [a, b] : [b, a], advance } : { label, seats: [a, b] };
const league = (label: string, a: string, b: string, winner: string | null): SampleGame =>
  winner === null ? { label, seats: [a, b], places: [a, b], draw: true } : { label, seats: [a, b], places: winner === a ? [a, b] : [b, a] };

const KNOCKOUT: SampleCup = {
  style: 'ko',
  name: '1v1 Knockout',
  steps: [
    {
      title: 'The draw',
      say: '8 players join. Names are drawn into one v one matches.',
      blocks: [{ kind: 'games', title: 'Quarter-finals', games: [duel('Match 1', 'Asha', 'Ravi'), duel('Match 2', 'Meena', 'Kabir'), duel('Match 3', 'Zoya', 'Dev'), duel('Match 4', 'Neha', 'Arjun')] }],
    },
    {
      title: 'Quarter-finals',
      say: "Each match is one game. Win and you go on. Lose and you're out.",
      blocks: [
        { kind: 'games', title: 'Quarter-finals', games: [duel('Match 1', 'Asha', 'Ravi', 'Asha'), duel('Match 2', 'Meena', 'Kabir', 'Kabir'), duel('Match 3', 'Zoya', 'Dev', 'Zoya'), duel('Match 4', 'Neha', 'Arjun', 'Arjun')] },
        { kind: 'names', title: 'Out', names: ['Ravi', 'Meena', 'Dev', 'Neha'], tone: 'out' },
      ],
    },
    {
      title: 'Semi-finals',
      say: 'The 4 winners meet. 2 more go out.',
      blocks: [
        { kind: 'games', title: 'Semi-finals', games: [duel('Semi-final 1', 'Asha', 'Kabir', 'Kabir'), duel('Semi-final 2', 'Zoya', 'Arjun', 'Zoya')] },
        { kind: 'names', title: 'Out', names: ['Asha', 'Arjun'], tone: 'out' },
      ],
    },
    {
      title: 'Final',
      say: 'The last 2 play the final.',
      blocks: [{ kind: 'games', title: 'Final', games: [duel('Final', 'Kabir', 'Zoya', 'Zoya')] }],
    },
    {
      title: 'Champion',
      say: 'Zoya won 3 matches in a row and lifts the cup. With an odd number of players, some get a free pass to the next round.',
      blocks: [{ kind: 'names', title: 'Cup winner', names: ['Zoya'], tone: 'champ' }],
    },
  ],
};

const TABLES: SampleCup = {
  style: 'tables',
  name: 'Tables of 4',
  steps: [
    {
      title: 'Two tables',
      say: '8 players sit at 2 tables of 4. Both tables play at the same time.',
      blocks: [{ kind: 'games', title: 'Round 1', games: [{ label: 'Table 1', seats: ['Asha', 'Ravi', 'Meena', 'Kabir'] }, { label: 'Table 2', seats: ['Zoya', 'Dev', 'Neha', 'Arjun'] }] }],
    },
    {
      title: 'Table results',
      say: 'Each table plays one game. The top 2 of each table go on, the other 2 are out.',
      blocks: [
        {
          kind: 'games',
          title: 'Round 1',
          games: [
            { label: 'Table 1', seats: ['Asha', 'Ravi', 'Meena', 'Kabir'], places: ['Meena', 'Asha', 'Kabir', 'Ravi'], advance: 2 },
            { label: 'Table 2', seats: ['Zoya', 'Dev', 'Neha', 'Arjun'], places: ['Zoya', 'Neha', 'Arjun', 'Dev'], advance: 2 },
          ],
        },
        { kind: 'names', title: 'Out', names: ['Kabir', 'Ravi', 'Arjun', 'Dev'], tone: 'out' },
      ],
    },
    {
      title: 'Semi-finals',
      say: 'Once 4 are left, it turns one v one.',
      blocks: [
        { kind: 'games', title: 'Semi-finals', games: [duel('Semi-final 1', 'Meena', 'Neha', 'Meena'), duel('Semi-final 2', 'Zoya', 'Asha', 'Zoya')] },
        { kind: 'names', title: 'Out', names: ['Neha', 'Asha'], tone: 'out' },
      ],
    },
    {
      title: 'Final',
      say: 'The last 2 play the final.',
      blocks: [{ kind: 'games', title: 'Final', games: [duel('Final', 'Meena', 'Zoya', 'Meena')] }],
    },
    {
      title: 'Champion',
      say: 'Meena lifts the cup. The host can also pick tables of 3, or only the winner of each table going on.',
      blocks: [{ kind: 'names', title: 'Cup winner', names: ['Meena'], tone: 'champ' }],
    },
  ],
};

const POINTS: SampleCup = {
  style: 'league',
  name: 'Points table',
  steps: [
    {
      title: 'Round 1',
      say: 'Nobody goes out early. Everyone plays everyone, one round at a time. Win 3 points, draw 1, lose 0.',
      blocks: [
        { kind: 'games', title: 'Round 1', games: [league('Match 1', 'Asha', 'Ravi', 'Asha'), league('Match 2', 'Meena', 'Kabir', null)] },
        { kind: 'table', title: 'Points table', cut: 2, rows: [{ name: 'Asha', played: 1, pts: 3 }, { name: 'Meena', played: 1, pts: 1 }, { name: 'Kabir', played: 1, pts: 1 }, { name: 'Ravi', played: 1, pts: 0 }] },
      ],
    },
    {
      title: 'Round 2',
      say: 'New pairs each round. The table moves after every game.',
      blocks: [
        { kind: 'games', title: 'Round 2', games: [league('Match 1', 'Asha', 'Meena', 'Meena'), league('Match 2', 'Ravi', 'Kabir', 'Ravi')] },
        { kind: 'table', title: 'Points table', cut: 2, rows: [{ name: 'Meena', played: 2, pts: 4 }, { name: 'Asha', played: 2, pts: 3 }, { name: 'Ravi', played: 2, pts: 3 }, { name: 'Kabir', played: 2, pts: 1 }] },
      ],
    },
    {
      title: 'Round 3',
      say: 'Everyone has played everyone. The top 2 go to the final.',
      blocks: [
        { kind: 'games', title: 'Round 3', games: [league('Match 1', 'Asha', 'Kabir', 'Asha'), league('Match 2', 'Meena', 'Ravi', 'Meena')] },
        { kind: 'table', title: 'Final table', cut: 2, rows: [{ name: 'Meena', played: 3, pts: 7 }, { name: 'Asha', played: 3, pts: 6 }, { name: 'Ravi', played: 3, pts: 3 }, { name: 'Kabir', played: 3, pts: 1 }] },
      ],
    },
    {
      title: 'Final',
      say: '1st plays 2nd. The host can pick other playoffs: top 3, top 4 semi-finals, IPL style, or none (the top of the table wins).',
      blocks: [{ kind: 'games', title: 'Final', games: [duel('Final', 'Meena', 'Asha', 'Asha')] }],
    },
    {
      title: 'Champion',
      say: 'Asha was 2nd in the table but won the final, so Asha lifts the cup.',
      blocks: [{ kind: 'names', title: 'Cup winner', names: ['Asha'], tone: 'champ' }],
    },
  ],
};

const GROUPS: SampleCup = {
  style: 'groups',
  name: 'Groups',
  steps: [
    {
      title: 'The groups',
      say: '8 players are split into Group A and Group B.',
      blocks: [
        { kind: 'names', title: 'Group A', names: ['Asha', 'Meena', 'Zoya', 'Neha'], tone: 'in' },
        { kind: 'names', title: 'Group B', names: ['Ravi', 'Kabir', 'Dev', 'Arjun'], tone: 'in' },
      ],
    },
    {
      title: 'Group games',
      say: 'Each group is a small points table: everyone plays everyone in their group. Win 3, draw 1, lose 0. The top 2 of each group go on.',
      blocks: [
        { kind: 'table', title: 'Group A', cut: 2, rows: [{ name: 'Zoya', played: 3, pts: 9 }, { name: 'Asha', played: 3, pts: 6 }, { name: 'Neha', played: 3, pts: 3 }, { name: 'Meena', played: 3, pts: 0 }] },
        { kind: 'table', title: 'Group B', cut: 2, rows: [{ name: 'Kabir', played: 3, pts: 7 }, { name: 'Dev', played: 3, pts: 5 }, { name: 'Arjun', played: 3, pts: 4 }, { name: 'Ravi', played: 3, pts: 0 }] },
      ],
    },
    {
      title: 'Semi-finals',
      say: "Each group's winner plays the other group's 2nd. Lose and you're out.",
      blocks: [
        { kind: 'games', title: 'Semi-finals', games: [duel('A1 v B2', 'Zoya', 'Dev', 'Zoya'), duel('B1 v A2', 'Kabir', 'Asha', 'Asha')] },
        { kind: 'names', title: 'Out', names: ['Dev', 'Kabir'], tone: 'out' },
      ],
    },
    {
      title: 'Final',
      say: 'The 2 semi-final winners play the final.',
      blocks: [{ kind: 'games', title: 'Final', games: [duel('Final', 'Zoya', 'Asha', 'Zoya')] }],
    },
    {
      title: 'Champion',
      say: 'Zoya topped Group A and won the final. With 4 groups and the top 2 going on, the knockout starts with quarter-finals.',
      blocks: [{ kind: 'names', title: 'Cup winner', names: ['Zoya'], tone: 'champ' }],
    },
  ],
};

const table = (label: string, places: string[]): SampleGame => ({ label, seats: places, places });

const OPEN: SampleCup = {
  style: 'open',
  name: 'Open all evening',
  steps: [
    {
      title: 'It opens',
      say: 'Ravi opens the cup till 11 PM and shares the link. Friends join any time, so nobody misses the start.',
      blocks: [{ kind: 'names', title: 'In the cup', names: ['Ravi', 'Asha'], tone: 'in' }],
    },
    {
      title: 'Play now',
      say: 'Ravi and Asha tap Play now and play each other. Meena joins a little later and the next game has 3.',
      blocks: [
        { kind: 'games', title: 'First games', games: [league('Game 1', 'Asha', 'Ravi', 'Asha'), table('Game 2', ['Ravi', 'Meena', 'Asha'])] },
        { kind: 'table', title: 'Points table', cut: 0, rows: [{ name: 'Asha', played: 2, pts: 3 }, { name: 'Ravi', played: 2, pts: 3 }, { name: 'Meena', played: 1, pts: 2 }] },
      ],
    },
    {
      title: 'Everyone meets',
      say: 'Ravi picked 9 PM as the meeting time. Everyone gets a reminder, so more friends come and the tables are full.',
      blocks: [{ kind: 'games', title: '9 PM', games: [table('Game 3', ['Meena', 'Ravi', 'Kabir', 'Asha']), table('Game 4', ['Meena', 'Asha', 'Ravi', 'Kabir']), table('Game 5', ['Asha', 'Meena', 'Kabir', 'Ravi'])] }],
    },
    {
      title: 'Best 5 count',
      say: 'Only your best 5 games count, so coming late or losing one is fine. Play 3 games to win coins.',
      blocks: [{ kind: 'table', title: 'Points table', cut: 0, rows: [{ name: 'Meena', played: 4, pts: 10 }, { name: 'Asha', played: 5, pts: 8 }, { name: 'Ravi', played: 5, pts: 6 }, { name: 'Kabir', played: 3, pts: 2 }] }],
    },
    {
      title: 'Champion',
      say: 'The cup closes at 11 PM. Meena came late, played 4 games and has the most points, so Meena lifts the cup.',
      blocks: [{ kind: 'names', title: 'Cup winner', names: ['Meena'], tone: 'champ' }],
    },
  ],
};

export const SAMPLE_CUPS: SampleCup[] = [OPEN, KNOCKOUT, TABLES, POINTS, GROUPS];
